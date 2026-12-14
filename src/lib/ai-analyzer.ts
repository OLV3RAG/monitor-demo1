import { GoogleGenAI, Type, type Schema } from '@google/genai';
import {
  ALERTAS_PRIORITARIAS,
  CRITICAS,
  PALABRAS_CAMPANA,
  PALABRAS_CIUDAD,
  PALABRAS_POLITICA,
  POSITIVAS,
  PROFILE_CONFIG,
} from '../config/monitor.config';
import type { NoticiaCruda } from './scraper';

const MODEL = 'gemini-3.5-flash-lite';
const MAX_LOTE = 20;

const CATEGORIAS = [
  'Obra Pública',
  'Seguridad',
  'Política Local',
  'Economía',
  'Gestión Social',
  'General',
] as const;

export type SentimientoIA = 'positivo' | 'neutral' | 'negativo';

export interface AnalisisNoticia {
  url: string;
  sentimiento: SentimientoIA;
  categoria: string;
  es_mencion_directa: boolean;
  es_alerta: boolean;
  motivo_alerta: string | null;
  resumen_ia: string;
  palabras_clave: string[];
}

export interface NoticiaAnalizada extends NoticiaCruda, Omit<AnalisisNoticia, 'url'> {}

export interface ResumenEjecutivoIA {
  panorama_general: string;
  puntos_clave: string[];
  recomendacion: string;
}

export interface NoticiaParaResumen {
  titulo: string;
  fuente: string;
  sentimiento: string;
  categoria: string;
  resumen_ia: string;
  es_alerta: boolean;
}

const analisisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    noticias: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          url: { type: Type.STRING },
          sentimiento: {
            type: Type.STRING,
            enum: ['positivo', 'neutral', 'negativo'],
          },
          categoria: { type: Type.STRING, enum: [...CATEGORIAS] },
          es_mencion_directa: { type: Type.BOOLEAN },
          es_alerta: { type: Type.BOOLEAN },
          motivo_alerta: { type: Type.STRING, nullable: true },
          resumen_ia: { type: Type.STRING },
          palabras_clave: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          'url',
          'sentimiento',
          'categoria',
          'es_mencion_directa',
          'es_alerta',
          'motivo_alerta',
          'resumen_ia',
          'palabras_clave',
        ],
      },
    },
  },
  required: ['noticias'],
};

const resumenSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    panorama_general: { type: Type.STRING },
    puntos_clave: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    recomendacion: { type: Type.STRING },
  },
  required: ['panorama_general', 'puntos_clave', 'recomendacion'],
};

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('Falta GEMINI_API_KEY.');
  }
  return new GoogleGenAI({ apiKey });
}

function parseJson(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(trimmed) as unknown;
}

function asBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === 'true';
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function normalizeSentimiento(value: unknown): SentimientoIA {
  if (value === 'positivo' || value === 'neutral' || value === 'negativo') {
    return value;
  }
  return 'neutral';
}

function sinAcentos(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function terminoPrioritario(noticia: NoticiaCruda): string | null {
  const texto = sinAcentos(`${noticia.titulo}\n${noticia.extracto}\n${noticia.fuente}`);
  return ALERTAS_PRIORITARIAS.find((termino) => texto.includes(sinAcentos(termino))) ?? null;
}

function normalizeCategoria(value: unknown): string {
  const text = asString(value);
  return (CATEGORIAS as readonly string[]).includes(text) ? text : 'General';
}

function fallbackAnalisis(noticia: NoticiaCruda): AnalisisNoticia {
  return {
    url: noticia.url,
    sentimiento: 'neutral',
    categoria: 'General',
    es_mencion_directa: false,
    es_alerta: false,
    motivo_alerta: null,
    resumen_ia: noticia.extracto || noticia.titulo,
    palabras_clave: [],
  };
}

function normalizeAnalisis(value: unknown, noticia: NoticiaCruda): AnalisisNoticia {
  if (!value || typeof value !== 'object') {
    return fallbackAnalisis(noticia);
  }
  const record = value as Record<string, unknown>;
  const esAlerta = asBoolean(record.es_alerta);
  const motivo = asString(record.motivo_alerta);

  return {
    url: noticia.url,
    sentimiento: normalizeSentimiento(record.sentimiento),
    categoria: normalizeCategoria(record.categoria),
    es_mencion_directa: asBoolean(record.es_mencion_directa),
    es_alerta: esAlerta,
    motivo_alerta: esAlerta ? motivo || 'Alerta reputacional detectada.' : null,
    resumen_ia: asString(record.resumen_ia) || noticia.extracto || noticia.titulo,
    palabras_clave: asStringList(record.palabras_clave),
  };
}

async function generateJson(prompt: string, schema: Schema): Promise<unknown> {
  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: schema,
    },
  });

  if (!response.text) {
    throw new Error('Gemini no devolvió contenido JSON.');
  }

  return parseJson(response.text);
}

