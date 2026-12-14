import type {
  CategoriaNoticia,
  FuenteNoticia,
  Noticia,
  PerfilMonitoreado,
  ResumenEjecutivo,
} from '../types';

export const PERFIL_MONITOREADO: PerfilMonitoreado = {
  nombre: 'Víctor Hugo Romo de Vivar',
  cargo: 'Diputado Local · Distrito 5 (Morena) · Miguel Hidalgo / Azcapotzalco',
  ciclo: '2026',
  frecuenciaActualizacion: 'Actualización automática cada 20 minutos',
};

export const FUENTES_DISPONIBLES: FuenteNoticia[] = [
  'El Heraldo',
  'El Diario',
  'Norte Digital',
  'Omnia',
  'Tiempo',
  'Google News',
];

export const CATEGORIAS_DISPONIBLES: CategoriaNoticia[] = [
  'Obra Pública',
  'Seguridad',
  'Política Local',
  'Economía',
  'Gestión Social',
  'General',
];

export const RESUMEN_EJECUTIVO_MOCK: ResumenEjecutivo = {
  panoramaGeneral:
    'La conversación mediática de las últimas 24 horas mantiene un balance mayoritariamente favorable (50% positivo) impulsado por el arranque del distribuidor vial Norte y cifras récord de inversión industrial. No obstante, tres focos de tensión en movilidad, seguridad nocturna y licitaciones requieren respuesta coordinada antes del cierre editorial.',
  puntosClave: [
    'Presión coordinada en tres portales por presunto sobrecosto en luminarias LED y retrasos en bacheo de la zona sur; alto potencial de réplica en radio matutina.',
    'Alta tracción orgánica de la entrega de 42 nuevas patrullas con cámaras corporales y la expansión del programa de becas universitarias.',
    'Oportunidad narrativa abierta: cámaras empresariales respaldan públicamente la simplificación de permisos municipales para nuevas naves industriales.',
  ],
  recomendacionComunicacion:
    'Publicar hoy antes de las 18:00 hrs una ficha técnica abierta con el desglose auditado del contrato de luminarias y cronograma de obra sur.',
  fechaCorte: '10 Dic 2026 · 14:00 hrs',
};

