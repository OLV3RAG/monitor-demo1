import { AlertTriangle, Check, Send } from 'lucide-react';
import type { Noticia } from '../types';

interface AlertsPanelProps {
  alertas: Noticia[];
  onSelectNoticia: (noticia: Noticia) => void;
}

export function AlertsPanel({ alertas, onSelectNoticia }: AlertsPanelProps) {
  if (alertas.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="alertas-criticas-heading"
      className="overflow-hidden rounded-xl border border-rose-200/90 border-l-4 border-l-rose-600 bg-white dark:border-rose-900/60 dark:border-l-rose-500 dark:bg-[#18181B]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/60 px-5 py-3.5 dark:border-rose-950/70 dark:bg-rose-950/25">
        <div className="flex items-center gap-2">
          <AlertTriangle
            className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
          <h2
            id="alertas-criticas-heading"
            className="text-sm font-semibold text-slate-900 dark:text-zinc-50"
          >
            Notas que requieren atención inmediata
          </h2>
        </div>

        <span className="font-mono text-xs font-medium text-rose-700 tabular-nums dark:text-rose-400">
          {alertas.length} {alertas.length === 1 ? 'alerta activa' : 'alertas activas'}
        </span>
      </div>

      <ul className="divide-y divide-slate-100 dark:divide-zinc-800/90">
        {alertas.map((alerta) => {
          const isCritica = alerta.urgencia === 'CRÍTICA';

          return (
            <li
              key={alerta.id}
              className="px-5 py-4 transition-colors hover:bg-rose-50/30 dark:hover:bg-rose-950/15"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span
                    className={`inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${
                      isCritica
                        ? 'bg-rose-600 text-white dark:bg-rose-500/90'
                        : 'bg-amber-500 text-white dark:bg-amber-500/90 dark:text-zinc-950'
                    }`}
                  >
                    {alerta.urgencia ?? 'ALTA'}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-zinc-200">
                    {alerta.fuente}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                    ·
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
                    {alerta.tiempoRelativo}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-zinc-400">{alerta.categoria}</span>
                </div>

                {alerta.enviadoTelegram && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50/80 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <Send className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>Enviado a Telegram</span>
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectNoticia(alerta)}
                className="mt-2 block w-full text-left text-[15px] leading-snug font-semibold text-slate-900 transition-colors hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 dark:text-zinc-50 dark:hover:text-rose-400"
              >
                {alerta.titular}
              </button>

              {alerta.motivoAlerta && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                  <span className="font-semibold text-rose-700 dark:text-rose-400">
                    Motivo de alerta:
                  </span>{' '}
                  {alerta.motivoAlerta}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
