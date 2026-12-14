import { GoogleGenAI, type GroundingMetadata } from '@google/genai';
import Parser from 'rss-parser';
import {
  EXCLUSIONES,
  PALABRAS_CAMPANA,
  PALABRAS_CIUDAD,
  PALABRAS_PERSONALES,
  PALABRAS_POLITICA,
  PERFILES_SOCIALES,
  SOURCES,
  type SourceConfig,
} from '../config/monitor.config';

export interface NoticiaCruda {
  url: string;
  titulo: string;
  fuente: string;
  fecha_publicacion: string;
  extracto: string;
}

const ETIQUETA_PROPIA = ' · Contenido propio';
const MODEL = 'gemini-3.5-flash-lite';

const parser = new Parser({
  timeout: 15000,
  headers: {
    Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
    'User-Agent': 'MonitorPolitico/1.0',
  },
});

const HOSTS_REDES: Record<string, string> = {
  'facebook.com': 'Facebook',
  'instagram.com': 'Instagram',
  'x.com': 'X',
  'twitter.com': 'X',
  'tecdmx.org.mx': 'TECDMX',
};

function sinAcentos(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function stripHtml(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function toIso(value?: string): string {
  if (!value) {
    return new Date().toISOString();
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

const GRUPOS_DE_BUSQUEDA = [
  PALABRAS_PERSONALES,
  PALABRAS_CAMPANA,
  PALABRAS_CIUDAD,
  PALABRAS_POLITICA,
];

function terminosDeRelevancia(): string[] {
  return GRUPOS_DE_BUSQUEDA.flatMap((grupo) => grupo.map((termino) => termino.trim()).filter(Boolean));
}

function clausulaDeTerminos(terminos: string[]): string {
  const partes = terminos
    .map((termino) => termino.trim())
    .filter(Boolean)
    .map((termino) => (/\s|@/u.test(termino) ? `"${termino}"` : termino));
  return partes.length > 0 ? `(${partes.join(' OR ')})` : '';
}

function googleNewsUrl(dominio: string, terminos: string[]): string {
  const clausula = clausulaDeTerminos(terminos);
  if (!dominio.trim() || !clausula) {
    throw new Error(`La búsqueda de ${dominio || 'un medio'} no tiene palabras clave. No se descarga el feed general.`);
  }

  const q = `site:${dominio} ${clausula}`;
  const params = new URLSearchParams({
    q,
    hl: 'es-419',
    gl: 'MX',
    ceid: 'MX:es-419',
  });
  const consulta = params.get('q') ?? '';
  if (!consulta.startsWith(`site:${dominio} (`) || consulta.trim() === `site:${dominio}`) {
    throw new Error(`La consulta de ${dominio} no incluye palabras clave junto al medio.`);
  }

  return `https://news.google.com/rss/search?${params.toString()}`;
}

function consultasGoogleNews(dominio: string): string[] {
  const grupos = GRUPOS_DE_BUSQUEDA.map((grupo) => grupo.map((termino) => termino.trim()).filter(Boolean)).filter(
    (grupo) => grupo.length > 0
  );
  if (grupos.length === 0) {
    throw new Error(`Sin palabras clave para ${dominio}. No se consulta el feed general del medio.`);
  }
  return grupos.map((grupo) => googleNewsUrl(dominio, grupo));
}

function textoComparable(noticia: Pick<NoticiaCruda, 'titulo' | 'extracto'>): string {
  return sinAcentos(`${noticia.titulo}\n${noticia.extracto}`);
}

export function coincideConExclusion(noticia: Pick<NoticiaCruda, 'titulo' | 'extracto'>): boolean {
  const texto = textoComparable(noticia);
  return EXCLUSIONES.some((termino) => texto.includes(sinAcentos(termino)));
}

export function esRelevante(noticia: Pick<NoticiaCruda, 'titulo' | 'extracto'>): boolean {
  const texto = textoComparable(noticia);
  return terminosDeRelevancia().some((termino) => texto.includes(sinAcentos(termino)));
}

function hostDe(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

function fuentePorHost(host: string): string | null {
  const limpio = host.replace(/^www\./, '');
  for (const [dominio, fuente] of Object.entries(HOSTS_REDES)) {
    if (limpio === dominio || limpio.endsWith(`.${dominio}`)) {
      return fuente;
    }
  }
  return null;
}

function esRedirectDeGrounding(url: string): boolean {
  const host = hostDe(url);
  return host === 'vertexaisearch.cloud.google.com' || host.endsWith('.vertexaisearch.cloud.google.com');
}

async function urlReal(uri: string): Promise<string | null> {
  let actual = uri.trim();
  if (!actual) {
    return null;
  }

  for (let salto = 0; salto < 5; salto += 1) {
    let parsed: URL;
    try {
      parsed = new URL(actual);
    } catch {
      return null;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const directa = fuentePorHost(parsed.hostname);
    if (directa) {
      return parsed.toString();
    }
    if (!esRedirectDeGrounding(parsed.toString())) {
      return null;
    }

    try {
      const response = await fetch(parsed.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
        headers: { 'User-Agent': 'MonitorPolitico/1.0' },
      });
      const location = response.headers.get('location');
      if (!location || response.status < 300 || response.status >= 400) {
        return null;
      }
      actual = new URL(location, parsed).toString();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`No se pudo resolver el enlace de grounding: ${message}`);
      return null;
    }
  }

  return null;
}

function esFirmaDeRomo(texto: string): boolean {
  const normalizado = sinAcentos(texto);
  return (
    /(?:por|firma|columna(?:\s+de)?|opinion(?:\s+de)?)\s+victor\s+hugo\s+romo(?:\s+de\s+vivar)?/.test(
      normalizado
    ) || /victor\s+hugo\s+romo(?:\s+de\s+vivar)?\s*[|–—-]\s*(?:columna|opinion)/.test(normalizado)
  );
}

function handlePropio(red: 'Instagram' | 'X'): string | null {
  const perfil = PERFILES_SOCIALES.find((item) => item.propio && item.red === red);
  return perfil ? perfil.nombre.replace(/^@/, '').toLowerCase() : null;
}

function esPerfilPropio(noticia: NoticiaCruda): boolean {
  const host = hostDe(noticia.url);
  const red = fuentePorHost(host);
  const path = (() => {
    try {
      return decodeURIComponent(new URL(noticia.url).pathname).toLowerCase();
    } catch {
      return '';
    }
  })();

  if (red === 'Instagram') {
    const handle = handlePropio('Instagram');
    return Boolean(handle && path.split('/').filter(Boolean)[0] === handle);
  }
  if (red === 'X') {
    const handle = handlePropio('X');
    return Boolean(handle && path.split('/').filter(Boolean)[0] === handle);
  }
  if (red === 'Facebook') {
    const titulo = sinAcentos(noticia.titulo);
    const pagina = sinAcentos('Víctor Hugo Romo de Vivar');
    if (titulo.startsWith(pagina)) {
      return true;
    }
    const slug = path.replace(/[^a-z0-9]+/g, '');
    return slug.includes('victorhugoromo');
  }
  return false;
}

function esColumnaPropia(noticia: NoticiaCruda): boolean {
  const medio = SOURCES.find(
    (source) => source.columnaPropia && (noticia.fuente === source.nombre || hostDe(noticia.url).endsWith(source.dominio))
  );
  if (!medio) {
    return false;
  }
  return esFirmaDeRomo(`${noticia.titulo}\n${noticia.extracto}`);
}

export function etiquetarContenidoPropio(noticia: NoticiaCruda): NoticiaCruda {
  if (noticia.fuente.endsWith(ETIQUETA_PROPIA)) {
    return noticia;
  }
  if (!esPerfilPropio(noticia) && !esColumnaPropia(noticia)) {
    return noticia;
  }
  return { ...noticia, fuente: `${noticia.fuente}${ETIQUETA_PROPIA}` };
}

function consultasIndexadas(): { consulta: string }[] {
  const paginasFacebook = PERFILES_SOCIALES.filter((perfil) => perfil.red === 'Facebook' && !perfil.propio)
    .map((perfil) => `"${perfil.nombre}"`)
    .join(' OR ');
  const instagramPropio = handlePropio('Instagram') ?? 'romocontigo';
  const instagramTercero =
    PERFILES_SOCIALES.find((perfil) => perfil.red === 'Instagram' && !perfil.propio)?.nombre.replace(/^@/, '') ??
    'gpmorena_cdmex';
  const xPropio = `@${handlePropio('X') ?? 'vromog'}`;

  return [
    {
      consulta: `site:facebook.com ("Víctor Hugo Romo" OR "Romo de Vivar" OR ${paginasFacebook})`,
    },
    {
      consulta: `site:instagram.com ("${instagramPropio}" OR "${instagramTercero}" "Víctor Hugo Romo")`,
    },
    {
      consulta: `site:x.com ("${xPropio}" OR "Víctor Hugo Romo")`,
    },
    {
      consulta: 'site:tecdmx.org.mx ("Víctor Hugo Romo")',
    },
  ];
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('Falta GEMINI_API_KEY.');
  }
  return new GoogleGenAI({ apiKey });
}

function extractosPorIndice(metadata: GroundingMetadata | undefined): Map<number, string> {
  const textos = new Map<number, string[]>();
  for (const support of metadata?.groundingSupports ?? []) {
    const texto = support.segment?.text?.trim();
    if (!texto) {
      continue;
    }
    for (const indice of support.groundingChunkIndices ?? []) {
      const lista = textos.get(indice) ?? [];
      lista.push(texto);
      textos.set(indice, lista);
    }
  }
  return new Map([...textos.entries()].map(([indice, partes]) => [indice, partes.join(' ')]));
}

async function mencionesDeConsulta(consulta: string): Promise<NoticiaCruda[]> {
  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: [
      'Busca menciones públicas recientes con Google Search.',
      'No inventes enlaces ni resultados. Si no hay coincidencias, responde: sin resultados.',
      `Consulta exacta: ${consulta}`,
    ].join('\n'),
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0,
    },
  });

  const metadata = response.candidates?.[0]?.groundingMetadata;
  const extractos = extractosPorIndice(metadata);
  const menciones: NoticiaCruda[] = [];

  for (const [indice, chunk] of (metadata?.groundingChunks ?? []).entries()) {
    const uri = chunk.web?.uri?.trim();
    const titulo = stripHtml(chunk.web?.title ?? '');
    if (!uri || !titulo) {
      continue;
    }
    const url = await urlReal(uri);
    if (!url) {
      continue;
    }
    const fuente = fuentePorHost(hostDe(url));
    if (!fuente) {
      continue;
    }
    menciones.push({
      url,
      titulo,
      fuente,
      fecha_publicacion: new Date().toISOString(),
      extracto: stripHtml(extractos.get(indice) || titulo),
    });
  }

  return menciones;
}

