import { ArrowUpRight, FileSearch, Sparkles } from 'lucide-react';
import type { Noticia, Sentimiento } from '../types';

interface NewsFeedProps {
  noticias: Noticia[];
  totalNoticias: number;
  onSelectNoticia: (noticia: Noticia) => void;
  onResetFiltros: () => void;
}

const SENTIMIENTO_STYLE: Record<
  Sentimiento,
  { label: string; dot: string; badge: string }
> = {
  positivo: {
    label: 'Positivo',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    badge:
      'text-emerald-700 bg-emerald-50 border-emerald-200/80 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/30',
  },
  neutral: {
    label: 'Neutral',
    dot: 'bg-slate-500 dark:bg-zinc-400',
    badge:
      'text-slate-600 bg-slate-100/80 border-slate-200/80 dark:text-zinc-300 dark:bg-zinc-800/80 dark:border-zinc-700',
  },
  negativo: {
    label: 'Negativo',
    dot: 'bg-rose-600 dark:bg-rose-400',
    badge:
      'text-rose-700 bg-rose-50 border-rose-200/80 dark:text-rose-400 dark:bg-rose-500/10 dark:border-rose-500/30',
  },
};

export function NewsFeed({
  noticias,
  totalNoticias,
  onSelectNoticia,
  onResetFiltros,
}: NewsFeedProps) {
  return (
    <section aria-labelledby="feed-noticias-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div>
          <h2
            id="feed-noticias-heading"
            className="text-base font-semibold tracking-tight text-slate-900 dark:text-zinc-50"
          >
            Feed de Noticias Monitoreadas
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Ordenadas cronológicamente · Haz clic en cualquier titular para ver el análisis IA
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-zinc-400">
          Mostrando {noticias.length} de {totalNoticias}
        </span>
      </div>

      {noticias.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-zinc-100">
            Sin notas que coincidan con los filtros actuales
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
            Ajusta tu búsqueda o limpia los filtros activos para volver a ver todo el monitoreo
            mediático registrado en 2026.
          </p>
          <button
            type="button"
            onClick={onResetFiltros}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            Quitar filtros
          </button>
        </div>
      ) : (
        <div className="space-y-3" data-testid="news-feed-list">
          {noticias.map((noticia) => {
            const sentiment = SENTIMIENTO_STYLE[noticia.sentimiento];

            return (
              <article
                key={noticia.id}
                className="group rounded-xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-slate-300 dark:border-zinc-800 dark:bg-[#18181B] dark:hover:border-zinc-700"
              >
                {/* Card Header: Media source, category, relative time, sentiment */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-zinc-100">
                      {noticia.fuente}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                      ·
                    </span>
                    <span className="font-medium text-slate-600 dark:text-zinc-300">
                      {noticia.categoria}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                      ·
                    </span>
                    <time
                      dateTime={noticia.fechaISO}
                      className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400"
                    >
                      {noticia.tiempoRelativo}
                    </time>
                    {noticia.es_alerta && (
                      <>
                        <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                          ·
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          Alerta {noticia.urgencia}
                        </span>
                      </>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${sentiment.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${sentiment.dot}`} aria-hidden="true" />
                    {sentiment.label}
                  </span>
                </div>

                {/* Clickable Headline */}
                <h3 className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectNoticia(noticia)}
                    className="inline-flex w-full items-start justify-between gap-3 text-left text-base leading-snug font-semibold text-slate-900 transition-colors hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:text-zinc-50 dark:hover:text-indigo-400 dark:focus-visible:outline-zinc-200"
                  >
                    <span>{noticia.titular}</span>
                    <ArrowUpRight
                      className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-slate-700 dark:text-zinc-600 dark:group-hover:text-zinc-300"
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                {/* 2-line excerpt */}
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  {noticia.extracto}
                </p>

                {/* Discrete Footer: detected keywords + direct mention status */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-zinc-800/80">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-zinc-400">
                    <span className="font-medium text-slate-400 dark:text-zinc-500">Claves:</span>
                    {noticia.palabrasClave.map((kw, index) => (
                      <span key={kw} className="inline-flex items-center gap-2">
                        <span>{kw}</span>
                        {index < noticia.palabrasClave.length - 1 && (
                          <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                            /
                          </span>
                        )}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 text-[11px]">
                    <span
                      className={
                        noticia.mencionDirecta
                          ? 'font-semibold text-slate-700 dark:text-zinc-200'
                          : 'text-slate-400 dark:text-zinc-500'
                      }
                    >
                      {noticia.mencionDirecta ? 'Mención directa' : 'Cobertura indirecta'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectNoticia(noticia)}
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 transition-colors hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>Análisis IA</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
