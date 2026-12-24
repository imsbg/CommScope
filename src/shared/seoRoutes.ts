export type Language = 'en' | 'or' | 'hi';

export type WorkspaceView =
  | 'overview'
  | 'shift-calendar'
  | 'daily'
  | 'holidays'
  | 'compare'
  | 'legend'
  | 'privacy'
  | 'terms';

export const SITE_ORIGIN = 'https://cmsc.pages.dev';

export const VIEW_PATHS: Record<WorkspaceView, string> = {
  overview: '/',
  'shift-calendar': '/shift-calendar/',
  daily: '/daily-log/',
  holidays: '/upcoming-public-holidays/',
  compare: '/compare-roster/',
  legend: '/Attendance-Status-Code-Reference',
  privacy: '/privacy-policy/',
  terms: '/terms/',
};

export const LANG_PREFIX: Record<Language, string> = {
  en: '',
  or: '/odia',
  hi: '/hindi',
};

export const HTML_LANG_ATTR: Record<Language, string> = {
  en: 'en',
  or: 'or',
  hi: 'hi',
};

export function getLocalizedPath(view: WorkspaceView, lang: Language): string {
  const prefix = LANG_PREFIX[lang];
  const basePath = VIEW_PATHS[view] || '/';
  if (!prefix) return basePath;
  if (view === 'overview') return prefix;
  return `${prefix}${basePath}`;
}

export interface RouteSeoMeta {
  view: WorkspaceView;
  lang: Language;
  path: string;
  title: string;
  description: string;
  ogLocale: string;
}

const SEO_TITLES: Record<Language, Record<WorkspaceView, string>> = {
  en: {
    overview: 'CommScope Attendance - Daily Attendance & Shift Calendar',
    'shift-calendar': 'Shift Calendar (S1/S2/S3 & 2027 Holidays) - CommScope Attendance',
    daily: 'Daily Attendance Log - CommScope Attendance',
    holidays: 'Upcoming Public Holidays (2027) - CommScope Attendance',
    compare: 'Compare Roster Attendance - CommScope Attendance',
    legend: 'Attendance Status Code Reference - CommScope Attendance',
    privacy: 'Privacy Policy - CommScope Attendance',
    terms: 'Terms of Use - CommScope Attendance',
  },
  or: {
    overview: 'କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ - ଦୈନିକ ଉପସ୍ଥାନ ଓ ସିଫ୍ଟ କ୍ୟାଲେଣ୍ଡର',
    'shift-calendar': 'ସିଫ୍ଟ କ୍ୟାଲେଣ୍ଡର (S1/S2/S3 ଓ ୨୦୨୭ ଛୁଟି) - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    daily: 'ଦୈନିକ ଉପସ୍ଥାନ ତାଲିକା - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    holidays: 'ଆଗାମୀ ସରକାରୀ ଛୁଟି (୨୦୨୭) - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    compare: 'ରୋଷ୍ଟର ତୁଳନା - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    legend: 'ଉପସ୍ଥାନ ସ୍ଥିତି କୋଡ୍ ସୂଚୀ - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    privacy: 'ଗୋପନୀୟତା ନୀତି - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    terms: 'ବ୍ୟବହାର ସର୍ତ୍ତାବଳୀ - କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
  },
  hi: {
    overview: 'कॉम्सकोप उपस्थिति - दैनिक उपस्थिति और शिफ्ट कैलेंडर',
    'shift-calendar': 'शिफ्ट कैलेंडर (S1/S2/S3 और 2027 छुट्टियां) - कॉम्सकोप उपस्थिति',
    daily: 'दैनिक उपस्थिति लॉग - कॉम्सकोप उपस्थिति',
    holidays: 'आगामी सार्वजनिक अवकाश (2027) - कॉम्सकोप उपस्थिति',
    compare: 'रोस्टर तुलना - कॉम्सकोप उपस्थिति',
    legend: 'उपस्थिति स्थिति कोड संदर्भ - कॉम्सकोप उपस्थिति',
    privacy: 'गोपनीयता नीति - कॉम्सकोप उपस्थिति',
    terms: 'उपयोग की शर्तें - कॉम्सकोप उपस्थिति',
  },
};

