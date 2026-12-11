import Parser from 'rss-parser';
import { KEYWORDS, SOURCES, type SourceConfig } from '../config/monitor.config';

export interface NoticiaCruda {
  url: string;
  titulo: string;
  fuente: string;
  fecha_publicacion: string;
  extracto: string;
}

const parser = new Parser({
  timeout: 15000,
  headers: {
    Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
    'User-Agent': 'MonitorPolitico/1.0',
  },
});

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

function keywordClause(): string {
  const terms = [...KEYWORDS.principales, ...KEYWORDS.secundarias]
    .map((term) => term.trim())
    .filter(Boolean)
    .map((term) => (/\s/.test(term) ? `"${term}"` : term));

  return terms.length > 0 ? `(${terms.join(' OR ')})` : '';
}

function googleNewsUrl(dominio: string): string {
  const keywords = keywordClause();
  const q = keywords ? `site:${dominio} ${keywords}` : `site:${dominio}`;
  const params = new URLSearchParams({
    q,
    hl: 'es-419',
    gl: 'MX',
    ceid: 'MX:es-419',
  });
  return `https://news.google.com/rss/search?${params.toString()}`;
}

function normalizeItem(
  item: Parser.Item,
  fuente: string
): NoticiaCruda | null {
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

  const feedUrl = source.tipo === 'rss' ? source.rssUrl?.trim() : googleNewsUrl(source.dominio);
  if (!feedUrl) {
    throw new Error(`La fuente ${source.nombre} no tiene rssUrl.`);
  }

  const feed = await parser.parseURL(feedUrl);
  return feed.items
    .map((item) => normalizeItem(item, source.nombre))
    .filter((item): item is NoticiaCruda => item !== null);
}

export async function recolectarNoticias(): Promise<NoticiaCruda[]> {
  const settled = await Promise.allSettled(SOURCES.map((source) => fetchSource(source)));
  const noticias: NoticiaCruda[] = [];
  const seen = new Set<string>();

  settled.forEach((result, index) => {
    const source = SOURCES[index];
    if (result.status === 'rejected') {
      const message = result.reason instanceof Error ? result.reason.message : String(result.reason);
      console.error(`No se pudo leer ${source?.nombre ?? 'una fuente'}: ${message}`);
      return;
    }

    for (const noticia of result.value) {
      if (seen.has(noticia.url)) {
        continue;
      }
      seen.add(noticia.url);
      noticias.push(noticia);
    }
  });

  return noticias.sort((a, b) => b.fecha_publicacion.localeCompare(a.fecha_publicacion));
}
