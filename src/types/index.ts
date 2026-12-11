export type Sentimiento = 'positivo' | 'neutral' | 'negativo';

export type NivelUrgencia = 'ALTA' | 'CRÍTICA';

export type CategoriaNoticia =
  | 'Obra Pública'
  | 'Seguridad'
  | 'Política Local'
  | 'Economía'
  | 'Gestión Social'
  | 'General';

export type FuenteNoticia =
  | 'El Heraldo'
  | 'El Diario'
  | 'Norte Digital'
  | 'Omnia'
  | 'Tiempo'
  | 'Google News';

export type FiltroRapido = 'todas' | 'menciones' | 'hoy' | 'recientes' | 'alertas';

export interface FiltroActivo {
  busqueda: string;
  rapido: FiltroRapido;
  fuente: FuenteNoticia | 'todas';
  categoria: CategoriaNoticia | 'todas';
  sentimiento: Sentimiento | 'todos';
}

export interface AnalisisIA {
  resumen: string;
  impactoReputacional: 'Alto' | 'Moderado' | 'Bajo';
  alcanceEstimado: string;
  audienciaClave: string;
  recomendacionTactica: string;
  entidadesDetectadas: string[];
}

export interface Noticia {
  id: string;
  titular: string;
  extracto: string;
  fuente: FuenteNoticia;
  categoria: CategoriaNoticia;
  fechaISO: string;
  haceHoras: number;
  tiempoRelativo: string;
  sentimiento: Sentimiento;
  mencionDirecta: boolean;
  es_alerta: boolean;
  urgencia?: NivelUrgencia;
  motivoAlerta?: string;
  enviadoTelegram?: boolean;
  palabrasClave: string[];
  url: string;
  analisisIA: AnalisisIA;
}

export interface ResumenEjecutivo {
  panoramaGeneral: string;
  puntosClave: string[];
  recomendacionComunicacion: string;
  fechaCorte: string;
}

export interface PerfilMonitoreado {
  nombre: string;
  cargo: string;
  ciclo: string;
  frecuenciaActualizacion: string;
}

export interface KpiMetrics {
  total: number;
  mencionesDirectas: number;
  hoy: number;
  recientes: number;
  alertas: number;
  fuentesActivas: number;
}

export interface SentimientoStats {
  positivo: { count: number; pct: number };
  neutral: { count: number; pct: number };
  negativo: { count: number; pct: number };
  total: number;
}

export interface CategoriaDistribucion {
  categoria: CategoriaNoticia;
  count: number;
  pct: number;
}

export interface FuenteStats {
  fuente: FuenteNoticia;
  count: number;
  enLinea: boolean;
}
