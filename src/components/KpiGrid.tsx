import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import type { FiltroActivo, FiltroRapido, KpiMetrics } from '../types';

interface KpiGridProps {
  metrics: KpiMetrics;
  filtro: FiltroActivo;
  onSelectRapido: (rapido: FiltroRapido) => void;
  onFocusSources: () => void;
}

interface KpiItem {
  id: 'todas' | 'menciones' | 'hoy' | 'recientes' | 'alertas' | 'fuentes';
  title: string;
  value: number;
  subtitle: string;
  actionLabel: string;
  isAlert?: boolean;
}

export function KpiGrid({ metrics, filtro, onSelectRapido, onFocusSources }: KpiGridProps) {
  const items: KpiItem[] = [
    {
      id: 'todas',
      title: 'Total Noticias',
      value: metrics.total,
      subtitle: 'Acumulado 2026',
      actionLabel: 'Ver todas',
    },
    {
      id: 'menciones',
      title: 'Menciones Directas',
      value: metrics.mencionesDirectas,
      subtitle: 'Nombre explícito en titular/cuerpo',
      actionLabel: 'Ver menciones',
    },
    {
      id: 'hoy',
      title: 'Hoy',
      value: metrics.hoy,
      subtitle: 'Últimas 24 horas',
      actionLabel: 'Ver hoy',
    },
    {
      id: 'recientes',
      title: 'Recientes',
      value: metrics.recientes,
      subtitle: 'Últimas 72 horas',
      actionLabel: 'Ver recientes',
    },
    {
      id: 'alertas',
      title: 'Alertas',
      value: metrics.alertas,
      subtitle: 'Atención inmediata',
      actionLabel: 'Ver alertas',
      isAlert: true,
    },
    {
      id: 'fuentes',
      title: 'Fuentes Activas',
      value: metrics.fuentesActivas,
      subtitle: 'Medios monitoreados',
      actionLabel: 'Ver medios',
    },
  ];

  const handleClick = (id: KpiItem['id']) => {
    if (id === 'fuentes') {
      onFocusSources();
      return;
    }
    onSelectRapido(id);
  };

  return (
    <section aria-label="Indicadores clave de monitoreo" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => {
        const isSelected =
          item.id === 'fuentes'
            ? filtro.fuente !== 'todas'
            : filtro.rapido === item.id &&
              (item.id !== 'todas' ||
                (filtro.fuente === 'todas' &&
                  filtro.categoria === 'todas' &&
                  filtro.sentimiento === 'todos' &&
                  filtro.busqueda.trim() === ''));

        const cardClasses = item.isAlert
          ? isSelected
            ? 'border-rose-500 bg-rose-50/70 ring-1 ring-rose-500/40 dark:border-rose-500 dark:bg-rose-950/35'
            : 'border-rose-200/90 bg-white hover:border-amber-400/90 dark:border-rose-500/35 dark:bg-[#18181B] dark:hover:border-rose-500/60'
          : isSelected
            ? 'border-slate-900 bg-white ring-1 ring-slate-900/15 dark:border-zinc-200 dark:bg-zinc-900 dark:ring-zinc-200/20'
            : 'border-slate-200/90 bg-white hover:border-slate-300 dark:border-zinc-800 dark:bg-[#18181B] dark:hover:border-zinc-700';

        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => handleClick(item.id)}
            className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-zinc-200 ${cardClasses}`}
          >
            <div>
              <div className="flex items-center gap-1.5">
                {item.isAlert && (
                  <AlertTriangle
                    className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`text-xs font-semibold ${
                    item.isAlert
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {item.title}
                </span>
              </div>

              <div
                className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${
                  item.isAlert
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-zinc-50'
                }`}
              >
                {item.value}
              </div>

              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-zinc-400">
                {item.subtitle}
              </p>
            </div>

            <div className="mt-3 flex items-center gap-1 pt-2 text-[11px] font-medium text-slate-500 transition-colors group-hover:text-slate-900 dark:text-zinc-400 dark:group-hover:text-zinc-100">
              <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{item.actionLabel}</span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
