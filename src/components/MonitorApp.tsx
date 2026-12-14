'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { sincronizarMonitor } from '../app/actions';
import { fuentesVisibles } from '../config/monitor.config';
import type {
  CategoriaNoticia,
  FiltroActivo,
  FiltroRapido,
  FuenteNoticia,
  Noticia,
  ResumenEjecutivo,
  Sentimiento,
} from '../types';
import {
  FILTRO_INICIAL,
  computeCategoriaDistribucion,
  computeKpis,
  computeSentimientoStats,
  filterNoticias,
  getAlertasCriticas,
  hasActiveFilters,
} from '../utils/monitorAnalytics';
import { Header } from './Header';
import { FilterBar } from './FilterBar';
import { KpiGrid } from './KpiGrid';
import { AlertsPanel } from './AlertsPanel';
import { NewsFeed } from './NewsFeed';
import { AnalyticsSidebar } from './AnalyticsSidebar';
import { ArticleModal } from './ArticleModal';
import { ExecutiveReportDocument, ReportPrintModal } from './ReportPrintModal';

interface NoticiasPayload {
  noticias: Noticia[];
  resumenEjecutivo: ResumenEjecutivo | null;
  ultimaActualizacion: string | null;
  totalFuentes: number;
}

const RESUMEN_VACIO: ResumenEjecutivo = {
  panoramaGeneral: 'Todavía no hay un corte ejecutivo para este periodo.',
  puntosClave: ['El monitoreo está activo, pero el resumen de las últimas horas aún no se genera.'],
  recomendacionComunicacion: 'Actualiza el monitor para producir el siguiente corte.',
  fechaCorte: 'Sin corte',
};

function etiquetaActualizacion(iso: string | null): string {
  if (!iso) {
    return 'Sin actualizaciones';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Sin actualizaciones';
  }
  const timeStr = date.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const minutes = (Date.now() - date.getTime()) / 60000;
  if (minutes < 2) {
    return `Hace un momento (${timeStr})`;
  }
  if (minutes < 60) {
    return `Hace ${Math.max(1, Math.round(minutes))} min`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    const rounded = Math.max(1, Math.round(hours));
    return `Hace ${rounded} ${rounded === 1 ? 'hr' : 'hrs'}`;
  }
  const days = Math.max(1, Math.round(hours / 24));
  return `Hace ${days} ${days === 1 ? 'día' : 'días'}`;
}

