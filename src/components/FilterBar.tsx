import { AlertTriangle, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { fuentesVisibles } from '../config/monitor.config';
import { CATEGORIAS_DISPONIBLES } from '../data/mockNoticias';
import type {
  CategoriaNoticia,
  FiltroActivo,
  FiltroRapido,
  FuenteNoticia,
} from '../types';
import { describeActiveFilters, hasActiveFilters } from '../utils/monitorAnalytics';

interface FilterBarProps {
  filtro: FiltroActivo;
  totalFiltradas: number;
  totalNoticias: number;
  alertCount: number;
  onChangeBusqueda: (busqueda: string) => void;
  onChangeRapido: (rapido: FiltroRapido) => void;
  onChangeFuente: (fuente: FuenteNoticia | 'todas') => void;
  onChangeCategoria: (categoria: CategoriaNoticia | 'todas') => void;
  onResetFiltros: () => void;
}

const QUICK_FILTERS: { id: FiltroRapido; label: string; isAlert?: boolean }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'menciones', label: 'Menciones Directas' },
  { id: 'hoy', label: 'Hoy (24 hrs)' },
  { id: 'recientes', label: 'Recientes (72 hrs)' },
  { id: 'alertas', label: 'Alertas Críticas', isAlert: true },
];

export function FilterBar({
  filtro,
  totalFiltradas,
  totalNoticias,
  alertCount,
  onChangeBusqueda,
  onChangeRapido,
  onChangeFuente,
  onChangeCategoria,
  onResetFiltros,
}: FilterBarProps) {
  const isFiltered = hasActiveFilters(filtro);
  const activeLabels = describeActiveFilters(filtro);

  return (
    <section
      aria-label="Búsqueda y filtros de noticias"
      className="no-print space-y-3 rounded-xl border border-slate-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#18181B]"
    >
      {/* Top Row: Search Input + Source & Category Selects */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <label htmlFor="monitor-search" className="sr-only">
            Buscar noticias por palabra clave o titular
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
            aria-hidden="true"
          />
          <input
            id="monitor-search"
            type="search"
            value={filtro.busqueda}
            onChange={(e) => onChangeBusqueda(e.target.value)}
            placeholder="Buscar por titular, palabra clave, dependencia o tema..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-slate-400 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:bg-zinc-900"
          />
          {filtro.busqueda.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeBusqueda('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:shrink-0 lg:items-center">
          {/* Fuente Select */}
          <div className="relative">
            <label htmlFor="filter-fuente" className="sr-only">
              Filtrar por fuente
            </label>
            <select
              id="filter-fuente"
              value={filtro.fuente}
              onChange={(e) => onChangeFuente(e.target.value as FuenteNoticia | 'todas')}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pr-9 pl-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-slate-400 focus:outline-none sm:min-w-[170px] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:focus:border-zinc-600"
            >
              <option value="todas">Fuente: Todas</option>
              {fuentesVisibles().map((fuente) => (
                <option key={fuente} value={fuente}>
                  {fuente}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
              aria-hidden="true"
            />
          </div>

          {/* Categoría Select */}
          <div className="relative">
            <label htmlFor="filter-categoria" className="sr-only">
              Filtrar por categoría
            </label>
            <select
              id="filter-categoria"
              value={filtro.categoria}
              onChange={(e) => onChangeCategoria(e.target.value as CategoriaNoticia | 'todas')}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pr-9 pl-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-slate-400 focus:outline-none sm:min-w-[185px] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:focus:border-zinc-600"
            >
              <option value="todas">Categoría: Todas</option>
              {CATEGORIAS_DISPONIBLES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-zinc-500"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Quick Temporal & Priority Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div
          role="group"
          aria-label="Filtros rápidos de tiempo y prioridad"
          className="flex flex-wrap items-center gap-1.5"
        >
          {QUICK_FILTERS.map((item) => {
            const active = filtro.rapido === item.id;
            const alertStyles = active
              ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-500 dark:bg-rose-600 dark:text-white'
              : 'border-rose-200 bg-rose-50/70 text-rose-700 hover:border-rose-300 hover:bg-rose-100/70 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20';
            const regularStyles = active
              ? 'border-slate-900 bg-slate-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
              : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100';

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeRapido(item.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-zinc-200 ${
                  item.isAlert ? alertStyles : regularStyles
                }`}
              >
                {item.isAlert && <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{item.label}</span>
                {item.isAlert && (
                  <span
                    className={`ml-0.5 font-mono text-[11px] tabular-nums ${
                      active ? 'text-rose-100' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    ({alertCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
          {totalFiltradas} de {totalNoticias} notas
        </span>
      </div>

      {/* Active Filter Status Bar */}
      {isFiltered && (
        <div
          data-testid="active-filter-bar"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900/70"
        >
          <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-zinc-300">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
            <span>
              <strong className="font-semibold text-slate-800 dark:text-zinc-100">
                Filtrando por:
              </strong>{' '}
              {activeLabels.join(' · ')}
            </span>
          </div>

          <button
            type="button"
            onClick={onResetFiltros}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-200/80 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <span>× Quitar filtros</span>
          </button>
        </div>
      )}
    </section>
  );
}
