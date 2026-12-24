import {useMemo, useState} from 'react';
import {AlertTriangle, CheckCircle2, Clock, Minus} from 'lucide-react';
import {
  UI_TEXT,
  localizeCodeMeaning,
  localizeDigits,
  localizeMonthYear,
  localizeWeekdayShort,
} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';
import type {EmployeeAttendance, RosterMeta} from '../types/attendance';
import {CATEGORY_STYLES} from '../utils/attendanceUi';

interface DailyLogTableProps {
  employee: EmployeeAttendance;
  meta: RosterMeta['meta'];
  lang: Language;
}

type LogFilter = 'all' | 'present' | 'attention' | 'off_leave';

export function DailyLogTable({employee, meta, lang}: DailyLogTableProps) {
  const [filter, setFilter] = useState<LogFilter>('all');
  const t = UI_TEXT[lang];

  const publishedDays = useMemo(
    () => employee.days.filter((d) => d.hasData),
    [employee.days],
  );

  const filteredDays = useMemo(() => {
    if (filter === 'all') return publishedDays;
    if (filter === 'present') {
      return publishedDays.filter((d) => d.category === 'present');
    }
    if (filter === 'attention') {
      return publishedDays.filter((d) => d.needsCheck);
    }
    return publishedDays.filter(
      (d) => d.category === 'off' || d.category === 'leave' || d.category === 'unpaid',
    );
  }, [publishedDays, filter]);

  const localizedMonth = localizeMonthYear(meta.month, meta.year, lang);

  return (
    <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs animate-fade-up">
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.dailyLog.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {t.dailyLog.showing(
              localizeDigits(filteredDays.length, lang),
              localizeDigits(publishedDays.length, lang),
              localizedMonth,
            )}
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start"
          role="tablist"
          aria-label={t.dailyLog.title}
        >
          {(
            [
              {id: 'all', label: t.dailyLog.tabs.all},
              {id: 'present', label: t.dailyLog.tabs.present},
              {id: 'attention', label: t.dailyLog.tabs.attention},
              {id: 'off_leave', label: t.dailyLog.tabs.off_leave},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredDays.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {t.dailyLog.emptyTitle}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t.dailyLog.emptySub}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-4 px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:opacity-90 transition-opacity"
          >
            {t.dailyLog.showAll}
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-5">{t.dailyLog.cols.date}</th>
                <th className="py-2.5 px-4">{t.dailyLog.cols.day}</th>
                <th className="py-2.5 px-4">{t.dailyLog.cols.code}</th>
                <th className="py-2.5 px-4">{t.dailyLog.cols.meaning}</th>
                <th className="py-2.5 px-4">{t.dailyLog.cols.schedule}</th>
                <th className="py-2.5 px-5 text-right">{t.dailyLog.cols.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {filteredDays.map((row) => {
                const style = CATEGORY_STYLES[row.category];
                const meaning = localizeCodeMeaning(
                  row.base,
                  row.pending,
                  row.hasData,
                  row.raw,
                  lang,
                );
                return (
                  <tr
                    key={row.day}
                    className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2 px-5 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {localizeDigits(row.dateIso, lang)}
                    </td>
                    <td
                      className={`py-2 px-4 text-xs font-medium whitespace-nowrap ${
                        row.isSunday
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {localizeWeekdayShort(row.weekday, lang)}
                    </td>
                    <td className="py-2 px-4 whitespace-nowrap">
                      <span className={`font-mono tabular-nums font-bold text-xs ${style.codeText}`}>
                        {row.label}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                      {meaning}
                    </td>
                    <td className="py-2 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.pending
                        ? t.dailyLog.statusPending
                        : row.isRota
                          ? t.dailyLog.statusRota
                          : t.dailyLog.statusFinal}
                    </td>
                    <td className="py-2 px-5 text-right whitespace-nowrap">
                      {row.needsCheck ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          {t.dailyLog.actionVerify}
                        </span>
                      ) : row.pending ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          {t.dailyLog.actionAwait}
                        </span>
                      ) : row.category === 'present' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          {t.dailyLog.actionRecorded}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Minus className="w-3.5 h-3.5 shrink-0" />
                          {t.dailyLog.actionNonWork}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
