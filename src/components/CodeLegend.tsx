import {ArrowUpRight, Gamepad2} from 'lucide-react';
import {CODE_TRANSLATIONS, UI_TEXT} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';
import {ATTENDANCE_CODES, LEGEND_ORDER} from '../types/attendance';
import {CATEGORY_STYLES} from '../utils/attendanceUi';

interface CodeLegendProps {
  lang: Language;
}

export function CodeLegend({lang}: CodeLegendProps) {
  const t = UI_TEXT[lang];
  const codeText = CODE_TRANSLATIONS[lang];

  return (
    <div className="lowram-section bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs animate-fade-up">
      <div className="px-4 sm:px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          {t.legend.title}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {t.legend.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-200/70 dark:bg-slate-800">
        {LEGEND_ORDER.map((codeKey) => {
          const item = ATTENDANCE_CODES[codeKey];
          const localized = codeText[codeKey];
          const style = CATEGORY_STYLES[item.category];
          return (
            <div
              key={item.code}
              className="bg-white dark:bg-slate-900 p-4 flex items-start gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div
                className={`w-12 h-10 shrink-0 rounded-xl border flex items-center justify-center font-mono text-xs font-bold ${style.cellBg} ${style.cellBorder} ${style.codeText}`}
              >
                {item.code}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {localized?.label ?? item.label}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {localized?.description ?? item.description}
                </p>
              </div>
            </div>
          );
        })}

        {/* 15th Slot: Desi Games Website */}
        <a
          href="https://imsbg.github.io/desigames/"
          target="_blank"
          rel="noopener noreferrer"
          className="group bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/70 dark:from-indigo-950/50 dark:via-slate-900 dark:to-violet-950/40 p-4 flex items-start justify-between gap-3 hover:from-indigo-100/80 hover:to-violet-100/70 dark:hover:from-indigo-950/80 transition-colors"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-12 h-10 shrink-0 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-indigo-950 dark:text-indigo-100 flex items-center gap-1.5">
                <span>{t.legend.desiGamesTitle}</span>
              </div>
              <p className="text-xs text-indigo-700/85 dark:text-indigo-300/90 mt-0.5 leading-relaxed">
                {t.legend.desiGamesDesc}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>

      <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
        <div>
          <strong className="font-mono text-slate-900 dark:text-slate-200">
            {t.legend.pendingLabel}
          </strong>{' '}
          {t.legend.pendingDesc}
        </div>
        <div>
          <strong className="font-mono text-slate-900 dark:text-slate-200">
            {t.legend.rotaLabel}
          </strong>{' '}
          {t.legend.rotaDesc}
        </div>
      </div>
    </div>
  );
}