const SEO_DESCRIPTIONS: Record<Language, Record<WorkspaceView, string>> = {
  en: {
    overview:
      'Check CommScope contractor attendance online by employee ID. View daily attendance records, monthly calendars, shift schedules, status codes, and 2027 public holidays.',
    'shift-calendar':
      'View rotating S1, S2, S3 and SA, SB shift schedules with Standard or Early timings and official 2027 public holidays.',
    daily:
      'Inspect day-by-day employee attendance logs with filtering for present, missing punch, absent, and leave days.',
    holidays:
      'Browse all official 2027 CommScope public holiday circulars with live day countdowns.',
    compare:
      'Compare monthly attendance summaries, present days, absent entries, and leaves side-by-side across multiple employee codes.',
    legend:
      'Complete reference for attendance roster codes P, A, MP, FD, HD, WO, WWO, HO, WHO, PL, SL, SLWP, LWP, and approval markers.',
    privacy:
      'Privacy Policy for CommScope Attendance. We do not store any personal attendance records or search queries on our servers.',
    terms:
      'Terms of Use and independent portal disclaimer for CommScope Attendance.',
  },
  or: {
    overview:
      'କର୍ମଚାରୀ କୋଡ୍ ଦ୍ୱାରା ଅନଲାଇନରେ କମ୍‌ସ୍କୋପ୍ ଦୈନିକ ଉପସ୍ଥାନ, ମାସିକ କ୍ୟାଲେଣ୍ଡର, ସ୍ଥିତି କୋଡ୍ ଏବଂ ୨୦୨୭ ସରକାରୀ ଛୁଟି ଦେଖନ୍ତୁ ।',
    'shift-calendar':
      'ଷ୍ଟାଣ୍ଡାର୍ଡ ଓ ଅର୍ଲି ସମୟ ସହିତ S1, S2, S3 ଏବଂ SA, SB ଘୂର୍ଣ୍ଣନ ସିଫ୍ଟ କ୍ୟାଲେଣ୍ଡର ଓ ୨୦୨୭ ସରକାରୀ ଛୁଟି ଦେଖନ୍ତୁ ।',
    daily:
      'ଉପସ୍ଥିତ, ମିସିଂ ପଞ୍ଚ୍, ଅନୁପସ୍ଥିତ ଏବଂ ଛୁଟି ଦିନଗୁଡ଼ିକର ଦୈନିକ ଉପସ୍ଥାନ ତାଲିକା ଯାଞ୍ଚ କରନ୍ତୁ ।',
    holidays:
      '୨୦୨୭ ର ସମସ୍ତ ସରକାରୀ ଛୁଟି ତାଲିକା ଏବଂ ବାକି ଦିନର ଗଣନା ଦେଖନ୍ତୁ ।',
    compare:
      'ଏକାଧିକ କର୍ମଚାରୀ କୋଡ୍‌ର ମାସିକ ଉପସ୍ଥାନ ସାରାଂଶକୁ ପାଖାପାଖି ତୁଳନା କରନ୍ତୁ ।',
    legend:
      'P, A, MP, FD, HD, WO, WWO, HO, WHO, PL, SL, SLWP, LWP ଉପସ୍ଥାନ କୋଡ୍ ଏବଂ ଅନୁମୋଦନ ସଙ୍କେତର ସମ୍ପୂର୍ଣ୍ଣ ସୂଚୀ ।',
    privacy:
      'କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନର ଗୋପନୀୟତା ନୀତି । ଆମେ ଆମ ସର୍ଭରରେ କୌଣସି ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ ସଂରକ୍ଷଣ କରୁନାହୁଁ ।',
    terms:
      'କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ ପୋର୍ଟାଲର ବ୍ୟବହାର ସର୍ତ୍ତାବଳୀ ଏବଂ ସ୍ୱାଧୀନ ସୂଚନା ।',
  },
  hi: {
    overview:
      'कर्मचारी कोड से ऑनलाइन कॉम्सकोप दैनिक उपस्थिति, मासिक कैलेंडर, स्टेटस कोड और 2027 की छुट्टियां देखें।',
    'shift-calendar':
      'स्टैंडर्ड और अर्ली समय के साथ S1, S2, S3 और SA, SB रोटेटिंग शिफ्ट कैलेंडर और 2027 की छुट्टियां देखें।',
    daily:
      'उपस्थित, मिसिंग पंच, अनुपस्थित और छुट्टी के दिनों के साथ दैनिक उपस्थिति लॉग देखें।',
    holidays:
      '2027 के सभी आधिकारिक सार्वजनिक अवकाश और दिन काउंटडाउन देखें।',
    compare:
      'कई कर्मचारी कोड की मासिक उपस्थिति सारांश की आमने-सामने तुलना करें।',
    legend:
      'उपस्थिति कोड P, A, MP, FD, HD, WO, WWO, HO, WHO, PL, SL, SLWP, LWP और स्वीकृति चिह्नों की पूरी जानकारी।',
    privacy:
      'कॉम्सकोप उपस्थिति की गोपनीयता नीति। हम अपने सर्वर पर कोई भी व्यक्तिगत डेटा या खोज रिकॉर्ड संग्रहीत नहीं करते हैं।',
    terms:
      'कॉम्सकोप उपस्थिति के उपयोग की शर्तें और स्वतंत्र पोर्टल अस्वीकरण।',
  },
};

export function getRouteSeoMeta(view: WorkspaceView, lang: Language): RouteSeoMeta {
  const ogLocale = lang === 'or' ? 'or_IN' : lang === 'hi' ? 'hi_IN' : 'en_IN';
  return {
    view,
    lang,
    path: getLocalizedPath(view, lang),
    title: SEO_TITLES[lang][view],
    description: SEO_DESCRIPTIONS[lang][view],
    ogLocale,
  };
}

export function getAllStaticSeoRoutes(): RouteSeoMeta[] {
  const langs: Language[] = ['en', 'or', 'hi'];
  const views: WorkspaceView[] = [
    'overview',
    'shift-calendar',
    'daily',
    'holidays',
    'compare',
    'legend',
    'privacy',
    'terms',
  ];
  const result: RouteSeoMeta[] = [];
  for (const lang of langs) {
    for (const view of views) {
      result.push(getRouteSeoMeta(view, lang));
    }
  }
  return result;
}
