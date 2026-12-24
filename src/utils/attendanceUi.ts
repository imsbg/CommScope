import type {
  AttendanceCategory,
  EmployeeAttendance,
  RosterMeta,
} from '../types/attendance';

export interface CategoryStyle {
  cellBg: string;
  cellText: string;
  cellBorder: string;
  codeText: string;
  label: string;
}

export const CATEGORY_STYLES: Record<AttendanceCategory | 'future', CategoryStyle> = {
  present: {
    cellBg: 'bg-emerald-50/85 dark:bg-emerald-950/40',
    cellText: 'text-emerald-900 dark:text-emerald-200',
    cellBorder: 'border-emerald-200/80 dark:border-emerald-800/60',
    codeText: 'text-emerald-700 dark:text-emerald-300',
    label: 'Present',
  },
  absent: {
    cellBg: 'bg-red-50/90 dark:bg-red-950/45',
    cellText: 'text-red-900 dark:text-red-200',
    cellBorder: 'border-red-200/90 dark:border-red-800/60',
    codeText: 'text-red-700 dark:text-red-300',
    label: 'Absent',
  },
  attention: {
    cellBg: 'bg-amber-50/90 dark:bg-amber-950/40',
    cellText: 'text-amber-900 dark:text-amber-200',
    cellBorder: 'border-amber-200/90 dark:border-amber-800/60',
    codeText: 'text-amber-700 dark:text-amber-300',
    label: 'Needs Check',
  },
  off: {
    cellBg: 'bg-slate-100/85 dark:bg-slate-800/65',
    cellText: 'text-slate-700 dark:text-slate-300',
    cellBorder: 'border-slate-200 dark:border-slate-700',
    codeText: 'text-slate-700 dark:text-slate-200',
    label: 'Off / Holiday',
  },
  leave: {
    cellBg: 'bg-teal-50/85 dark:bg-teal-950/40',
    cellText: 'text-teal-900 dark:text-teal-200',
    cellBorder: 'border-teal-200/80 dark:border-teal-800/60',
    codeText: 'text-teal-700 dark:text-teal-300',
    label: 'Paid Leave',
  },
  unpaid: {
    cellBg: 'bg-rose-50/80 dark:bg-rose-950/35',
    cellText: 'text-rose-900 dark:text-rose-200',
    cellBorder: 'border-rose-200/80 dark:border-rose-800/60',
    codeText: 'text-rose-700 dark:text-rose-300',
    label: 'Unpaid Leave',
  },
  inactive: {
    cellBg: 'bg-slate-50 dark:bg-slate-900/70',
    cellText: 'text-slate-500 dark:text-slate-400',
    cellBorder: 'border-slate-200/70 dark:border-slate-800',
    codeText: 'text-slate-500 dark:text-slate-400',
    label: 'Not Active',
  },
  future: {
    cellBg: 'bg-white dark:bg-slate-950/40',
    cellText: 'text-slate-400 dark:text-slate-600',
    cellBorder: 'border-slate-100 dark:border-slate-800/60',
    codeText: 'text-slate-300 dark:text-slate-700',
    label: 'Upcoming',
  },
};

export interface RecentEmployeeItem {
  code: string;
  name: string;
  contractor: string;
  searchedAt: string;
}

const RECENT_KEY = 'shiftledger_recent_codes_v1';

export function loadRecentCodes(): RecentEmployeeItem[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 4) : [];
  } catch {
    return [];
  }
}

export function saveRecentCode(emp: EmployeeAttendance): RecentEmployeeItem[] {
  const existing = loadRecentCodes().filter(
    (item) => item.code.toUpperCase() !== emp.code.toUpperCase(),
  );
  const updated: RecentEmployeeItem[] = [
    {
      code: emp.code,
      name: emp.name,
      contractor: emp.contractor,
      searchedAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, 4);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function removeRecentCode(code: string): RecentEmployeeItem[] {
  const updated = loadRecentCodes().filter(
    (item) => item.code.toUpperCase() !== code.toUpperCase(),
  );
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadEmployeeCsv(emp: EmployeeAttendance, meta?: RosterMeta): void {
  const monthLabel = meta?.meta.monthLabel ?? 'Monthly';
  const headers = [
    'Employee Code',
    'Employee Name',
    'Contractor',
    'Status',
    'Reporting Manager',
    'Sanctioner',
    'Date',
    'Day',
    'Raw Code',
    'Base Code',
    'Meaning',
    'Approval Status',
    'Needs Verification',
  ];

  const rows = emp.days.map((d) => [
    emp.code,
    emp.name,
    emp.contractor,
    emp.status,
    emp.reporting,
    emp.sanctioner,
    d.dateIso,
    d.weekday,
    d.raw || '-',
    d.base || '-',
    d.meaning,
    d.pending ? 'Pending Supervisor Approval' : d.hasData ? 'Finalized' : 'No Data Yet',
    d.needsCheck ? 'Yes' : 'No',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeMonth = monthLabel.replace(/\s+/g, '_').toLowerCase();
  link.href = url;
  link.download = `${emp.code}_${safeMonth}_attendance.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