export async function buscarMencionesIndexadas(): Promise<NoticiaCruda[]> {
  const settled = await Promise.allSettled(
    consultasIndexadas().map((busqueda) => mencionesDeConsulta(busqueda.consulta))
  );
  const menciones: NoticiaCruda[] = [];

  settled.forEach((result, index) => {
    if (result.status === 'rejected') {
      const message = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.error(`No se pudo buscar menciones indexadas (${index + 1}): ${message}`);
      return;
    }
    menciones.push(...result.value);
  });

  return menciones;
}

function normalizeItem(item: Parser.Item, fuente: string): NoticiaCruda | null {
  const rawUrl = item.link?.trim() || (item.guid?.startsWith('http') ? item.guid.trim() : '');
  const titulo = stripHtml(item.title ?? '');
  if (!rawUrl || !titulo) {
    return null;
  }

  const extracto = stripHtml(item.contentSnippet || item.summary || item.content || '');

  return {
    url: rawUrl,
    titulo,
    fuente,
    fecha_publicacion: toIso(item.isoDate || item.pubDate),
    extracto,
  };
}

async function fetchSource(source: SourceConfig): Promise<NoticiaCruda[]> {
  if (source.tipo === 'scrape') {
    console.warn(`Fuente ${source.nombre}: el tipo scrape todavía no tiene lector.`);
    return [];
  }

  if (source.tipo === 'rss') {
    const feedUrl = source.rssUrl?.trim();
    if (!feedUrl) {
      throw new Error(`La fuente ${source.nombre} no tiene rssUrl.`);
    }
    const feed = await parser.parseURL(feedUrl);
    return feed.items
      .map((item) => normalizeItem(item, source.nombre))
      .filter((item): item is NoticiaCruda => item !== null);
  }

  const consultas = consultasGoogleNews(source.dominio);
  const noticias: NoticiaCruda[] = [];
  for (const feedUrl of consultas) {
    try {
      const feed = await parser.parseURL(feedUrl);
      noticias.push(
        ...feed.items
          .map((item) => normalizeItem(item, source.nombre))
          .filter((item): item is NoticiaCruda => item !== null)
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`No se pudo leer ${source.nombre} con palabras clave: ${message}`);
    }
  }
  return noticias;
}

