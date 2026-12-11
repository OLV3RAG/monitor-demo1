'use client';

import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/monitor.config';
import type {
  CategoriaDistribucion,
  KpiMetrics,
  Noticia,
  ResumenEjecutivo,
  SentimientoStats,
} from '../types';

interface ReportSheetContentProps {
  metrics: KpiMetrics;
  sentimiento: SentimientoStats;
  resumen: ResumenEjecutivo;
  alertas: Noticia[];
  categorias: CategoriaDistribucion[];
  lastUpdatedLabel: string;
}

export function ExecutiveReportDocument({
  metrics,
  sentimiento,
  resumen,
  alertas,
  categorias,
  lastUpdatedLabel,
}: ReportSheetContentProps) {
  return (
    <div className="space-y-6 text-slate-900">
      {/* Executive Letterhead */}
      <div className="flex flex-col justify-between gap-3 border-b-2 border-slate-900 pb-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Reporte Ejecutivo de Inteligencia Mediática
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-950 sm:text-2xl">
            {PROFILE_CONFIG.titulo}
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">{PROFILE_CONFIG.cargo}</p>
        </div>
        <div className="shrink-0 font-mono text-xs text-slate-600 tabular-nums sm:text-right">
          <p className="font-semibold text-slate-900">Corte: {resumen.fechaCorte}</p>
          <p className="mt-0.5">Estado: {lastUpdatedLabel}</p>
        </div>
      </div>

      {/* KPIs Summary Grid */}
      <div className="print-avoid-break">
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Indicadores Clave del Monitoreo
        </h3>
        <div className="mt-2.5 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {[
            { label: 'Total Noticias', value: metrics.total, tone: 'text-slate-950' },
            { label: 'Menciones Directas', value: metrics.mencionesDirectas, tone: 'text-slate-950' },
            { label: 'Hoy (24 hrs)', value: metrics.hoy, tone: 'text-slate-950' },
            { label: 'Recientes (72 hrs)', value: metrics.recientes, tone: 'text-slate-950' },
            { label: 'Alertas Críticas', value: metrics.alertas, tone: 'text-rose-600' },
            { label: 'Fuentes Activas', value: metrics.fuentesActivas, tone: 'text-slate-950' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
            >
              <p className="text-[11px] font-medium text-slate-500">{kpi.label}</p>
              <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${kpi.tone}`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Sentiment + Categories */}
      <div className="print-avoid-break grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Semáforo de Sentimiento IA
          </h3>
          <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div style={{ width: `${sentimiento.positivo.pct}%` }} className="bg-emerald-600" />
            <div style={{ width: `${sentimiento.neutral.pct}%` }} className="bg-slate-400" />
            <div style={{ width: `${sentimiento.negativo.pct}%` }} className="bg-rose-600" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
            <div>
              <span className="font-semibold text-emerald-700">
                Positivo: {sentimiento.positivo.pct}%
              </span>
              <p className="text-[11px] text-slate-500">{sentimiento.positivo.count} notas</p>
            </div>
            <div>
              <span className="font-semibold text-slate-700">
                Neutral: {sentimiento.neutral.pct}%
              </span>
              <p className="text-[11px] text-slate-500">{sentimiento.neutral.count} notas</p>
            </div>
            <div>
              <span className="font-semibold text-rose-600">
                Negativo: {sentimiento.negativo.pct}%
              </span>
              <p className="text-[11px] text-slate-500">{sentimiento.negativo.count} notas</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Distribución por Categoría
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-xs">
            {categorias.map((cat) => (
              <li key={cat.categoria} className="flex items-center justify-between">
                <span className="font-medium text-slate-700">{cat.categoria}</span>
                <span className="font-mono text-slate-600 tabular-nums">
                  {cat.count} notas ({cat.pct}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Executive AI Summary */}
      <div className="print-avoid-break rounded-lg border border-indigo-200 bg-indigo-50/40 p-4">
        <h3 className="text-xs font-semibold tracking-wide text-indigo-800 uppercase">
          ✦ Resumen Ejecutivo IA
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-800">{resumen.panoramaGeneral}</p>
        <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
          {resumen.puntosClave.map((punto, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-mono font-semibold text-indigo-700">0{idx + 1}.</span>
              <span>{punto}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-indigo-200/80 pt-2.5 text-xs">
          <span className="font-semibold text-indigo-900">Recomendación de comunicación: </span>
          <span className="text-slate-800">{resumen.recomendacionComunicacion}</span>
        </div>
      </div>

      {/* Critical Alerts Table */}
      <div className="print-avoid-break">
        <h3 className="text-xs font-semibold tracking-wide text-rose-700 uppercase">
          ⚠ Alertas Críticas que Requieren Atención Inmediata ({alertas.length})
        </h3>
        <div className="mt-2.5 space-y-2.5">
          {alertas.map((alerta) => (
            <div
              key={alerta.id}
              className="rounded-lg border border-rose-200 border-l-4 border-l-rose-600 bg-white p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-mono font-semibold text-rose-700">
                  [{alerta.urgencia}] {alerta.fuente} · {alerta.tiempoRelativo} · {alerta.categoria}
                </span>
                <span className="font-medium text-emerald-700">Enviado a Telegram ✓</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-950">{alerta.titular}</p>
              {alerta.motivoAlerta && (
                <p className="mt-1 text-xs text-slate-600">
                  <strong>Motivo:</strong> {alerta.motivoAlerta}
                </p>
              )}
              <p className="mt-1 text-xs text-slate-700">
                <strong>Acción sugerida:</strong> {alerta.analisisIA.recomendacionTactica}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ReportPrintModalProps extends ReportSheetContentProps {
  open: boolean;
  onClose: () => void;
}

export function ReportPrintModal({
  open,
  onClose,
  ...reportProps
}: ReportPrintModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-report-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#18181B]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-zinc-800">
          <div>
            <h2
              id="pdf-report-modal-title"
              className="text-sm font-semibold text-slate-900 dark:text-zinc-50"
            >
              Vista previa de Reporte Ejecutivo PDF
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Formato limpio para impresión o guardado en PDF sin botones ni barras de navegación
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimir / Guardar PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista previa de reporte PDF"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet Preview (always crisp paper white) */}
        <div className="overflow-y-auto bg-slate-100/80 p-4 sm:p-6 dark:bg-zinc-950/70">
          <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <ExecutiveReportDocument {...reportProps} />
          </div>
        </div>
      </div>
    </div>
  );
}
