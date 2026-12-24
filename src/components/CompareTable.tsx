import {ArrowUpRight, Trash2} from 'lucide-react';
import {UI_TEXT, localizeDigits} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';
import type {EmployeeAttendance} from '../types/attendance';

interface CompareTableProps {
  records: EmployeeAttendance[];
  activeCode: string | null;
  onSelect: (emp: EmployeeAttendance) => void;
  onRemove: (code: string) => void;
  lang: Language;
}

export function CompareTable({
  records,
  activeCode,
  onSelect,
  onRemove,
  lang,
}: CompareTableProps) {
  const t = UI_TEXT[lang];

  if (records.length === 0) {
    return (
      <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl px-6 py-12 text-center shadow-xs animate-fade-up">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t.compare.emptyTitle}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
          {t.compare.emptySub}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs animate-fade-up">
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.compare.title(localizeDigits(records.length, lang))}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.compare.sub}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-5">{t.compare.cols.code}</th>
              <th className="py-2.5 px-4">{t.compare.cols.employee}</th>
              <th className="py-2.5 px-4">{t.compare.cols.contractor}</th>
              <th className="py-2.5 px-4 text-right">{t.compare.cols.present}</th>
              <th className="py-2.5 px-4 text-right">{t.compare.cols.absent}</th>
              <th className="py-2.5 px-4 text-right">{t.compare.cols.issues}</th>
              <th className="py-2.5 px-4 text-right">{t.compare.cols.leaves}</th>
              <th className="py-2.5 px-4 text-right">{t.compare.cols.rate}</th>
              <th className="py-2.5 px-5 text-right">{t.compare.cols.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {records.map((emp) => {
              const isSelected = activeCode?.toUpperCase() === emp.code.toUpperCase();
              const issues =
                emp.summary.missingPunchCount +
                emp.summary.wrongShiftCount +
                emp.summary.halfDayCount;
              const leaves = emp.summary.paidLeaveCount + emp.summary.unpaidLeaveCount;

              return (
                <tr
                  key={emp.code}
                  className={`h-11 transition-colors ${
                    isSelected
                      ? 'bg-sky-50/70 dark:bg-sky-950/30'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-2 px-5 font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {emp.code}
                  </td>
                  <td className="py-2 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {emp.name}
                  </td>
                  <td className="py-2 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {emp.contractor}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {localizeDigits(emp.summary.presentTotal, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-xs font-semibold text-red-700 dark:text-red-300">
                    {localizeDigits(emp.summary.absentCount, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-xs font-semibold text-amber-700 dark:text-amber-300">
                    {localizeDigits(issues, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                    {localizeDigits(leaves, lang)}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {localizeDigits(emp.summary.attendanceRate.toFixed(1), lang)}%
                  </td>
                  <td className="py-2 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelect(emp)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 rounded-md transition-colors"
                      >
                        {t.compare.inspect}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(emp.code)}
                        aria-label={`${t.actions.remove} ${emp.code}`}
                        className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
