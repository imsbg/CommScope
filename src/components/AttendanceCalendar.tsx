import {useMemo, useState} from 'react';
import {AlertCircle, CheckCircle2, Clock, Sparkles, X} from 'lucide-react';
import {PUBLIC_HOLIDAYS_MAP} from '../data/holidays';
import {
  UI_TEXT,
  localizeCodeMeaning,
  localizeDigits,
  localizeHolidayName,
  localizeMonthYear,
  localizeWeekdayShort,
} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';
import type {EmployeeAttendance, ParsedDayRecord, RosterMeta} from '../types/attendance';
import {CATEGORY_STYLES} from '../utils/attendanceUi';

interface AttendanceCalendarProps {
  employee: EmployeeAttendance;
  meta: RosterMeta['meta'];
  lang: Language;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function AttendanceCalendar({employee, meta, lang}: AttendanceCalendarProps) {
  const [selectedDay, setSelectedDay] = useState<ParsedDayRecord | null>(null);
  const t = UI_TEXT[lang];

  const leadingBlanks = useMemo(() => {
    const firstDayOfWeek = new Date(meta.year, meta.month, 1).getDay();
    return Array.from({length: firstDayOfWeek}, (_, i) => i);
  }, [meta.year, meta.month]);

  const selectedRecord = useMemo(() => {
    if (!selectedDay) return null;
    return employee.days.find((d) => d.day === selectedDay.day) ?? null;
  }, [employee.days, selectedDay]);

  const selectedHolidayRaw = selectedRecord
    ? PUBLIC_HOLIDAYS_MAP[selectedRecord.dateIso]
    : undefined;
  const selectedHolidayName = selectedHolidayRaw
    ? localizeHolidayName(selectedHolidayRaw, lang)
    : undefined;

  const localizedMonthLabel = localizeMonthYear(meta.month, meta.year, lang);

  return (
    <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs animate-fade-up h-full flex flex-col">
      <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {employee.name} · {localizedMonthLabel}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.calendar.datesRange(localizeDigits(meta.daysInMonth, lang))}
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <span>{t.calendar.dashedPending}</span>
          <span aria-hidden="true">·</span>
          <span>{t.calendar.rotaRotational}</span>
        </div>
      </div>

      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="grid [grid-template-columns:repeat(7,minmax(0,1fr))] gap-1 sm:gap-2 mb-2">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className={`text-center text-[11px] sm:text-xs font-bold py-1 ${
                  idx === 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {localizeWeekdayShort(day, lang)}
              </div>
            ))}
          </div>

          <div className="grid [grid-template-columns:repeat(7,minmax(0,1fr))] gap-1 sm:gap-2">
            {leadingBlanks.map((blankIdx) => (
              <div
                key={`blank-${blankIdx}`}
                className="min-h-[50px] sm:min-h-[62px]"
                aria-hidden="true"
              />
            ))}

            {employee.days.map((dayRec) => {
              const style = CATEGORY_STYLES[dayRec.category];
              const isSelected = selectedRecord?.day === dayRec.day;
              const rawHolidayName = PUBLIC_HOLIDAYS_MAP[dayRec.dateIso];
              const holidayName = rawHolidayName
                ? localizeHolidayName(rawHolidayName, lang)
                : undefined;
              const isLongLabel = dayRec.label.length >= 4;
              const meaning = localizeCodeMeaning(
                dayRec.base,
                dayRec.pending,
                dayRec.hasData,
                dayRec.raw,
                lang,
              );

              return (
                <button
                  key={dayRec.day}
                  type="button"
                  onClick={() =>
                    setSelectedDay((prev) => (prev?.day === dayRec.day ? null : dayRec))
                  }
                  aria-label={`${localizeDigits(dayRec.day, lang)} ${localizedMonthLabel}: ${meaning}${
                    holidayName ? ` (${holidayName})` : ''
                  }`}
                  className={`group relative min-w-0 overflow-hidden min-h-[50px] sm:min-h-[62px] p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    style.cellBg
                  } ${style.cellBorder} ${
                    dayRec.pending ? 'border-dashed border-2' : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-slate-900 dark:ring-white ring-offset-1 ring-offset-white dark:ring-offset-slate-900 scale-[1.03]'
                      : 'hover:-translate-y-0.5 hover:shadow-xs'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums text-[10px] sm:text-xs font-bold leading-none ${
                      dayRec.isSunday
                        ? 'text-rose-600 dark:text-rose-400'
                        : dayRec.hasData
                          ? 'text-slate-600 dark:text-slate-300'
                          : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {localizeDigits(dayRec.day, lang)}
                  </span>

                  {dayRec.hasData ? (
                    <span
                      className={`font-mono tabular-nums font-extrabold whitespace-nowrap max-w-full truncate leading-none mt-0.5 ${
                        isLongLabel
                          ? 'text-[8.5px] sm:text-[11px] tracking-tighter'
                          : 'text-[11px] sm:text-sm tracking-tight'
                      } ${style.codeText}`}
                    >
                      {dayRec.label}
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-slate-300 dark:text-slate-700 mt-0.5 leading-none">
                      -
                    </span>
                  )}

                  {dayRec.isRota && dayRec.hasData && (
                    <span className="text-[8px] font-semibold text-slate-500 dark:text-slate-400 leading-none hidden sm:block">
                      ROTA
                    </span>
                  )}
                  {holidayName && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-violet-500 absolute top-1 right-1 sm:top-1.5 sm:right-1.5"
                      title={holidayName}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Inspector */}
        {selectedRecord && (
          <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-scale-pop">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {selectedRecord.needsCheck ? (
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                ) : selectedRecord.pending ? (
                  <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <span className="font-mono tabular-nums">
                    {localizeDigits(selectedRecord.dateIso, lang)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{localizeWeekdayShort(selectedRecord.weekday, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {localizeCodeMeaning(
                      selectedRecord.base,
                      selectedRecord.pending,
                      selectedRecord.hasData,
                      selectedRecord.raw,
                      lang,
                    )}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>
                    {t.calendar.sheetEntry}{' '}
                    <strong className="font-mono text-slate-700 dark:text-slate-200">
                      {selectedRecord.raw || t.calendar.notYetPublished}
                    </strong>
                  </span>
                  {selectedRecord.isRota && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{t.calendar.rotationalSchedule}</span>
                    </>
                  )}
                  {selectedHolidayName && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-300 font-medium">
                        <Sparkles className="w-3 h-3" />
                        {selectedHolidayName}
                      </span>
                    </>
                  )}
                  {selectedRecord.pending && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-300 font-medium">
                        {t.calendar.waitingApproval}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" />
              {t.calendar.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