export async function analizarNoticias(noticias: NoticiaCruda[]): Promise<NoticiaAnalizada[]> {
  const lote = noticias.slice(0, MAX_LOTE);
  if (lote.length === 0) {
    return [];
  }

  const payload = lote.map((noticia) => ({
    url: noticia.url,
    titulo: noticia.titulo,
    fuente: noticia.fuente,
    extracto: noticia.extracto,
  }));

  const prompt = [
    `Eres el analista de reputación del monitor de ${PROFILE_CONFIG.nombre} (${PROFILE_CONFIG.cargo}).`,
    `${PROFILE_CONFIG.nombre} es diputado local de Morena por el Distrito 5 de la CDMX, referente en Miguel Hidalgo y Azcapotzalco.`,
    `Tiene choques políticos frecuentes con Mauricio Tabe, alcalde panista de Miguel Hidalgo, y cercanía con Ulises Labrador y Clara Brugada.`,
    `Actores de contexto: ${PROFILE_CONFIG.actoresContexto.join(', ')}.`,
    `Temas de campaña: ${PALABRAS_CAMPANA.join('; ')}.`,
    `Temas de ciudad: ${PALABRAS_CIUDAD.join('; ')}.`,
    `Temas políticos: ${PALABRAS_POLITICA.join('; ')}.`,
    `Señales de tono crítico: ${CRITICAS.join(', ')}.`,
    `Señales de tono positivo: ${POSITIVAS.join(', ')}.`,
    'Si la fuente termina en "Contenido propio", es una publicación de sus perfiles o una columna firmada por él, no prensa orgánica.',
    'Clasifica cada noticia y responde solo con el JSON del esquema.',
    'es_alerta es true ante crisis, escándalo, acusación grave o ataque directo.',
    `Marca es_alerta true, con prioridad de alerta crítica, si la mención se relaciona con: ${ALERTAS_PRIORITARIAS.join(', ')}.`,
    'Esas alertas incluyen TECDMX, sentencias, medidas cautelares, Moliere 88, acusaciones de corrupción y violencia política.',
    'Si no es alerta, motivo_alerta debe ser null.',
    'resumen_ia: 1 o 2 líneas. palabras_clave: términos detectados.',
    'Conserva la url exactamente como viene.',
    JSON.stringify(payload),
  ].join('\n');

  const parsed = await generateJson(prompt, analisisSchema);
  const rows = Array.isArray((parsed as { noticias?: unknown }).noticias)
    ? (parsed as { noticias: unknown[] }).noticias
    : [];
  const byUrl = new Map<string, unknown>();

  for (const row of rows) {
    if (row && typeof row === 'object' && typeof (row as { url?: unknown }).url === 'string') {
      byUrl.set((row as { url: string }).url, row);
    }
  }

  return lote.map((noticia, index) => {
    const match = byUrl.get(noticia.url) ?? rows[index];
    const analisis = normalizeAnalisis(match, noticia);
    const prioritario = terminoPrioritario(noticia);
    if (prioritario) {
      analisis.es_alerta = true;
      analisis.motivo_alerta = analisis.motivo_alerta || `Alerta prioritaria: ${prioritario}.`;
    }
    if (noticia.fuente.endsWith('Contenido propio') && !analisis.palabras_clave.includes('Contenido propio')) {
      analisis.palabras_clave = ['Contenido propio', ...analisis.palabras_clave];
    }
    return { ...noticia, ...analisis, url: noticia.url };
  });
}

export async function generarResumenEjecutivo(
  noticiasRecientes: NoticiaParaResumen[]
): Promise<ResumenEjecutivoIA> {
  const prompt = [
    `Redacta el corte ejecutivo de las últimas 24 horas para ${PROFILE_CONFIG.nombre}, diputado de Morena por el Distrito 5 (Miguel Hidalgo / Azcapotzalco).`,
    'Distingue prensa orgánica de contenido propio y destaca choques con Mauricio Tabe o menciones de TECDMX, Moliere 88 y procesos legales.',
    'panorama_general: 3 líneas. puntos_clave: 3 o 4 viñetas. recomendacion: 1 línea.',
    'Si no hay noticias, dilo con claridad y recomienda mantener el monitoreo.',
    JSON.stringify(noticiasRecientes),
  ].join('\n');

  const parsed = await generateJson(prompt, resumenSchema);
  const record = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  const puntos = asStringList(record.puntos_clave).slice(0, 4);

  return {
    panorama_general:
      asString(record.panorama_general) ||
      'No hay suficiente cobertura reciente para un panorama ejecutivo.',
    puntos_clave:
      puntos.length > 0 ? puntos : ['Sin puntos clave nuevos en las últimas 24 horas.'],
    recomendacion:
      asString(record.recomendacion) || 'Mantener el monitoreo y revisar el siguiente corte.',
  };
}
