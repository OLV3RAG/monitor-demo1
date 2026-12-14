import { NextResponse } from 'next/server';
import { fuentesVisibles } from '@/config/monitor.config';
import { getDb } from '@/lib/db';
import type {
  AnalisisIA,
  CategoriaNoticia,
  Noticia,
  ResumenEjecutivo,
  Sentimiento,
} from '@/types';

export const dynamic = 'force-dynamic';

const CATEGORIAS = new Set<CategoriaNoticia>([
  'Obra Pública',
  'Seguridad',
  'Política Local',
  'Economía',
  'Gestión Social',
  'General',
]);

const SENTIMIENTOS = new Set<Sentimiento>(['positivo', 'neutral', 'negativo']);

function parseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  if (typeof value !== 'string' || value.trim() === '') {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function asBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === '1';
}

function asSentimiento(value: unknown): Sentimiento {
  const text = String(value ?? '');
  return SENTIMIENTOS.has(text as Sentimiento) ? (text as Sentimiento) : 'neutral';
}

function asCategoria(value: unknown): CategoriaNoticia {
  const text = String(value ?? '');
  return CATEGORIAS.has(text as CategoriaNoticia) ? (text as CategoriaNoticia) : 'General';
}

function horasDesde(iso: string): number {
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms)) {
    return 0;
  }
  return Math.max(0, ms / (1000 * 60 * 60));
}

function tiempoRelativo(horas: number): string {
  if (horas < 1) {
    const minutos = Math.max(1, Math.round(horas * 60));
    return `Hace ${minutos} min`;
  }
  if (horas < 24) {
    const redondeadas = Math.max(1, Math.round(horas));
    return `Hace ${redondeadas} ${redondeadas === 1 ? 'hr' : 'hrs'}`;
  }
  const dias = Math.max(1, Math.round(horas / 24));
  return `Hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

function formatCorte(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const fecha = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Mexico_City',
  }).format(date);
  const hora = new Intl.DateTimeFormat('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Mexico_City',
  }).format(date);
  return `${fecha} · ${hora} hrs`;
}

function toNoticia(row: Record<string, unknown>): Noticia {
  const fechaISO = String(row.fecha_publicacion ?? '');
  const horas = horasDesde(fechaISO);
  const palabrasClave = parseStringArray(row.palabras_clave);
  const esAlerta = asBoolean(row.es_alerta);
  const sentimiento = asSentimiento(row.sentimiento);
  const resumen = String(row.resumen_ia ?? row.extracto ?? '');
  const motivo = row.motivo_alerta == null ? '' : String(row.motivo_alerta);

  const analisisIA: AnalisisIA = {
    resumen: resumen || String(row.titulo ?? ''),
    impactoReputacional: esAlerta ? 'Alto' : sentimiento === 'negativo' ? 'Moderado' : 'Bajo',
    alcanceEstimado: 'No estimado',
    audienciaClave: 'Audiencia local',
    recomendacionTactica: motivo || 'Mantener el monitoreo de esta nota.',
    entidadesDetectadas: palabrasClave,
  };

  return {
    id: String(row.id ?? ''),
    titular: String(row.titulo ?? ''),
    extracto: String(row.extracto ?? ''),
    fuente: String(row.fuente ?? 'Fuente') as Noticia['fuente'],
    categoria: asCategoria(row.categoria),
    fechaISO,
    haceHoras: horas,
    tiempoRelativo: tiempoRelativo(horas),
    sentimiento,
    mencionDirecta: asBoolean(row.es_mencion_directa),
    es_alerta: esAlerta,
    urgencia: esAlerta ? (sentimiento === 'negativo' ? 'CRÍTICA' : 'ALTA') : undefined,
    motivoAlerta: motivo || undefined,
    enviadoTelegram: asBoolean(row.notificado_telegram),
    palabrasClave,
    url: String(row.url ?? ''),
    analisisIA,
  };
}

export async function GET(): Promise<NextResponse> {
  try {
    const db = getDb();
    const noticiasResult = await db.execute(
      `select id, url, titulo, fuente, fecha_publicacion, extracto, sentimiento, categoria,
        es_mencion_directa, es_alerta, motivo_alerta, resumen_ia, palabras_clave,
        notificado_telegram, created_at
      from noticias
      order by fecha_publicacion desc
      limit 200`
    );
    const resumenResult = await db.execute(
      `select panorama_general, puntos_clave, recomendacion, created_at
      from resumenes_ejecutivos
      order by created_at desc
      limit 1`
    );

    const noticias = noticiasResult.rows.map((row) => toNoticia(row as Record<string, unknown>));
    const resumenRow = resumenResult.rows[0];
    const resumenEjecutivo: ResumenEjecutivo | null = resumenRow
      ? {
          panoramaGeneral: String(resumenRow.panorama_general ?? ''),
          puntosClave: parseStringArray(resumenRow.puntos_clave),
          recomendacionComunicacion: String(resumenRow.recomendacion ?? ''),
          fechaCorte: formatCorte(String(resumenRow.created_at ?? '')),
        }
      : null;

    const marcas = [
      ...noticiasResult.rows.map((row) => String(row.created_at ?? row.fecha_publicacion ?? '')),
      resumenRow ? String(resumenRow.created_at ?? '') : '',
    ].filter(Boolean);
    const ultimaActualizacion = marcas.sort().at(-1) ?? null;

    return NextResponse.json({
      noticias,
      resumenEjecutivo,
      ultimaActualizacion,
      totalFuentes: fuentesVisibles().length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudieron leer las noticias.';
    console.error(message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
