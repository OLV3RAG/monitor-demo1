import { FileDown, Moon, RefreshCw, Sun } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/monitor.config';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isRefreshing: boolean;
  lastUpdatedLabel: string;
  onRefresh: () => void;
  onOpenPdfReport: () => void;
}

export function Header({
  darkMode,
  onToggleDarkMode,
  isRefreshing,
  lastUpdatedLabel,
  onRefresh,
  onOpenPdfReport,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md transition-colors dark:border-zinc-800 dark:bg-[#09090B]/95">
      <div className="mx-auto max-w-[1440px] px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          {/* Left: Live badge, title, subtitle & timestamp */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  </span>
                  EN VIVO
                </span>
                <h1 className="hidden truncate text-base font-semibold text-slate-900 sm:block lg:text-lg dark:text-zinc-50">
                  {PROFILE_CONFIG.titulo}
                </h1>
              </div>

              {/* Mobile-only compact action row aligned with EN VIVO badge */}
              <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={isRefreshing}
                  aria-label="Actualizar"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors disabled:opacity-70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onOpenPdfReport}
                  aria-label="Descargar Reporte PDF"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 text-xs font-semibold whitespace-nowrap text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </div>

            {/* Mobile readable title */}
            <p className="mt-1 truncate text-sm font-semibold text-slate-900 sm:hidden dark:text-zinc-50">
              {PROFILE_CONFIG.titulo}
            </p>

            <div className="mt-1 hidden flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 sm:flex dark:text-zinc-400">
              <span>Radar de Reputación Mediática</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                ·
              </span>
              <span>Actualización automática cada 20 minutos</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                ·
              </span>
              <span className="font-mono text-[11px] font-medium text-slate-600 tabular-nums dark:text-zinc-300">
                Actualizado: {lastUpdatedLabel}
              </span>
            </div>
          </div>

          {/* Desktop/Tablet Right Controls */}
          <div className="hidden shrink-0 items-center gap-2 sm:flex sm:gap-2.5">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={darkMode ? 'Modo claro' : 'Modo oscuro'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-zinc-200"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-wait disabled:opacity-70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-zinc-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPdfReport}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:focus-visible:outline-zinc-200"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Descargar Reporte PDF</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
