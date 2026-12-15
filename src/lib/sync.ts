import { randomUUID } from 'node:crypto';
import { analizarNoticias, generarResumenEjecutivo, type NoticiaParaResumen } from './ai-analyzer';
import { getDb } from './db';
import { coincideConExclusion, esRelevante, recolectarNoticias, type NoticiaCruda } from './scraper';
import { enviarAlertaTelegram } from './telegram';

const MAX_NUEVAS = 20;

export interface SyncSummary {
  encontradas: number;
  nuevas: number;
  alertasEnviadas: number;
}

async function urlsExistentes(urls: string[]): Promise<Set<string>> {
  const existentes = new Set<string>();
  if (urls.length === 0) {
    return existentes;
  }

  const db = getDb();
  const chunkSize = 80;

  for (let index = 0; index < urls.length; index += chunkSize) {
    const chunk = urls.slice(index, index + chunkSize);
    const placeholders = chunk.map(() => '?').join(', ');
    const result = await db.execute({
      sql: `select url from noticias where url in (${placeholders})`,
      args: chunk,
    });
    for (const row of result.rows) {
      existentes.add(String(row.url));
    }
  }

  return existentes;
}

async function guardarNoticia(
  noticia: NoticiaCruda & {
    sentimiento: string;
    categoria: string;
    es_mencion_directa: boolean;
    es_alerta: boolean;
    motivo_alerta: string | null;
    resumen_ia: string;
    palabras_clave: string[];
  }
): Promise<string> {
  const id = randomUUID();
  await getDb().execute({
    sql: `insert into noticias (
      id, url, titulo, fuente, fecha_publicacion, extracto,
      sentimiento, categoria, es_mencion_directa, es_alerta,
      motivo_alerta, resumen_ia, palabras_clave, notificado_telegram
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    args: [
      id,
      noticia.url,
      noticia.titulo,
      noticia.fuente,
      noticia.fecha_publicacion,
      noticia.extracto || null,
      noticia.sentimiento,
      noticia.categoria,
      noticia.es_mencion_directa ? 1 : 0,
      noticia.es_alerta ? 1 : 0,
      noticia.motivo_alerta,
      noticia.resumen_ia,
      JSON.stringify(noticia.palabras_clave),
    ],
  });
  return id;
}

async function noticiasUltimas24Horas(): Promise<NoticiaParaResumen[]> {
  const desde = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const result = await getDb().execute({
    sql: `select titulo, fuente, sentimiento, categoria, resumen_ia, es_alerta
      from noticias
      where fecha_publicacion >= ?
      order by fecha_publicacion desc
      limit 50`,
    args: [desde],
  });

  return result.rows.map((row) => ({
    titulo: String(row.titulo ?? ''),
    fuente: String(row.fuente ?? ''),
    sentimiento: String(row.sentimiento ?? 'neutral'),
    categoria: String(row.categoria ?? 'General'),
    resumen_ia: String(row.resumen_ia ?? ''),
    es_alerta: Number(row.es_alerta) === 1,
  }));
}

async function hayResumenGuardado(): Promise<boolean> {
  const result = await getDb().execute('select count(*) as total from resumenes_ejecutivos');
  return Number(result.rows[0]?.total ?? 0) > 0;
}

function noticiaAprobable(noticia: NoticiaCruda): boolean {
  return !coincideConExclusion(noticia) && esRelevante(noticia);
}

export async function vaciarMonitor(): Promise<{ noticias: number; resumenes: number }> {
  const db = getDb();
  const noticias = await db.execute('select count(*) as total from noticias');
  const resumenes = await db.execute('select count(*) as total from resumenes_ejecutivos');
  await db.execute('delete from noticias');
  await db.execute('delete from resumenes_ejecutivos');
  return {
    noticias: Number(noticias.rows[0]?.total ?? 0),
    resumenes: Number(resumenes.rows[0]?.total ?? 0),
  };
}

export async function reiniciarMonitor(): Promise<
  SyncSummary & { eliminadas: number; resumenesEliminados: number }
> {
  const vacio = await vaciarMonitor();
  const summary = await runSync();
  return {
    ...summary,
    eliminadas: vacio.noticias,
    resumenesEliminados: vacio.resumenes,
  };
}

export async function runSync(): Promise<SyncSummary> {
  const recolectadas = (await recolectarNoticias()).filter(noticiaAprobable);
  const existentes = await urlsExistentes(recolectadas.map((noticia) => noticia.url));
  const pendientes = recolectadas
    .filter((noticia) => !existentes.has(noticia.url))
    .slice(0, MAX_NUEVAS);
  const analizadas = await analizarNoticias(pendientes);

  let alertasEnviadas = 0;
  let nuevas = 0;

  for (const noticia of analizadas) {
    if (!noticiaAprobable(noticia)) {
      continue;
    }
    nuevas += 1;
    const id = await guardarNoticia(noticia);
    const enviada = await enviarAlertaTelegram({
      titulo: noticia.titulo,
      fuente: noticia.fuente,
      extracto: noticia.extracto,
      resumen: noticia.resumen_ia,
      url: noticia.url,
      sentimiento: noticia.sentimiento,
      es_alerta: noticia.es_alerta,
    });

    if (!enviada) {
      continue;
    }

    await getDb().execute({
      sql: 'update noticias set notificado_telegram = 1 where id = ?',
      args: [id],
    });
    alertasEnviadas += 1;
  }

  const debeResumir = analizadas.length > 0 || !(await hayResumenGuardado());
  if (debeResumir) {
    const recientes = await noticiasUltimas24Horas();
    const resumen = await generarResumenEjecutivo(recientes);
    await getDb().execute({
      sql: `insert into resumenes_ejecutivos (
        id, panorama_general, puntos_clave, recomendacion, total_analizadas
      ) values (?, ?, ?, ?, ?)`,
      args: [
        randomUUID(),
        resumen.panorama_general,
        JSON.stringify(resumen.puntos_clave),
        resumen.recomendacion,
        recientes.length,
      ],
    });
  }

  return {
    encontradas: recolectadas.length,
    nuevas,
    alertasEnviadas,
  };
}