export const MOCK_NOTICIAS: Noticia[] = [
  {
    id: 'not-001',
    titular:
      'Regidores de oposición exigen auditoría urgente por presunto sobrecosto en licitación de luminarias LED',
    extracto:
      'Integrantes del Cabildo solicitaron ante la Sindicatura revisar el fallo de 84 millones de pesos adjudicado la semana pasada; señalaron directamente a la administración de Víctor Hugo Romo de Vivar por falta de anexos técnicos públicos.',
    fuente: 'El Diario',
    categoria: 'Política Local',
    fechaISO: '2026-12-10T13:42:00-07:00',
    haceHoras: 0.3,
    tiempoRelativo: 'Hace 18 min',
    sentimiento: 'negativo',
    mencionDirecta: true,
    es_alerta: true,
    urgencia: 'CRÍTICA',
    motivoAlerta:
      'Acusación directa de sobrecosto con tracción acelerada en redacciones locales y mención explícita en portada digital.',
    enviadoTelegram: true,
    palabrasClave: ['Licitación LED', 'Cabildo', 'Auditoría', 'Sindicatura'],
    url: 'https://eldiario.mx/local/auditoria-licitacion-luminarias-led-2026',
    analisisIA: {
      resumen:
        'Nota de alto riesgo reputacional originada en rueda de prensa de la bancada opositora. Cuestiona transparencia financiera y utiliza cifras comparativas sin validación técnica oficial, lo que puede escalar a noticieros vespertinos.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '48,500 lectores estimados (24h)',
      audienciaClave: 'Líderes de opinión, empresarios locales y círculos políticos',
      recomendacionTactica:
        'Emitir postura técnica desde Tesorería y Oficialía Mayor en menos de 2 horas con acceso público al dictamen de costos y ahorro energético proyectado.',
      entidadesDetectadas: ['Víctor Hugo Romo de Vivar', 'Cabildo Municipal', 'Sindicatura'],
    },
  },
  {
    id: 'not-002',
    titular:
      'Arranca Víctor Hugo Romo de Vivar pavimentación hidráulica en corredor industrial norte con inversión de 145 mdp',
    extracto:
      'Con la presencia de directivos de parques industriales y vecinos del sector, el alcalde encabezó el banderazo de rehabilitación de 6.8 kilómetros de concreto hidráulico que beneficiarán a más de 32 mil traslados diarios.',
    fuente: 'El Heraldo',
    categoria: 'Obra Pública',
    fechaISO: '2026-12-10T13:25:00-07:00',
    haceHoras: 0.6,
    tiempoRelativo: 'Hace 35 min',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Concreto hidráulico', 'Corredor Norte', 'Inversión pública'],
    url: 'https://elheraldo.mx/local/arranca-pavimentacion-corredor-norte-2026',
    analisisIA: {
      resumen:
        'Cobertura institucional favorable con enfoque en impacto económico y mejora directa a la movilidad laboral. Incluye declaraciones positivas de la asociación de maquiladoras.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '36,200 lectores estimados (24h)',
      audienciaClave: 'Sector industrial, trabajadores de zona norte y ciudadanía general',
      recomendacionTactica:
        'Amplificar fragmento audiovisual con testimonios de operadores de transporte y publicar mapa de rutas alternas.',
      entidadesDetectadas: ['Víctor Hugo Romo de Vivar', 'Asociación de Parques Industriales'],
    },
  },
  {
    id: 'not-003',
    titular:
      'Vecinos del sur bloquean avenida principal por retrasos de tres semanas en colector pluvial',
    extracto:
      'Comerciantes y residentes cerraron ambos sentidos durante la hora pico matutina denunciando polvo, cortes intermitentes de agua y ausencia de señalización vial en la obra contratada por el municipio.',
    fuente: 'Norte Digital',
    categoria: 'Obra Pública',
    fechaISO: '2026-12-10T12:30:00-07:00',
    haceHoras: 1.5,
    tiempoRelativo: 'Hace 1 hr',
    sentimiento: 'negativo',
    mencionDirecta: true,
    es_alerta: true,
    urgencia: 'CRÍTICA',
    motivoAlerta:
      'Protesta vecinal activa con afectación vial en vivo y videos virales reclamando atención directa del despacho municipal.',
    enviadoTelegram: true,
    palabrasClave: ['Bloqueo vial', 'Zona Sur', 'Colector pluvial', 'Comerciantes'],
    url: 'https://nortedigital.mx/local/vecinos-sur-bloquean-avenida-colector-2026',
    analisisIA: {
      resumen:
        'Conflicto social focalizado con alto impacto emocional por afectación a comercios y tráfico matutino. Las transmisiones en vivo multiplican percepción de abandono operativo.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '54,000 visualizaciones combinadas',
      audienciaClave: 'Habitantes de colonias del sur, automovilistas y pequeños comerciantes',
      recomendacionTactica:
        'Desplegar mesa de diálogo inmediata en sitio con Obras Públicas, comprometer horario nocturno de maquinaria y anunciar fecha firme de reapertura.',
      entidadesDetectadas: ['Dirección de Obras Públicas', 'Víctor Hugo Romo de Vivar', 'Zona Sur'],
    },
  },
  {
    id: 'not-004',
    titular:
      'Reportan repunte de robos a comercio en corredor gastronómico durante fin de semana',
    extracto:
      'La cámara restaurantera local contabilizó siete incidentes en cuatro noches consecutivas y pidió reforzar los rondines preventivos de la policía municipal antes de la temporada decembrina.',
    fuente: 'Tiempo',
    categoria: 'Seguridad',
    fechaISO: '2026-12-10T10:50:00-07:00',
    haceHoras: 3.2,
    tiempoRelativo: 'Hace 3 hrs',
    sentimiento: 'negativo',
    mencionDirecta: false,
    es_alerta: true,
    urgencia: 'ALTA',
    motivoAlerta:
      'Señalamiento de cámara empresarial sobre incidencia delictiva comercial en víspera de temporada alta.',
    enviadoTelegram: true,
    palabrasClave: ['Robo a comercio', 'Corredor gastronómico', 'Rondines', 'Canirac'],
    url: 'https://tiempo.com.mx/seguridad/repunte-robos-corredor-gastronomico-2026',
    analisisIA: {
      resumen:
        'Aunque no cita directamente al perfil en el titular, la nota coloca presión sobre la estrategia preventiva de seguridad municipal y puede escalar si otros gremios se suman al reclamo.',
      impactoReputacional: 'Moderado',
      alcanceEstimado: '29,400 lectores estimados (24h)',
      audienciaClave: 'Gremio restaurantero, consumidores nocturnos y empresarios',
      recomendacionTactica:
        'Anunciar operativo conjunto "Navidad Segura" hoy con la comisaría y convocar reunión directa con la directiva restaurantera.',
      entidadesDetectadas: ['Policía Municipal', 'Cámara Restaurantera'],
    },
  },
  {
    id: 'not-005',
    titular:
      'Entrega municipio 42 patrullas híbridas con cámaras corporales conectadas al centro de mando',
    extracto:
      'La nueva flotilla incorpora lectura automática de placas y transmisión en tiempo real hacia la plataforma de monitoreo urbano, fortaleciendo la vigilancia en cuatro distritos prioritarios.',
    fuente: 'Omnia',
    categoria: 'Seguridad',
    fechaISO: '2026-12-10T08:30:00-07:00',
    haceHoras: 5.5,
    tiempoRelativo: 'Hace 5 hrs',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Patrullas híbridas', 'Cámaras corporales', 'Centro de mando'],
    url: 'https://omnia.com.mx/seguridad/entrega-42-patrullas-hibridas-2026',
    analisisIA: {
      resumen:
        'Nota muy positiva que posiciona modernización tecnológica y rendición de cuentas policial. Sirve como contrapeso narrativo directo frente a críticas coyunturales de seguridad.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '31,800 lectores estimados (24h)',
      audienciaClave: 'Ciudadanía urbana, comités vecinales y medios estatales',
      recomendacionTactica:
        'Vincular la asignación de 8 de estas nuevas unidades al operativo preventivo del corredor gastronómico.',
      entidadesDetectadas: ['Víctor Hugo Romo de Vivar', 'Dirección de Seguridad Pública'],
    },
  },
  {
    id: 'not-006',
    titular:
      'Aprueba Cabildo presupuesto de egresos 2027 sin incremento a tasas del impuesto predial',
    extracto:
      'Con votación mayoritaria en sesión ordinaria, el cuerpo edilicio avaló el proyecto financiero presentado por Víctor Hugo Romo de Vivar que prioriza infraestructura vial, agua y programas de apoyo escolar.',
    fuente: 'El Heraldo',
    categoria: 'Política Local',
    fechaISO: '2026-12-10T06:00:00-07:00',
    haceHoras: 8.0,
    tiempoRelativo: 'Hace 8 hrs',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Presupuesto 2027', 'Predial', 'Cabildo', 'Finanzas sanas'],
    url: 'https://elheraldo.mx/politica/aprueba-cabildo-presupuesto-2027-sin-alza',
    analisisIA: {
      resumen:
        'Logro legislativo municipal que refuerza gobernabilidad y alivio fiscal para familias. Proyecta estabilidad institucional ante calificadoras y cámaras.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '41,000 lectores estimados (24h)',
      audienciaClave: 'Contribuyentes, analistas políticos y sector inmobiliario',
      recomendacionTactica:
        'Destacar en gráficos simples los tres rubros con mayor crecimiento presupuestal y mantener mensaje de cero nuevos impuestos.',
      entidadesDetectadas: ['Víctor Hugo Romo de Vivar', 'Ayuntamiento', 'Tesorería Municipal'],
    },
  },
  {
    id: 'not-007',
    titular:
      'Consejo Coordinador Empresarial celebra reducción a 72 horas en licencias de funcionamiento digital',
    extracto:
      'Representantes del sector productivo destacaron que la ventanilla única impulsada por el municipio eliminó 14 trámites presenciales y agilizó la apertura de 190 pequeñas empresas este trimestre.',
    fuente: 'Google News',
    categoria: 'Economía',
    fechaISO: '2026-12-10T00:00:00-07:00',
    haceHoras: 14.0,
    tiempoRelativo: 'Hace 14 hrs',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Ventanilla única', 'PyMEs', 'CCE', 'Competitividad'],
    url: 'https://news.google.com/articles/cce-celebra-licencias-digitales-municipio-2026',
    analisisIA: {
      resumen:
        'Validación externa de alto valor reputacional por parte de un organismo empresarial independiente. Consolida narrativa de eficiencia administrativa.',
      impactoReputacional: 'Moderado',
      alcanceEstimado: '24,900 lectores estimados (24h)',
      audienciaClave: 'Emprendedores, inversionistas y cámaras de comercio',
      recomendacionTactica:
        'Compartir el respaldo en LinkedIn y vocerías económicas enfatizando empleos formales generados.',
      entidadesDetectadas: ['Consejo Coordinador Empresarial', 'Víctor Hugo Romo de Vivar'],
    },
  },
  {
    id: 'not-008',
    titular:
      'Presentan calendario de audiencias públicas para actualizar el Plan de Desarrollo Urbano 2030',
    extracto:
      'El Instituto Municipal de Planeación informó que del 14 al 22 de diciembre se recibirán propuestas ciudadanas, colegios de arquitectos y universidades sobre zonificación y reservas territoriales.',
    fuente: 'El Diario',
    categoria: 'Política Local',
    fechaISO: '2026-12-09T17:00:00-07:00',
    haceHoras: 21.0,
    tiempoRelativo: 'Hace 21 hrs',
    sentimiento: 'neutral',
    mencionDirecta: false,
    es_alerta: false,
    palabrasClave: ['IMPLAN', 'Plan Urbano 2030', 'Audiencias públicas'],
    url: 'https://eldiario.mx/local/calendario-audiencias-plan-desarrollo-urbano',
    analisisIA: {
      resumen:
        'Nota estrictamente informativa de agenda institucional sin carga valorativa. Aporta señal de apertura participativa y ordenamiento a mediano plazo.',
      impactoReputacional: 'Bajo',
      alcanceEstimado: '15,300 lectores estimados',
      audienciaClave: 'Colegios profesionales, desarrolladores urbanos y academia',
      recomendacionTactica:
        'Mantener monitoreo informativo; difundir enlace de registro en canales oficiales municipales.',
      entidadesDetectadas: ['IMPLAN', 'Plan de Desarrollo Urbano 2030'],
    },
  },
  {
    id: 'not-009',
    titular:
      'Supera programa de becas universitarias los 8,500 estudiantes beneficiados en el ciclo actual',
    extracto:
      'Durante la ceremonia de entrega encabezada por Víctor Hugo Romo de Vivar, familias de seis universidades públicas recibieron el respaldo económico semestral orientado a reducir la deserción académica.',
    fuente: 'Omnia',
    categoria: 'Gestión Social',
    fechaISO: '2026-12-09T10:00:00-07:00',
    haceHoras: 28.0,
    tiempoRelativo: 'Ayer · 10:00',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Becas universitarias', 'Jóvenes', 'Educación superior'],
    url: 'https://omnia.com.mx/social/becas-universitarias-8500-estudiantes-2026',
    analisisIA: {
      resumen:
        'Cobertura cálida y de fuerte resonancia familiar. Eleva indicadores de cercanía social y aprobación entre segmento joven (18–25 años).',
      impactoReputacional: 'Alto',
      alcanceEstimado: '38,600 lectores estimados',
      audienciaClave: 'Estudiantes universitarios, padres de familia y comunidad educativa',
      recomendacionTactica:
        'Producir piezas testimoniales breves con beneficiarios de primera generación universitaria.',
      entidadesDetectadas: ['Víctor Hugo Romo de Vivar', 'Dirección de Desarrollo Humano'],
    },
  },
  {
    id: 'not-010',
    titular:
      'Analizan diputados estatales y alcaldes bolsa conjunta para modernizar transporte semimasivo',
    extracto:
      'En mesa técnica realizada en el Congreso local se evaluaron esquemas de coinversión para renovar paraderos y semaforización inteligente durante el primer semestre de 2027.',
    fuente: 'Tiempo',
    categoria: 'Obra Pública',
    fechaISO: '2026-12-09T02:00:00-07:00',
    haceHoras: 36.0,
    tiempoRelativo: 'Hace 1 día',
    sentimiento: 'neutral',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Transporte', 'Congreso local', 'Coinversión', 'Movilidad'],
    url: 'https://tiempo.com.mx/politica/mesa-tecnica-transporte-semimasivo-2026',
    analisisIA: {
      resumen:
        'Información equilibrada sobre coordinación interinstitucional. Posiciona al perfil en agenda metropolitana sin generar controversia.',
      impactoReputacional: 'Moderado',
      alcanceEstimado: '19,200 lectores estimados',
      audienciaClave: 'Actores políticos estatales y usuarios de transporte público',
      recomendacionTactica:
        'Dar seguimiento cuando exista convenio firmado para capitalizar el anuncio conjunto.',
      entidadesDetectadas: ['Congreso del Estado', 'Víctor Hugo Romo de Vivar'],
    },
  },
  {
    id: 'not-011',
    titular:
      'Confirma firma aeroespacial ampliación de planta con 1,200 nuevos empleos técnicos en la ciudad',
    extracto:
      'Directivos internacionales reconocieron la certeza jurídica y la coordinación con el equipo económico de Víctor Hugo Romo de Vivar para concretar una inversión superior a 65 millones de dólares.',
    fuente: 'Google News',
    categoria: 'Economía',
    fechaISO: '2026-12-08T14:00:00-07:00',
    haceHoras: 48.0,
    tiempoRelativo: 'Hace 2 días',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['Nearshoring', 'Sector aeroespacial', 'Empleo', 'Inversión extranjera'],
    url: 'https://news.google.com/articles/ampliacion-planta-aeroespacial-1200-empleos',
    analisisIA: {
      resumen:
        'Noticia insignia de alcance nacional con impacto sostenido en reputación económica. Refuerza perfil ejecutivo orientado a resultados.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '62,400 lectores estimados',
      audienciaClave: 'Inversionistas nacionales, medios financieros y profesionistas',
      recomendacionTactica:
        'Incluir esta cifra como eje en informes trimestrales y entrevistas de cierre de año.',
      entidadesDetectadas: ['Víctor Hugo Romo de Vivar', 'Clúster Aeroespacial'],
    },
  },
  {
    id: 'not-012',
    titular:
      'Protección Civil emite aviso preventivo por frente frío número 15 y habilita tres refugios temporales',
    extracto:
      'Las autoridades municipales detallaron que los albergues operarán desde las 19:00 horas con atención médica, alimentos calientes y traslado asistido mediante patrullaje coordinado.',
    fuente: 'Norte Digital',
    categoria: 'Gestión Social',
    fechaISO: '2026-12-07T22:00:00-07:00',
    haceHoras: 64.0,
    tiempoRelativo: 'Hace 2 días',
    sentimiento: 'neutral',
    mencionDirecta: false,
    es_alerta: false,
    palabrasClave: ['Protección Civil', 'Frente frío', 'Refugios temporales'],
    url: 'https://nortedigital.mx/local/proteccion-civil-refugios-frente-frio-15',
    analisisIA: {
      resumen:
        'Cobertura de servicio público oportuna y neutral. Refleja capacidad operativa preventiva ante contingencias climáticas.',
      impactoReputacional: 'Bajo',
      alcanceEstimado: '27,100 lectores estimados',
      audienciaClave: 'Población general y organizaciones de asistencia social',
      recomendacionTactica:
        'Replicar ubicaciones y números de emergencia en cuentas oficiales ante descenso térmico.',
      entidadesDetectadas: ['Protección Civil Municipal', 'DIF Municipal'],
    },
  },
  {
    id: 'not-013',
    titular:
      'Disminuye 18% el tiempo promedio de respuesta al 911 tras integración de botones de pánico vecinales',
    extracto:
      'El reporte mensual del observatorio ciudadano validó la reducción en tiempos de arribo policial en colonias conectadas al sistema de alertas inteligentes promovido por Víctor Hugo Romo de Vivar.',
    fuente: 'El Heraldo',
    categoria: 'Seguridad',
    fechaISO: '2026-12-06T14:00:00-07:00',
    haceHoras: 96.0,
    tiempoRelativo: 'Hace 4 días',
    sentimiento: 'positivo',
    mencionDirecta: true,
    es_alerta: false,
    palabrasClave: ['911', 'Observatorio Ciudadano', 'Botones de pánico'],
    url: 'https://elheraldo.mx/seguridad/disminuye-18-por-ciento-respuesta-911',
    analisisIA: {
      resumen:
        'Dato duro respaldado por un organismo ciudadano independiente. Excelente activo probatorio para sustentar eficacia en materia de seguridad pública.',
      impactoReputacional: 'Alto',
      alcanceEstimado: '34,500 lectores estimados',
      audienciaClave: 'Comités de vecinos, analistas de seguridad y opinión pública',
      recomendacionTactica:
        'Utilizar este dato validado en vocerías cuando se responda a cuestionamientos sobre seguridad comercial.',
      entidadesDetectadas: ['Observatorio Ciudadano', 'Víctor Hugo Romo de Vivar', '911'],
    },
  },
  {
    id: 'not-014',
    titular:
      'Publican licitación nacional para rehabilitación integral de tres parques deportivos metropolitanos',
    extracto:
      'Las bases técnicas contemplan canchas de pasto sintético, sistemas de riego con agua tratada y rehabilitación de trotapistas con fallo programado para mediados de enero de 2027.',
    fuente: 'El Diario',
    categoria: 'Obra Pública',
    fechaISO: '2026-12-05T14:00:00-07:00',
    haceHoras: 120.0,
    tiempoRelativo: 'Hace 5 días',
    sentimiento: 'neutral',
    mencionDirecta: false,
    es_alerta: false,
    palabrasClave: ['Parques deportivos', 'Licitación nacional', 'Agua tratada'],
    url: 'https://eldiario.mx/local/licitacion-parques-deportivos-metropolitanos',
    analisisIA: {
      resumen:
        'Nota técnica de transparencia licitatoria con enfoque sustentable. Prepara terreno favorable para próximos anuncios de infraestructura recreativa.',
      impactoReputacional: 'Bajo',
      alcanceEstimado: '16,800 lectores estimados',
      audienciaClave: 'Constructoras, ligas deportivas locales y familias',
      recomendacionTactica:
        'Garantizar transmisión pública de apertura de propuestas para reforzar narrativa de transparencia.',
      entidadesDetectadas: ['Comité de Obras Públicas', 'Parques Metropolitanos'],
    },
  },
];
