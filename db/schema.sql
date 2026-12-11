-- Esquema SQLite/Turso del Monitor Político.
-- Los booleanos se guardan como 0/1 y los listados como texto JSON.

create table if not exists noticias (
  id text primary key default (lower(hex(randomblob(16)))),
  url text unique not null,
  titulo text not null,
  fuente text not null,
  fecha_publicacion text not null,
  extracto text,
  sentimiento text not null default 'neutral' check (sentimiento in ('positivo', 'neutral', 'negativo')),
  categoria text not null default 'General',
  es_mencion_directa integer not null default 0 check (es_mencion_directa in (0, 1)),
  es_alerta integer not null default 0 check (es_alerta in (0, 1)),
  motivo_alerta text,
  resumen_ia text,
  palabras_clave text not null default '[]',
  notificado_telegram integer not null default 0 check (notificado_telegram in (0, 1)),
  created_at text not null default current_timestamp
);

create table if not exists resumenes_ejecutivos (
  id text primary key default (lower(hex(randomblob(16)))),
  panorama_general text not null,
  puntos_clave text not null default '[]',
  recomendacion text not null,
  total_analizadas integer not null default 0,
  created_at text not null default current_timestamp
);

create index if not exists noticias_fecha_publicacion_idx
  on noticias (fecha_publicacion desc);

create index if not exists noticias_sentimiento_idx
  on noticias (sentimiento);

create index if not exists noticias_es_alerta_idx
  on noticias (es_alerta);
