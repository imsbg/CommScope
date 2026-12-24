import {FormEvent, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarCheck2,
  CalendarDays,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  GitCompareArrows,
  Globe,
  HelpCircle,
  Instagram,
  Layers,
  ListFilter,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCog,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import {AttendanceCalendar} from './components/AttendanceCalendar';
import {AttendanceTrendChart} from './components/AttendanceTrendChart';
import {CodeLegend} from './components/CodeLegend';
import {CompareTable} from './components/CompareTable';
import {DailyLogTable} from './components/DailyLogTable';
import {LegalPages} from './components/LegalPages';
import {ShiftCalendarView} from './components/ShiftCalendarView';
import {UpcomingHolidaysCard} from './components/UpcomingHolidaysCard';
import {
  UI_TEXT,
  localizeCodeMeaning,
  localizeContactMessage,
  localizeDigits,
  localizeMonthYear,
  localizeStatusText,
  localizeUpdatedAt,
  localizeWeekdayShort,
} from './i18n/translations';
import {
  HTML_LANG_ATTR,
  SITE_ORIGIN,
  getLocalizedPath,
  getRouteSeoMeta,
  type Language,
  type WorkspaceView,
} from './shared/seoRoutes';
import type {EmployeeAttendance, LookupResponse, RosterMeta} from './types/attendance';
import {
  loadRecentCodes,
  removeRecentCode,
  saveRecentCode,
  type RecentEmployeeItem,
} from './utils/attendanceUi';
import {downloadEmployeePdf} from './utils/pdfExport';

const THEME_STORAGE_KEY = 'commscope_theme_v1';
const ORIGINAL_GAS_URL =
  'https://script.google.com/macros/s/AKfycby36cZoR7DPCNyMd7JF6Fx__dRbfM5BxUnoUZnAQTgGVnAyFkvkUqaibprU3eMkNgfl/exec';

function resolveRouteFromPath(): {lang: Language; view: WorkspaceView} {
  try {
    let p = window.location.pathname.toLowerCase();
    let lang: Language = 'en';

    if (p === '/odia' || p.startsWith('/odia/')) {
      lang = 'or';
      p = p.slice('/odia'.length) || '/';
    } else if (p === '/hindi' || p.startsWith('/hindi/')) {
      lang = 'hi';
      p = p.slice('/hindi'.length) || '/';
    }

    let view: WorkspaceView = 'overview';
    if (p.startsWith('/shift-calendar')) view = 'shift-calendar';
    else if (p.startsWith('/daily-log')) view = 'daily';
    else if (p.startsWith('/upcoming-public-holidays')) view = 'holidays';
    else if (p.startsWith('/compare-roster')) view = 'compare';
    else if (p.startsWith('/attendance-status-code-reference')) view = 'legend';
    else if (p.startsWith('/privacy-policy')) view = 'privacy';
    else if (p.startsWith('/terms')) view = 'terms';

    return {lang, view};
  } catch {
    return {lang: 'en', view: 'overview'};
  }
}

function readUrlIdParam(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('ID') || params.get('id') || '').trim();
  } catch {
    return '';
  }
}

function updateBrowserRoute(
  view: WorkspaceView,
  lang: Language,
  employeeCode: string | null,
  replace = false,
): void {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('id');
    url.pathname = getLocalizedPath(view, lang);
    const keepId = view === 'overview' || view === 'daily';
    if (keepId && employeeCode) {
      url.searchParams.set('ID', employeeCode);
    } else {
      url.searchParams.delete('ID');
    }
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref !== currentHref) {
      if (replace) {
        window.history.replaceState({view, lang, employeeCode}, '', nextHref);
      } else {
        window.history.pushState({view, lang, employeeCode}, '', nextHref);
      }
    }
  } catch {
    // Ignore history API issues
  }
}