function prepararNoticias(entradas: NoticiaCruda[]): NoticiaCruda[] {
  const seen = new Set<string>();
  const noticias: NoticiaCruda[] = [];

  let irrelevantes = 0;
  for (const entrada of entradas) {
    if (!entrada.url || seen.has(entrada.url) || coincideConExclusion(entrada)) {
      continue;
    }
    if (!esRelevante(entrada)) {
      irrelevantes += 1;
      continue;
    }
    seen.add(entrada.url);
    noticias.push(etiquetarContenidoPropio(entrada));
  }
  if (irrelevantes > 0) {
    console.info(`Se descartaron ${irrelevantes} notas sin palabras clave del monitor.`);
  }

  return noticias.sort((a, b) => b.fecha_publicacion.localeCompare(a.fecha_publicacion));
}

export async function recolectarNoticias(): Promise<NoticiaCruda[]> {
  const [settled, indexadas] = await Promise.all([
    Promise.allSettled(SOURCES.map((source) => fetchSource(source))),
    buscarMencionesIndexadas().catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`La búsqueda indexada no estuvo disponible: ${message}`);
      return [] as NoticiaCruda[];
    }),
  ]);

  const crudas: NoticiaCruda[] = [...indexadas];
  settled.forEach((result, index) => {
    const source = SOURCES[index];
    if (result.status === 'rejected') {
      const message = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.error(`No se pudo leer ${source?.nombre ?? 'una fuente'}: ${message}`);
      return;
    }
    crudas.push(...result.value);
  });

  return prepararNoticias(crudas);
}
