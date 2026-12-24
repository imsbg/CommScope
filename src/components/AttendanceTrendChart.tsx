import {useMemo} from 'react';
import {
  CODE_TRANSLATIONS,
  UI_TEXT,
  localizeDigits,
  localizeMonthYear,
} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';
import {
  ATTENDANCE_CODES,
  LEGEND_ORDER,
  type EmployeeAttendance,
  type RosterMeta,
} from '../types/attendance';
import {CATEGORY_STYLES} from '../utils/attendanceUi';

interface AttendanceTrendChartProps {
  employee: EmployeeAttendance;
  meta: RosterMeta['meta'];
  lang: Language;
}

interface WeekBucket {
  label: string;
  rangeLabel: string;
  presentDays: number;
  workingDays: number;
  rate: number;
  issues: number;
  issueTags: string[];
}

export function AttendanceTrendChart({employee, meta, lang}: AttendanceTrendChartProps) {
  const t = UI_TEXT[lang];
  const codeText = CODE_TRANSLATIONS[lang];

  const weeks = useMemo<WeekBucket[]>(() => {
    const published = employee.days.filter((d) => d.hasData);
    const buckets: WeekBucket[] = [];

    for (let start = 1; start <= meta.daysInMonth; start += 7) {
      const end = Math.min(start + 6, meta.daysInMonth);
      const slice = published.filter((d) => d.day >= start && d.day <= end);
      if (slice.length === 0) continue;

      let present = 0;
      let working = 0;
      let issues = 0;
      const weekCodeCounts: Record<string, number> = {};

      for (const day of slice) {
        if (day.category === 'present') {
          present += 1;
          working += 1;
        } else if (day.base === 'HD') {
          present += 0.5;
          working += 1;
          issues += 1;
          weekCodeCounts.HD = (weekCodeCounts.HD ?? 0) + 1;
        } else if (day.category === 'absent' || day.category === 'attention') {
          working += 1;
          issues += 1;
          weekCodeCounts[day.base] = (weekCodeCounts[day.base] ?? 0) + 1;
        } else if (day.category === 'leave' || day.category === 'unpaid') {
          working += 1;
        }
      }

      const rate =
        working > 0 ? Math.min(100, Math.round((present / working) * 100)) : 100;

      const issueTags = Object.entries(weekCodeCounts).map(
        ([code, count]) => `${localizeDigits(count, lang)} ${code}`,
      );

      buckets.push({
        label: `W${buckets.length + 1}`,
        rangeLabel: t.chart.daysRange(
          localizeDigits(start, lang),
          localizeDigits(end, lang),
        ),
        presentDays: present,
        workingDays: working,
        rate,
        issues,
        issueTags,
      });
    }

    return buckets;
  }, [employee.days, meta.daysInMonth, lang, t]);

  const svgWidth = 520;
  const svgHeight = 174;
  const padLeft = 36;
  const padRight = 32;
  const padTop = 18;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const points = useMemo(() => {
    if (weeks.length === 0) return [];
    return weeks.map((w, idx) => {
      const x =
        weeks.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (weeks.length - 1)) * plotW;
      const y = padTop + ((100 - w.rate) / 100) * plotH;
      return {x, y, ...w};
    });
  }, [weeks, plotW, plotH]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cx = (prev.x + curr.x) / 2;
      d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const baseLineY = padTop + plotH;
    return `${linePath} L ${points[points.length - 1].x} ${baseLineY} L ${points[0].x} ${baseLineY} Z`;
  }, [linePath, points, plotH]);

  // Full code-level breakdown across everything present in this employee's attendance
  const statusBadges = useMemo(() => {
    const CATEGORY_DOT_BG: Record<string, string> = {
      present: 'bg-emerald-500',
      absent: 'bg-red-500',
      attention: 'bg-amber-500',
      off: 'bg-sky-500',
      leave: 'bg-teal-500',
      unpaid: 'bg-rose-500',
      inactive: 'bg-slate-400',
    };

    const badges: Array<{
      code: string;
      label: string;
      count: number;
      dotBg: string;
      cellBg: string;
      cellBorder: string;
      codeText: string;
    }> = [];

    const seen = new Set<string>();
    for (const codeKey of LEGEND_ORDER) {
      const count = employee.summary.countsByBase[codeKey] ?? 0;
      if (count <= 0) continue;
      seen.add(codeKey);
      const def = ATTENDANCE_CODES[codeKey];
      const style = CATEGORY_STYLES[def.category];
      badges.push({
        code: codeKey,
        label: codeText[codeKey]?.label ?? def.label,
        count,
        dotBg: CATEGORY_DOT_BG[def.category] ?? 'bg-slate-400',
        cellBg: style.cellBg,
        cellBorder: style.cellBorder,
        codeText: style.codeText,
      });
    }

    for (const [codeKey, count] of Object.entries(employee.summary.countsByBase)) {
      if (count <= 0 || seen.has(codeKey)) continue;
      const def = ATTENDANCE_CODES[codeKey];
      const cat = def ? def.category : 'attention';
      const style = CATEGORY_STYLES[cat];
      badges.push({
        code: codeKey,
        label: codeText[codeKey]?.label ?? def?.label ?? codeKey,
        count,
        dotBg: CATEGORY_DOT_BG[cat] ?? 'bg-amber-500',
        cellBg: style.cellBg,
        cellBorder: style.cellBorder,
        codeText: style.codeText,
      });
    }

    return badges;
  }, [employee.summary.countsByBase, codeText]);

  const distribution = useMemo(() => {
    const s = employee.summary;
    const publishedCount = employee.days.filter((d) => d.hasData).length;
    const total = Math.max(1, publishedCount || meta.dataThrough);
    const toPct = (n: number) => (n / total) * 100;

    const presentPct = Math.round(toPct(s.presentTotal));
    const offHolidayCount = s.weeklyOffCount + s.holidayCount;
    const attentionOnlyCount = s.missingPunchCount + s.wrongShiftCount + s.halfDayCount;
    const absentUnpaidCount = s.absentCount + s.unpaidLeaveCount;

    return {
      totalCount: publishedCount || meta.dataThrough,
      presentPct,
      segments: [
        {key: 'present', pct: toPct(s.presentTotal), cls: 'bg-emerald-500'},
        {key: 'off', pct: toPct(offHolidayCount), cls: 'bg-sky-400 dark:bg-sky-600'},
        {key: 'leave', pct: toPct(s.paidLeaveCount), cls: 'bg-teal-500'},
        {key: 'attention', pct: toPct(attentionOnlyCount), cls: 'bg-amber-400 dark:bg-amber-500'},
        {key: 'absent', pct: toPct(absentUnpaidCount), cls: 'bg-rose-500'},
        {key: 'inactive', pct: toPct(s.inactiveCount), cls: 'bg-slate-400 dark:bg-slate-600'},
      ].filter((seg) => seg.pct > 0),
    };
  }, [employee.days, employee.summary, meta.dataThrough]);

  const localizedMonth = localizeMonthYear(meta.month, meta.year, lang);

  return (
    <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.chart.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.chart.subtitle(localizedMonth, localizeDigits(meta.dataThrough, lang))}
          </p>
        </div>
      </div>

      {/* Complete breakdown of all attendance codes present for this employee (P, MP, FD, A, HD, WO, HO, Leaves, etc.) */}
      {statusBadges.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {statusBadges.map((item) => (
            <span
              key={item.code}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${item.cellBg} ${item.cellBorder} ${item.codeText}`}
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotBg}`} aria-hidden="true" />
              <span className="font-mono font-bold">{item.code}</span>
              <span className="font-medium opacity-85">{item.label}</span>
              <span className="font-mono tabular-nums font-extrabold">
                ({localizeDigits(item.count, lang)})
              </span>
            </span>
          ))}
        </div>
      )}

      {/* Smooth SVG Area Chart */}
      {points.length > 0 && (
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-44 sm:h-48 select-none"
            role="img"
            aria-label={t.chart.title}
          >
            <defs>
              <linearGradient id="shiftledgerAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0, 50, 100].map((val) => {
              const y = padTop + ((100 - val) / 100) * plotH;
              return (
                <g key={val}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono tabular-nums"
                  >
                    {localizeDigits(val, lang)}%
                  </text>
                </g>
              );
            })}

            <path d={areaPath} fill="url(#shiftledgerAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="animate-draw-line"
            />

            {points.map((pt) => (
              <g key={pt.label}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  className={`fill-white dark:fill-slate-900 ${
                    pt.issues > 0
                      ? 'stroke-amber-500 dark:stroke-amber-400'
                      : 'stroke-emerald-600 dark:stroke-emerald-400'
                  }`}
                  strokeWidth="2.5"
                />
                <text
                  x={pt.x}
                  y={Math.max(12, pt.y - 10)}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono font-semibold tabular-nums"
                >
                  {localizeDigits(pt.rate, lang)}%
                </text>
                <text
                  x={pt.x}
                  y={svgHeight - 16}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-medium"
                >
                  {pt.rangeLabel}
                </text>
                {pt.issueTags.length > 0 && (
                  <text
                    x={pt.x}
                    y={svgHeight - 3}
                    textAnchor="middle"
                    className="fill-amber-700 dark:fill-amber-400 text-[9px] font-mono font-bold tabular-nums"
                  >
                    {pt.issueTags.join(' · ')}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      )}

      {/* Segmented Month Distribution Bar */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
          <span>{t.chart.monthDist(localizeDigits(distribution.totalCount, lang))}</span>
          <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-200">
            {t.chart.activePct(localizeDigits(distribution.presentPct, lang))}
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
          {distribution.segments.map((seg) => (
            <div
              key={seg.key}
              style={{width: `${seg.pct}%`}}
              className={`h-full transition-all duration-300 ${seg.cls}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
