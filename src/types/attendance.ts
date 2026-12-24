export type AttendanceCategory =
  | 'present'
  | 'absent'
  | 'attention'
  | 'off'
  | 'leave'
  | 'unpaid'
  | 'inactive';

export interface AttendanceCodeMeta {
  code: string;
  label: string;
  category: AttendanceCategory;
  needsCheck: boolean;
  description: string;
}

export const ATTENDANCE_CODES: Record<string, AttendanceCodeMeta> = {
  P: {
    code: 'P',
    label: 'Present',
    category: 'present',
    needsCheck: false,
    description: 'Full shift attendance recorded.',
  },
  A: {
    code: 'A',
    label: 'Absent',
    category: 'absent',
    needsCheck: true,
    description: 'No attendance recorded for this working day.',
  },
  MP: {
    code: 'MP',
    label: 'Missing punch',
    category: 'attention',
    needsCheck: true,
    description: 'In or out biometric punch is missing.',
  },
  FD: {
    code: 'FD',
    label: 'Wrong shift assigned',
    category: 'attention',
    needsCheck: true,
    description: 'Shift mismatch detected; confirm schedule with supervisor.',
  },
  HD: {
    code: 'HD',
    label: 'Half day',
    category: 'attention',
    needsCheck: true,
    description: 'Partial shift recorded as half day.',
  },
  WO: {
    code: 'WO',
    label: 'Weekly off',
    category: 'off',
    needsCheck: false,
    description: 'Scheduled weekly rest day.',
  },
  WWO: {
    code: 'WWO',
    label: 'Worked on weekly off',
    category: 'present',
    needsCheck: false,
    description: 'Present and worked on scheduled weekly off.',
  },
  HO: {
    code: 'HO',
    label: 'Holiday',
    category: 'off',
    needsCheck: false,
    description: 'Official or rotational holiday.',
  },
  WHO: {
    code: 'WHO',
    label: 'Worked on a holiday',
    category: 'present',
    needsCheck: false,
    description: 'Present and worked on a designated holiday.',
  },
  PL: {
    code: 'PL',
    label: 'Privilege leave',
    category: 'leave',
    needsCheck: false,
    description: 'Approved paid privilege leave.',
  },
  SL: {
    code: 'SL',
    label: 'Sick leave',
    category: 'leave',
    needsCheck: false,
    description: 'Approved medical / sick leave.',
  },
  SLWP: {
    code: 'SLWP',
    label: 'Special leave without pay',
    category: 'unpaid',
    needsCheck: false,
    description: 'Special unpaid leave.',
  },
  LWP: {
    code: 'LWP',
    label: 'Leave without pay',
    category: 'unpaid',
    needsCheck: false,
    description: 'Unpaid leave.',
  },
  '--': {
    code: '--',
    label: 'Not active on this day',
    category: 'inactive',
    needsCheck: false,
    description: 'Employee was not active on roster on this date.',
  },
};

export const LEGEND_ORDER = [
  'P',
  'A',
  'MP',
  'FD',
  'HD',
  'WO',
  'WWO',
  'HO',
  'WHO',
  'PL',
  'SL',
  'SLWP',
  'LWP',
  '--',
] as const;

export interface RosterMeta {
  title: string;
  contact: string;
  meta: {
    year: number;
    month: number; // 0-indexed (0 = Jan, 11 = Dec)
    monthLabel: string;
    daysInMonth: number;
    dataThrough: number;
    updatedAt: string;
    count: number;
  };
  stats: {
    today: number;
    total: number;
  };
}

export interface ParsedDayRecord {
  day: number;
  dateIso: string;
  weekday: string;
  isSunday: boolean;
  raw: string;
  base: string;
  label: string;
  meaning: string;
  category: AttendanceCategory | 'future';
  pending: boolean;
  isRota: boolean;
  needsCheck: boolean;
  hasData: boolean;
}

export interface EmployeeSummary {
  presentTotal: number;
  pCount: number;
  wwoCount: number;
  whoCount: number;
  absentCount: number;
  missingPunchCount: number;
  wrongShiftCount: number;
  halfDayCount: number;
  weeklyOffCount: number;
  holidayCount: number;
  paidLeaveCount: number;
  unpaidLeaveCount: number;
  pendingCount: number;
  inactiveCount: number;
  attentionCount: number;
  attendanceRate: number;
  countsByBase: Record<string, number>;
}

export interface EmployeeAttendance {
  code: string;
  name: string;
  contractor: string;
  status: string;
  reporting: string;
  sanctioner: string;
  days: ParsedDayRecord[];
  attentionDays: ParsedDayRecord[];
  summary: EmployeeSummary;
  fetchedAt: string;
}

export interface LookupResponse {
  ok: boolean;
  emp?: EmployeeAttendance;
  meta?: RosterMeta;
  msg?: string;
}
