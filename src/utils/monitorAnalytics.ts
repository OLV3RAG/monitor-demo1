import { CATEGORIAS_DISPONIBLES, FUENTES_DISPONIBLES } from '../data/mockNoticias';
import type {
  CategoriaDistribucion,
  CategoriaNoticia,
  FiltroActivo,
  FuenteNoticia,
  FuenteStats,
  KpiMetrics,
  Noticia,
  SentimientoStats,
} from '../types';

export const FILTRO_INICIAL: FiltroActivo = {
  busqueda: '',
  rapido: 'todas',
  fuente: 'todas',
  categoria: 'todas',
  sentimiento: 'todos',
};

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function sortNoticiasRecientes(noticias: Noticia[]): Noticia[] {
  return [...noticias].sort((a, b) => a.haceHoras - b.haceHoras);
}

export function filterNoticias(noticias: Noticia[], filtro: FiltroActivo): Noticia[] {
  const query = normalizeText(filtro.busqueda);

  const filtered = noticias.filter((noticia) => {
    if (filtro.rapido === 'menciones' && !noticia.mencionDirecta) {
      return false;
    }
    if (filtro.rapido === 'hoy' && noticia.haceHoras > 24) {
      return false;
    }
    if (filtro.rapido === 'recientes' && noticia.haceHoras > 72) {
      return false;
    }
    if (filtro.rapido === 'alertas' && !noticia.es_alerta) {
      return false;
    }

    if (
      filtro.fuente !== 'todas' &&
      noticia.fuente !== filtro.fuente &&
      !noticia.fuente.startsWith(`${filtro.fuente} ·`)
    ) {
      return false;
    }

    if (filtro.categoria !== 'todas' && noticia.categoria !== filtro.categoria) {
      return false;
    }

    if (filtro.sentimiento !== 'todos' && noticia.sentimiento !== filtro.sentimiento) {
      return false;
    }

    if (query.length > 0) {
      const searchable = normalizeText(
        [
          noticia.titular,
          noticia.extracto,
          noticia.fuente,
          noticia.categoria,
          ...noticia.palabrasClave,
          noticia.motivoAlerta ?? '',
        ].join(' ')
      );
      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });

  return sortNoticiasRecientes(filtered);
}

export function computeKpis(noticias: Noticia[]): KpiMetrics {
  const uniqueSources = new Set(noticias.map((n) => n.fuente));

  return {
    total: noticias.length,
    mencionesDirectas: noticias.filter((n) => n.mencionDirecta).length,
    hoy: noticias.filter((n) => n.haceHoras <= 24).length,
    recientes: noticias.filter((n) => n.haceHoras <= 72).length,
    alertas: noticias.filter((n) => n.es_alerta).length,
    fuentesActivas: uniqueSources.size,
  };
}

/**
 * Computes exact integer percentages that sum to 100 using the largest remainder method.
 */
export function computeSentimientoStats(noticias: Noticia[]): SentimientoStats {
  const total = noticias.length;
  const posCount = noticias.filter((n) => n.sentimiento === 'positivo').length;
  const neuCount = noticias.filter((n) => n.sentimiento === 'neutral').length;
  const negCount = noticias.filter((n) => n.sentimiento === 'negativo').length;

  if (total === 0) {
    return {
      positivo: { count: 0, pct: 0 },
      neutral: { count: 0, pct: 0 },
      negativo: { count: 0, pct: 0 },
      total: 0,
    };
  }

  const raw = [
    { key: 'positivo' as const, exact: (posCount / total) * 100 },
    { key: 'neutral' as const, exact: (neuCount / total) * 100 },
    { key: 'negativo' as const, exact: (negCount / total) * 100 },
  ];

  const floored = raw.map((item) => ({
    key: item.key,
    floor: Math.floor(item.exact),
    remainder: item.exact - Math.floor(item.exact),
  }));

  const remaining = 100 - floored.reduce((acc, item) => acc + item.floor, 0);
  const byRemainder = [...floored].sort((a, b) => b.remainder - a.remainder);

  for (let i = 0; i < remaining; i += 1) {
    byRemainder[i].floor += 1;
  }

  const pctMap = Object.fromEntries(byRemainder.map((item) => [item.key, item.floor])) as Record<
    'positivo' | 'neutral' | 'negativo',
    number
  >;

  return {
    positivo: { count: posCount, pct: pctMap.positivo },
    neutral: { count: neuCount, pct: pctMap.neutral },
    negativo: { count: negCount, pct: pctMap.negativo },
    total,
  };
}

export function computeCategoriaDistribucion(noticias: Noticia[]): CategoriaDistribucion[] {
  const total = noticias.length;
  const counts = new Map<CategoriaNoticia, number>();

  for (const cat of CATEGORIAS_DISPONIBLES) {
    counts.set(cat, 0);
  }
  for (const noticia of noticias) {
    counts.set(noticia.categoria, (counts.get(noticia.categoria) ?? 0) + 1);
  }

  return CATEGORIAS_DISPONIBLES.map((categoria) => {
    const count = counts.get(categoria) ?? 0;
    const pct = total === 0 ? 0 : Math.round((count / total) * 100);
    return { categoria, count, pct };
  }).sort((a, b) => b.count - a.count || a.categoria.localeCompare(b.categoria));
}

export function computeFuentesStats(noticias: Noticia[]): FuenteStats[] {
  const counts = new Map<FuenteNoticia, number>();
  for (const fuente of FUENTES_DISPONIBLES) {
    counts.set(fuente, 0);
  }
  for (const noticia of noticias) {
    counts.set(noticia.fuente, (counts.get(noticia.fuente) ?? 0) + 1);
  }

  return FUENTES_DISPONIBLES.map((fuente) => ({
    fuente,
    count: counts.get(fuente) ?? 0,
    enLinea: true,
  })).sort((a, b) => b.count - a.count || a.fuente.localeCompare(b.fuente));
}

export function hasActiveFilters(filtro: FiltroActivo): boolean {
  return (
    filtro.busqueda.trim().length > 0 ||
    filtro.rapido !== 'todas' ||
    filtro.fuente !== 'todas' ||
    filtro.categoria !== 'todas' ||
    filtro.sentimiento !== 'todos'
  );
}

const RAPIDO_LABELS: Record<FiltroActivo['rapido'], string> = {
  todas: 'Todas',
  menciones: 'Menciones Directas',
  hoy: 'Hoy (24 hrs)',
  recientes: 'Recientes (72 hrs)',
  alertas: 'Alertas Críticas',
};

const SENTIMIENTO_LABELS: Record<Exclude<FiltroActivo['sentimiento'], 'todos'>, string> = {
  positivo: 'Sentimiento Positivo',
  neutral: 'Sentimiento Neutral',
  negativo: 'Sentimiento Negativo',
};

export function describeActiveFilters(filtro: FiltroActivo): string[] {
  const labels: string[] = [];

  if (filtro.rapido !== 'todas') {
    labels.push(RAPIDO_LABELS[filtro.rapido]);
  }
  if (filtro.fuente !== 'todas') {
    labels.push(`Fuente: ${filtro.fuente}`);
  }
  if (filtro.categoria !== 'todas') {
    labels.push(`Categoría: ${filtro.categoria}`);
  }
  if (filtro.sentimiento !== 'todos') {
    labels.push(SENTIMIENTO_LABELS[filtro.sentimiento]);
  }
  if (filtro.busqueda.trim().length > 0) {
    labels.push(`Búsqueda: "${filtro.busqueda.trim()}"`);
  }

  return labels;
}

export function getAlertasCriticas(noticias: Noticia[]): Noticia[] {
  return sortNoticiasRecientes(noticias.filter((n) => n.es_alerta));
}