function upsertHreflang(hreflang: string, href: string): void {
  let el = document.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${hreflang}"]`,
  );
  if (!el) {
    el = document.createElement('link');
    el.rel = 'alternate';
    el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

function updateDocumentSeo(
  view: WorkspaceView,
  lang: Language,
  employee: EmployeeAttendance | null,
): void {
  const seo = getRouteSeoMeta(view, lang);
  const canonicalUrl = `${SITE_ORIGIN}${seo.path}`;

  document.documentElement.lang = HTML_LANG_ATTR[lang];

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.href = canonicalUrl;

  upsertHreflang('en', `${SITE_ORIGIN}${getLocalizedPath(view, 'en')}`);
  upsertHreflang('or', `${SITE_ORIGIN}${getLocalizedPath(view, 'or')}`);
  upsertHreflang('hi', `${SITE_ORIGIN}${getLocalizedPath(view, 'hi')}`);
  upsertHreflang('x-default', `${SITE_ORIGIN}${getLocalizedPath(view, 'en')}`);

  let finalTitle = seo.title;
  if (employee && (view === 'overview' || view === 'daily')) {
    finalTitle = `${employee.name} (${employee.code}) - ${seo.title}`;
  }
  document.title = finalTitle;

  const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (descEl) descEl.content = seo.description;

  const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = finalTitle;

  const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
  if (ogDesc) ogDesc.content = seo.description;

  const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = canonicalUrl;

  const ogLocale = document.querySelector<HTMLMetaElement>('meta[property="og:locale"]');
  if (ogLocale) ogLocale.content = seo.ogLocale;

  const twTitle = document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]');
  if (twTitle) twTitle.content = finalTitle;

  const twDesc = document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]');
  if (twDesc) twDesc.content = seo.description;

  const twUrl = document.querySelector<HTMLMetaElement>('meta[name="twitter:url"]');
  if (twUrl) twUrl.content = canonicalUrl;
}

const LANGUAGE_OPTIONS: Array<{code: Language; short: string; label: string}> = [
  {code: 'en', short: 'EN', label: 'English'},
  {code: 'or', short: 'ଓଡ଼ିଆ', label: 'ଓଡ଼ିଆ'},
  {code: 'hi', short: 'हिन्दी', label: 'हिन्दी'},
];

