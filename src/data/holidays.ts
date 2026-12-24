export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  year: number;
  month: number; // 0-indexed
  name: string;
  weekday: string;
  weekdayShort: string;
  formattedDate: string;
  monthShort: string;
  dayNum: string;
}

// Combined Public Holidays for 2026 & 2027 (Official Circulars)
export const PUBLIC_HOLIDAYS_MAP: Record<string, string> = {
  // 2026 Public Holidays
  '2026-01-01': 'New Year Day',
  '2026-01-26': 'Republic Day',
  '2026-04-03': 'Good Friday',
  '2026-04-14': 'Ambedkar Jayanti',
  '2026-05-01': 'May Day',
  '2026-08-15': 'Independence Day',
  '2026-09-14': 'Ganesh Chaturthi',
  '2026-09-15': 'Ganesh Chaturthi',
  '2026-10-02': 'Gandhi Jayanti',
  '2026-10-20': 'Dussehra',
  '2026-12-19': 'Goa Liberation Day',
  '2026-12-25': 'Christmas Day',

  // 2027 Public Holidays (Official Circular dated Nov 24, 2026)
  '2027-01-01': 'New Year Day',
  '2027-01-26': 'Republic Day',
  '2027-03-22': 'Holi',
  '2027-03-26': 'Good Friday',
  '2027-04-14': 'Birth Anniversary of Dr. Babasaheb Ambedkar',
  '2027-05-01': 'May Day',
  '2027-05-17': 'Eid-ul-zuha',
  '2027-09-04': 'Ganesh Chaturthi (1st day)',
  '2027-10-02': 'Gandhi Jayanti',
  '2027-10-09': 'Dussehra (Vijaya Dashmi)',
  '2027-10-29': 'Diwali',
  '2027-12-25': 'Christmas Day',
};

// Backwards-compatible alias
export const PUBLIC_HOLIDAYS_2027_MAP = PUBLIC_HOLIDAYS_MAP;

const WEEKDAYS_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const ALL_PUBLIC_HOLIDAYS: PublicHoliday[] = Object.entries(PUBLIC_HOLIDAYS_MAP)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([dateStr, name]) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return {
      date: dateStr,
      year: y,
      month: m - 1,
      name,
      weekday: WEEKDAYS_FULL[dt.getDay()],
      weekdayShort: WEEKDAYS_SHORT[dt.getDay()],
      formattedDate: `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1]} ${y}`,
      monthShort: MONTHS_SHORT[m - 1],
      dayNum: String(d).padStart(2, '0'),
    };
  });

export const PUBLIC_HOLIDAYS_2027: PublicHoliday[] = ALL_PUBLIC_HOLIDAYS.filter(
  (h) => h.year === 2027,
);

export function getDaysUntilHoliday(dateStr: string, referenceDate = new Date()): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatCountdownLabel(daysAway: number): string {
  if (daysAway === 0) return 'Today';
  if (daysAway === 1) return 'Tomorrow';
  if (daysAway < 0) return `${Math.abs(daysAway)}d ago`;
  return `In ${daysAway} days`;
}