export function MonitorApp() {
  const [darkMode, setDarkMode] = useState(false);
  const [themeReady, setThemeReady] = useState(false);

  const [filtro, setFiltro] = useState<FiltroActivo>(FILTRO_INICIAL);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [resumen, setResumen] = useState<ResumenEjecutivo | null>(null);
  const [totalFuentes, setTotalFuentes] = useState(fuentesVisibles().length);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState('Cargando…');
  const [selectedNoticia, setSelectedNoticia] = useState<Noticia | null>(null);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [highlightSources, setHighlightSources] = useState(false);

  const sourcesSectionRef = useRef<HTMLElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const storedDark = window.localStorage.getItem('monitor-politico-theme') === 'dark';
    setDarkMode(storedDark);
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem('monitor-politico-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage quota or iframe restrictions
    }
  }, [darkMode, themeReady]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const cargarNoticias = useCallback(async () => {
    const response = await fetch('/api/noticias', { cache: 'no-store' });
    const payload = (await response.json()) as NoticiasPayload & { error?: string };
    if (!response.ok) {
      throw new Error(payload.error || 'No se pudieron cargar las noticias.');
    }
    setNoticias(payload.noticias ?? []);
    setResumen(payload.resumenEjecutivo);
    setTotalFuentes(payload.totalFuentes || fuentesVisibles().length);
    setLastUpdatedLabel(etiquetaActualizacion(payload.ultimaActualizacion));
    setStatus('ready');
    setLoadError(null);
  }, []);

  useEffect(() => {
    let active = true;
    cargarNoticias().catch((error: unknown) => {
      if (!active) return;
      setStatus('error');
      setLoadError(error instanceof Error ? error.message : 'No se pudieron cargar las noticias.');
    });
    return () => {
      active = false;
    };
  }, [cargarNoticias]);

  const kpis = useMemo(
    () => ({
      ...computeKpis(noticias),
      fuentesActivas: totalFuentes,
    }),
    [noticias, totalFuentes]
  );
  const alertasCriticas = useMemo(() => getAlertasCriticas(noticias), [noticias]);
  const noticiasFiltradas = useMemo(() => filterNoticias(noticias, filtro), [filtro, noticias]);

  const isFiltered = useMemo(() => hasActiveFilters(filtro), [filtro]);

  const sentimientoStats = useMemo(
    () => computeSentimientoStats(noticiasFiltradas),
    [noticiasFiltradas]
  );

  const sentimientoGlobal = useMemo(() => computeSentimientoStats(noticias), [noticias]);

  const categoriasGlobal = useMemo(() => computeCategoriaDistribucion(noticias), [noticias]);

  const fuentesGlobal = useMemo(
    () =>
      fuentesVisibles().map((nombre) => ({
        fuente: nombre as FuenteNoticia,
        count: noticias.filter(
          (noticia) => noticia.fuente === nombre || noticia.fuente.startsWith(`${nombre} ·`)
        ).length,
        enLinea: true,
      })).sort((a, b) => b.count - a.count || a.fuente.localeCompare(b.fuente)),
    [noticias]
  );

  const resumenVisible = resumen ?? { ...RESUMEN_VACIO, fechaCorte: lastUpdatedLabel };

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setLoadError(null);
    try {
      await sincronizarMonitor();
      await cargarNoticias();
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'No se pudo sincronizar el monitor.');
      setStatus((current) => (current === 'loading' ? 'error' : current));
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleResetFiltros = () => {
    setFiltro(FILTRO_INICIAL);
  };

  const handleSelectRapido = (rapido: FiltroRapido) => {
    setFiltro((prev) => {
      if (rapido === 'todas') {
        return FILTRO_INICIAL;
      }
      return { ...prev, rapido };
    });
  };

  const handleChangeBusqueda = (busqueda: string) => {
    setFiltro((prev) => ({ ...prev, busqueda }));
  };

  const handleChangeFuente = (fuente: FuenteNoticia | 'todas') => {
    setFiltro((prev) => ({ ...prev, fuente }));
  };

  const handleChangeCategoria = (categoria: CategoriaNoticia | 'todas') => {
    setFiltro((prev) => ({ ...prev, categoria }));
  };

  const handleChangeSentimiento = (sentimiento: Sentimiento | 'todos') => {
    setFiltro((prev) => ({ ...prev, sentimiento }));
  };

  const handleFocusSources = () => {
    sourcesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightSources(true);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightSources(false);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 transition-colors duration-150 dark:bg-[#09090B] dark:text-zinc-100">
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        isRefreshing={isRefreshing}
        lastUpdatedLabel={lastUpdatedLabel}
        onRefresh={handleRefresh}
        onOpenPdfReport={() => setPdfModalOpen(true)}
      />

      <main className="no-print mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        {status === 'loading' ? (
          <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-[#18181B]">
            <RefreshCw className="h-5 w-5 animate-spin text-slate-400 dark:text-zinc-500" />
            <h2 className="mt-4 text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Cargando monitoreo
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Leyendo las noticias más recientes de la base de datos.
            </p>
          </section>
        ) : status === 'error' && noticias.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-[#18181B]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              No se pudo cargar el monitor
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => {
                setStatus('loading');
                void cargarNoticias().catch((error: unknown) => {
                  setStatus('error');
                  setLoadError(
                    error instanceof Error ? error.message : 'No se pudieron cargar las noticias.'
                  );
                });
              }}
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              Reintentar
            </button>
          </section>
        ) : noticias.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200/90 bg-white px-6 py-16 text-center dark:border-zinc-800 dark:bg-[#18181B]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              El monitor todavía no tiene noticias
            </h2>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
              La base de datos está vacía. Sincroniza ahora para buscar notas, analizarlas y
              preparar el primer corte ejecutivo.
            </p>
            {loadError && (
              <p className="mt-3 max-w-md text-xs text-rose-600 dark:text-rose-400">{loadError}</p>
            )}
            <button
              type="button"
              onClick={() => {
                void handleRefresh();
              }}
              disabled={isRefreshing}
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-wait disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Sincronizando...' : 'Sincronizar ahora'}</span>
            </button>
          </section>
        ) : (
          <>
        {loadError && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{loadError}</p>
        )}
        {/* Control, Search & Active Filter Bar */}
        <FilterBar
          filtro={filtro}
          totalFiltradas={noticiasFiltradas.length}
          totalNoticias={noticias.length}
          alertCount={kpis.alertas}
          onChangeBusqueda={handleChangeBusqueda}
          onChangeRapido={handleSelectRapido}
          onChangeFuente={handleChangeFuente}
          onChangeCategoria={handleChangeCategoria}
          onResetFiltros={handleResetFiltros}
        />

        {/* 6 Interactive KPI Cards */}
        <KpiGrid
          metrics={kpis}
          filtro={filtro}
          onSelectRapido={handleSelectRapido}
          onFocusSources={handleFocusSources}
        />

        {/* Asymmetric 2-Column Workspace (65% Left / 35% Right on Desktop) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
          {/* Left Column: Critical Alerts + Monitored News Feed */}
          <div className="min-w-0 space-y-5">
            <AlertsPanel
              alertas={alertasCriticas}
              onSelectNoticia={setSelectedNoticia}
            />
            <NewsFeed
              noticias={noticiasFiltradas}
              totalNoticias={noticias.length}
              onSelectNoticia={setSelectedNoticia}
              onResetFiltros={handleResetFiltros}
            />
          </div>

          {/* Right Column: AI Intelligence & Analytics */}
          <div className="min-w-0">
            <AnalyticsSidebar
              sentimiento={sentimientoStats}
              sentimientoActivo={filtro.sentimiento}
              isFiltered={isFiltered}
              resumen={resumenVisible}
              categorias={categoriasGlobal}
              categoriaActiva={filtro.categoria}
              fuentes={fuentesGlobal}
              fuenteActiva={filtro.fuente}
              highlightSources={highlightSources}
              sourcesSectionRef={sourcesSectionRef}
              onSelectSentimiento={handleChangeSentimiento}
              onSelectCategoria={handleChangeCategoria}
              onSelectFuente={handleChangeFuente}
            />
          </div>
        </div>
          </>
        )}
      </main>

      {/* Quick-View AI Analysis Modal */}
      <ArticleModal
        noticia={selectedNoticia}
        onClose={() => setSelectedNoticia(null)}
      />

      {/* Executive Report Preview Modal */}
      <ReportPrintModal
        open={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
        metrics={kpis}
        sentimiento={sentimientoGlobal}
        resumen={resumenVisible}
        alertas={alertasCriticas}
        categorias={categoriasGlobal}
        lastUpdatedLabel={lastUpdatedLabel}
      />

      {/* Print-only executive sheet for clean @media print output */}
      <div className="print-only p-2">
        <ExecutiveReportDocument
          metrics={kpis}
          sentimiento={sentimientoGlobal}
          resumen={resumenVisible}
          alertas={alertasCriticas}
          categorias={categoriasGlobal}
          lastUpdatedLabel={lastUpdatedLabel}
        />
      </div>
    </div>
  );
}
