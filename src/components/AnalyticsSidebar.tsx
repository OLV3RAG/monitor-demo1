import { RefObject } from 'react';
import type {
  CategoriaDistribucion,
  CategoriaNoticia,
  FuenteNoticia,
  FuenteStats,
  ResumenEjecutivo,
  Sentimiento,
  SentimientoStats,
} from '../types';

interface AnalyticsSidebarProps {
  sentimiento: SentimientoStats;
  sentimientoActivo: Sentimiento | 'todos';
  isFiltered: boolean;
  resumen: ResumenEjecutivo;
  categorias: CategoriaDistribucion[];
  categoriaActiva: CategoriaNoticia | 'todas';
  fuentes: FuenteStats[];
  fuenteActiva: FuenteNoticia | 'todas';
  highlightSources: boolean;
  sourcesSectionRef: RefObject<HTMLElement | null>;
  onSelectSentimiento: (sentimiento: Sentimiento | 'todos') => void;
  onSelectCategoria: (categoria: CategoriaNoticia | 'todas') => void;
  onSelectFuente: (fuente: FuenteNoticia | 'todas') => void;
}

export function AnalyticsSidebar({
  sentimiento,
  sentimientoActivo,
  isFiltered,
  resumen,
  categorias,
  categoriaActiva,
  fuentes,
  fuenteActiva,
  highlightSources,
  sourcesSectionRef,
  onSelectSentimiento,
  onSelectCategoria,
  onSelectFuente,
}: AnalyticsSidebarProps) {
  const maxCategoryCount = Math.max(...categorias.map((c) => c.count), 1);

  return (
    <aside aria-label="Inteligencia artificial y analítica mediática" className="space-y-4">
      {/* Módulo 1 — Semáforo de Sentimiento IA */}
      <section
        aria-labelledby="semaforo-ia-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="semaforo-ia-heading"
            className="text-sm font-semibold text-slate-900 dark:text-zinc-50"
          >
            Semáforo de Sentimiento IA
          </h2>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
            {sentimiento.total} {sentimiento.total === 1 ? 'nota' : 'notas'}
            {isFiltered ? ' · filtrado' : ''}
          </span>
        </div>

        {/* Stacked proportional horizontal bar */}
        <div
          className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800"
          role="img"
          aria-label={`Distribución de sentimiento: ${sentimiento.positivo.pct}% positivo, ${sentimiento.neutral.pct}% neutral, ${sentimiento.negativo.pct}% negativo`}
        >
          {sentimiento.positivo.pct > 0 && (
            <div
              style={{ width: `${sentimiento.positivo.pct}%` }}
              className="bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            />
          )}
          {sentimiento.neutral.pct > 0 && (
            <div
              style={{ width: `${sentimiento.neutral.pct}%` }}
              className="bg-slate-400 transition-all duration-300 dark:bg-zinc-500"
            />
          )}
          {sentimiento.negativo.pct > 0 && (
            <div
              style={{ width: `${sentimiento.negativo.pct}%` }}
              className="bg-rose-600 transition-all duration-300 dark:bg-rose-500"
            />
          )}
        </div>

        {/* 3 Numeric Columns */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              {
                key: 'positivo' as const,
                label: 'Positivo',
                data: sentimiento.positivo,
                dotClass: 'bg-emerald-600 dark:bg-emerald-400',
                pctClass: 'text-emerald-700 dark:text-emerald-400',
                activeBorder: 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30',
              },
              {
                key: 'neutral' as const,
                label: 'Neutral',
                data: sentimiento.neutral,
                dotClass: 'bg-slate-500 dark:bg-zinc-400',
                pctClass: 'text-slate-700 dark:text-zinc-200',
                activeBorder: 'border-slate-500 bg-slate-100/80 dark:bg-zinc-800/80',
              },
              {
                key: 'negativo' as const,
                label: 'Negativo',
                data: sentimiento.negativo,
                dotClass: 'bg-rose-600 dark:bg-rose-400',
                pctClass: 'text-rose-600 dark:text-rose-400',
                activeBorder: 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30',
              },
            ] as const
          ).map((col) => {
            const active = sentimientoActivo === col.key;
            return (
              <button
                key={col.key}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectSentimiento(active ? 'todos' : col.key)}
                className={`rounded-lg border p-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-zinc-200 ${
                  active
                    ? col.activeBorder
                    : 'border-slate-100 bg-slate-50/60 hover:border-slate-200 hover:bg-slate-50 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${col.dotClass}`} aria-hidden="true" />
                  <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                    {col.label}
                  </span>
                </div>
                <div className={`mt-1.5 font-mono text-xl font-semibold tabular-nums ${col.pctClass}`}>
                  {col.data.pct}%
                </div>
                <div className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
                  {col.data.count} {col.data.count === 1 ? 'nota' : 'notas'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Módulo 2 — ✦ Resumen Ejecutivo IA */}
      <section
        aria-labelledby="resumen-ejecutivo-heading"
        className="rounded-xl border border-indigo-200/90 bg-gradient-to-b from-indigo-50/45 via-white to-white p-5 dark:border-indigo-500/35 dark:from-indigo-950/25 dark:via-[#18181B] dark:to-[#18181B]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="resumen-ejecutivo-heading"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-zinc-50"
          >
            <span className="text-indigo-600 dark:text-indigo-400" aria-hidden="true">
              ✦
            </span>
            <span>Resumen Ejecutivo IA</span>
          </h2>
          <span className="font-mono text-[11px] text-indigo-700/80 tabular-nums dark:text-indigo-300/80">
            Corte 14:00
          </span>
        </div>

        {/* Panorama general del día */}
        <div className="mt-3.5">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
            Panorama general del día
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-zinc-300">
            {resumen.panoramaGeneral}
          </p>
        </div>

        {/* 3 Puntos clave detectados */}
        <div className="mt-4 border-t border-indigo-100/90 pt-3.5 dark:border-indigo-500/20">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
            3 Puntos clave detectados
          </h3>
          <ul className="mt-2 space-y-2">
            {resumen.puntosClave.map((punto, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-300"
              >
                <span className="mt-1 font-mono text-[10px] font-semibold text-indigo-600 tabular-nums dark:text-indigo-400">
                  0{idx + 1}
                </span>
                <span>{punto}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Recomendación de comunicación */}
        <div className="mt-4 rounded-lg border border-indigo-200/70 bg-indigo-50/70 px-3.5 py-3 dark:border-indigo-500/25 dark:bg-indigo-950/35">
          <h3 className="text-[11px] font-semibold text-indigo-900 dark:text-indigo-300">
            Recomendación de comunicación
          </h3>
          <p className="mt-1 text-xs leading-snug font-medium text-slate-800 dark:text-zinc-100">
            {resumen.recomendacionComunicacion}
          </p>
        </div>
      </section>

      {/* Módulo 3 — Distribución por Categoría */}
      <section
        aria-labelledby="distribucion-categoria-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="distribucion-categoria-heading"
            className="text-sm font-semibold text-slate-900 dark:text-zinc-50"
          >
            Distribución por Categoría
          </h2>
          {categoriaActiva !== 'todas' && (
            <button
              type="button"
              onClick={() => onSelectCategoria('todas')}
              className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Ver todas
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2.5">
          {categorias.map((item) => {
            const active = categoriaActiva === item.categoria;
            const barWidth = Math.max(8, Math.round((item.count / maxCategoryCount) * 100));

            return (
              <button
                key={item.categoria}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectCategoria(active ? 'todas' : item.categoria)}
                className={`block w-full rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-zinc-200 ${
                  active
                    ? 'bg-slate-100 dark:bg-zinc-800/90'
                    : 'hover:bg-slate-50 dark:hover:bg-zinc-900/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-medium ${
                      active
                        ? 'text-slate-950 dark:text-zinc-50'
                        : 'text-slate-700 dark:text-zinc-300'
                    }`}
                  >
                    {item.categoria}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
                    {item.count} ({item.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                  <div
                    style={{ width: `${item.count === 0 ? 0 : barWidth}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      active
                        ? 'bg-indigo-600 dark:bg-indigo-400'
                        : 'bg-slate-800 dark:bg-zinc-300'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Módulo 4 — Fuentes Activas */}
      <section
        ref={sourcesSectionRef}
        id="fuentes-activas"
        aria-labelledby="fuentes-activas-heading"
        className={`rounded-xl border bg-white p-5 transition-all duration-300 dark:bg-[#18181B] ${
          highlightSources
            ? 'border-indigo-500 ring-2 ring-indigo-500/25 dark:border-indigo-400 dark:ring-indigo-400/25'
            : 'border-slate-200/90 dark:border-zinc-800'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="fuentes-activas-heading"
            className="text-sm font-semibold text-slate-900 dark:text-zinc-50"
          >
            Fuentes Activas
          </h2>
          <span className="font-mono text-[11px] text-emerald-700 tabular-nums dark:text-emerald-400">
            {fuentes.length} en línea
          </span>
        </div>

        <ul className="mt-3 divide-y divide-slate-100 dark:divide-zinc-800/80">
          {fuentes.map((item) => {
            const active = fuenteActiva === item.fuente;
            return (
              <li key={item.fuente}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectFuente(active ? 'todas' : item.fuente)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-zinc-200 ${
                    active
                      ? 'bg-slate-100 font-semibold text-slate-950 dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-900/70'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{item.fuente}</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
                    {item.count} {item.count === 1 ? 'nota' : 'notas'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
