import {
  ATTENDANCE_CODES,
  type EmployeeAttendance,
  type ParsedDayRecord,
  type RosterMeta,
} from '../types/attendance';

export const GAS_DEPLOYMENT_ID =
  'AKfycby36cZoR7DPCNyMd7JF6Fx__dRbfM5BxUnoUZnAQTgGVnAyFkvkUqaibprU3eMkNgfl';
export const GAS_BASE_URL = `https://script.google.com/macros/s/${GAS_DEPLOYMENT_ID}`;
export const EXEC_URL = `${GAS_BASE_URL}/exec`;
export const CALLBACK_URL = `${GAS_BASE_URL}/callback?nocache_id=0`;

const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const CODE_PATTERN = /^[A-Za-z0-9\-_/\s]{1,40}$/;

interface CachedMeta {
  data: RosterMeta;
  expiresAt: number;
}

let cachedMeta: CachedMeta | null = null;
const META_TTL_MS = 5 * 60 * 1000;

function extractJsonObjectAfter(source: string, marker: string): Record<string, unknown> | null {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const braceStart = source.indexOf('{', idx + marker.length);
  if (braceStart === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = braceStart; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        const jsonSlice = source.slice(braceStart, i + 1);
        return JSON.parse(jsonSlice) as Record<string, unknown>;
      }
    }
  }
  return null;
}

function decodeJsStringContent(inner: string): string {
  let out = '';
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    i++;
    if (i >= inner.length) break;
    const esc = inner[i];
    if (esc === 'x' && i + 2 < inner.length) {
      const hex = inner.slice(i + 1, i + 3);
      const code = Number.parseInt(hex, 16);
      if (!Number.isNaN(code)) {
        out += String.fromCharCode(code);
        i += 2;
        continue;
      }
    } else if (esc === 'u' && i + 4 < inner.length) {
      const hex = inner.slice(i + 1, i + 5);
      const code = Number.parseInt(hex, 16);
      if (!Number.isNaN(code)) {
        out += String.fromCharCode(code);
        i += 4;
        continue;
      }
    } else if (esc === 'n') {
      out += '\n';
      continue;
    } else if (esc === 'r') {
      out += '\r';
      continue;
    } else if (esc === 't') {
      out += '\t';
      continue;
    } else if (esc === 'b') {
      out += '\b';
      continue;
    } else if (esc === 'f') {
      out += '\f';
      continue;
    }
    out += esc;
  }
  return out;
}

function extractGoogScriptInitJson(htmlText: string): string | null {
  const marker = 'goog.script.init(';
  const idx = htmlText.indexOf(marker);
  if (idx === -1) return null;
  const firstQuote = htmlText.indexOf('"', idx + marker.length);
  if (firstQuote === -1) return null;

  let escaped = false;
  for (let i = firstQuote + 1; i < htmlText.length; i++) {
    const ch = htmlText[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      const inner = htmlText.slice(firstQuote + 1, i);
      return decodeJsStringContent(inner);
    }
  }
  return null;
}

