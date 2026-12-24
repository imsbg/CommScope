import {jsPDF} from 'jspdf';
import {PUBLIC_HOLIDAYS_MAP} from '../data/holidays';
import {
  CODE_TRANSLATIONS,
  UI_TEXT,
  localizeCodeMeaning,
  localizeDigits,
  localizeMonthYear,
  localizeStatusText,
  localizeWeekdayShort,
} from '../i18n/translations';
import type {Language} from '../shared/seoRoutes';
import {
  ATTENDANCE_CODES,
  LEGEND_ORDER,
  type AttendanceCategory,
  type EmployeeAttendance,
  type RosterMeta,
} from '../types/attendance';

const FONT_STACK = "'Google Sans', 'Noto Sans Oriya', 'Noto Sans Devanagari', system-ui, sans-serif";
const PLAY_STORE_URL = 'https://play.google.com/store/apps/dev?id=6501689567504406715';

const PDF_COLORS: Record<
  AttendanceCategory | 'future',
  {bg: string; border: string; code: string; day: string}
> = {
  present: {bg: '#ecfdf5', border: '#a7f3d0', code: '#047857', day: '#065f46'},
  absent: {bg: '#fef2f2', border: '#fecaca', code: '#b91c1c', day: '#991b1b'},
  attention: {bg: '#fffbeb', border: '#fde68a', code: '#b45309', day: '#92400e'},
  off: {bg: '#f1f5f9', border: '#cbd5e1', code: '#334155', day: '#475569'},
  leave: {bg: '#f0fdfa', border: '#99f6e4', code: '#0f766e', day: '#115e59'},
  unpaid: {bg: '#fff1f2', border: '#fecdd3', code: '#be123c', day: '#9f1239'},
  inactive: {bg: '#f8fafc', border: '#e2e8f0', code: '#64748b', day: '#64748b'},
  future: {bg: '#ffffff', border: '#f1f5f9', code: '#cbd5e1', day: '#94a3b8'},
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  dashed = false,
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = dashed ? 2 : 1.4;
    if (dashed) ctx.setLineDash([5, 3]);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function createA4Canvas(): {canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; w: number; h: number} {
  // 1240 x 1754 (~150 DPI A4): crisp typography while gentle on low-RAM mobile devices
  const w = 1240;
  const h = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  return {canvas, ctx, w, h};
}

export async function downloadEmployeePdf(
  emp: EmployeeAttendance,
  meta: RosterMeta,
  lang: Language,
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const t = UI_TEXT[lang];
  const codeText = CODE_TRANSLATIONS[lang];
  const m = meta.meta;
  const monthLabel = localizeMonthYear(m.month, m.year, lang);
  const localeCode = lang === 'or' ? 'or-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  const generatedStr = localizeDigits(
    new Date().toLocaleDateString(localeCode, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    lang,
  );

  // ---------------- PAGE 1: Profile, Team Leader/Supervisor, KPIs & Calendar ----------------
  const p1 = createA4Canvas();
  const {ctx, w} = p1;
  const pad = 56;
  const innerW = w - pad * 2;
  let y = 52;

  // Top Header Band
  drawRoundRect(ctx, pad, y, innerW, 136, 20, '#4f46e5');
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 32px ${FONT_STACK}`;
  ctx.fillText(t.brandName, pad + 28, y + 52);

  ctx.fillStyle = '#e0e7ff';
  ctx.font = `500 18px ${FONT_STACK}`;
  ctx.fillText(`${t.pdf.reportTitle} · ${monthLabel}`, pad + 28, y + 88);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e0e7ff';
  ctx.font = `500 16px ${FONT_STACK}`;
  ctx.fillText(`${t.pdf.generatedOn}: ${generatedStr}`, w - pad - 28, y + 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText(emp.code, w - pad - 28, y + 88);
  ctx.textAlign = 'left';
  y += 160;

  // Employee Identity Card
  drawRoundRect(ctx, pad, y, innerW, 114, 18, '#f8fafc', '#cbd5e1');
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 26px ${FONT_STACK}`;
  ctx.fillText(emp.name, pad + 24, y + 46);

  ctx.fillStyle = '#475569';
  ctx.font = `500 17px ${FONT_STACK}`;
  ctx.fillText(
    `${t.pdf.employeeCode}: ${emp.code}   |   ${t.pdf.contractor}: ${emp.contractor}   |   ${t.pdf.status}: ${localizeStatusText(emp.status, lang)}`,
    pad + 24,
    y + 84,
  );
  y += 134;

  // Team Leader & Shift Supervisor Cards
  const halfW = (innerW - 20) / 2;
  drawRoundRect(ctx, pad, y, halfW, 96, 16, '#eef2ff', '#c7d2fe');
  ctx.fillStyle = '#4338ca';
  ctx.font = `600 15px ${FONT_STACK}`;
  ctx.fillText(t.supervisor.teamLeader, pad + 22, y + 36);
  ctx.fillStyle = '#1e1b4b';
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText(
    emp.reporting === 'Not listed' ? t.supervisor.notListed : emp.reporting,
    pad + 22,
    y + 70,
  );

  const supX = pad + halfW + 20;
  drawRoundRect(ctx, supX, y, halfW, 96, 16, '#ecfdf5', '#a7f3d0');
  ctx.fillStyle = '#047857';
  ctx.font = `600 15px ${FONT_STACK}`;
  ctx.fillText(t.supervisor.shiftSupervisor, supX + 22, y + 36);
  ctx.fillStyle = '#064e3b';
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText(
    emp.sanctioner === 'Not listed' ? t.supervisor.notListed : emp.sanctioner,
    supX + 22,
    y + 70,
  );
  y += 116;

  // 4 KPI Cards
  const kpiGap = 16;
  const kpiW = (innerW - kpiGap * 3) / 4;
  const leavesAndOffs =
    emp.summary.weeklyOffCount +
    emp.summary.holidayCount +
    emp.summary.paidLeaveCount +
    emp.summary.unpaidLeaveCount;
  const kpis = [
    {
      label: t.kpi.attendanceRate,
      val: `${localizeDigits(emp.summary.attendanceRate.toFixed(1), lang)}%`,
      sub: t.kpi.throughDay(localizeDigits(m.dataThrough, lang)),
      bg: '#f8fafc',
      valColor: '#0f172a',
    },
    {
      label: t.kpi.presentDays,
      val: localizeDigits(emp.summary.presentTotal, lang),
      sub: `${localizeDigits(emp.summary.pCount, lang)} P · ${localizeDigits(emp.summary.wwoCount, lang)} WWO`,
      bg: '#ecfdf5',
      valColor: '#047857',
    },
    {
      label: t.kpi.attentionNeeded,
      val: localizeDigits(emp.summary.attentionCount, lang),
      sub: `${localizeDigits(emp.summary.absentCount, lang)} A · ${localizeDigits(emp.summary.missingPunchCount, lang)} MP`,
      bg: '#fffbeb',
      valColor: '#b45309',
    },
    {
      label: t.kpi.offsLeaves,
      val: localizeDigits(leavesAndOffs, lang),
      sub: `${localizeDigits(emp.summary.weeklyOffCount, lang)} WO · ${localizeDigits(emp.summary.holidayCount, lang)} HO`,
      bg: '#f1f5f9',
      valColor: '#334155',
    },
  ];

  kpis.forEach((k, idx) => {
    const kx = pad + idx * (kpiW + kpiGap);
    drawRoundRect(ctx, kx, y, kpiW, 114, 16, k.bg, '#e2e8f0');
    ctx.fillStyle = '#64748b';
    ctx.font = `600 14px ${FONT_STACK}`;
    ctx.fillText(k.label, kx + 18, y + 32);
    ctx.fillStyle = k.valColor;
    ctx.font = `700 32px ${FONT_STACK}`;
    ctx.fillText(k.val, kx + 18, y + 72);
    ctx.fillStyle = '#64748b';
    ctx.font = `500 13px ${FONT_STACK}`;
    ctx.fillText(k.sub, kx + 18, y + 98);
  });
  y += 140;

  // Monthly Attendance Calendar Card
  drawRoundRect(ctx, pad, y, innerW, 930, 20, '#ffffff', '#cbd5e1');
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText(`${t.pdf.calendarTitle} (${monthLabel})`, pad + 26, y + 44);
  ctx.fillStyle = '#64748b';
  ctx.font = `500 14px ${FONT_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `${t.calendar.dashedPending}  ·  ${t.calendar.rotaRotational}`,
    w - pad - 26,
    y + 44,
  );
  ctx.textAlign = 'left';

  const calPadX = pad + 26;
  const calW = innerW - 52;
  const colGap = 12;
  const cellW = (calW - colGap * 6) / 7;
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const headerY = y + 84;

  weekdays.forEach((wd, idx) => {
    ctx.fillStyle = idx === 0 ? '#dc2626' : '#475569';
    ctx.font = `700 16px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(localizeWeekdayShort(wd, lang), calPadX + idx * (cellW + colGap) + cellW / 2, headerY);
  });
  ctx.textAlign = 'left';

  const firstDow = new Date(m.year, m.month, 1).getDay();
  const totalSlots = firstDow + emp.days.length;
  const rowsCount = Math.ceil(totalSlots / 7);
  const gridStartY = headerY + 22;
  const rowGap = 12;
  const cellH = Math.min(126, Math.floor((800 - rowGap * (rowsCount - 1)) / rowsCount));

  emp.days.forEach((dayRec, idx) => {
    const slot = firstDow + idx;
    const col = slot % 7;
    const row = Math.floor(slot / 7);
    const cx = calPadX + col * (cellW + colGap);
    const cy = gridStartY + row * (cellH + rowGap);
    const st = PDF_COLORS[dayRec.category];

    drawRoundRect(ctx, cx, cy, cellW, cellH, 14, st.bg, st.border, dayRec.pending);

    ctx.textAlign = 'center';
    ctx.fillStyle = dayRec.isSunday ? '#dc2626' : st.day;
    ctx.font = `700 17px ${FONT_STACK}`;
    ctx.fillText(localizeDigits(dayRec.day, lang), cx + cellW / 2, cy + 32);

    ctx.fillStyle = st.code;
    ctx.font = `700 ${dayRec.label.length >= 4 ? '18px' : '24px'} ${FONT_STACK}`;
    ctx.fillText(dayRec.hasData ? dayRec.label : '-', cx + cellW / 2, cy + 68);

    if (dayRec.isRota && dayRec.hasData) {
      ctx.fillStyle = '#64748b';
      ctx.font = `600 12px ${FONT_STACK}`;
      ctx.fillText('ROTA', cx + cellW / 2, cy + 92);
    }

    if (PUBLIC_HOLIDAYS_MAP[dayRec.dateIso]) {
      ctx.beginPath();
      ctx.arc(cx + cellW - 14, cy + 16, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#8b5cf6';
      ctx.fill();
    }
    ctx.textAlign = 'left';
  });

  // Page 1 Footer (clickable project link)
  ctx.fillStyle = '#4f46e5';
  ctx.font = `600 15px ${FONT_STACK}`;
  ctx.fillText(t.pdf.noteFooter, pad, p1.h - 40);
  const p1FooterW = ctx.measureText(t.pdf.noteFooter).width;
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(pad, p1.h - 36);
  ctx.lineTo(pad + p1FooterW, p1.h - 36);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = `500 14px ${FONT_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${localizeDigits('1', lang)} / ${localizeDigits('2', lang)}`, w - pad, p1.h - 40);
  ctx.textAlign = 'left';

  const imgPage1 = p1.canvas.toDataURL('image/jpeg', 0.92);
  p1.canvas.width = 0;
  p1.canvas.height = 0;

  // ---------------- PAGE 2: Daily Records & Attendance Status Code Reference ----------------
  const p2 = createA4Canvas();
  const ctx2 = p2.ctx;
  let y2 = 52;

  // Compact Header Banner on Page 2
  drawRoundRect(ctx2, pad, y2, innerW, 76, 16, '#f8fafc', '#cbd5e1');
  ctx2.fillStyle = '#0f172a';
  ctx2.font = `700 22px ${FONT_STACK}`;
  ctx2.fillText(`${emp.name} (${emp.code}) · ${monthLabel}`, pad + 24, y2 + 46);
  ctx2.textAlign = 'right';
  ctx2.fillStyle = '#475569';
  ctx2.font = `500 15px ${FONT_STACK}`;
  ctx2.fillText(`${t.supervisor.teamLeader}: ${emp.reporting}`, w - pad - 24, y2 + 46);
  ctx2.textAlign = 'left';
  y2 += 96;

  // Daily Records Compact 2-Column List
  const published = emp.days.filter((d) => d.hasData);
  const perCol = Math.ceil(published.length / 2);
  const listH = Math.max(140, perCol * 28 + 64);

  drawRoundRect(ctx2, pad, y2, innerW, listH, 16, '#ffffff', '#cbd5e1');
  ctx2.fillStyle = '#0f172a';
  ctx2.font = `700 19px ${FONT_STACK}`;
  ctx2.fillText(t.pdf.dailySummaryTitle, pad + 22, y2 + 36);

  const colW2 = (innerW - 60) / 2;
  published.forEach((d, idx) => {
    const colIdx = idx < perCol ? 0 : 1;
    const rowIdx = colIdx === 0 ? idx : idx - perCol;
    const rx = pad + 22 + colIdx * (colW2 + 24);
    const ry = y2 + 68 + rowIdx * 28;
    const st = PDF_COLORS[d.category];

    ctx2.fillStyle = '#475569';
    ctx2.font = `600 13px ${FONT_STACK}`;
    ctx2.fillText(
      `${localizeDigits(d.dateIso, lang)} (${localizeWeekdayShort(d.weekday, lang)})`,
      rx,
      ry,
    );

    ctx2.fillStyle = st.code;
    ctx2.font = `700 14px ${FONT_STACK}`;
    ctx2.fillText(d.label, rx + 175, ry);

    ctx2.fillStyle = '#0f172a';
    ctx2.font = `500 13px ${FONT_STACK}`;
    const meaning = localizeCodeMeaning(d.base, d.pending, d.hasData, d.raw, lang);
    const shortMeaning =
      meaning.length > 34 ? `${meaning.slice(0, 32)}...` : meaning;
    ctx2.fillText(shortMeaning, rx + 240, ry);
  });

  y2 += listH + 24;

  // Attendance Status Code Reference (in selected language!)
  const legendBoxH = p2.h - y2 - 80;
  drawRoundRect(ctx2, pad, y2, innerW, legendBoxH, 18, '#ffffff', '#cbd5e1');
  ctx2.fillStyle = '#0f172a';
  ctx2.font = `700 20px ${FONT_STACK}`;
  ctx2.fillText(t.legend.title, pad + 24, y2 + 38);
  ctx2.fillStyle = '#64748b';
  ctx2.font = `500 14px ${FONT_STACK}`;
  ctx2.fillText(t.legend.subtitle, pad + 24, y2 + 62);

  const lCols = 2;
  const lGapX = 18;
  const lCardW = (innerW - 48 - lGapX) / lCols;
  const lStartY = y2 + 82;
  const lRows = Math.ceil(LEGEND_ORDER.length / lCols);
  const lCardH = Math.min(82, Math.floor((legendBoxH - 140) / lRows) - 8);

  LEGEND_ORDER.forEach((codeKey, idx) => {
    const item = ATTENDANCE_CODES[codeKey];
    const loc = codeText[codeKey];
    const st = PDF_COLORS[item.category];
    const col = idx % lCols;
    const row = Math.floor(idx / lCols);
    const lx = pad + 24 + col * (lCardW + lGapX);
    const ly = lStartY + row * (lCardH + 8);

    drawRoundRect(ctx2, lx, ly, lCardW, lCardH, 12, '#f8fafc', '#e2e8f0');
    drawRoundRect(ctx2, lx + 12, ly + 14, 62, 42, 10, st.bg, st.border);
    ctx2.fillStyle = st.code;
    ctx2.font = `700 15px ${FONT_STACK}`;
    ctx2.textAlign = 'center';
    ctx2.fillText(item.code, lx + 43, ly + 41);
    ctx2.textAlign = 'left';

    ctx2.fillStyle = '#0f172a';
    ctx2.font = `700 15px ${FONT_STACK}`;
    ctx2.fillText(loc?.label ?? item.label, lx + 88, ly + 30);

    ctx2.fillStyle = '#475569';
    ctx2.font = `400 12.5px ${FONT_STACK}`;
    const descLines = wrapText(ctx2, loc?.description ?? item.description, lCardW - 102);
    descLines.slice(0, 2).forEach((line, lIdx) => {
      ctx2.fillText(line, lx + 88, ly + 50 + lIdx * 16);
    });
  });

  // Legend Markers Footer Note
  const markerY = y2 + legendBoxH - 30;
  ctx2.fillStyle = '#475569';
  ctx2.font = `600 13.5px ${FONT_STACK}`;
  ctx2.fillText(
    `${t.legend.pendingLabel} ${t.legend.pendingDesc}   |   ${t.legend.rotaLabel} ${t.legend.rotaDesc}`,
    pad + 24,
    markerY,
  );

  // Page 2 Footer (clickable project link)
  ctx2.fillStyle = '#4f46e5';
  ctx2.font = `600 15px ${FONT_STACK}`;
  ctx2.fillText(t.pdf.noteFooter, pad, p2.h - 40);
  const p2FooterW = ctx2.measureText(t.pdf.noteFooter).width;
  ctx2.strokeStyle = '#4f46e5';
  ctx2.lineWidth = 1.2;
  ctx2.beginPath();
  ctx2.moveTo(pad, p2.h - 36);
  ctx2.lineTo(pad + p2FooterW, p2.h - 36);
  ctx2.stroke();

  ctx2.fillStyle = '#64748b';
  ctx2.font = `500 14px ${FONT_STACK}`;
  ctx2.textAlign = 'right';
  ctx2.fillText(`${localizeDigits('2', lang)} / ${localizeDigits('2', lang)}`, w - pad, p2.h - 40);
  ctx2.textAlign = 'left';

  const imgPage2 = p2.canvas.toDataURL('image/jpeg', 0.92);
  p2.canvas.width = 0;
  p2.canvas.height = 0;

  // Assemble into A4 PDF and save
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });
  const pdfW = doc.internal.pageSize.getWidth();
  const pdfH = doc.internal.pageSize.getHeight();
  const scaleX = pdfW / w;
  const linkX = pad * scaleX;
  const linkY = (p1.h - 62) * (pdfH / p1.h);
  const linkH = 30 * (pdfH / p1.h);

  doc.addImage(imgPage1, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  doc.link(linkX, linkY, Math.max(180, p1FooterW * scaleX + 12), linkH, {
    url: PLAY_STORE_URL,
  });

  doc.addPage('a4', 'portrait');
  doc.addImage(imgPage2, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  doc.link(linkX, linkY, Math.max(180, p2FooterW * scaleX + 12), linkH, {
    url: PLAY_STORE_URL,
  });

  const safeMonth = m.monthLabel.replace(/\s+/g, '_').toLowerCase();
  doc.save(`${emp.code}_${safeMonth}_attendance_${lang}.pdf`);
}
