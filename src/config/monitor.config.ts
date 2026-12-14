export interface ProfileConfig {
  nombre: string;
  cargo: string;
  titulo: string;
  actoresContexto: string[];
}

export interface KeywordConfig {
  principales: string[];
  secundarias: string[];
}

export type SourceTipo = 'google_news_site' | 'rss' | 'scrape';
export type PrioridadFuente = 'alta' | 'seguimiento' | 'oficial';

export interface SourceConfig {
  id: string;
  nombre: string;
  tipo: SourceTipo;
  dominio: string;
  prioridad: PrioridadFuente;
  rssUrl?: string;
  /** Columnas firmadas por el perfil en este medio se marcan como contenido propio. */
  columnaPropia?: boolean;
}

export type RedSocial = 'Facebook' | 'Instagram' | 'X';

export interface PerfilSocial {
  red: RedSocial;
  nombre: string;
  propio: boolean;
}

export const PROFILE_CONFIG: ProfileConfig = {
  nombre: 'Víctor Hugo Romo de Vivar',
  cargo: 'Diputado Local · Distrito 5 (Morena) · Miguel Hidalgo / Azcapotzalco',
  titulo: 'Monitor Político · Víctor Hugo Romo de Vivar',
  actoresContexto: ['Mauricio Tabe', 'Cecilia Vadillo', 'Ulises Labrador', 'Clara Brugada'],
};

export const PALABRAS_PERSONALES = [
  'Víctor Hugo Romo',
  'Romo de Vivar',
  'Víctor Hugo Romo de Vivar',
  'Romo Guerra',
  'Víctor Romo',
  'diputado Romo',
  'Víctor Hugo Romo Miguel Hidalgo',
  'Víctor Hugo Romo Morena',
  '@vromog',
  'romocontigo',
];

export const PALABRAS_CAMPANA = [
  'candidatura Morena Miguel Hidalgo',
  'alcaldía Miguel Hidalgo 2027',
  'elecciones CDMX 2027',
  'encuesta Miguel Hidalgo Morena',
  'Romo candidato Miguel Hidalgo',
];

export const PALABRAS_CIUDAD = [
  'seguridad Miguel Hidalgo',
  'agua Miguel Hidalgo',
  'desarrollo inmobiliario Miguel Hidalgo',
  'Polanco obra irregular',
  'empleo Miguel Hidalgo',
  'Azcapotzalco distrito 5',
  'baches Miguel Hidalgo',
  'comercio ambulante Miguel Hidalgo',
];

export const PALABRAS_POLITICA = [
  'Congreso CDMX Morena',
  'bancada Morena Congreso CDMX',
  'Mauricio Tabe',
  'Cecilia Vadillo',
  'Ulises Labrador',
  'Clara Brugada Miguel Hidalgo',
  'alcaldía Miguel Hidalgo PAN',
];

export const CRITICAS = [
  'escándalo',
  'acusación',
  'denuncia',
  'investigado',
  'señalado',
  'corrupto',
  'corrupción',
  'fraude',
  'mentira',
  'nepotismo',
  'acusado',
  'imputado',
  'sentencia',
  'medida cautelar',
  'TECDMX',
  'violencia política',
  'Moliere 88',
  'inmobiliario',
];

export const POSITIVAS = [
  'propuesta',
  'logro',
  'apoyo',
  'respaldo',
  'reconocimiento',
  'acuerdo',
  'iniciativa',
  'proyecto',
  'beneficio',
  'éxito',
  'ganó',
  'ganará',
  'liderazgo',
  'informe',
  'aprobó',
  'lidera',
];

export const EXCLUSIONES = [
  'Alfonso Romo',
  'Tony Romo',
  'Víctor Hugo Lobo',
  'Víctor Hugo Romero',
];

/** Términos que deben disparar alerta de Telegram, además del criterio del modelo. */
export const ALERTAS_PRIORITARIAS = [
  'TECDMX',
  'sentencia',
  'medida cautelar',
  'Moliere 88',
  'corrupción',
  'corrupto',
  'violencia política',
];

export const KEYWORDS: KeywordConfig = {
  principales: PALABRAS_PERSONALES,
  secundarias: [],
};

export const PERFILES_SOCIALES: PerfilSocial[] = [
  { red: 'Facebook', nombre: 'Víctor Hugo Romo de Vivar', propio: true },
  { red: 'Instagram', nombre: '@romocontigo', propio: true },
  { red: 'X', nombre: '@vromog', propio: true },
  { red: 'Facebook', nombre: 'César Mauricio Garrido López', propio: false },
  { red: 'Instagram', nombre: '@gpmorena_cdmex', propio: false },
  { red: 'Facebook', nombre: 'La Cuarta Fuerza', propio: false },
  { red: 'Facebook', nombre: 'Roberto Castillo', propio: false },
];

export const SOURCES: SourceConfig[] = [
  {
    id: 'la-cronica',
    nombre: 'La Crónica de Hoy',
    tipo: 'google_news_site',
    dominio: 'cronica.com.mx',
    prioridad: 'alta',
    columnaPropia: true,
  },
  {
    id: 'excelsior',
    nombre: 'Excélsior',
    tipo: 'google_news_site',
    dominio: 'excelsior.com.mx',
    prioridad: 'alta',
  },
  {
    id: 'el-universal',
    nombre: 'El Universal',
    tipo: 'google_news_site',
    dominio: 'eluniversal.com.mx',
    prioridad: 'alta',
  },
  {
    id: 'lpo',
    nombre: 'La Política Online',
    tipo: 'google_news_site',
    dominio: 'lapoliticaonline.com',
    prioridad: 'alta',
  },
  {
    id: 'publimetro',
    nombre: 'Publimetro',
    tipo: 'google_news_site',
    dominio: 'publimetro.com.mx',
    prioridad: 'seguimiento',
  },
  {
    id: 'la-razon',
    nombre: 'La Razón',
    tipo: 'google_news_site',
    dominio: 'razon.com.mx',
    prioridad: 'seguimiento',
  },
  {
    id: 'quadratin',
    nombre: 'Quadratín México',
    tipo: 'google_news_site',
    dominio: 'mexico.quadratin.com.mx',
    prioridad: 'seguimiento',
  },
  {
    id: 'expansion-politica',
    nombre: 'Expansión Política',
    tipo: 'google_news_site',
    dominio: 'politica.expansion.mx',
    prioridad: 'seguimiento',
  },
  {
    id: 'la-jornada',
    nombre: 'La Jornada',
    tipo: 'google_news_site',
    dominio: 'jornada.com.mx',
    prioridad: 'seguimiento',
  },
  {
    id: 'congreso-cdmx',
    nombre: 'Congreso CDMX',
    tipo: 'google_news_site',
    dominio: 'congresocdmx.gob.mx',
    prioridad: 'oficial',
  },
  {
    id: 'tecdmx',
    nombre: 'TECDMX',
    tipo: 'google_news_site',
    dominio: 'tecdmx.org.mx',
    prioridad: 'oficial',
  },
];

const REDES_INDEXADAS = ['Facebook', 'Instagram', 'X'] as const;

/** Medios configurados más las redes que entran por búsqueda indexada. */
export function fuentesVisibles(): string[] {
  const nombres = SOURCES.map((source) => source.nombre);
  for (const red of REDES_INDEXADAS) {
    if (!nombres.includes(red)) {
      nombres.push(red);
    }
  }
  return nombres;
}