export async function fetchRosterMeta(forceRefresh = false): Promise<RosterMeta> {
  if (!forceRefresh && cachedMeta && Date.now() < cachedMeta.expiresAt) {
    return cachedMeta.data;
  }

  const response = await fetch(EXEC_URL, {
    headers: {
      'User-Agent': 'CommScope-Attendance-Proxy/1.0',
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Upstream roster metadata returned HTTP ${response.status}`);
  }

  const body = await response.text();
  const initJsonString = extractGoogScriptInitJson(body);
  if (!initJsonString) {
    throw new Error('Could not parse roster initialization payload.');
  }

  const initObj = JSON.parse(initJsonString) as {userHtml?: string};
  if (!initObj.userHtml) {
    throw new Error('Roster HTML payload was empty.');
  }

  const info = extractJsonObjectAfter(initObj.userHtml, 'var INFO =') as unknown as RosterMeta | null;
  if (!info || !info.meta) {
    throw new Error('Could not extract roster metadata.');
  }

  cachedMeta = {
    data: info,
    expiresAt: Date.now() + META_TTL_MS,
  };
  return info;
}

function parseEmployeeDays(
  rawDays: string[],
  meta: RosterMeta['meta'],
): {
  days: ParsedDayRecord[];
  attentionDays: ParsedDayRecord[];
  summary: EmployeeAttendance['summary'];
} {
  const days: ParsedDayRecord[] = [];
  const attentionDays: ParsedDayRecord[] = [];
  const countsByBase: Record<string, number> = {};

  let presentTotal = 0;
  let pCount = 0;
  let wwoCount = 0;
  let whoCount = 0;
  let absentCount = 0;
  let missingPunchCount = 0;
  let wrongShiftCount = 0;
  let halfDayCount = 0;
  let weeklyOffCount = 0;
  let holidayCount = 0;
  let paidLeaveCount = 0;
  let unpaidLeaveCount = 0;
  let pendingCount = 0;
  let inactiveCount = 0;

  for (let d = 1; d <= meta.daysInMonth; d++) {
    const raw = (rawDays[d - 1] ?? '').trim();
    const dateObj = new Date(meta.year, meta.month, d);
    const dowIdx = dateObj.getDay();
    const weekday = DOW_SHORT[dowIdx];
    const dateIso = `${meta.year}-${String(meta.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    if (d > meta.dataThrough || !raw) {
      days.push({
        day: d,
        dateIso,
        weekday,
        isSunday: dowIdx === 0,
        raw: '',
        base: '',
        label: '',
        meaning: 'No data published yet',
        category: 'future',
        pending: false,
        isRota: false,
        needsCheck: false,
        hasData: false,
      });
      continue;
    }

    const pending = /\(pending\)/i.test(raw);
    const isRota = /\(rota\)/i.test(raw);
    const base = raw.replace(/\((pending|rota)\)/gi, '').trim().toUpperCase();
    const codeInfo = ATTENDANCE_CODES[base];
    const label = `${base}${pending ? '*' : ''}`;
    const baseMeaning = codeInfo ? codeInfo.label : raw;
    const meaning = pending ? `${baseMeaning} (waiting for approval)` : baseMeaning;
    const category = codeInfo ? codeInfo.category : 'inactive';
    const needsCheck = Boolean(codeInfo?.needsCheck || pending);

    countsByBase[base] = (countsByBase[base] || 0) + 1;

    if (pending) pendingCount++;
    if (base === 'P') {
      pCount++;
      presentTotal++;
    } else if (base === 'WWO') {
      wwoCount++;
      presentTotal++;
    } else if (base === 'WHO') {
      whoCount++;
      presentTotal++;
    } else if (base === 'A') {
      absentCount++;
    } else if (base === 'MP') {
      missingPunchCount++;
    } else if (base === 'FD') {
      wrongShiftCount++;
    } else if (base === 'HD') {
      halfDayCount++;
    } else if (base === 'WO') {
      weeklyOffCount++;
    } else if (base === 'HO') {
      holidayCount++;
    } else if (base === 'PL' || base === 'SL') {
      paidLeaveCount++;
    } else if (base === 'SLWP' || base === 'LWP') {
      unpaidLeaveCount++;
    } else if (base === '--') {
      inactiveCount++;
    }

    const record: ParsedDayRecord = {
      day: d,
      dateIso,
      weekday,
      isSunday: dowIdx === 0,
      raw,
      base,
      label,
      meaning,
      category,
      pending,
      isRota,
      needsCheck,
      hasData: true,
    };

    days.push(record);
    if (needsCheck) {
      attentionDays.push(record);
    }
  }

  const workingDaysDenominator = Math.max(
    0,
    meta.dataThrough - weeklyOffCount - holidayCount - inactiveCount,
  );
  const effectivePresent = presentTotal + halfDayCount * 0.5;
  const attendanceRate =
    workingDaysDenominator > 0
      ? Math.min(100, Math.round((effectivePresent / workingDaysDenominator) * 1000) / 10)
      : 0;

  return {
    days,
    attentionDays,
    summary: {
      presentTotal,
      pCount,
      wwoCount,
      whoCount,
      absentCount,
      missingPunchCount,
      wrongShiftCount,
      halfDayCount,
      weeklyOffCount,
      holidayCount,
      paidLeaveCount,
      unpaidLeaveCount,
      pendingCount,
      inactiveCount,
      attentionCount: attentionDays.length,
      attendanceRate,
      countsByBase,
    },
  };
}

export async function lookupEmployeeInGas(
  code: string,
  meta: RosterMeta,
): Promise<{ok: boolean; emp?: EmployeeAttendance; msg?: string}> {
  const payload = new URLSearchParams({
    request: JSON.stringify(['lookup', JSON.stringify([code]), null, [0], null, null, 1, 0]),
  });

  const response = await fetch(CALLBACK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'X-Same-Domain': '1',
      'User-Agent': 'CommScope-Attendance-Proxy/1.0',
    },
    body: payload.toString(),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Attendance service returned HTTP ${response.status}`);
  }

  const rawText = await response.text();
  const cleaned = rawText.replace(/^\)\]\}'\s*/, '');
  const envelope = JSON.parse(cleaned) as Array<[string, [number, string]]>;
  const execEntry = envelope.find((entry) => entry[0] === 'op.exec');
  if (!execEntry || !execEntry[1] || typeof execEntry[1][1] !== 'string') {
    throw new Error('Unexpected response format from attendance service.');
  }

  const result = JSON.parse(execEntry[1][1]) as {
    ok: boolean;
    msg?: string;
    emp?: {
      code: string;
      name: string;
      contractor: string;
      status: string;
      reporting?: string;
      sanctioner?: string;
      days: string[];
    };
  };

  if (!result.ok || !result.emp) {
    return {
      ok: false,
      msg: result.msg || `No attendance record found for "${code}".`,
    };
  }

  const parsed = parseEmployeeDays(result.emp.days || [], meta.meta);

  return {
    ok: true,
    emp: {
      code: result.emp.code,
      name: result.emp.name,
      contractor: result.emp.contractor,
      status: result.emp.status,
      reporting: result.emp.reporting || 'Not listed',
      sanctioner: result.emp.sanctioner || 'Not listed',
      days: parsed.days,
      attentionDays: parsed.attentionDays,
      summary: parsed.summary,
      fetchedAt: new Date().toISOString(),
    },
  };
}
