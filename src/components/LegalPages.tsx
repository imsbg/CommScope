import {FileText, ShieldCheck} from 'lucide-react';
import {UI_TEXT} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (mode: 'privacy' | 'terms') => void;
  lang: Language;
}

export function LegalPages({mode, onNavigate, lang}: LegalPageProps) {
  const t = UI_TEXT[lang];

  return (
    <section
      aria-label={mode === 'privacy' ? t.nav.privacy : t.nav.terms}
      className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs animate-fade-up"
    >
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 text-indigo-600 dark:text-indigo-300 grid place-items-center shrink-0">
            {mode === 'privacy' ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <FileText className="w-5 h-5" />
            )}
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {mode === 'privacy' ? t.nav.privacy : t.nav.terms}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.legal.portalLabel}
            </p>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
          role="tablist"
          aria-label="Legal sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'privacy'}
            onClick={() => onNavigate('privacy')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mode === 'privacy'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.nav.privacy}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'terms'}
            onClick={() => onNavigate('terms')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              mode === 'terms'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.nav.terms}
          </button>
        </div>
      </div>

      {mode === 'privacy' ? (
        <div className="p-5 sm:p-7 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 text-emerald-950 dark:text-emerald-200 text-xs sm:text-sm font-medium">
            {t.legal.privacyGuarantee}
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.p1Title}
            </h2>
            <p>{t.legal.p1Body}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.p2Title}
            </h2>
            <p>{t.legal.p2Body}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.p3Title}
            </h2>
            <p>{t.legal.p3Body}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.p4Title}
            </h2>
            <p>{t.legal.p4Body}</p>
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-7 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-amber-950 dark:text-amber-200 text-xs sm:text-sm font-medium">
            {t.legal.termsBanner}
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.t1Title}
            </h2>
            <p>{t.legal.t1Body}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.t2Title}
            </h2>
            <p>{t.legal.t2Body}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.t3Title}
            </h2>
            <p>{t.legal.t3Body}</p>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.legal.t4Title}
            </h2>
            <p>{t.legal.t4Body}</p>
          </div>
        </div>
      )}
    </section>
  );
}
