import {useEffect, useMemo, useState} from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Gift,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import {ALL_PUBLIC_HOLIDAYS, PUBLIC_HOLIDAYS_MAP} from '../data/holidays';
import {
  UI_TEXT,
  localizeDigits,
  localizeHolidayName,
  localizeMonthShort,
  localizeMonthYear,
  localizeWeekdayShort,
} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';

type ShiftPattern = 'ACB' | 'BC';
type ShiftTimingMode = 'standard' | 'early';
type ShiftLetter = 'A' | 'B' | 'C' | 'OFF';

interface GroupDef {
  label: string;
  baseShift: 'A' | 'B' | 'C';
}

const SHIFT_GROUPS_BY_PATTERN: Record<ShiftPattern, Record<string, GroupDef>> = {
  ACB: {
    S1: {label: 'S1', baseShift: 'B'},
    S2: {label: 'S2', baseShift: 'C'},
    S3: {label: 'S3', baseShift: 'A'},
  },
  BC: {
    SA: {label: 'SA', baseShift: 'B'},
    SB: {label: 'SB', baseShift: 'C'},
  },
};

const SEQUENCES: Record<ShiftPattern, Array<'A' | 'B' | 'C'>> = {
  ACB: ['A', 'C', 'B'],
  BC: ['B', 'C'],
};

const SHIFT_TIMINGS: Record<
  ShiftTimingMode,
  Record<'A' | 'B' | 'C', string>
> = {
  standard: {
    A: '8 AM–4 PM',
    B: '4 PM–12 AM',
    C: '12 AM–8 AM',
  },
  early: {
    A: '7 AM–3 PM',
    B: '3 PM–11 PM',
    C: '11 PM–7 AM',
  },
};

const SHIFT_CARD_STYLES: Record<ShiftLetter, string> = {
  A: 'bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/70',
  B: 'bg-sky-50/90 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200 border-sky-200 dark:border-sky-800/70',
  C: 'bg-purple-50/90 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 border-purple-200 dark:border-purple-800/70',
  OFF: 'bg-rose-50/90 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800/70',
};

const TODAY_BADGE_STYLES: Record<ShiftLetter | 'HOLIDAY', string> = {
  A: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700',
  B: 'bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 border-sky-200 dark:border-sky-700',
  C: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200 border-purple-200 dark:border-purple-700',
  OFF: 'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-700',
  HOLIDAY:
    'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700',
};

const MONTHS_FULL_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getMondayOfWeek(d: Date): Date {
  const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = dt.getDay();
  dt.setDate(dt.getDate() - (day === 0 ? 6 : day - 1));
  return dt;
}

interface ShiftCalendarViewProps {
  lang: Language;
}

