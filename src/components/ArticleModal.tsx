'use client';

import { useEffect } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Send,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react';
import type { Noticia } from '../types';

interface ArticleModalProps {
  noticia: Noticia | null;
  onClose: () => void;
}

const SENTIMIENTO_LABEL = {
  positivo: {
    text: 'Sentimiento Positivo',
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400',
  },
  neutral: {
    text: 'Sentimiento Neutral',
    classes:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  },
  negativo: {
    text: 'Sentimiento Negativo',
    classes:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400',
  },
} as const;

export function ArticleModal({ noticia, onClose }: ArticleModalProps) {
  useEffect(() => {
    if (!noticia) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [noticia, onClose]);

  if (!noticia) {
    return null;
  }

  const sentiment = SENTIMIENTO_LABEL[noticia.sentimiento];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-article-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#18181B]">
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-900 dark:text-zinc-100">
              {noticia.fuente}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
              ·
            </span>
            <span className="text-slate-600 dark:text-zinc-400">{noticia.categoria}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
              ·
            </span>
            <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-zinc-400">
              {noticia.tiempoRelativo}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar análisis de nota"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Status Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${sentiment.classes}`}
            >
              {sentiment.text}
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400">
              {noticia.mencionDirecta
                ? 'Mención directa en titular o cuerpo'
                : 'Cobertura temática indirecta'}
            </span>
            {noticia.es_alerta && noticia.enviadoTelegram && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
                <Send className="h-2.5 w-2.5" aria-hidden="true" />
                Enviado a Telegram
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
            )}
          </div>

          {/* Headline + Excerpt */}
          <div>
            <h2
              id="modal-article-title"
              className="text-xl leading-snug font-semibold tracking-tight text-slate-900 dark:text-zinc-50"
            >
              {noticia.titular}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
              {noticia.extracto}
            </p>
          </div>

          {/* Alert Rationale if Critical */}
          {noticia.es_alerta && noticia.motivoAlerta && (
            <div className="rounded-xl border border-rose-200 border-l-4 border-l-rose-600 bg-rose-50/60 p-4 dark:border-rose-900/60 dark:border-l-rose-500 dark:bg-rose-950/25">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Motivo de alerta ({noticia.urgencia})</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
                {noticia.motivoAlerta}
              </p>
            </div>
          )}

          {/* Complete AI Analysis Block */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-5 dark:border-indigo-500/30 dark:bg-indigo-950/20">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Diagnóstico completo de IA</span>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-zinc-200">
              {noticia.analisisIA.resumen}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-indigo-100 pt-4 sm:grid-cols-3 dark:border-indigo-500/20">
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Impacto reputacional
                </span>
                <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-zinc-100">
                  {noticia.analisisIA.impactoReputacional}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Alcance estimado
                </span>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums dark:text-zinc-100">
                  {noticia.analisisIA.alcanceEstimado}
                </p>
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  Audiencia clave
                </span>
                <p className="mt-0.5 text-xs font-medium text-slate-800 dark:text-zinc-200">
                  {noticia.analisisIA.audienciaClave}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-indigo-200/70 bg-white/90 p-3.5 dark:border-indigo-500/25 dark:bg-zinc-900/80">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Acción táctica sugerida</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-zinc-200">
                {noticia.analisisIA.recomendacionTactica}
              </p>
            </div>
          </div>

          {/* Entities & Keywords */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs dark:border-zinc-800">
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">
                Palabras clave y entidades detectadas
              </span>
              <p className="text-xs text-slate-600 dark:text-zinc-300">
                {[...noticia.palabrasClave, ...noticia.analisisIA.entidadesDetectadas]
                  .filter((val, idx, arr) => arr.indexOf(val) === idx)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-slate-200/80 bg-slate-50/90 px-6 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Cerrar
          </button>
          <a
            href={noticia.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            <span>Abrir nota original ({noticia.fuente})</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
