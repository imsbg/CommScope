import {useMemo, useState} from 'react';
import {CalendarCheck2, ChevronRight} from 'lucide-react';
import {ALL_PUBLIC_HOLIDAYS, getDaysUntilHoliday} from '../data/holidays';
import {
  UI_TEXT,
  localizeDigits,
  localizeHolidayName,
  localizeMonthShort,
  localizeWeekdayFull,
} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';

interface UpcomingHolidaysCardProps {
  compact?: boolean;
  onViewAll?: () => void;
  highlightYear?: number;
  highlightMonth?: number;
  lang: Language;
}

export function UpcomingHolidaysCard({
  compact = false,
  onViewAll,
  highlightYear,
  highlightMonth,
  lang,
}: UpcomingHolidaysCardProps) {
  const [filterYear, setFilterYear] = useState<'upcoming' | '2026' | '2027'>('upcoming');
  const t = UI_TEXT[lang];

  const activeTarget = useMemo(() => {
    const now = new Date();
    return {
      year: highlightYear ?? now.getFullYear(),
      month: highlightMonth ?? now.getMonth(),
    };
  }, [highlightYear, highlightMonth]);

  const formatCountdown = (daysAway: number): string => {
    if (daysAway === 0) return t.holidays.today;
    if (daysAway === 1) return t.holidays.tomorrow;
    if (daysAway < 0) return t.holidays.daysAgo(localizeDigits(Math.abs(daysAway), lang));
    return t.holidays.inDays(localizeDigits(daysAway, lang));
  };

  const items = useMemo(() => {
    const now = new Date();
    const enriched = ALL_PUBLIC_HOLIDAYS.map((h) => {
      const daysAway = getDaysUntilHoliday(h.date, now);
      const isThisMonth =
        h.year === activeTarget.year && h.month === activeTarget.month;
      return {
        ...h,
        daysAway,
        countdown: formatCountdown(daysAway),
        isThisMonth,
      };
    });

    if (compact) {
      const upcoming = enriched.filter((h) => h.daysAway >= 0);
      return (upcoming.length > 0 ? upcoming : enriched).slice(0, 7);
    }

    if (filterYear === '2026') {
      return enriched.filter((h) => h.year === 2026);
    }
    if (filterYear === '2027') {
      return enriched.filter((h) => h.year === 2027);
    }
    const upcoming = enriched.filter((h) => h.daysAway >= 0);
    return upcoming.length > 0 ? upcoming : enriched;
  }, [compact, filterYear, activeTarget.year, activeTarget.month, lang]);

  return (
    <div
      className={`bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs animate-fade-up flex flex-col ${
        compact ? 'h-full' : ''
      }`}
    >
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {compact ? t.holidays.upcomingTitle : t.holidays.allTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.holidays.circularSub(localizeDigits(ALL_PUBLIC_HOLIDAYS.length, lang))}
          </p>
        </div>

        {compact && onViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-200 transition-colors whitespace-nowrap shrink-0"
          >
            {t.holidays.viewAll}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
            role="tablist"
            aria-label={t.holidays.allTitle}
          >
            {(
              [
                {id: 'upcoming', label: t.holidays.tabUpcoming},
                {id: '2026', label: `${localizeDigits('2026', lang)} (${localizeDigits('12', lang)})`},
                {id: '2027', label: `${localizeDigits('2027', lang)} (${localizeDigits('12', lang)})`},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filterYear === tab.id}
                onClick={() => setFilterYear(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  filterYear === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <ul
        className={`divide-y divide-slate-100 dark:divide-slate-800/80 ${
          compact ? 'flex-1 flex flex-col justify-between' : ''
        }`}
      >
        {items.map((holiday) => (
          <li
            key={holiday.date}
            className={`px-5 py-3 flex-1 flex items-center justify-between gap-3 transition-colors ${
              holiday.isThisMonth
                ? 'bg-amber-50/90 dark:bg-amber-950/35 hover:bg-amber-100/70 dark:hover:bg-amber-950/50'
                : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl border flex flex-col items-center justify-center shrink-0 ${
                  holiday.isThisMonth
                    ? 'bg-amber-100 dark:bg-amber-900/60 border-amber-300 dark:border-amber-700'
                    : 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/60'
                }`}
              >
                <span
                  className={`text-[9px] font-bold uppercase leading-none ${
                    holiday.isThisMonth
                      ? 'text-amber-800 dark:text-amber-300'
                      : 'text-indigo-600 dark:text-indigo-300'
                  }`}
                >
                  {localizeMonthShort(holiday.monthShort, lang)}
                </span>
                <span
                  className={`font-mono tabular-nums text-xs font-extrabold mt-0.5 leading-none ${
                    holiday.isThisMonth
                      ? 'text-amber-950 dark:text-amber-100'
                      : 'text-indigo-950 dark:text-indigo-100'
                  }`}
                >
                  {localizeDigits(holiday.dayNum, lang)}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {localizeHolidayName(holiday.name, lang)}
                  </span>
                  {holiday.isThisMonth && (
                    <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 shrink-0">
                      {t.holidays.thisMonthBadge}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                  <span>{localizeWeekdayFull(holiday.weekday, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {localizeDigits(holiday.date, lang)}
                  </span>
                </div>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <span
                className={`inline-flex items-center gap-1 font-mono tabular-nums text-xs font-semibold ${
                  holiday.isThisMonth
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <CalendarCheck2
                  className={`w-3.5 h-3.5 hidden sm:inline ${
                    holiday.isThisMonth
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-indigo-600 dark:text-indigo-400'
                  }`}
                />
                {holiday.countdown}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
