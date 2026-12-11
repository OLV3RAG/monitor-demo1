export interface ProfileConfig {
  nombre: string;
  cargo: string;
  titulo: string;
}

export interface KeywordConfig {
  principales: string[];
  secundarias: string[];
}

export type SourceTipo = 'google_news_site' | 'rss' | 'scrape';

export interface SourceConfig {
  id: string;
  nombre: string;
  tipo: SourceTipo;
  dominio: string;
  rssUrl?: string;
}

export const PROFILE_CONFIG: ProfileConfig = {
  nombre: 'Alejandro Mendoza',
  cargo: 'Presidencia Municipal · Rumbo a 2026',
  titulo: 'Monitor Político · Alejandro Mendoza · 2026',
};

export const KEYWORDS: KeywordConfig = {
  principales: ['Alejandro Mendoza'],
  secundarias: ['Cabildo', 'obra pública', 'seguridad municipal', 'presupuesto'],
};

export const SOURCES: SourceConfig[] = [
  {
    id: 'el-heraldo',
    nombre: 'El Heraldo',
    tipo: 'google_news_site',
    dominio: 'elheraldo.example',
  },
  {
    id: 'el-diario',
    nombre: 'El Diario',
    tipo: 'rss',
    dominio: 'eldiario.example',
    rssUrl: 'https://eldiario.example/rss',
  },
  {
    id: 'norte-digital',
    nombre: 'Norte Digital',
    tipo: 'scrape',
    dominio: 'nortedigital.example',
  },
  {
    id: 'omnia',
    nombre: 'Omnia',
    tipo: 'rss',
    dominio: 'omnia.example',
    rssUrl: 'https://omnia.example/feed',
  },
];