export default function App() {
  const initialRoute = useMemo(() => resolveRouteFromPath(), []);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState<Language>(initialRoute.lang);
  const [activeView, setActiveView] = useState<WorkspaceView>(initialRoute.view);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [meta, setMeta] = useState<RosterMeta | null>(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState<string | null>(null);

  const [query, setQuery] = useState(() => readUrlIdParam());
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const [activeEmployee, setActiveEmployee] = useState<EmployeeAttendance | null>(null);
  const [sessionRecords, setSessionRecords] = useState<EmployeeAttendance[]>([]);
  const [recentCodes, setRecentCodes] = useState<RecentEmployeeItem[]>(() => loadRecentCodes());

  const initialAutoLookupDone = useRef(false);
  const t = UI_TEXT[lang];

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [darkMode]);

  useEffect(() => {
    updateDocumentSeo(activeView, lang, activeEmployee);
  }, [activeView, lang, activeEmployee]);



  const fetchMeta = useCallback(async (force = false) => {
    setMetaLoading(true);
    setMetaError(null);
    try {
      const res = await fetch(`/api/meta${force ? '?refresh=1' : ''}`);
      const data = (await res.json()) as {ok: boolean; meta?: RosterMeta; msg?: string};
      if (!res.ok || !data.ok || !data.meta) {
        throw new Error(data.msg || 'Unable to load roster metadata.');
      }
      setMeta(data.meta);
    } catch (err) {
      setMetaError(err instanceof Error ? err.message : 'Unable to reach attendance server.');
    } finally {
      setMetaLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMeta(false);
  }, [fetchMeta]);

  const navigateTo = useCallback(
    (view: WorkspaceView, nextLang: Language = lang) => {
      setActiveView(view);
      setLang(nextLang);
      setMobileNavOpen(false);
      updateBrowserRoute(view, nextLang, activeEmployee?.code ?? null);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [activeEmployee, lang],
  );

  const switchLanguage = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      setMobileNavOpen(false);
      updateBrowserRoute(activeView, nextLang, activeEmployee?.code ?? null);
    },
    [activeView, activeEmployee],
  );

  const goHome = useCallback(
    (targetLang: Language = lang) => {
      setActiveEmployee(null);
      setQuery('');
      setSearchError(null);
      setSearchNotice(null);
      setActiveView('overview');
      setLang(targetLang);
      setMobileNavOpen(false);
      updateBrowserRoute('overview', targetLang, null);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [lang],
  );

  const upsertSessionRecord = useCallback((emp: EmployeeAttendance) => {
    setSessionRecords((prev) => {
      const filtered = prev.filter(
        (item) => item.code.toUpperCase() !== emp.code.toUpperCase(),
      );
      return [emp, ...filtered];
    });
    setRecentCodes(saveRecentCode(emp));
  }, []);

  const performLookup = useCallback(
    async (
      rawInput: string,
      currentLang: Language = lang,
      options?: {targetView?: WorkspaceView; replaceHistory?: boolean},
    ) => {
      const lt = UI_TEXT[currentLang];
      const trimmed = rawInput.trim();
      setSearchError(null);
      setSearchNotice(null);

      if (!trimmed) {
        setSearchError(lt.errors.enterCode);
        return;
      }

      const tokens = Array.from(
        new Set(
          trimmed
            .split(/[,;\n]+/)
            .map((tok) => tok.trim())
            .filter(Boolean),
        ),
      );

      setSearching(true);
      try {
        if (tokens.length === 1) {
          const res = await fetch(
            `/api/attendance?code=${encodeURIComponent(tokens[0])}`,
          );
          const data = (await res.json()) as LookupResponse;
          if (data.meta) setMeta(data.meta);

          if (!res.ok || !data.ok || !data.emp) {
            setSearchError(lt.errors.notFound(tokens[0]));
            return;
          }

          const destinationView = options?.targetView ?? 'overview';
          setActiveEmployee(data.emp);
          setQuery(data.emp.code);
          upsertSessionRecord(data.emp);
          setActiveView(destinationView);
          updateBrowserRoute(
            destinationView,
            currentLang,
            data.emp.code,
            options?.replaceHistory ?? false,
          );
        } else {
          const res = await fetch('/api/attendance/batch', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({codes: tokens.slice(0, 10)}),
          });
          const data = (await res.json()) as {
            ok: boolean;
            msg?: string;
            meta?: RosterMeta;
            results?: Array<{
              query: string;
              ok: boolean;
              emp?: EmployeeAttendance;
              msg?: string;
            }>;
          };

          if (data.meta) setMeta(data.meta);
          if (!res.ok || !data.ok || !data.results) {
            setSearchError(data.msg || lt.errors.batchFailed);
            return;
          }

          const found = data.results
            .filter((r): r is {query: string; ok: true; emp: EmployeeAttendance} =>
              Boolean(r.ok && r.emp),
            )
            .map((r) => r.emp);
          const missing = data.results.filter((r) => !r.ok).map((r) => r.query);

          if (found.length === 0) {
            setSearchError(lt.errors.batchNoneFound(missing.join(', ')));
            return;
          }

          found.forEach((emp) => upsertSessionRecord(emp));
          setActiveEmployee(found[0]);
          setActiveView('compare');
          updateBrowserRoute('compare', currentLang, found[0].code);

          if (missing.length > 0) {
            setSearchNotice(
              lt.errors.batchPartial(
                localizeDigits(found.length, currentLang),
                missing.join(', '),
              ),
            );
          } else {
            setSearchNotice(
              lt.errors.batchLoaded(localizeDigits(found.length, currentLang)),
            );
          }
        }
      } catch {
        setSearchError(lt.errors.connectError);
      } finally {
        setSearching(false);
      }
    },
    [lang, upsertSessionRecord],
  );

  useEffect(() => {
    if (initialAutoLookupDone.current) return;
    initialAutoLookupDone.current = true;
    const urlId = readUrlIdParam();
    const resolved = resolveRouteFromPath();
    if (urlId && (resolved.view === 'overview' || resolved.view === 'daily')) {
      setQuery(urlId);
      void performLookup(urlId, resolved.lang, {
        targetView: resolved.view,
        replaceHistory: true,
      });
    }
  }, [performLookup]);

  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveRouteFromPath();
      const urlId = readUrlIdParam();
      setLang(resolved.lang);
      setActiveView(resolved.view);
      if (urlId && (resolved.view === 'overview' || resolved.view === 'daily')) {
        setQuery(urlId);
        void performLookup(urlId, resolved.lang, {
          targetView: resolved.view,
          replaceHistory: true,
        });
      } else if (!urlId && resolved.view === 'overview') {
        setActiveEmployee(null);
        setQuery('');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [performLookup]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void performLookup(query, lang);
  };

  const handleQuickLookup = (code: string) => {
    setQuery(code);
    setMobileNavOpen(false);
    void performLookup(code, lang);
  };

  const handleRemoveRecent = (code: string) => {
    setRecentCodes(removeRecentCode(code));
  };

  const handleRemoveFromCompare = (code: string) => {
    setSessionRecords((prev) =>
      prev.filter((item) => item.code.toUpperCase() !== code.toUpperCase()),
    );
  };

  const handleShareRecord = async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.delete('id');
    shareUrl.pathname = getLocalizedPath(activeView, lang);
    if ((activeView === 'overview' || activeView === 'daily') && activeEmployee) {
      shareUrl.searchParams.set('ID', activeEmployee.code);
    } else {
      shareUrl.searchParams.delete('ID');
    }
    const finalUrl = shareUrl.toString();

    if (navigator.share) {
      try {
        await navigator.share({
          title: activeEmployee
            ? `${activeEmployee.name} (${activeEmployee.code}) - ${t.brandName}`
            : t.brandName,
          url: finalUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(finalUrl);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    } catch {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2400);
    }
  };

  const handleDownloadPdf = async () => {
    if (!activeEmployee || !meta || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadEmployeePdf(activeEmployee, meta, lang);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const navLinks: Array<{
    id: WorkspaceView;
    label: string;
    href: string;
    icon: typeof CalendarDays;
    count?: number;
  }> = [
    {
      id: 'overview',
      label: t.nav.overview,
      href: getLocalizedPath('overview', lang),
      icon: CalendarDays,
    },
    {
      id: 'shift-calendar',
      label: t.nav.shiftCalendar,
      href: getLocalizedPath('shift-calendar', lang),
      icon: CalendarRange,
    },
    {
      id: 'daily',
      label: t.nav.daily,
      href: getLocalizedPath('daily', lang),
      icon: ListFilter,
    },
    {
      id: 'holidays',
      label: t.nav.holidays,
      href: getLocalizedPath('holidays', lang),
      icon: CalendarCheck2,
    },
    {
      id: 'compare',
      label: t.nav.compare,
      href: getLocalizedPath('compare', lang),
      icon: GitCompareArrows,
      count: sessionRecords.length,
    },
    {
      id: 'legend',
      label: t.nav.legend,
      href: getLocalizedPath('legend', lang),
      icon: HelpCircle,
    },
  ];

  const isLeftStatus = useMemo(
    () => (activeEmployee ? /left/i.test(activeEmployee.status) : false),
    [activeEmployee],
  );

  const leavesAndOffsCount = useMemo(() => {
    if (!activeEmployee) return 0;
    const s = activeEmployee.summary;
    return (
      s.weeklyOffCount +
      s.holidayCount +
      s.paidLeaveCount +
      s.unpaidLeaveCount
    );
  }, [activeEmployee]);

  const rateRingCircumference = 2 * Math.PI * 22;
  const rateRingOffset = activeEmployee
    ? rateRingCircumference * (1 - activeEmployee.summary.attendanceRate / 100)
    : rateRingCircumference;

  const renderRosterStatusGrid = (showRefreshButton = false) => {
    if (!meta && metaLoading) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-[70px] rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      );
    }

    if (!meta) return null;

    const localizedMonth = localizeMonthYear(meta.meta.month, meta.meta.year, lang);
    const localizedDayThrough = localizeDigits(meta.meta.dataThrough, lang);
    const localizedCount = localizeDigits(meta.meta.count.toLocaleString('en-IN'), lang);
    const localizedUpdated = localizeUpdatedAt(meta.meta.updatedAt, lang);

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 shadow-xs">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white grid place-items-center shrink-0">
              <CalendarDays className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                {t.rosterCards.rosterPeriod}
              </div>
              <div className="text-sm font-bold text-indigo-950 dark:text-white">
                {localizedMonth}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 shadow-xs">
            <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white grid place-items-center shrink-0">
              <CalendarCheck2 className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {t.rosterCards.dataCoverage}
              </div>
              <div className="text-sm font-bold text-emerald-950 dark:text-white tabular-nums">
                {t.rosterCards.publishedThrough(localizedDayThrough)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-800/60 shadow-xs">
            <span className="w-9 h-9 rounded-xl bg-sky-600 text-white grid place-items-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                {t.rosterCards.activeRoster}
              </div>
              <div className="text-sm font-bold text-sky-950 dark:text-white tabular-nums">
                {t.rosterCards.staffRecords(localizedCount)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 shadow-xs">
            <span className="w-9 h-9 rounded-xl bg-amber-600 text-white grid place-items-center shrink-0">
              <Clock className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                {t.rosterCards.lastSynced}
              </div>
              <div className="text-sm font-bold text-amber-950 dark:text-white tabular-nums">
                {t.rosterCards.updated(localizedUpdated)}
              </div>
            </div>
          </div>
        </div>

        {showRefreshButton && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void fetchMeta(true)}
              disabled={metaLoading}
              className="btn-refresh-animated inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity disabled:opacity-70"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${metaLoading ? 'animate-spin' : ''}`} />
              <span>{t.actions.refreshRoster}</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen ambient-canvas text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip">
      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Mobile navigation"
        aria-hidden={!mobileNavOpen}
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:hidden ${
          mobileNavOpen
            ? 'translate-x-0 visible pointer-events-auto'
            : '-translate-x-full invisible pointer-events-none'
        }`}
      >
        <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <a
            href={getLocalizedPath('overview', lang)}
            onClick={(e) => {
              e.preventDefault();
              goHome(lang);
            }}
            className="font-display text-base font-extrabold text-slate-900 dark:text-white"
          >
            {t.brandName}
          </a>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg"
            aria-label={t.actions.closeMenu}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Language Switcher in Mobile Drawer */}
          <div>
            <div className="px-2 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{t.actions.language}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {LANGUAGE_OPTIONS.map((opt) => (
                <a
                  key={opt.code}
                  href={getLocalizedPath(activeView, opt.code)}
                  onClick={(e) => {
                    e.preventDefault();
                    switchLanguage(opt.code);
                  }}
                  className={`py-1.5 text-center rounded-lg text-xs font-bold transition-colors ${
                    lang === opt.code
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </a>
              ))}
            </div>
          </div>

          <nav className="space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.id === 'overview') {
                      goHome(lang);
                    } else {
                      navigateTo(item.id);
                    }
                  }}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="font-mono tabular-nums text-xs opacity-80">
                      {localizeDigits(item.count, lang)}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                void fetchMeta(true);
                setMobileNavOpen(false);
              }}
              className="btn-refresh-animated w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm hover:opacity-95 transition-opacity"
            >
              <RefreshCw className={`w-4 h-4 ${metaLoading ? 'animate-spin' : ''}`} />
              <span>{t.actions.refreshRoster}</span>
            </button>
          </div>

          {recentCodes.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="px-2 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.actions.recentLookups}
              </div>
              <div className="space-y-1">
                {recentCodes.slice(0, 4).map((item) => (
                  <div key={item.code} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleQuickLookup(item.code)}
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <div className="font-mono tabular-nums text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.code}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.name}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveRecent(item.code)}
                      aria-label={`${t.actions.remove} ${item.code}`}
                      className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Clean Responsive Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 lg:backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 lg:gap-4">
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl shrink-0"
              aria-label={t.actions.openMenu}
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href={getLocalizedPath('overview', lang)}
              onClick={(e) => {
                e.preventDefault();
                goHome(lang);
              }}
              className="flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white grid place-items-center shadow-sm shadow-indigo-600/25 shrink-0">
                <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
              <span className="font-display text-[13px] sm:text-base xl:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {t.brandName}
              </span>
            </a>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-3 xl:gap-5 text-xs xl:text-sm font-semibold"
          >
            {navLinks.map((item) => {
              const isActive = activeView === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300 dark:border-indigo-400'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span className="ml-1 font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                      ({localizeDigits(item.count, lang)})
                    </span>
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Language Switcher */}
            <div
              className="hidden sm:inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shrink-0"
              aria-label={t.actions.language}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <a
                  key={opt.code}
                  href={getLocalizedPath(activeView, opt.code)}
                  onClick={(e) => {
                    e.preventDefault();
                    switchLanguage(opt.code);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                    lang === opt.code
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.short}
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void fetchMeta(true)}
              disabled={metaLoading}
              title={t.actions.refreshRoster}
              aria-label={t.actions.refreshRoster}
              className="btn-refresh-animated hidden sm:inline-flex items-center justify-center w-9 h-9 text-white rounded-xl shadow-xs hover:opacity-95 transition-opacity shrink-0 disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${metaLoading ? 'animate-spin' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? t.actions.lightTheme : t.actions.darkTheme}
              className="w-8 h-8 sm:w-9 sm:h-9 grid place-items-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 rounded-xl transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => void handleShareRecord()}
              title={t.actions.share}
              aria-label={t.actions.share}
              className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-9 sm:px-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/90 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {shareCopied ? (
                <>
                  <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden xl:inline">{t.actions.copied}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  <span className="hidden xl:inline">{t.actions.share}</span>
                </>
              )}
            </button>

            {activeEmployee && meta && (
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                disabled={downloadingPdf}
                title={t.actions.downloadPdf}
                aria-label={t.actions.downloadPdf}
                className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-9 sm:px-3 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-xs disabled:opacity-60"
              >
                <Download className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {downloadingPdf ? t.actions.downloadingPdf : t.actions.downloadPdf}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-6 py-3.5 sm:py-5 space-y-4 sm:space-y-5">
        {/* Compact Search Strip */}
        {activeView !== 'shift-calendar' &&
          activeView !== 'privacy' &&
          activeView !== 'terms' && (
            <section
              aria-label="Employee attendance search"
              className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-xs space-y-2.5"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-row gap-2 sm:gap-2.5"
              >
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="AD12744"
                    aria-label="Employee Code"
                    className="w-full h-10 pl-10 pr-9 bg-slate-50/80 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setSearchError(null);
                      }}
                      aria-label={t.actions.clearSearch}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={searching}
                  className="h-10 px-4 sm:px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {searching ? t.actions.searching : t.actions.search}
                </button>

                <a
                  href={getLocalizedPath('shift-calendar', lang)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('shift-calendar');
                  }}
                  className="hidden sm:inline-flex h-10 px-3.5 items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/80 dark:border-indigo-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <CalendarRange className="w-3.5 h-3.5" />
                  <span>{t.nav.shiftCalendar}</span>
                </a>
              </form>

              {(activeEmployee || recentCodes.length > 0) && (
                <div
                  className={`${
                    activeEmployee ? 'flex' : 'hidden lg:flex'
                  } flex-col lg:flex-row lg:items-center lg:justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs`}
                >
                  {activeEmployee ? (
                    <div className="flex flex-col gap-0.5 min-w-0 text-slate-600 dark:text-slate-300">
                      <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
                        <span className="font-bold text-slate-900 dark:text-white truncate">
                          {activeEmployee.name}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                            isLeftStatus
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {isLeftStatus ? (
                            <UserMinus className="w-3.5 h-3.5" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5" />
                          )}
                          {localizeStatusText(activeEmployee.status, lang)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 min-w-0 text-[11px] sm:text-xs">
                        <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200 shrink-0">
                          {activeEmployee.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{activeEmployee.contractor}</span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      {t.actions.recentLookups}
                    </span>
                  )}

                  {recentCodes.length > 0 && (
                    <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto max-w-full shrink-0">
                      {recentCodes.slice(0, 4).map((item) => (
                        <button
                          key={item.code}
                          type="button"
                          onClick={() => handleQuickLookup(item.code)}
                          className={`font-mono tabular-nums text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap ${
                            activeEmployee?.code.toUpperCase() ===
                            item.code.toUpperCase()
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          {item.code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {searchError && (
                <p
                  role="alert"
                  className="text-xs sm:text-sm text-red-700 dark:text-red-400 flex items-center gap-2 pt-1"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{searchError}</span>
                </p>
              )}

              {searchNotice && !searchError && (
                <p className="text-xs sm:text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-2 pt-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{searchNotice}</span>
                </p>
              )}

              {metaError && (
                <p className="text-xs text-amber-700 dark:text-amber-400 pt-1">
                  {t.errors.metaNotice} {metaError}
                </p>
              )}
            </section>
          )}

        {/* Shift Calendar View (/shift-calendar/) */}
        {activeView === 'shift-calendar' && <ShiftCalendarView lang={lang} />}

        {/* Dedicated Holidays View (/upcoming-public-holidays/) */}
        {activeView === 'holidays' && (
          <UpcomingHolidaysCard
            lang={lang}
            highlightYear={meta?.meta.year}
            highlightMonth={meta?.meta.month}
          />
        )}

        {/* Dedicated Code Guide View (/Attendance-Status-Code-Reference) */}
        {activeView === 'legend' && <CodeLegend lang={lang} />}

        {/* Dedicated Compare View (/compare-roster/) */}
        {activeView === 'compare' && (
          <CompareTable
            lang={lang}
            records={sessionRecords}
            activeCode={activeEmployee?.code ?? null}
            onSelect={(emp) => {
              setActiveEmployee(emp);
              setActiveView('overview');
              updateBrowserRoute('overview', lang, emp.code);
            }}
            onRemove={handleRemoveFromCompare}
          />
        )}

        {/* Daily Log Table View (/daily-log/) */}
        {activeView === 'daily' &&
          (activeEmployee && meta ? (
            <DailyLogTable employee={activeEmployee} meta={meta.meta} lang={lang} />
          ) : (
            <div className="space-y-4">
              {renderRosterStatusGrid(false)}
              <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 text-center shadow-xs">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t.dailyEmpty.subtitle}
                </p>
              </div>
            </div>
          ))}

        {/* Privacy Policy & Terms of Use Views (/privacy-policy/ & /terms/) */}
        {(activeView === 'privacy' || activeView === 'terms') && (
          <LegalPages
            lang={lang}
            mode={activeView}
            onNavigate={(nextMode) => navigateTo(nextMode)}
          />
        )}

        {/* Attendance Overview (/) */}
        {activeView === 'overview' && (
          <div className="space-y-4 sm:space-y-5">
            {activeEmployee && meta ? (
              <div className="space-y-4 sm:space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  <div className="lg:col-span-7 min-w-0">
                    <AttendanceCalendar
                      employee={activeEmployee}
                      meta={meta.meta}
                      lang={lang}
                    />
                  </div>

                  <div className="hidden lg:block lg:col-span-5 min-w-0">
                    <UpcomingHolidaysCard
                      lang={lang}
                      compact
                      highlightYear={meta.meta.year}
                      highlightMonth={meta.meta.month}
                      onViewAll={() => navigateTo('holidays')}
                    />
                  </div>
                </div>

                {/* Days to Verify Alert directly under calendar */}
                {activeEmployee.attentionDays.length > 0 && (
                  <section
                    aria-label="Days requiring verification"
                    className="bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-up"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                          {t.kpi.daysToVerify(
                            localizeDigits(activeEmployee.attentionDays.length, lang),
                            activeEmployee.attentionDays.length > 1,
                          )}
                        </h2>
                        <p className="text-xs text-amber-900/80 dark:text-amber-300/90 mt-1">
                          {localizeContactMessage(meta.contact, lang)}
                        </p>
                        <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 text-xs text-amber-950 dark:text-amber-100">
                          {activeEmployee.attentionDays.map((d) => (
                            <li key={d.day} className="font-mono tabular-nums">
                              {localizeDigits(d.dateIso, lang)} (
                              {localizeWeekdayShort(d.weekday, lang)}):{' '}
                              <span className="font-sans font-medium">
                                {localizeCodeMeaning(
                                  d.base,
                                  d.pending,
                                  d.hasData,
                                  d.raw,
                                  lang,
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                )}

                {/* Team Leader & Shift Supervisor: Single split-center card on mobile, dual cards on desktop */}
                <section
                  aria-label={t.supervisor.sectionAria}
                  className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs grid grid-cols-2 divide-x divide-slate-200/80 dark:divide-slate-800 sm:bg-transparent sm:dark:bg-transparent sm:border-0 sm:rounded-none sm:shadow-none sm:divide-x-0 sm:gap-4 animate-fade-up"
                >
                  <div className="p-3 sm:p-5 sm:bg-white/95 sm:dark:bg-slate-900 sm:border sm:border-slate-200/80 sm:dark:border-slate-800 sm:rounded-2xl sm:shadow-xs flex items-center gap-2.5 sm:gap-4 min-w-0">
                    <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/70 text-indigo-600 dark:text-indigo-300 grid place-items-center shrink-0">
                      <UserCog className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {t.supervisor.teamLeader}
                      </div>
                      <div className="font-display text-xs sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {activeEmployee.reporting === 'Not listed'
                          ? t.supervisor.notListed
                          : activeEmployee.reporting}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 sm:p-5 sm:bg-white/95 sm:dark:bg-slate-900 sm:border sm:border-slate-200/80 sm:dark:border-slate-800 sm:rounded-2xl sm:shadow-xs flex items-center gap-2.5 sm:gap-4 min-w-0">
                    <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 text-emerald-600 dark:text-emerald-300 grid place-items-center shrink-0">
                      <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {t.supervisor.shiftSupervisor}
                      </div>
                      <div className="font-display text-xs sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {activeEmployee.sanctioner === 'Not listed'
                          ? t.supervisor.notListed
                          : activeEmployee.sanctioner}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 4-Column KPI Strip */}
                <section
                  aria-label="Monthly attendance summary"
                  className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
                >
                  <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 animate-fade-up">
                    <div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t.kpi.attendanceRate}
                      </div>
                      <div className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                        {localizeDigits(activeEmployee.summary.attendanceRate.toFixed(1), lang)}%
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {t.kpi.throughDay(localizeDigits(meta.meta.dataThrough, lang))}
                      </div>
                    </div>

                    <svg
                      className="w-12 h-12 shrink-0 -rotate-90 hidden sm:block"
                      viewBox="0 0 56 56"
                      aria-hidden="true"
                    >
                      <circle
                        cx="28"
                        cy="28"
                        r="22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        className="text-slate-100 dark:text-slate-800"
                      />
                      <circle
                        cx="28"
                        cy="28"
                        r="22"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={rateRingCircumference}
                        strokeDashoffset={rateRingOffset}
                        className="text-emerald-500 transition-all duration-500"
                      />
                    </svg>
                  </div>

                  <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-up">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.kpi.presentDays}
                    </div>
                    <div className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                      {localizeDigits(activeEmployee.summary.presentTotal, lang)}
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.pCount, lang)} P
                      </span>
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.wwoCount, lang)} WWO
                      </span>
                      <span className="whitespace-nowrap col-span-2 sm:col-span-1">
                        {localizeDigits(activeEmployee.summary.whoCount, lang)} WHO
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-up">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.kpi.attentionNeeded}
                    </div>
                    <div
                      className={`mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold ${
                        activeEmployee.summary.attentionCount > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {localizeDigits(activeEmployee.summary.attentionCount, lang)}
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.absentCount, lang)} A
                      </span>
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.missingPunchCount, lang)} MP
                      </span>
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.wrongShiftCount, lang)} FD
                      </span>
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.halfDayCount, lang)} HD
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-up">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {t.kpi.offsLeaves}
                    </div>
                    <div className="mt-1.5 font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                      {localizeDigits(leavesAndOffsCount, lang)}
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.weeklyOffCount, lang)} WO
                      </span>
                      <span className="whitespace-nowrap">
                        {localizeDigits(activeEmployee.summary.holidayCount, lang)} HO
                      </span>
                      <span className="whitespace-nowrap col-span-2 sm:col-span-1">
                        {localizeDigits(
                          activeEmployee.summary.paidLeaveCount +
                            activeEmployee.summary.unpaidLeaveCount,
                          lang,
                        )}{' '}
                        {t.kpi.leave}
                      </span>
                    </div>
                  </div>
                </section>

                <AttendanceTrendChart
                  employee={activeEmployee}
                  meta={meta.meta}
                  lang={lang}
                />
              </div>
            ) : (
              /* Home Screen: Live Roster Status Cards First + Prompt Card (like Daily Log) + Holidays on PC + Code Reference Below */
              <div className="space-y-4 sm:space-y-5">
                {renderRosterStatusGrid(true)}

                <div className="bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center shadow-xs animate-fade-up">
                  <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {t.homeEmpty.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-xl mx-auto">
                    {t.homeEmpty.subtitle}
                  </p>
                </div>

                <div className="hidden lg:block">
                  <UpcomingHolidaysCard
                    lang={lang}
                    compact
                    highlightYear={meta?.meta.year}
                    highlightMonth={meta?.meta.month}
                    onViewAll={() => navigateTo('holidays')}
                  />
                </div>
              </div>
            )}

            <CodeLegend lang={lang} />
          </div>
        )}
      </main>

      {/* Styled Footer with Roster Data, Original Source Link, Disclaimer, Meet the Maker & Legal Links */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 lowram-section">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-5">
          {meta && renderRosterStatusGrid(false)}

          {/* Independent Disclaimer + HR Contact Notice + Meet the Maker */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-2.5">
              <p>{t.footer.disclaimer1}</p>
              <p>
                {t.footer.disclaimer2Start}
                <strong className="text-slate-900 dark:text-white">
                  {t.footer.disclaimer2Highlight}
                </strong>
                {t.footer.disclaimer2End}
              </p>
              <p className="font-semibold text-amber-900 dark:text-amber-300">
                {t.footer.hrNotice}
              </p>
            </div>

            <a
              href="https://www.instagram.com/sandeepbiswalg"
              target="_blank"
              rel="noopener noreferrer"
              className="lg:col-span-4 group flex items-center justify-between gap-4 bg-gradient-to-br from-rose-50/90 via-white to-indigo-50/90 dark:from-rose-950/30 dark:via-slate-900 dark:to-indigo-950/40 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 rounded-2xl p-4 sm:p-5 shadow-xs transition-all"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 via-rose-500 to-amber-500 text-white grid place-items-center shrink-0 shadow-sm">
                  <Instagram className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {t.footer.meetMaker}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {t.footer.followHandle}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {meta?.contact
                ? localizeContactMessage(meta.contact, lang)
                : localizeContactMessage(
                    'If any day looks wrong, contact your HR Supervisor and your Team Leader.',
                    lang,
                  )}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 shrink-0">
              <a
                href={ORIGINAL_GAS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-400 hover:underline font-semibold"
              >
                <span>{t.footer.originalSite}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={getLocalizedPath('overview', lang)}
                onClick={(e) => {
                  e.preventDefault();
                  goHome(lang);
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
              >
                {t.nav.overview}
              </a>
              <a
                href={getLocalizedPath('shift-calendar', lang)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('shift-calendar');
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
              >
                {t.nav.shiftCalendar}
              </a>
              <a
                href={getLocalizedPath('legend', lang)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('legend');
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
              >
                {t.nav.codeReferenceFooter}
              </a>
              <a
                href={getLocalizedPath('privacy', lang)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('privacy');
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
              >
                {t.nav.privacy}
              </a>
              <a
                href={getLocalizedPath('terms', lang)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('terms');
                }}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
              >
                {t.nav.terms}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