export function ShiftCalendarView({lang}: ShiftCalendarViewProps) {
  const t = UI_TEXT[lang];

  const [pattern, setPattern] = useState<ShiftPattern>(() => {
    try {
      const saved = localStorage.getItem('commspace_shift_pattern');
      return saved === 'BC' ? 'BC' : 'ACB';
    } catch {
      return 'ACB';
    }
  });

  const [timingMode, setTimingMode] = useState<ShiftTimingMode>(() => {
    try {
      const saved = localStorage.getItem('commspace_shift_timing');
      return saved === 'early' ? 'early' : 'standard';
    } catch {
      return 'standard';
    }
  });

  const [groupsState, setGroupsState] = useState<{ACB: string; BC: string}>(() => {
    let acb = 'S1';
    let bc = 'SA';
    try {
      const s3 = localStorage.getItem('commspace_shift_group_ACB');
      if (s3 && SHIFT_GROUPS_BY_PATTERN.ACB[s3]) acb = s3;
      const s2 = localStorage.getItem('commspace_shift_group_BC');
      if (s2 && SHIFT_GROUPS_BY_PATTERN.BC[s2]) bc = s2;
    } catch {
      // ignore
    }
    return {ACB: acb, BC: bc};
  });

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [showAllHolidays, setShowAllHolidays] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('commspace_shift_pattern', pattern);
    } catch {
      // ignore
    }
  }, [pattern]);

  useEffect(() => {
    try {
      localStorage.setItem('commspace_shift_timing', timingMode);
    } catch {
      // ignore
    }
  }, [timingMode]);

  const activeGroupKey = groupsState[pattern];
  const groups = SHIFT_GROUPS_BY_PATTERN[pattern];
  const activeGroup = groups[activeGroupKey] || Object.values(groups)[0];

  const selectGroup = (key: string) => {
    setGroupsState((prev) => ({...prev, [pattern]: key}));
    try {
      localStorage.setItem(`commspace_shift_group_${pattern}`, key);
    } catch {
      // ignore
    }
  };

  const getShiftForDate = useMemo(() => {
    const seq = SEQUENCES[pattern];
    const baseShift = seq.includes(activeGroup.baseShift)
      ? activeGroup.baseShift
      : seq[0];
    const baseMonday = getMondayOfWeek(new Date(2026, 0, 1));
    const baseIndex = Math.max(0, seq.indexOf(baseShift));

    return (dateObj: Date): ShiftLetter => {
      if (dateObj.getDay() === 0) return 'OFF';
      const targetMonday = getMondayOfWeek(dateObj);
      const weeks = Math.round(
        (targetMonday.getTime() - baseMonday.getTime()) / 604800000,
      );
      return seq[((baseIndex + weeks) % seq.length + seq.length) % seq.length];
    };
  }, [pattern, activeGroup.baseShift]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const trailingBlanks = (7 - ((firstDay + totalDays) % 7)) % 7;

  const today = new Date();
  const todayIso = toIsoDate(today);
  const todayHolidayRaw = PUBLIC_HOLIDAYS_MAP[todayIso];
  const todayHoliday = todayHolidayRaw
    ? localizeHolidayName(todayHolidayRaw, lang)
    : undefined;
  const todayShift = getShiftForDate(today);
  const todayDisplayKey = todayHoliday ? 'HOLIDAY' : todayShift;

  const visibleHolidays = useMemo(() => {
    return ALL_PUBLIC_HOLIDAYS.filter((h) =>
      showAllHolidays ? h.year === year : h.year === year && h.month === month,
    );
  }, [year, month, showAllHolidays]);

  const changeMonth = (delta: number) => {
    setCurrentDate((prev) => {
      const next = new Date(prev.getFullYear(), prev.getMonth() + delta, 1);
      return next;
    });
  };

  const monthTitle = localizeMonthYear(month, year, lang);
  const monthOnlyName = localizeMonthYear(month, year, lang).split(' ')[0] ?? MONTHS_FULL_EN[month];
  const yearLocalized = localizeDigits(year, lang);
  const localeCode = lang === 'or' ? 'or-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';

  const getTimingText = (shift: 'A' | 'B' | 'C') =>
    localizeDigits(SHIFT_TIMINGS[timingMode][shift], lang);

  return (
    <section
      aria-label={t.shiftCalendar.title}
      className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs animate-fade-up"
    >
      {/* Header & Group Switcher */}
      <div className="p-4 sm:p-6 border-b border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {t.shiftCalendar.title}
                </h1>
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  {t.shiftCalendar.holidaysIncluded}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pattern === 'BC' ? t.shiftCalendar.subBC : t.shiftCalendar.subACB}
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Users className="w-4 h-4" />
            <span>
              {t.shiftCalendar.groupPrefix(activeGroup.label, activeGroup.baseShift)}
            </span>
          </div>
        </div>

        {/* Dynamic Group Switcher */}
        <div
          role="tablist"
          aria-label={t.shiftCalendar.title}
          className={`grid gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 ${
            pattern === 'BC' ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {Object.entries(groups).map(([key, info]) => {
            const isActive = key === activeGroup.label;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectGroup(key)}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-all duration-150 ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs border border-indigo-200/80 dark:border-indigo-700/70'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
                }`}
              >
                <span className="text-sm sm:text-base font-extrabold leading-tight">
                  {info.label}
                </span>
                <span className="text-[11px] font-medium opacity-80 whitespace-nowrap">
                  {t.shiftCalendar.jan1Shift(info.baseShift)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Calendar Left + Options & Holidays Right */}
      <div className="flex flex-col lg:flex-row">
        <div className="p-4 sm:p-6 flex-1 min-w-0 bg-slate-50/60 dark:bg-slate-950/30">
          {/* Month Navigation */}
          <div className="grid grid-cols-[40px_minmax(0,1fr)_auto_40px] items-center gap-2 mb-4 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {monthTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t.shiftCalendar.weeklyRotating}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentDate(new Date())}
              className="h-9 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              {t.shiftCalendar.todayButton}
            </button>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Today's Shift Banner */}
          <div className="flex items-center gap-3.5 mb-4 p-3.5 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-r from-indigo-50/90 to-white dark:from-indigo-950/40 dark:to-slate-900">
            <div
              className={`w-11 h-11 rounded-xl border flex items-center justify-center font-display text-lg font-black shrink-0 ${TODAY_BADGE_STYLES[todayDisplayKey]}`}
            >
              {todayHoliday ? 'H' : todayShift}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.shiftCalendar.todaysShift(activeGroup.label)}
              </div>
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {todayHoliday
                  ? t.shiftCalendar.publicHolidayPrefix(todayHoliday)
                  : todayShift === 'OFF'
                    ? t.shiftCalendar.weeklyOff
                    : t.shiftCalendar.shiftWithTiming(todayShift, getTimingText(todayShift))}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {localizeDigits(
                  today.toLocaleDateString(localeCode, {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }),
                  lang,
                )}
              </div>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid [grid-template-columns:repeat(7,minmax(0,1fr))] gap-1.5 sm:gap-2 text-center text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
            {WEEKDAYS.map((w, i) => (
              <div
                key={w}
                className={i === 0 ? 'text-rose-600 dark:text-rose-400' : ''}
              >
                {localizeWeekdayShort(w, lang)}
              </div>
            ))}
          </div>

          <div className="grid [grid-template-columns:repeat(7,minmax(0,1fr))] gap-1.5 sm:gap-2">
            {Array.from({length: firstDay}, (_, i) => (
              <div
                key={`lead-${i}`}
                className="min-h-[60px] sm:min-h-[68px] rounded-xl bg-white/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/50"
                aria-hidden="true"
              />
            ))}

            {Array.from({length: totalDays}, (_, idx) => {
              const day = idx + 1;
              const dt = new Date(year, month, day);
              const key = toIsoDate(dt);
              const shift = getShiftForDate(dt);
              const holidayRaw = PUBLIC_HOLIDAYS_MAP[key];
              const holiday = holidayRaw
                ? localizeHolidayName(holidayRaw, lang)
                : undefined;
              const isToday = key === todayIso;

              return (
                <div
                  key={day}
                  title={
                    holiday
                      ? `${localizeDigits(day, lang)} ${monthOnlyName}: ${holiday}`
                      : shift === 'OFF'
                        ? `${localizeDigits(day, lang)} ${monthOnlyName}: ${t.shiftCalendar.weeklyOff}`
                        : `${localizeDigits(day, lang)} ${monthOnlyName}: ${shift} (${getTimingText(shift)})`
                  }
                  className={`min-w-0 overflow-hidden min-h-[60px] sm:min-h-[68px] rounded-xl border p-1 sm:p-1.5 flex flex-col items-center justify-center text-center transition-transform duration-150 hover:-translate-y-0.5 ${
                    holiday
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border-amber-400 dark:border-amber-600 border-dashed'
                      : SHIFT_CARD_STYLES[shift]
                  } ${
                    isToday
                      ? 'ring-2 ring-indigo-600 dark:ring-indigo-400 ring-offset-1 ring-offset-white dark:ring-offset-slate-900'
                      : ''
                  }`}
                >
                  <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold leading-none">
                    {localizeDigits(day, lang)}
                  </span>
                  <span className="font-mono font-extrabold text-[10px] sm:text-xs mt-1 leading-none whitespace-nowrap">
                    {holiday ? 'HOL' : shift}
                  </span>
                  {!holiday && shift !== 'OFF' && (
                    <span className="text-[8px] sm:text-[9px] font-semibold opacity-80 mt-0.5 leading-tight truncate max-w-full">
                      {getTimingText(shift)}
                    </span>
                  )}
                  {holiday && (
                    <span className="text-[8px] font-medium mt-0.5 leading-tight truncate max-w-full px-0.5">
                      {holiday}
                    </span>
                  )}
                </div>
              );
            })}

            {Array.from({length: trailingBlanks}, (_, i) => (
              <div
                key={`trail-${i}`}
                className="min-h-[60px] sm:min-h-[68px] rounded-xl bg-white/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/50"
                aria-hidden="true"
              />
            ))}
          </div>

          {/* Shift Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {pattern === 'ACB' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                {t.shiftCalendar.shiftLegend('A', getTimingText('A'))}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              {t.shiftCalendar.shiftLegend('B', getTimingText('B'))}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
              {t.shiftCalendar.shiftLegend('C', getTimingText('C'))}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              {t.shiftCalendar.off}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              {t.shiftCalendar.holiday}
            </span>
          </div>
        </div>

        {/* Options & Holidays Sidebar */}
        <aside className="w-full lg:w-80 p-4 sm:p-6 bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200/80 dark:border-slate-800 flex flex-col gap-5 shrink-0">
          <div className="space-y-3 pb-5 border-b border-slate-200/80 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              {t.shiftCalendar.optionsTitle}
            </h3>

            <div className="space-y-3 bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800">
              <div>
                <label
                  htmlFor="sc-pattern-select"
                  className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                >
                  {t.shiftCalendar.patternLabel}
                </label>
                <select
                  id="sc-pattern-select"
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value as ShiftPattern)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="ACB">{t.shiftCalendar.pattern3}</option>
                  <option value="BC">{t.shiftCalendar.pattern2}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="sc-timing-select"
                  className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                >
                  {t.shiftCalendar.timingLabel}
                </label>
                <select
                  id="sc-timing-select"
                  value={timingMode}
                  onChange={(e) =>
                    setTimingMode(e.target.value as ShiftTimingMode)
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="standard">{t.shiftCalendar.timingStandard}</option>
                  <option value="early">{t.shiftCalendar.timingEarly}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Gift className="w-4 h-4 text-rose-500" />
                {showAllHolidays
                  ? t.shiftCalendar.allHolidaysYear(yearLocalized)
                  : t.shiftCalendar.monthHolidays(monthOnlyName, yearLocalized)}
              </h3>
              <button
                type="button"
                onClick={() => setShowAllHolidays((v) => !v)}
                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors"
              >
                {showAllHolidays
                  ? t.shiftCalendar.btnThisMonth
                  : t.shiftCalendar.btnAllHolidays}
              </button>
            </div>

            {visibleHolidays.length === 0 ? (
              <div className="text-xs text-slate-500 dark:text-slate-400 text-center bg-slate-50 dark:bg-slate-950/50 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800">
                {t.shiftCalendar.noHolidays(monthOnlyName, yearLocalized)}
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {visibleHolidays.map((h) => (
                  <div
                    key={h.date}
                    className="p-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-mono tabular-nums font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap">
                      {localizeDigits(h.dayNum, lang)} {localizeMonthShort(h.monthShort, lang)} ({localizeWeekdayShort(h.weekdayShort, lang)})
                    </span>
                    <span className="font-semibold text-amber-950 dark:text-amber-100 text-right">
                      {localizeHolidayName(h.name, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/50 rounded-xl p-2.5 leading-relaxed">
              <strong className="text-amber-900 dark:text-amber-200">
                {t.shiftCalendar.noteLabel}
              </strong>{' '}
              {t.shiftCalendar.noteBody}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
