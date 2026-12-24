import type {Language} from '../shared/seoRoutes';
import {ATTENDANCE_CODES} from '../types/attendance';

const ODIA_DIGITS = ['୦', '୧', '୨', '୩', '୪', '୫', '୬', '୭', '୮', '୯'];
const HINDI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function localizeDigits(value: string | number, lang: Language): string {
  const str = String(value);
  if (lang === 'en') return str;
  const map = lang === 'or' ? ODIA_DIGITS : HINDI_DIGITS;
  return str.replace(/[0-9]/g, (d) => map[Number(d)]);
}

const WEEKDAYS_SHORT_MAP: Record<Language, Record<string, string>> = {
  en: {Sun: 'Sun', Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu', Fri: 'Fri', Sat: 'Sat'},
  or: {Sun: 'ରବି', Mon: 'ସୋମ', Tue: 'ମଙ୍ଗଳ', Wed: 'ବୁଧ', Thu: 'ଗୁରୁ', Fri: 'ଶୁକ୍ର', Sat: 'ଶନି'},
  hi: {Sun: 'रवि', Mon: 'सोम', Tue: 'मंगल', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि'},
};

const WEEKDAYS_FULL_MAP: Record<Language, Record<string, string>> = {
  en: {
    Sunday: 'Sunday',
    Monday: 'Monday',
    Tuesday: 'Tuesday',
    Wednesday: 'Wednesday',
    Thursday: 'Thursday',
    Friday: 'Friday',
    Saturday: 'Saturday',
  },
  or: {
    Sunday: 'ରବିବାର',
    Monday: 'ସୋମବାର',
    Tuesday: 'ମଙ୍ଗଳବାର',
    Wednesday: 'ବୁଧବାର',
    Thursday: 'ଗୁରୁବାର',
    Friday: 'ଶୁକ୍ରବାର',
    Saturday: 'ଶନିବାର',
  },
  hi: {
    Sunday: 'रविवार',
    Monday: 'सोमवार',
    Tuesday: 'मंगलवार',
    Wednesday: 'बुधवार',
    Thursday: 'गुरुवार',
    Friday: 'शुक्रवार',
    Saturday: 'शनिवार',
  },
};

const MONTHS_FULL_MAP: Record<Language, string[]> = {
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  or: [
    'ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ୍',
    'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର',
  ],
  hi: [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
  ],
};

const MONTHS_SHORT_MAP: Record<Language, Record<string, string>> = {
  en: {
    Jan: 'Jan', Feb: 'Feb', Mar: 'Mar', Apr: 'Apr', May: 'May', Jun: 'Jun',
    Jul: 'Jul', Aug: 'Aug', Sep: 'Sep', Oct: 'Oct', Nov: 'Nov', Dec: 'Dec',
  },
  or: {
    Jan: 'ଜାନୁ', Feb: 'ଫେବୃ', Mar: 'ମାର୍ଚ୍ଚ', Apr: 'ଅପ୍ରେ', May: 'ମଇ', Jun: 'ଜୁନ୍',
    Jul: 'ଜୁଲା', Aug: 'ଅଗ', Sep: 'ସେପ୍ଟେ', Oct: 'ଅକ୍ଟୋ', Nov: 'ନଭେ', Dec: 'ଡିସେ',
  },
  hi: {
    Jan: 'जन', Feb: 'फ़र', Mar: 'मार्च', Apr: 'अप्रै', May: 'मई', Jun: 'जून',
    Jul: 'जुला', Aug: 'अग', Sep: 'सितं', Oct: 'अक्टू', Nov: 'नवं', Dec: 'दिसं',
  },
};

export function localizeMonthYear(monthIndex: number, year: number, lang: Language): string {
  const monthName = MONTHS_FULL_MAP[lang][monthIndex] ?? MONTHS_FULL_MAP.en[monthIndex] ?? '';
  return `${monthName} ${localizeDigits(year, lang)}`;
}

export function localizeMonthShort(short: string, lang: Language): string {
  return MONTHS_SHORT_MAP[lang][short] ?? short;
}

export function localizeWeekdayShort(short: string, lang: Language): string {
  return WEEKDAYS_SHORT_MAP[lang][short] ?? short;
}

export function localizeWeekdayFull(full: string, lang: Language): string {
  return WEEKDAYS_FULL_MAP[lang][full] ?? full;
}

export function localizeStatusText(status: string, lang: Language): string {
  if (lang === 'en') return status;
  if (/left/i.test(status)) {
    return lang === 'or' ? 'କାର୍ଯ୍ୟ ଛାଡ଼ିଛନ୍ତି' : 'कार्य छोड़ चुके';
  }
  if (/active/i.test(status)) {
    return lang === 'or' ? 'ସକ୍ରିୟ' : 'सक्रिय';
  }
  return status;
}

export function localizeUpdatedAt(updatedAt: string, lang: Language): string {
  if (lang === 'en') return updatedAt;
  let result = updatedAt;
  for (const [engShort, locShort] of Object.entries(MONTHS_SHORT_MAP[lang])) {
    result = result.replace(new RegExp(`\\b${engShort}\\b`, 'g'), locShort);
  }
  if (lang === 'or') {
    result = result.replace(/\bAM\b/g, 'ପୂର୍ବାହ୍ନ').replace(/\bPM\b/g, 'ଅପରାହ୍ନ');
  } else {
    result = result.replace(/\bAM\b/g, 'सुबह').replace(/\bPM\b/g, 'शाम');
  }
  return localizeDigits(result, lang);
}

export function localizeContactMessage(contact: string, lang: Language): string {
  if (lang === 'en') {
    return contact.replace(/reporting person/gi, 'Team Leader');
  }
  if (lang === 'or') {
    return 'ଯଦି କୌଣସି ଦିନ ଭୁଲ ଦେଖାଯାଉଛି, ତେବେ ଦୟାକରି ଆପଣଙ୍କ HR ସୁପରଭାଇଜର ଏବଂ ଆପଣଙ୍କ ଟିମ୍ ଲିଡରଙ୍କ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ ।';
  }
  return 'यदि कोई दिन गलत दिखाई देता है, तो कृपया अपने HR सुपरवाइज़र और अपने टीम लीडर से संपर्क करें।';
}

export const HOLIDAY_NAME_TRANSLATIONS: Record<
  Language,
  Record<string, string>
> = {
  en: {},
  or: {
    'New Year Day': 'ନୂଆ ବର୍ଷ',
    'Republic Day': 'ସାଧାରଣତନ୍ତ୍ର ଦିବସ',
    'Good Friday': 'ଗୁଡ୍ ଫ୍ରାଇଡେ',
    'Ambedkar Jayanti': 'ଆମ୍ବେଦକର ଜୟନ୍ତୀ',
    'May Day': 'ଶ୍ରମିକ ଦିବସ (ମେ ଡେ)',
    'Independence Day': 'ସ୍ୱାଧୀନତା ଦିବସ',
    'Ganesh Chaturthi': 'ଗଣେଶ ଚତୁର୍ଥୀ',
    'Gandhi Jayanti': 'ଗାନ୍ଧୀ ଜୟନ୍ତୀ',
    'Dussehra': 'ଦଶହରା',
    'Goa Liberation Day': 'ଗୋଆ ମୁକ୍ତି ଦିବସ',
    'Christmas Day': 'ବଡ଼ଦିନ (ଖ୍ରୀଷ୍ଟମାସ)',
    'Holi': 'ହୋଲି',
    'Birth Anniversary of Dr. Babasaheb Ambedkar': 'ଡ. ବାବାସାହେବ ଆମ୍ବେଦକର ଜୟନ୍ତୀ',
    'Eid-ul-zuha': 'ଇଦ୍-ଉଲ୍-ଜୁହା',
    'Ganesh Chaturthi (1st day)': 'ଗଣେଶ ଚତୁର୍ଥୀ (ପ୍ରଥମ ଦିନ)',
    'Dussehra (Vijaya Dashmi)': 'ଦଶହରା (ବିଜୟାଦଶମୀ)',
    'Diwali': 'ଦୀପାବଳି',
  },
  hi: {
    'New Year Day': 'नया साल (नव वर्ष)',
    'Republic Day': 'गणतंत्र दिवस',
    'Good Friday': 'गुड फ्राइडे',
    'Ambedkar Jayanti': 'अंबेडकर जयंती',
    'May Day': 'मज़दूर दिवस (मई दिवस)',
    'Independence Day': 'स्वतंत्रता दिवस',
    'Ganesh Chaturthi': 'गणेश चतुर्थी',
    'Gandhi Jayanti': 'गांधी जयंती',
    'Dussehra': 'दशहरा',
    'Goa Liberation Day': 'गोवा मुक्ति दिवस',
    'Christmas Day': 'क्रिसमस दिवस',
    'Holi': 'होली',
    'Birth Anniversary of Dr. Babasaheb Ambedkar': 'डॉ. बाबासाहेब अंबेडकर जयंती',
    'Eid-ul-zuha': 'ईद-उल-जुहा',
    'Ganesh Chaturthi (1st day)': 'गणेश चतुर्थी (पहला दिन)',
    'Dussehra (Vijaya Dashmi)': 'दशहरा (विजयादशमी)',
    'Diwali': 'दिवाली',
  },
};

export function localizeHolidayName(name: string, lang: Language): string {
  if (lang === 'en') return name;
  return HOLIDAY_NAME_TRANSLATIONS[lang][name] ?? name;
}

export interface CodeTranslation {
  label: string;
  description: string;
}

export const CODE_TRANSLATIONS: Record<Language, Record<string, CodeTranslation>> = {
  en: Object.fromEntries(
    Object.values(ATTENDANCE_CODES).map((item) => [
      item.code,
      {label: item.label, description: item.description},
    ]),
  ),
  or: {
    P: {
      label: 'ଉପସ୍ଥିତ',
      description: 'ସମ୍ପୂର୍ଣ୍ଣ ସିଫ୍ଟ ଉପସ୍ଥାନ ରେକର୍ଡ ହୋଇଛି ।',
    },
    A: {
      label: 'ଅନୁପସ୍ଥିତ',
      description: 'ଏହି କାର୍ଯ୍ୟ ଦିବସରେ କୌଣସି ଉପସ୍ଥାନ ରେକର୍ଡ ହୋଇନାହିଁ ।',
    },
    MP: {
      label: 'ମିସିଂ ପଞ୍ଚ୍ (ପଞ୍ଚ୍ ବାକି)',
      description: 'ଇନ୍ କିମ୍ବା ଆଉଟ୍ ବାୟୋମେଟ୍ରିକ୍ ପଞ୍ଚ୍ ନାହିଁ ।',
    },
    FD: {
      label: 'ଭୁଲ ସିଫ୍ଟ ଦିଆଯାଇଛି',
      description: 'ସିଫ୍ଟ ମେଳ ଖାଉନାହିଁ; ସୁପରଭାଇଜରଙ୍କ ସହ ସମୟସୂଚୀ ନିଶ୍ଚିତ କରନ୍ତୁ ।',
    },
    HD: {
      label: 'ଅର୍ଦ୍ଧ ଦିବସ',
      description: 'ଆଂଶିକ ସିଫ୍ଟ ଅର୍ଦ୍ଧ ଦିବସ ଭାବରେ ରେକର୍ଡ ହୋଇଛି ।',
    },
    WO: {
      label: 'ସାପ୍ତାହିକ ଛୁଟି',
      description: 'ନିର୍ଦ୍ଧାରିତ ସାପ୍ତାହିକ ବିଶ୍ରାମ ଦିବସ ।',
    },
    WWO: {
      label: 'ସାପ୍ତାହିକ ଛୁଟିରେ କାର୍ଯ୍ୟ',
      description: 'ନିର୍ଦ୍ଧାରିତ ସାପ୍ତାହିକ ଛୁଟି ଦିନରେ ଉପସ୍ଥିତ ଓ କାର୍ଯ୍ୟ କରିଛନ୍ତି ।',
    },
    HO: {
      label: 'ସରକାରୀ ଛୁଟି',
      description: 'ଅଫିସିଆଲ୍ କିମ୍ବା ରୋଟେସନାଲ୍ ଛୁଟି ଦିବସ ।',
    },
    WHO: {
      label: 'ଛୁଟି ଦିନରେ କାର୍ଯ୍ୟ',
      description: 'ନିର୍ଦ୍ଧାରିତ ଛୁଟି ଦିନରେ ଉପସ୍ଥିତ ରହି କାର୍ଯ୍ୟ କରିଛନ୍ତି ।',
    },
    PL: {
      label: 'ପ୍ରିଭିଲେଜ୍ ଛୁଟି (PL)',
      description: 'ଅନୁମୋଦିତ ଦରମାଯୁକ୍ତ ପ୍ରିଭିଲେଜ୍ ଛୁଟି ।',
    },
    SL: {
      label: 'ଅସୁସ୍ଥତା ଛୁଟି (SL)',
      description: 'ଅନୁମୋଦିତ ମେଡିକାଲ୍ / ଅସୁସ୍ଥତା ଛୁଟି ।',
    },
    SLWP: {
      label: 'ବିନା ଦରମା ବିଶେଷ ଛୁଟି',
      description: 'ବିଶେଷ ବିନା ଦରମା ଛୁଟି ।',
    },
    LWP: {
      label: 'ବିନା ଦରମା ଛୁଟି',
      description: 'ବିନା ଦରମା ଛୁଟି ।',
    },
    '--': {
      label: 'ଏହି ଦିନ ସକ୍ରିୟ ନଥିଲେ',
      description: 'ଏହି ତାରିଖରେ କର୍ମଚାରୀ ରୋଷ୍ଟରରେ ସକ୍ରିୟ ନଥିଲେ ।',
    },
  },
  hi: {
    P: {
      label: 'उपस्थित',
      description: 'पूरे शिफ्ट की उपस्थिति दर्ज हो गई है।',
    },
    A: {
      label: 'अनुपस्थित',
      description: 'इस कार्य दिवस के लिए कोई उपस्थिति दर्ज नहीं है।',
    },
    MP: {
      label: 'मिसिंग पंच',
      description: 'इन या आउट बायोमेट्रिक पंच उपलब्ध नहीं है।',
    },
    FD: {
      label: 'गलत शिफ्ट आवंटित',
      description: 'शिफ्ट मेल नहीं खाती; सुपरवाइज़र से समय की पुष्टि करें।',
    },
    HD: {
      label: 'आधा दिन',
      description: 'आंशिक शिफ्ट आधे दिन के रूप में दर्ज की गई है।',
    },
    WO: {
      label: 'साप्ताहिक अवकाश',
      description: 'निर्धारित साप्ताहिक विश्राम दिवस।',
    },
    WWO: {
      label: 'साप्ताहिक अवकाश में कार्य',
      description: 'निर्धारित साप्ताहिक अवकाश के दिन उपस्थित होकर कार्य किया।',
    },
    HO: {
      label: 'सार्वजनिक अवकाश',
      description: 'आधिकारिक या रोटेशनल अवकाश।',
    },
    WHO: {
      label: 'अवकाश के दिन कार्य',
      description: 'निर्धारित अवकाश के दिन उपस्थित होकर कार्य किया।',
    },
    PL: {
      label: 'प्रिविलेज लीव (PL)',
      description: 'स्वीकृत सवेतन प्रिविलेज अवकाश।',
    },
    SL: {
      label: 'बीमारी अवकाश (SL)',
      description: 'स्वीकृत चिकित्सा / बीमारी अवकाश।',
    },
    SLWP: {
      label: 'विशेष अवैतनिक अवकाश',
      description: 'विशेष बिना वेतन का अवकाश।',
    },
    LWP: {
      label: 'अवैतनिक अवकाश',
      description: 'बिना वेतन का अवकाश।',
    },
    '--': {
      label: 'इस दिन सक्रिय नहीं',
      description: 'इस तारीख को कर्मचारी रोस्टर में सक्रिय नहीं था।',
    },
  },
};

export function localizeCodeMeaning(
  base: string,
  pending: boolean,
  hasData: boolean,
  fallbackRaw: string,
  lang: Language,
): string {
  if (!hasData) {
    if (lang === 'or') return 'ଏପର୍ଯ୍ୟନ୍ତ ତଥ୍ୟ ପ୍ରକାଶିତ ହୋଇନାହିଁ';
    if (lang === 'hi') return 'अभी तक डेटा प्रकाशित नहीं हुआ';
    return 'No data published yet';
  }
  const entry = CODE_TRANSLATIONS[lang][base];
  const baseLabel = entry ? entry.label : fallbackRaw;
  if (!pending) return baseLabel;
  if (lang === 'or') return `${baseLabel} (ଅନୁମୋଦନ ଅପେକ୍ଷାରେ)`;
  if (lang === 'hi') return `${baseLabel} (स्वीकृति लंबित)`;
  return `${baseLabel} (waiting for approval)`;
}

export const UI_TEXT = {
  en: {
    brandName: 'CommScope Attendance',
    nav: {
      overview: 'Attendance',
      shiftCalendar: 'Shift Calendar',
      daily: 'Daily Log',
      holidays: 'Holidays',
      compare: 'Compare',
      legend: 'Code Guide',
      codeReferenceFooter: 'Code Reference',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
    },
    actions: {
      refreshRoster: 'Refresh Roster Data',
      refreshTitle: 'Refresh live roster info',
      share: 'Share',
      copied: 'Copied',
      downloadPdf: 'Download PDF',
      downloadingPdf: 'Preparing...',
      search: 'Search',
      searching: 'Searching...',
      recentLookups: 'Recent lookups:',
      closeMenu: 'Close menu',
      openMenu: 'Open menu',
      clearSearch: 'Clear search',
      lightTheme: 'Switch to light theme',
      darkTheme: 'Switch to dark theme',
      remove: 'Remove',
      language: 'Language',
    },
    errors: {
      enterCode: 'Enter an employee code first.',
      notFound: (q: string) => `No record found for "${q}".`,
      batchFailed: 'Batch lookup failed.',
      batchNoneFound: (list: string) => `No matching records found for: ${list}.`,
      batchPartial: (count: string | number, missing: string) =>
        `Loaded ${count} record${String(count) !== '1' ? 's' : ''}. Not found: ${missing}.`,
      batchLoaded: (count: string | number) =>
        `Loaded ${count} employee records into comparison view.`,
      connectError: 'Could not connect to the attendance server. Try again.',
      metaNotice: 'Metadata notice:',
    },
    rosterCards: {
      rosterPeriod: 'Roster Period',
      dataCoverage: 'Data Coverage',
      publishedThrough: (n: string) => `Published through day ${n}`,
      activeRoster: 'Active Roster',
      staffRecords: (n: string) => `${n} staff records`,
      lastSynced: 'Last Synced',
      updated: (t: string) => `Updated ${t}`,
      loadingMeta: 'Loading live roster status...',
    },
    homeEmpty: {
      title: 'Search Employee Attendance',
      subtitle:
        'Enter your employee code above (for example AD12744) to view your monthly calendar, attendance rate, and supervisor details.',
    },
    dailyEmpty: {
      subtitle: 'Search an employee code above to view the daily attendance log.',
    },
    supervisor: {
      sectionAria: 'Team Leader and Shift Supervisor',
      teamLeader: 'Team Leader',
      shiftSupervisor: 'Shift Supervisor',
      notListed: 'Not listed',
    },
    kpi: {
      attendanceRate: 'Attendance Rate',
      throughDay: (n: string) => `Through day ${n}`,
      presentDays: 'Present Days',
      attentionNeeded: 'Attention Needed',
      offsLeaves: 'Offs & Leaves',
      leave: 'Leave',
      daysToVerify: (n: string, plural: boolean) =>
        `${n} ${plural ? 'days' : 'day'} to verify`,
    },
    calendar: {
      datesRange: (days: string) => `Dates 1–${days} · Tap any date for details`,
      dashedPending: 'Dashed = Pending',
      rotaRotational: 'ROTA = Rotational',
      sheetEntry: 'Sheet Entry:',
      notYetPublished: 'Not yet published',
      rotationalSchedule: 'Rotational schedule',
      waitingApproval: 'Waiting for supervisor approval',
      close: 'Close',
    },
    holidays: {
      upcomingTitle: 'Upcoming Public Holidays',
      allTitle: 'Public Holidays (2026 & 2027)',
      circularSub: (count: string) => `Official CommScope Holiday Circular · ${count} dates`,
      viewAll: 'View all',
      tabUpcoming: 'Upcoming',
      thisMonthBadge: 'This Month',
      today: 'Today',
      tomorrow: 'Tomorrow',
      daysAgo: (n: string) => `${n}d ago`,
      inDays: (n: string) => `In ${n} days`,
    },
    legend: {
      title: 'Attendance Status Code Reference',
      subtitle: 'Official roster abbreviations and approval markers used in monthly records.',
      desiGamesTitle: 'Desi Games',
      desiGamesDesc: 'Take a break and play Bingo, Tic-Tac-Toe & strategy games free online.',
      pendingLabel: '* (Dashed border):',
      pendingDesc: 'Waiting for supervisor approval',
      rotaLabel: 'ROTA:',
      rotaDesc: 'Rotational holiday or shift schedule',
    },
    chart: {
      title: 'Weekly Attendance Pace',
      subtitle: (month: string, day: string) =>
        `${month} · Weekly working-day attendance rate through day ${day}`,
      present: (n: string) => `Present (${n})`,
      offLeave: (n: string) => `Off / Leave (${n})`,
      daysRange: (s: string, e: string) => `Days ${s}-${e}`,
      monthDist: (n: string) => `Month distribution (${n} published days)`,
      activePct: (n: string) => `${n}% active workdays`,
    },
    dailyLog: {
      title: 'Daily Attendance Log',
      showing: (shown: string, total: string, month: string) =>
        `Showing ${shown} of ${total} published days in ${month}`,
      tabs: {
        all: 'All Days',
        present: 'Present',
        attention: 'Needs Check',
        off_leave: 'Off & Leave',
      },
      emptyTitle: 'No days match this filter.',
      emptySub: 'Switch back to All Days to view the complete monthly attendance log.',
      showAll: 'Show All Days',
      cols: {
        date: 'Date',
        day: 'Day',
        code: 'Code',
        meaning: 'Meaning',
        schedule: 'Schedule / Approval',
        action: 'Action Status',
      },
      statusPending: 'Pending supervisor approval',
      statusRota: 'Rotational (ROTA)',
      statusFinal: 'Finalized',
      actionVerify: 'Verify with HR',
      actionAwait: 'Awaiting approval',
      actionRecorded: 'Recorded',
      actionNonWork: 'Non-working / Leave',
    },
    compare: {
      emptyTitle: 'No employees queued for comparison yet',
      emptySub:
        'Search multiple employee codes separated by commas (for example: AD12744, AD12745) or search codes one by one to compare attendance summaries side-by-side.',
      title: (n: string) => `Session Comparison (${n})`,
      sub: 'Compare attendance totals across every employee loaded in this session.',
      cols: {
        code: 'Code',
        employee: 'Employee',
        contractor: 'Contractor',
        present: 'Present',
        absent: 'Absent',
        issues: 'MP / FD / HD',
        leaves: 'Leaves',
        rate: 'Rate',
        actions: 'Actions',
      },
      inspect: 'Inspect',
    },
    shiftCalendar: {
      title: 'Shift Calendar',
      holidaysIncluded: '2026 & 2027 Holidays Included',
      subBC: 'Switch between SA & SB or customize your pattern and timing',
      subACB: 'Switch between S1, S2 & S3 or customize your pattern and timing',
      groupPrefix: (g: string, base: string) => `Group ${g} · Jan 1: ${base}`,
      jan1Shift: (s: string) => `Jan 1: ${s} Shift`,
      weeklyRotating: 'Weekly rotating schedule',
      todayButton: 'Today',
      todaysShift: (g: string) => `Today's shift (${g})`,
      publicHolidayPrefix: (h: string) => `Public Holiday · ${h}`,
      weeklyOff: 'Weekly Off',
      shiftWithTiming: (s: string, t: string) => `${s} Shift · ${t}`,
      shiftLegend: (s: string, t: string) => `${s} Shift (${t})`,
      off: 'Off',
      holiday: 'Holiday',
      optionsTitle: 'Shift Options',
      patternLabel: 'Shift Pattern',
      pattern3: '3 Shifts (A - C - B)',
      pattern2: '2 Shifts (B - C)',
      timingLabel: 'Shift Timing',
      timingStandard: 'Standard (default)',
      timingEarly: 'Early shift (1 hour earlier)',
      allHolidaysYear: (y: string) => `All Holidays ${y}`,
      monthHolidays: (m: string, y: string) => `Holidays ${m} ${y}`,
      btnThisMonth: 'This month',
      btnAllHolidays: 'All holidays',
      noHolidays: (m: string, y: string) => `No public holidays in ${m} ${y}.`,
      noteLabel: 'Note:',
      noteBody:
        'Employees whose weekly off coincides with a holiday can take a compensatory off within one month of the holiday.',
    },
    footer: {
      disclaimer1:
        'This website is not created or operated by CommScope or its contractors. It is an independent website. We do not own or store any data, and no data leak is taking place here. All records shown are fetched live from the publicly accessible portal, and viewing someone\'s name, attendance status, or team leader name does not expose or compromise any company or user data.',
      disclaimer2Start:
        'If you consider displaying public lookup data to be a data leak, you may want to delete your social media accounts first. This is simply a cleanly designed website built to bring everything into one convenient place. There is no need to scan a QR code; just search ',
      disclaimer2Highlight: '"CommScope Attendance"',
      disclaimer2End: ' on Google and get your attendance at your fingertips.',
      hrNotice:
        'Kindly do not message me to update your missing punch (MP) or absent (A) records. Please contact your HR supervisor or reporting team leader for attendance corrections.',
      meetMaker: 'Meet the Maker',
      followHandle: 'Follow @sandeepbiswalg',
      originalSite: 'Original Roster Portal',
    },
    legal: {
      portalLabel: 'CommScope Attendance (Independent Community Portal) | Last updated: December 2026',
      privacyGuarantee:
        'Zero Data Storage Guarantee: We do not store, collect, log, sell, or save any employee attendance records, personal details, search queries, or login credentials on any server or database.',
      p1Title: '1. No Server-Side Personal Data Storage',
      p1Body:
        'CommScope Attendance operates strictly as a real-time interface. When you search an employee code, the request is forwarded live to the publicly accessible attendance portal and returned directly to your screen. Once your session ends or you refresh the page, no personal attendance record is retained on our servers.',
      p2Title: '2. Browser Local Preferences Only',
      p2Body:
        "For your convenience, optional preferences such as your light or dark theme choice, language, selected shift group (S1, S2, S3, SA, SB), shift timing, and up to 4 recent employee code shortcuts are saved only in your own browser's local storage. This information never leaves your device and can be cleared anytime from your browser settings or by removing items from Recent Lookups.",
      p3Title: '3. Public Roster Source & No Accounts',
      p3Body:
        'This website does not require user registration, passwords, or private authentication. All displayed attendance summaries come solely from the existing publicly accessible roster endpoint.',
      p4Title: '4. External Links',
      p4Body:
        'Links to external websites (such as the official roster source, Desi Games, or Instagram) are provided for convenience. Those external platforms operate under their own privacy policies and terms.',
      termsBanner:
        'Attendance Corrections Notice: Please do not message the website creator to update your missing punch (MP) or absent (A) records. Kindly contact your HR supervisor or reporting team leader for all attendance corrections.',
      t1Title: '1. Independent Website Disclaimer',
      t1Body:
        'This portal is an independent website built to provide a clean, mobile-friendly view of public attendance lookup data, rotating shift schedules, and holiday circulars. It is not created, owned, endorsed, or operated by CommScope or any of its contractors.',
      t2Title: '2. Informational Use & Accuracy',
      t2Body:
        'All attendance records, status meanings, shift timings, and holiday dates are provided on an "as-is" and "as-available" basis strictly for informational convenience. Official contractor payroll sheets, biometric punch logs, and formal HR circulars always take precedence over information displayed here.',
      t3Title: '3. No Liability & No Record Modification Access',
      t3Body:
        "We do not own, control, or edit the underlying attendance database, and we cannot modify any employee's punch, leave, shift, or absence entry. The site creator is not liable for any upstream data delays, missing entries, incorrect codes, service interruptions, or payroll discrepancies.",
      t4Title: '4. Acceptable Use',
      t4Body:
        'By using this website, you agree to use it only for legitimate personal attendance and shift schedule lookup. Automated scraping, excessive bulk querying, or attempting to disrupt the service is prohibited.',
    },
    pdf: {
      reportTitle: 'Monthly Attendance Report',
      employeeCode: 'Employee ID',
      contractor: 'Contractor',
      status: 'Status',
      calendarTitle: 'Monthly Attendance Calendar',
      dailySummaryTitle: 'Daily Attendance Records',
      generatedOn: 'Generated on',
      noteFooter: 'A Sandeep Biswal G Project',
    },
  },
  or: {
    brandName: 'କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ',
    nav: {
      overview: 'ଉପସ୍ଥାନ',
      shiftCalendar: 'ସିଫ୍ଟ କ୍ୟାଲେଣ୍ଡର',
      daily: 'ଦୈନିକ ତାଲିକା',
      holidays: 'ଛୁଟି ଦିନ',
      compare: 'ତୁଳନା',
      legend: 'କୋଡ୍ ସୂଚୀ',
      codeReferenceFooter: 'କୋଡ୍ ସୂଚୀ',
      privacy: 'ଗୋପନୀୟତା ନୀତି',
      terms: 'ବ୍ୟବହାର ସର୍ତ୍ତାବଳୀ',
    },
    actions: {
      refreshRoster: 'ରୋଷ୍ଟର ତଥ୍ୟ ରିଫ୍ରେସ୍ କରନ୍ତୁ',
      refreshTitle: 'ଲାଇଭ୍ ରୋଷ୍ଟର ତଥ୍ୟ ରିଫ୍ରେସ୍ କରନ୍ତୁ',
      share: 'ସେୟାର',
      copied: 'କପି ହୋଇଛି',
      downloadPdf: 'PDF ଡାଉନଲୋଡ୍',
      downloadingPdf: 'ପ୍ରସ୍ତୁତ ହେଉଛି...',
      search: 'ଖୋଜନ୍ତୁ',
      searching: 'ଖୋଜୁଛି...',
      recentLookups: 'ସମ୍ପ୍ରତି ଖୋଜା:',
      closeMenu: 'ମେନୁ ବନ୍ଦ କରନ୍ତୁ',
      openMenu: 'ମେନୁ ଖୋଲନ୍ତୁ',
      clearSearch: 'ଖୋଜା ସଫା କରନ୍ତୁ',
      lightTheme: 'ଲାଇଟ୍ ଥିମ୍‌କୁ ବଦଳାନ୍ତୁ',
      darkTheme: 'ଡାର୍କ ଥିମ୍‌କୁ ବଦଳାନ୍ତୁ',
      remove: 'ହଟାନ୍ତୁ',
      language: 'ଭାଷା',
    },
    errors: {
      enterCode: 'ପ୍ରଥମେ କର୍ମଚାରୀ କୋଡ୍ ଲେଖନ୍ତୁ ।',
      notFound: (q: string) => `"${q}" ପାଇଁ କୌଣସି ତଥ୍ୟ ମିଳିଲା ନାହିଁ ।`,
      batchFailed: 'ଏକାଧିକ ତଥ୍ୟ ଖୋଜିବା ବିଫଳ ହେଲା ।',
      batchNoneFound: (list: string) => `${list} ପାଇଁ କୌଣସି ତଥ୍ୟ ମିଳିଲା ନାହିଁ ।`,
      batchPartial: (count: string | number, missing: string) =>
        `${count}ଟି ତଥ୍ୟ ମିଳିଲା । ମିଳିଲା ନାହିଁ: ${missing} ।`,
      batchLoaded: (count: string | number) =>
        `ତୁଳନା ତାଲିକାରେ ${count}ଟି କର୍ମଚାରୀ ତଥ୍ୟ ଯୋଡ଼ାଗଲା ।`,
      connectError: 'ଉପସ୍ଥାନ ସର୍ଭର ସହ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ । ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ ।',
      metaNotice: 'ସୂଚନା:',
    },
    rosterCards: {
      rosterPeriod: 'ରୋଷ୍ଟର ସମୟ',
      dataCoverage: 'ତଥ୍ୟ ସୀମା',
      publishedThrough: (n: string) => `${n} ତାରିଖ ପର୍ଯ୍ୟନ୍ତ ପ୍ରକାଶିତ`,
      activeRoster: 'ସକ୍ରିୟ ରୋଷ୍ଟର',
      staffRecords: (n: string) => `${n} କର୍ମଚାରୀ ତଥ୍ୟ`,
      lastSynced: 'ଶେଷ ଅପଡେଟ୍',
      updated: (t: string) => `ଅପଡେଟ୍: ${t}`,
      loadingMeta: 'ଲାଇଭ୍ ରୋଷ୍ଟର ତଥ୍ୟ ଆଣୁଛି...',
    },
    homeEmpty: {
      title: 'କର୍ମଚାରୀ ଉପସ୍ଥାନ ଖୋଜନ୍ତୁ',
      subtitle:
        'ଆପଣଙ୍କ ମାସିକ କ୍ୟାଲେଣ୍ଡର, ଉପସ୍ଥାନ ହାର ଏବଂ ସୁପରଭାଇଜର ବିବରଣୀ ଦେଖିବା ପାଇଁ ଉପରେ କର୍ମଚାରୀ କୋଡ୍ (ଯେପରି AD12744) ଲେଖନ୍ତୁ ।',
    },
    dailyEmpty: {
      subtitle: 'ଦୈନିକ ଉପସ୍ଥାନ ତାଲିକା ଦେଖିବା ପାଇଁ ଉପରେ କର୍ମଚାରୀ କୋଡ୍ ଖୋଜନ୍ତୁ ।',
    },
    supervisor: {
      sectionAria: 'ଟିମ୍ ଲିଡର ଏବଂ ସିଫ୍ଟ ସୁପରଭାଇଜର',
      teamLeader: 'ଟିମ୍ ଲିଡର',
      shiftSupervisor: 'ସିଫ୍ଟ ସୁପରଭାଇଜର',
      notListed: 'ତାଲିକାଭୁକ୍ତ ନୁହେଁ',
    },
    kpi: {
      attendanceRate: 'ଉପସ୍ଥାନ ହାର',
      throughDay: (n: string) => `${n} ତାରିଖ ପର୍ଯ୍ୟନ୍ତ`,
      presentDays: 'ଉପସ୍ଥିତ ଦିନ',
      attentionNeeded: 'ଯାଞ୍ଚ ଆବଶ୍ୟକ',
      offsLeaves: 'ଛୁଟି ଓ ଅଫ୍',
      leave: 'ଛୁଟି',
      daysToVerify: (n: string, _plural: boolean) => `ଯାଞ୍ଚ କରିବାକୁ ${n} ଦିନ`,
    },
    calendar: {
      datesRange: (days: string) => `ତାରିଖ ୧–${days} · ବିବରଣୀ ପାଇଁ କୌଣସି ତାରିଖରେ ଟ୍ୟାପ୍ କରନ୍ତୁ`,
      dashedPending: 'ଡ୍ୟାସ୍ ବର୍ଡର = ଅନୁମୋଦନ ବାକି',
      rotaRotational: 'ROTA = ରୋଟେସନାଲ୍',
      sheetEntry: 'ସିଟ୍ ଏଣ୍ଟ୍ରି:',
      notYetPublished: 'ଏପର୍ଯ୍ୟନ୍ତ ପ୍ରକାଶିତ ହୋଇନାହିଁ',
      rotationalSchedule: 'ରୋଟେସନାଲ୍ ସମୟସୂଚୀ',
      waitingApproval: 'ସୁପରଭାଇଜରଙ୍କ ଅନୁମୋଦନ ଅପେକ୍ଷାରେ',
      close: 'ବନ୍ଦ କରନ୍ତୁ',
    },
    holidays: {
      upcomingTitle: 'ଆଗାମୀ ସରକାରୀ ଛୁଟି',
      allTitle: 'ସରକାରୀ ଛୁଟି (୨୦୨୬ ଓ ୨୦୨୭)',
      circularSub: (count: string) => `ଅଫିସିଆଲ୍ କମ୍‌ସ୍କୋପ୍ ଛୁଟି ସର୍କୁଲାର · ${count}ଟି ତାରିଖ`,
      viewAll: 'ସବୁ ଦେଖନ୍ତୁ',
      tabUpcoming: 'ଆଗାମୀ',
      thisMonthBadge: 'ଏହି ମାସ',
      today: 'ଆଜି',
      tomorrow: 'ଆସନ୍ତାକାଲି',
      daysAgo: (n: string) => `${n} ଦିନ ପୂର୍ବେ`,
      inDays: (n: string) => `${n} ଦିନ ବାକି`,
    },
    legend: {
      title: 'ଉପସ୍ଥାନ ସ୍ଥିତି କୋଡ୍ ସୂଚୀ',
      subtitle: 'ମାସିକ ତଥ୍ୟରେ ବ୍ୟବହୃତ ସରକାରୀ ରୋଷ୍ଟର ସଂକ୍ଷିପ୍ତ ନାମ ଏବଂ ଅନୁମୋଦନ ସଙ୍କେତ ।',
      desiGamesTitle: 'ଦେଶୀ ଗେମ୍ସ',
      desiGamesDesc: 'କିଛି ସମୟ ବିଶ୍ରାମ ନିଅନ୍ତୁ ଏବଂ ମାଗଣାରେ ବିଙ୍ଗୋ ଓ ଟିକ୍-ଟାକ୍-ଟୋ ଖେଳନ୍ତୁ ।',
      pendingLabel: '* (ଡ୍ୟାସ୍ ବର୍ଡର):',
      pendingDesc: 'ସୁପରଭାଇଜରଙ୍କ ଅନୁମୋଦନ ଅପେକ୍ଷାରେ',
      rotaLabel: 'ROTA:',
      rotaDesc: 'ରୋଟେସନାଲ୍ ଛୁଟି କିମ୍ବା ସିଫ୍ଟ ସମୟସୂଚୀ',
    },
    chart: {
      title: 'ସାପ୍ତାହିକ ଉପସ୍ଥାନ ଗତି',
      subtitle: (month: string, day: string) =>
        `${month} · ${day} ତାରିଖ ପର୍ଯ୍ୟନ୍ତ ସାପ୍ତାହିକ କାର୍ଯ୍ୟ ଦିବସ ଉପସ୍ଥାନ ହାର`,
      present: (n: string) => `ଉପସ୍ଥିତ (${n})`,
      offLeave: (n: string) => `ଅଫ୍ / ଛୁଟି (${n})`,
      daysRange: (s: string, e: string) => `ଦିନ ${s}-${e}`,
      monthDist: (n: string) => `ମାସିକ ବିଭାଜନ (${n} ପ୍ରକାଶିତ ଦିନ)`,
      activePct: (n: string) => `${n}% ସକ୍ରିୟ କାର୍ଯ୍ୟ ଦିବସ`,
    },
    dailyLog: {
      title: 'ଦୈନିକ ଉପସ୍ଥାନ ତାଲିକା',
      showing: (shown: string, total: string, month: string) =>
        `${month} ର ${total} ପ୍ରକାଶିତ ଦିନ ମଧ୍ୟରୁ ${shown} ଦେଖାଯାଉଛି`,
      tabs: {
        all: 'ସବୁ ଦିନ',
        present: 'ଉପସ୍ଥିତ',
        attention: 'ଯାଞ୍ଚ ଆବଶ୍ୟକ',
        off_leave: 'ଅଫ୍ ଓ ଛୁଟି',
      },
      emptyTitle: 'ଏହି ଫିଲ୍ଟରରେ କୌଣସି ଦିନ ନାହିଁ ।',
      emptySub: 'ସମ୍ପୂର୍ଣ୍ଣ ମାସିକ ତାଲିକା ଦେଖିବା ପାଇଁ "ସବୁ ଦିନ" କୁ ଫେରନ୍ତୁ ।',
      showAll: 'ସବୁ ଦିନ ଦେଖାନ୍ତୁ',
      cols: {
        date: 'ତାରିଖ',
        day: 'ବାର',
        code: 'କୋଡ୍',
        meaning: 'ଅର୍ଥ',
        schedule: 'ସମୟସୂଚୀ / ଅନୁମୋଦନ',
        action: 'କାର୍ଯ୍ୟ ସ୍ଥିତି',
      },
      statusPending: 'ସୁପରଭାଇଜର ଅନୁମୋଦନ ବାକି',
      statusRota: 'ରୋଟେସନାଲ୍ (ROTA)',
      statusFinal: 'ଚୂଡ଼ାନ୍ତ',
      actionVerify: 'HR ସହ ଯାଞ୍ଚ କରନ୍ତୁ',
      actionAwait: 'ଅନୁମୋଦନ ଅପେକ୍ଷାରେ',
      actionRecorded: 'ରେକର୍ଡ ହୋଇଛି',
      actionNonWork: 'ଅଣ-କାର୍ଯ୍ୟ / ଛୁଟି',
    },
    compare: {
      emptyTitle: 'ତୁଳନା ପାଇଁ ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି କର୍ମଚାରୀ ନାହାନ୍ତି',
      emptySub:
        'ପାଖାପାଖି ଉପସ୍ଥାନ ତୁଳନା କରିବା ପାଇଁ କମା (,) ଦେଇ ଏକାଧିକ କର୍ମଚାରୀ କୋଡ୍ (ଯେପରି: AD12744, AD12745) ଖୋଜନ୍ତୁ ।',
      title: (n: string) => `ତୁଳନା ତାଲିକା (${n})`,
      sub: 'ଏହି ସେସନରେ ଖୋଜାଯାଇଥିବା କର୍ମଚାରୀଙ୍କ ଉପସ୍ଥାନ ସାରାଂଶ ତୁଳନା କରନ୍ତୁ ।',
      cols: {
        code: 'କୋଡ୍',
        employee: 'କର୍ମଚାରୀ',
        contractor: 'ଠିକାଦାର',
        present: 'ଉପସ୍ଥିତ',
        absent: 'ଅନୁପସ୍ଥିତ',
        issues: 'MP / FD / HD',
        leaves: 'ଛୁଟି',
        rate: 'ହାର',
        actions: 'କାର୍ଯ୍ୟ',
      },
      inspect: 'ଦେଖନ୍ତୁ',
    },
    shiftCalendar: {
      title: 'ସିଫ୍ଟ କ୍ୟାଲେଣ୍ଡର',
      holidaysIncluded: '୨୦୨୬ ଓ ୨୦୨୭ ଛୁଟି ସାମିଲ ଅଛି',
      subBC: 'SA ଓ SB ମଧ୍ୟରେ ବଦଳାନ୍ତୁ କିମ୍ବା ଆପଣଙ୍କ ସିଫ୍ଟ ପ୍ୟାଟର୍ନ ଓ ସମୟ ସେଟ୍ କରନ୍ତୁ',
      subACB: 'S1, S2 ଓ S3 ମଧ୍ୟରେ ବଦଳାନ୍ତୁ କିମ୍ବା ଆପଣଙ୍କ ସିଫ୍ଟ ପ୍ୟାଟର୍ନ ଓ ସମୟ ସେଟ୍ କରନ୍ତୁ',
      groupPrefix: (g: string, base: string) => `ଗ୍ରୁପ୍ ${g} · ଜାନୁଆରୀ ୧: ${base}`,
      jan1Shift: (s: string) => `ଜାନୁ ୧: ${s} ସିଫ୍ଟ`,
      weeklyRotating: 'ସାପ୍ତାହିକ ଘୂର୍ଣ୍ଣନ ସମୟସୂଚୀ',
      todayButton: 'ଆଜି',
      todaysShift: (g: string) => `ଆଜିର ସିଫ୍ଟ (${g})`,
      publicHolidayPrefix: (h: string) => `ସରକାରୀ ଛୁଟି · ${h}`,
      weeklyOff: 'ସାପ୍ତାହିକ ଛୁଟି',
      shiftWithTiming: (s: string, t: string) => `${s} ସିଫ୍ଟ · ${t}`,
      shiftLegend: (s: string, t: string) => `${s} ସିଫ୍ଟ (${t})`,
      off: 'ଛୁଟି',
      holiday: 'ପର୍ବ ଛୁଟି',
      optionsTitle: 'ସିଫ୍ଟ ବିକଳ୍ପ',
      patternLabel: 'ସିଫ୍ଟ ପ୍ୟାଟର୍ନ',
      pattern3: '୩ଟି ସିଫ୍ଟ (A - C - B)',
      pattern2: '୨ଟି ସିଫ୍ଟ (B - C)',
      timingLabel: 'ସିଫ୍ଟ ସମୟ',
      timingStandard: 'ସାଧାରଣ ସମୟ (Standard)',
      timingEarly: 'ଅର୍ଲି ସିଫ୍ଟ (୧ ଘଣ୍ଟା ପୂର୍ବରୁ)',
      allHolidaysYear: (y: string) => `${y} ର ସମସ୍ତ ଛୁଟି`,
      monthHolidays: (m: string, y: string) => `${m} ${y} ର ଛୁଟି`,
      btnThisMonth: 'ଏହି ମାସ',
      btnAllHolidays: 'ସବୁ ଛୁଟି',
      noHolidays: (m: string, y: string) => `${m} ${y} ରେ କୌଣସି ସରକାରୀ ଛୁଟି ନାହିଁ ।`,
      noteLabel: 'ସୂଚନା:',
      noteBody:
        'ଯେଉଁ କର୍ମଚାରୀଙ୍କ ସାପ୍ତାହିକ ଛୁଟି କୌଣସି ସରକାରୀ ଛୁଟି ଦିନରେ ପଡ଼େ, ସେମାନେ ଛୁଟିର ଏକ ମାସ ମଧ୍ୟରେ ବିକଳ୍ପ ଛୁଟି (Comp Off) ନେଇପାରିବେ ।',
    },
    footer: {
      disclaimer1:
        'ଏହି ୱେବସାଇଟ୍ କମ୍‌ସ୍କୋପ୍ କିମ୍ବା ଏହାର କୌଣସି ଠିକାଦାରଙ୍କ ଦ୍ୱାରା ପ୍ରସ୍ତୁତ କିମ୍ବା ପରିଚାଳିତ ନୁହେଁ । ଏହା ଏକ ସ୍ୱାଧୀନ ୱେବସାଇଟ୍ । ଆମେ କୌଣସି ତଥ୍ୟର ମାଲିକ ନୋହୁଁ କିମ୍ବା କୌଣସି ତଥ୍ୟ ସଂରକ୍ଷଣ କରୁନାହୁଁ, ଏବଂ ଏଠାରେ କୌଣସି ଡାଟା ଲିକ୍ ହେଉନାହିଁ । ଦେଖାଯାଉଥିବା ସମସ୍ତ ତଥ୍ୟ ସର୍ବସାଧାରଣରେ ଉପଲବ୍ଧ ପୋର୍ଟାଲରୁ ସିଧାସଳଖ ଅଣାଯାଏ ।',
      disclaimer2Start:
        'ଯଦି ଆପଣ ସର୍ବସାଧାରଣ ଲୁକ୍ଅପ୍ ତଥ୍ୟ ଦେଖାଇବାକୁ ଡାଟା ଲିକ୍ ଭାବୁଛନ୍ତି, ତେବେ ପ୍ରଥମେ ଆପଣଙ୍କ ସୋସିଆଲ୍ ମିଡିଆ ଆକାଉଣ୍ଟ ଡିଲିଟ୍ କରନ୍ତୁ । ଏହା କେବଳ ବ୍ୟବହାରକାରୀଙ୍କୁ ଗୋଟିଏ ସ୍ଥାନରେ ସହଜ ସୁବିଧା ଦେବା ପାଇଁ ପ୍ରସ୍ତୁତ କରାଯାଇଛି । କୌଣସି QR କୋଡ୍ ସ୍କାନ୍ କରିବାର ଆବଶ୍ୟକତା ନାହିଁ; ଗୁଗୁଲରେ ',
      disclaimer2Highlight: '"CommScope Attendance"',
      disclaimer2End: ' ଖୋଜନ୍ତୁ ଏବଂ ସହଜରେ ଆପଣଙ୍କ ଉପସ୍ଥାନ ଦେଖନ୍ତୁ ।',
      hrNotice:
        'ଦୟାକରି ଆପଣଙ୍କ ମିସିଂ ପଞ୍ଚ୍ (MP) କିମ୍ବା ଅନୁପସ୍ଥିତ (A) ତଥ୍ୟ ଅପଡେଟ୍ କରିବାକୁ ମତେ ମେସେଜ୍ କରନ୍ତୁ ନାହିଁ । ଉପସ୍ଥାନ ସଂଶୋଧନ ପାଇଁ ଆପଣଙ୍କ HR ସୁପରଭାଇଜର କିମ୍ବା ଟିମ୍ ଲିଡରଙ୍କ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ ।',
      meetMaker: 'ନିର୍ମାତାଙ୍କୁ ଭେଟନ୍ତୁ',
      followHandle: '@sandeepbiswalg କୁ ଫଲୋ କରନ୍ତୁ',
      originalSite: 'ମୂଳ ରୋଷ୍ଟର ପୋର୍ଟାଲ୍',
    },
    legal: {
      portalLabel: 'କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ (ସ୍ୱାଧୀନ ପୋର୍ଟାଲ୍) | ଶେଷ ଅପଡେଟ୍: ଡିସେମ୍ବର ୨୦୨୬',
      privacyGuarantee:
        'ଶୂନ୍ୟ ଡାଟା ସଂରକ୍ଷଣ ଗ୍ୟାରେଣ୍ଟି: ଆମେ କୌଣସି ସର୍ଭର କିମ୍ବା ଡାଟାବେସରେ କର୍ମଚାରୀ ଉପସ୍ଥାନ ତଥ୍ୟ, ବ୍ୟକ୍ତିଗତ ବିବରଣୀ, ଖୋଜା ଇତିହାସ କିମ୍ବା ଲଗଇନ୍ ତଥ୍ୟ ସଂରକ୍ଷଣ କରୁନାହୁଁ ।',
      p1Title: '୧. ସର୍ଭରରେ କୌଣସି ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ ସଂରକ୍ଷଣ ନାହିଁ',
      p1Body:
        'କମ୍‌ସ୍କୋପ୍ ଉପସ୍ଥାନ କେବଳ ଏକ ରିଅଲ୍-ଟାଇମ୍ ଇଣ୍ଟରଫେସ୍ ଭାବରେ କାମ କରେ । ଆପଣ ଯେତେବେଳେ କର୍ମଚାରୀ କୋଡ୍ ଖୋଜନ୍ତି, ଅନୁରୋଧଟି ସିଧାସଳଖ ସର୍ବସାଧାରଣ ପୋର୍ଟାଲକୁ ଯାଏ ଏବଂ ଆପଣଙ୍କ ସ୍କ୍ରିନରେ ଦେଖାଯାଏ ।',
      p2Title: '୨. କେବଳ ବ୍ରାଉଜର୍ ଲୋକାଲ୍ ପସନ୍ଦ',
      p2Body:
        'ଆପଣଙ୍କ ସୁବିଧା ପାଇଁ ଥିମ୍, ଭାଷା, ସିଫ୍ଟ ଗ୍ରୁପ୍ ଏବଂ ଶେଷ ୪ଟି ଖୋଜା କୋଡ୍ କେବଳ ଆପଣଙ୍କ ନିଜ ବ୍ରାଉଜର୍‌ରେ ସୁରକ୍ଷିତ ରହେ ଏବଂ କେବେବି ସର୍ଭରକୁ ଯାଏ ନାହିଁ ।',
      p3Title: '୩. ସର୍ବସାଧାରଣ ଉତ୍ସ ଏବଂ ବିନା ଆକାଉଣ୍ଟ',
      p3Body:
        'ଏହି ୱେବସାଇଟ୍ ପାଇଁ କୌଣସି ପଞ୍ଜୀକରଣ କିମ୍ବା ପାସୱାର୍ଡ ଆବଶ୍ୟକ ନାହିଁ । ସମସ୍ତ ଉପସ୍ଥାନ ସାରାଂଶ ବିଦ୍ୟମାନ ସର୍ବସାଧାରଣ ରୋଷ୍ଟର ଏଣ୍ଡପଏଣ୍ଟରୁ ଆସେ ।',
      p4Title: '୪. ବାହ୍ୟ ଲିଙ୍କ୍',
      p4Body:
        'ମୂଳ ରୋଷ୍ଟର ପୋର୍ଟାଲ୍, ଦେଶୀ ଗେମ୍ସ କିମ୍ବା ଇନଷ୍ଟାଗ୍ରାମ ଭଳି ବାହ୍ୟ ଲିଙ୍କଗୁଡ଼ିକ କେବଳ ସୁବିଧା ପାଇଁ ଦିଆଯାଇଛି ।',
      termsBanner:
        'ଉପସ୍ଥାନ ସଂଶୋଧନ ସୂଚନା: ଦୟାକରି MP କିମ୍ବା A ତଥ୍ୟ ସଂଶୋଧନ ପାଇଁ ୱେବସାଇଟ୍ ନିର୍ମାତାଙ୍କୁ ମେସେଜ୍ କରନ୍ତୁ ନାହିଁ । ସମସ୍ତ ସଂଶୋଧନ ପାଇଁ ଆପଣଙ୍କ HR ସୁପରଭାଇଜରଙ୍କ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ ।',
      t1Title: '୧. ସ୍ୱାଧୀନ ୱେବସାଇଟ୍ ସ୍ପଷ୍ଟୀକରଣ',
      t1Body:
        'ଏହି ପୋର୍ଟାଲ୍ କମ୍‌ସ୍କୋପ୍ କିମ୍ବା ଏହାର କୌଣସି ଠିକାଦାରଙ୍କ ଦ୍ୱାରା ପ୍ରସ୍ତୁତ କିମ୍ବା ଅନୁମୋଦିତ ନୁହେଁ । ଏହା କେବଳ ମୋବାଇଲ୍-ସହଜ ଦର୍ଶନ ପାଇଁ ନିର୍ମିତ ।',
      t2Title: '୨. ସୂଚନାମୂଳକ ବ୍ୟବହାର ଓ ସଠିକତା',
      t2Body:
        'ସମସ୍ତ ଉପସ୍ଥାନ ତଥ୍ୟ ଏବଂ ଛୁଟି ତାରିଖ କେବଳ ସୂଚନା ସୁବିଧା ପାଇଁ ପ୍ରଦାନ କରାଯାଇଛି । ସରକାରୀ ଠିକାଦାର ପେ-ରୋଲ୍ ସିଟ୍ ଏବଂ HR ସର୍କୁଲାର ସର୍ବଦା ଚୂଡ଼ାନ୍ତ ଅଟେ ।',
      t3Title: '୩. କୌଣସି ଦାୟିତ୍ୱ କିମ୍ବା ସଂଶୋଧନ ଅଧିକାର ନାହିଁ',
      t3Body:
        'ଆମେ ମୂଳ ଉପସ୍ଥାନ ଡାଟାବେସର ମାଲିକ ନୋହୁଁ ଏବଂ କୌଣସି କର୍ମଚାରୀଙ୍କ ପଞ୍ଚ୍ କିମ୍ବା ଅନୁପସ୍ଥିତି ତଥ୍ୟ ବଦଳାଇପାରିବୁ ନାହିଁ ।',
      t4Title: '୪. ଉପଯୁକ୍ତ ବ୍ୟବହାର',
      t4Body:
        'ଏହି ୱେବସାଇଟ୍‌କୁ କେବଳ ବୈଧ ବ୍ୟକ୍ତିଗତ ଉପସ୍ଥାନ ଏବଂ ସିଫ୍ଟ ସମୟସୂଚୀ ଦେଖିବା ପାଇଁ ବ୍ୟବହାର କରନ୍ତୁ ।',
    },
    pdf: {
      reportTitle: 'ମାସିକ ଉପସ୍ଥାନ ବିବରଣୀ',
      employeeCode: 'କର୍ମଚାରୀ କୋଡ୍',
      contractor: 'ଠିକାଦାର',
      status: 'ସ୍ଥିତି',
      calendarTitle: 'ମାସିକ ଉପସ୍ଥାନ କ୍ୟାଲେଣ୍ଡର',
      dailySummaryTitle: 'ଦୈନିକ ଉପସ୍ଥାନ ତାଲିକା',
      generatedOn: 'ପ୍ରସ୍ତୁତ ତାରିଖ',
      noteFooter: 'ସନ୍ଦୀପ ବିଶ୍ୱାଳ ଜି ଙ୍କ ଏକ ପ୍ରୋଜେକ୍ଟ (A Sandeep Biswal G Project)',
    },
  },
  hi: {
    brandName: 'कॉम्सकोप उपस्थिति',
    nav: {
      overview: 'उपस्थिति',
      shiftCalendar: 'शिफ्ट कैलेंडर',
      daily: 'दैनिक लॉग',
      holidays: 'छुट्टियां',
      compare: 'तुलना',
      legend: 'कोड गाइड',
      codeReferenceFooter: 'कोड संदर्भ',
      privacy: 'गोपनीयता नीति',
      terms: 'उपयोग की शर्तें',
    },
    actions: {
      refreshRoster: 'रोस्टर डेटा रिफ्रेश करें',
      refreshTitle: 'लाइव रोस्टर जानकारी रिफ्रेश करें',
      share: 'शेयर',
      copied: 'कॉपी हो गया',
      downloadPdf: 'PDF डाउनलोड',
      downloadingPdf: 'तैयार हो रहा है...',
      search: 'खोजें',
      searching: 'खोज रहा है...',
      recentLookups: 'हाल की खोज:',
      closeMenu: 'मेनू बंद करें',
      openMenu: 'मेनू खोलें',
      clearSearch: 'खोज साफ़ करें',
      lightTheme: 'लाइट थीम पर स्विच करें',
      darkTheme: 'डार्क थीम पर स्विच करें',
      remove: 'हटाएं',
      language: 'भाषा',
    },
    errors: {
      enterCode: 'पहले कर्मचारी कोड दर्ज करें।',
      notFound: (q: string) => `"${q}" के लिए कोई रिकॉर्ड नहीं मिला।`,
      batchFailed: 'बैच खोज विफल रही।',
      batchNoneFound: (list: string) => `${list} के लिए कोई रिकॉर्ड नहीं मिला।`,
      batchPartial: (count: string | number, missing: string) =>
        `${count} रिकॉर्ड लोड हुए। नहीं मिला: ${missing}।`,
      batchLoaded: (count: string | number) =>
        `तुलना दृश्य में ${count} कर्मचारी रिकॉर्ड लोड किए गए।`,
      connectError: 'उपस्थिति सर्वर से कनेक्ट नहीं हो सका। पुनः प्रयास करें।',
      metaNotice: 'मेटाडेटा सूचना:',
    },
    rosterCards: {
      rosterPeriod: 'रोस्टर अवधि',
      dataCoverage: 'डेटा कवरेज',
      publishedThrough: (n: string) => `दिन ${n} तक प्रकाशित`,
      activeRoster: 'सक्रिय रोस्टर',
      staffRecords: (n: string) => `${n} कर्मचारी रिकॉर्ड`,
      lastSynced: 'अंतिम सिंक',
      updated: (t: string) => `अपडेट: ${t}`,
      loadingMeta: 'लाइव रोस्टर स्थिति लोड हो रही है...',
    },
    homeEmpty: {
      title: 'कर्मचारी उपस्थिति खोजें',
      subtitle:
        'अपना मासिक कैलेंडर, उपस्थिति दर और सुपरवाइज़र विवरण देखने के लिए ऊपर अपना कर्मचारी कोड (जैसे AD12744) दर्ज करें।',
    },
    dailyEmpty: {
      subtitle: 'दैनिक उपस्थिति लॉग देखने के लिए ऊपर कर्मचारी कोड खोजें।',
    },
    supervisor: {
      sectionAria: 'टीम लीडर और शिफ्ट सुपरवाइज़र',
      teamLeader: 'टीम लीडर',
      shiftSupervisor: 'शिफ्ट सुपरवाइज़र',
      notListed: 'सूचीबद्ध नहीं',
    },
    kpi: {
      attendanceRate: 'उपस्थिति दर',
      throughDay: (n: string) => `दिन ${n} तक`,
      presentDays: 'उपस्थित दिन',
      attentionNeeded: 'जांच आवश्यक',
      offsLeaves: 'ऑफ़ और छुट्टियां',
      leave: 'अवकाश',
      daysToVerify: (n: string, _plural: boolean) => `सत्यापन के लिए ${n} दिन`,
    },
    calendar: {
      datesRange: (days: string) => `तारीख १–${days} · विवरण के लिए किसी भी तारीख पर टैप करें`,
      dashedPending: 'डैश बॉर्डर = लंबित',
      rotaRotational: 'ROTA = रोटेशनल',
      sheetEntry: 'शीट प्रविष्टि:',
      notYetPublished: 'अभी प्रकाशित नहीं',
      rotationalSchedule: 'रोटेशनल शेड्यूल',
      waitingApproval: 'सुपरवाइज़र की स्वीकृति की प्रतीक्षा',
      close: 'बंद करें',
    },
    holidays: {
      upcomingTitle: 'आगामी सार्वजनिक अवकाश',
      allTitle: 'सार्वजनिक अवकाश (२०२६ और २०२७)',
      circularSub: (count: string) => `आधिकारिक कॉम्सकोप अवकाश परिपत्र · ${count} तिथियां`,
      viewAll: 'सभी देखें',
      tabUpcoming: 'आगामी',
      thisMonthBadge: 'इस महीने',
      today: 'आज',
      tomorrow: 'कल',
      daysAgo: (n: string) => `${n} दिन पहले`,
      inDays: (n: string) => `${n} दिन शेष`,
    },
    legend: {
      title: 'उपस्थिति स्थिति कोड संदर्भ',
      subtitle: 'मासिक रिकॉर्ड में उपयोग किए जाने वाले आधिकारिक रोस्टर संक्षिप्त नाम और स्वीकृति चिह्न।',
      desiGamesTitle: 'देसी गेम्स',
      desiGamesDesc: 'थोड़ा ब्रेक लें और मुफ्त में बिंगो, टिक-टैक-टो और रणनीति गेम खेलें।',
      pendingLabel: '* (डैश बॉर्डर):',
      pendingDesc: 'सुपरवाइज़र की स्वीकृति की प्रतीक्षा',
      rotaLabel: 'ROTA:',
      rotaDesc: 'रोटेशनल अवकाश या शिफ्ट शेड्यूल',
    },
    chart: {
      title: 'साप्ताहिक उपस्थिति गति',
      subtitle: (month: string, day: string) =>
        `${month} · दिन ${day} तक साप्ताहिक कार्य-दिवस उपस्थिति दर`,
      present: (n: string) => `उपस्थित (${n})`,
      offLeave: (n: string) => `ऑफ़ / अवकाश (${n})`,
      daysRange: (s: string, e: string) => `दिन ${s}-${e}`,
      monthDist: (n: string) => `मासिक वितरण (${n} प्रकाशित दिन)`,
      activePct: (n: string) => `${n}% सक्रिय कार्यदिवस`,
    },
    dailyLog: {
      title: 'दैनिक उपस्थिति लॉग',
      showing: (shown: string, total: string, month: string) =>
        `${month} के ${total} प्रकाशित दिनों में से ${shown} दिखाए जा रहे हैं`,
      tabs: {
        all: 'सभी दिन',
        present: 'उपस्थित',
        attention: 'जांच आवश्यक',
        off_leave: 'ऑफ़ और छुट्टी',
      },
      emptyTitle: 'इस फ़िल्टर से कोई दिन मेल नहीं खाता।',
      emptySub: 'पूरा मासिक उपस्थिति लॉग देखने के लिए "सभी दिन" पर वापस जाएं।',
      showAll: 'सभी दिन दिखाएं',
      cols: {
        date: 'तारीख',
        day: 'दिन',
        code: 'कोड',
        meaning: 'अर्थ',
        schedule: 'शेड्यूल / स्वीकृति',
        action: 'स्थिति',
      },
      statusPending: 'सुपरवाइज़र स्वीकृति लंबित',
      statusRota: 'रोटेशनल (ROTA)',
      statusFinal: 'अंतिम रूप',
      actionVerify: 'HR से सत्यापित करें',
      actionAwait: 'स्वीकृति की प्रतीक्षा',
      actionRecorded: 'दर्ज',
      actionNonWork: 'गैर-कार्य / अवकाश',
    },
    compare: {
      emptyTitle: 'तुलना के लिए अभी कोई कर्मचारी नहीं जोड़ा गया',
      emptySub:
        'उपस्थिति सारांश की आमने-सामने तुलना करने के लिए कॉमा से अलग कई कर्मचारी कोड (जैसे: AD12744, AD12745) खोजें।',
      title: (n: string) => `सत्र तुलना (${n})`,
      sub: 'इस सत्र में लोड किए गए प्रत्येक कर्मचारी की उपस्थिति की तुलना करें।',
      cols: {
        code: 'कोड',
        employee: 'कर्मचारी',
        contractor: 'ठेकेदार',
        present: 'उपस्थित',
        absent: 'अनुपस्थित',
        issues: 'MP / FD / HD',
        leaves: 'छुट्टियां',
        rate: 'दर',
        actions: 'कार्रवाई',
      },
      inspect: 'देखें',
    },
    shiftCalendar: {
      title: 'शिफ्ट कैलेंडर',
      holidaysIncluded: '२०२६ और २०२७ छुट्टियां शामिल',
      subBC: 'SA और SB के बीच स्विच करें या अपना शिफ्ट पैटर्न और समय चुनें',
      subACB: 'S1, S2 और S3 के बीच स्विच करें या अपना शिफ्ट पैटर्न और समय चुनें',
      groupPrefix: (g: string, base: string) => `समूह ${g} · १ जन: ${base}`,
      jan1Shift: (s: string) => `१ जन: ${s} शिफ्ट`,
      weeklyRotating: 'साप्ताहिक रोटेशनल शेड्यूल',
      todayButton: 'आज',
      todaysShift: (g: string) => `आज की शिफ्ट (${g})`,
      publicHolidayPrefix: (h: string) => `सार्वजनिक अवकाश · ${h}`,
      weeklyOff: 'साप्ताहिक अवकाश',
      shiftWithTiming: (s: string, t: string) => `${s} शिफ्ट · ${t}`,
      shiftLegend: (s: string, t: string) => `${s} शिफ्ट (${t})`,
      off: 'अवकाश',
      holiday: 'छुट्टी',
      optionsTitle: 'शिफ्ट विकल्प',
      patternLabel: 'शिफ्ट पैटर्न',
      pattern3: '३ शिफ्ट (A - C - B)',
      pattern2: '२ शिफ्ट (B - C)',
      timingLabel: 'शिफ्ट समय',
      timingStandard: 'सामान्य (डिफ़ॉल्ट)',
      timingEarly: 'अर्ली शिफ्ट (१ घंटा पहले)',
      allHolidaysYear: (y: string) => `${y} की सभी छुट्टियां`,
      monthHolidays: (m: string, y: string) => `${m} ${y} की छुट्टियां`,
      btnThisMonth: 'इस महीने',
      btnAllHolidays: 'सभी छुट्टियां',
      noHolidays: (m: string, y: string) => `${m} ${y} में कोई सार्वजनिक अवकाश नहीं है।`,
      noteLabel: 'नोट:',
      noteBody:
        'जिन कर्मचारियों का साप्ताहिक अवकाश किसी छुट्टी के दिन पड़ता है, वे छुट्टी के एक महीने के भीतर कॉम्प-ऑफ ले सकते हैं।',
    },
    footer: {
      disclaimer1:
        'यह वेबसाइट कॉम्सकोप या इसके ठेकेदारों द्वारा निर्मित या संचालित नहीं है। यह एक स्वतंत्र वेबसाइट है। हम किसी भी डेटा के मालिक नहीं हैं और न ही कोई डेटा संग्रहीत करते हैं, और यहां कोई डेटा लीक नहीं हो रहा है। दिखाए गए सभी रिकॉर्ड सार्वजनिक रूप से उपलब्ध पोर्टल से लाइव प्राप्त किए जाते हैं।',
      disclaimer2Start:
        'यदि आप सार्वजनिक लुकअप डेटा दिखाने को डेटा लीक मानते हैं, तो कृपया पहले अपने सोशल मीडिया अकाउंट डिलीट करें। यह केवल उपयोगकर्ताओं को एक ही स्थान पर बेहतर अनुभव देने के लिए बनाई गई वेबसाइट है। किसी QR कोड को स्कैन करने की आवश्यकता नहीं है; बस Google पर ',
      disclaimer2Highlight: '"CommScope Attendance"',
      disclaimer2End: ' खोजें और अपनी उपस्थिति तुरंत देखें।',
      hrNotice:
        'कृपया अपने मिसिंग पंच (MP) या अनुपस्थित (A) रिकॉर्ड को अपडेट करने के लिए मुझे मैसेज न करें। उपस्थिति सुधार के लिए कृपया अपने HR सुपरवाइज़र या रिपोर्टिंग टीम लीडर से संपर्क करें।',
      meetMaker: 'निर्माता से मिलें',
      followHandle: '@sandeepbiswalg को फॉलो करें',
      originalSite: 'मूल रोस्टर पोर्टल',
    },
    legal: {
      portalLabel: 'कॉम्सकोप उपस्थिति (स्वतंत्र पोर्टल) | अंतिम अपडेट: दिसंबर २०२६',
      privacyGuarantee:
        'जीरो डेटा स्टोरेज गारंटी: हम किसी भी सर्वर या डेटाबेस पर कोई भी कर्मचारी उपस्थिति रिकॉर्ड, व्यक्तिगत विवरण, खोज क्वेरी या लॉगिन जानकारी संग्रहीत नहीं करते हैं।',
      p1Title: '१. सर्वर पर कोई व्यक्तिगत डेटा संग्रह नहीं',
      p1Body:
        'कॉम्सकोप उपस्थिति पूरी तरह से एक रीयल-टाइम इंटरफ़ेस के रूप में काम करता है। जब आप कोई कर्मचारी कोड खोजते हैं, तो अनुरोध लाइव सार्वजनिक पोर्टल पर भेजा जाता है और सीधे आपकी स्क्रीन पर दिखाया जाता है।',
      p2Title: '२. केवल ब्राउज़र की स्थानीय प्राथमिकताएं',
      p2Body:
        'आपकी सुविधा के लिए थीम, भाषा, शिफ्ट समूह और केवल अंतिम ४ खोज कोड केवल आपके अपने ब्राउज़र में सहेजे जाते हैं और कभी आपके डिवाइस से बाहर नहीं जाते।',
      p3Title: '३. सार्वजनिक स्रोत और कोई खाता नहीं',
      p3Body:
        'इस वेबसाइट के लिए किसी पंजीकरण या पासवर्ड की आवश्यकता नहीं है। सभी उपस्थिति सारांश केवल मौजूदा सार्वजनिक रोस्टर एंडपॉइंट से आते हैं।',
      p4Title: '४. बाहरी लिंक',
      p4Body:
        'आधिकारिक रोस्टर स्रोत, देसी गेम्स या इंस्टाग्राम जैसे बाहरी लिंक केवल सुविधा के लिए दिए गए हैं।',
      termsBanner:
        'उपस्थिति सुधार सूचना: कृपया अपने MP या A रिकॉर्ड अपडेट कराने के लिए वेबसाइट निर्माता को मैसेज न करें। सभी सुधारों के लिए अपने HR सुपरवाइज़र से संपर्क करें।',
      t1Title: '१. स्वतंत्र वेबसाइट अस्वीकरण',
      t1Body:
        'यह पोर्टल कॉम्सकोप या इसके किसी ठेकेदार द्वारा निर्मित, स्वामित्व या संचालित नहीं है। इसे केवल मोबाइल-अनुकूल दृश्य प्रदान करने के लिए बनाया गया है।',
      t2Title: '२. सूचनात्मक उपयोग और सटीकता',
      t2Body:
        'सभी उपस्थिति रिकॉर्ड और अवकाश तिथियां केवल सूचना की सुविधा के लिए दी गई हैं। आधिकारिक ठेकेदार पेरोल शीट और HR परिपत्र हमेशा मान्य रहेंगे।',
      t3Title: '३. कोई दायित्व या डेटा संशोधन पहुंच नहीं',
      t3Body:
        'हम मूल उपस्थिति डेटाबेस के मालिक नहीं हैं और न ही किसी कर्मचारी के पंच या अनुपस्थिति को बदल सकते हैं।',
      t4Title: '४. स्वीकार्य उपयोग',
      t4Body:
        'इस वेबसाइट का उपयोग केवल वैध व्यक्तिगत उपस्थिति और शिफ्ट शेड्यूल देखने के लिए ही करें।',
    },
    pdf: {
      reportTitle: 'मासिक उपस्थिति रिपोर्ट',
      employeeCode: 'कर्मचारी कोड',
      contractor: 'ठेकेदार',
      status: 'स्थिति',
      calendarTitle: 'मासिक उपस्थिति कैलेंडर',
      dailySummaryTitle: 'दैनिक उपस्थिति रिकॉर्ड',
      generatedOn: 'जनरेट तिथि',
      noteFooter: 'संदीप बिस्वाल जी का एक प्रोजेक्ट (A Sandeep Biswal G Project)',
    },
  },
} as const;
