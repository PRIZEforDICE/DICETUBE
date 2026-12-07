import { VideoCategory } from '../types/video';

export type Language = 'th' | 'en' | 'zh' | 'ja' | 'ko' | 'id' | 'vi' | 'ms';

export interface LanguageOption {
  code: Language;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'th', label: 'ภาษาไทย (TH)' },
  { code: 'en', label: 'English (EN)' },
  { code: 'zh', label: '简体中文 (ZH)' },
  { code: 'ja', label: '日本語 (JA)' },
  { code: 'ko', label: '한국어 (KO)' },
  { code: 'id', label: 'Bahasa Indonesia (ID)' },
  { code: 'vi', label: 'Tiếng Việt (VI)' },
  { code: 'ms', label: 'Bahasa Melayu (MS)' },
];

const SUPPORTED_LANGUAGE_SET = new Set<string>(LANGUAGE_OPTIONS.map((o) => o.code));

export function isSupportedLanguage(value: unknown): value is Language {
  return typeof value === 'string' && SUPPORTED_LANGUAGE_SET.has(value);
}

const LOCALE_BY_LANG: Record<Language, string> = {
  th: 'th-TH',
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ko: 'ko-KR',
  id: 'id-ID',
  vi: 'vi-VN',
  ms: 'ms-MY',
};

export function formatNumberForLang(value: number, lang: Language): string {
  return value.toLocaleString(LOCALE_BY_LANG[lang] || 'en-US');
}

const CATEGORY_TRANSLATIONS: Record<
  Exclude<Language, 'th'>,
  Partial<Record<VideoCategory, string>>
> = {
  en: {
    ทั้งหมด: 'All',
    'เบื้องหลัง (Behind)': 'Behind The Scenes',
    'วาไรตี้ & พิเศษ': 'Variety & Special',
    ไลฟ์สด: 'Live',
  },
  zh: {
    ทั้งหมด: '全部',
    'เบื้องหลัง (Behind)': '幕后花絮',
    'วาไรตี้ & พิเศษ': '综艺与特别节目',
    ไลฟ์สด: '直播',
  },
  ja: {
    ทั้งหมด: 'すべて',
    'เบื้องหลัง (Behind)': '舞台裏 (Behind)',
    'วาไรตี้ & พิเศษ': 'バラエティ & スペシャル',
    ไลฟ์สด: 'ライブ配信',
  },
  ko: {
    ทั้งหมด: '전체',
    'เบื้องหลัง (Behind)': '비하인드 (Behind)',
    'วาไรตี้ & พิเศษ': '예능 & 스페셜',
    ไลฟ์สด: '라이브',
  },
  id: {
    ทั้งหมด: 'Semua',
    'เบื้องหลัง (Behind)': 'Di Balik Layar',
    'วาไรตี้ & พิเศษ': 'Varietas & Spesial',
    ไลฟ์สด: 'Siaran Langsung',
  },
  vi: {
    ทั้งหมด: 'Tất cả',
    'เบื้องหลัง (Behind)': 'Hậu trường (Behind)',
    'วาไรตี้ & พิเศษ': 'Giải trí & Đặc biệt',
    ไลฟ์สด: 'Phát trực tiếp',
  },
  ms: {
    ทั้งหมด: 'Semua',
    'เบื้องหลัง (Behind)': 'Di Sebalik Tabir',
    'วาไรตี้ & พิเศษ': 'Varieti & Istimewa',
    ไลฟ์สด: 'Siaran Langsung',
  },
};

export function translateCategory(category: VideoCategory, lang: Language): string {
  if (lang === 'th') return category;
  return CATEGORY_TRANSLATIONS[lang]?.[category] ?? category;
}

export function formatViews(count: number, lang: Language, rawViewsText?: string): string {
  if (lang === 'th') {
    if (rawViewsText) return rawViewsText;
    if (count >= 1_000_000) {
      const val = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
      return `การดู ${val} ล้าน ครั้ง`;
    }
    if (count >= 100_000) {
      const val = Math.round(count / 10_000);
      return `การดู ${val} แสน ครั้ง`;
    }
    if (count >= 1_000) {
      const val = (count / 1_000).toFixed(1).replace(/\.0$/, '');
      return `การดู ${val}K ครั้ง`;
    }
    return `การดู ${count} ครั้ง`;
  }

  if (count > 0) {
    const kVal = (count / 1_000).toFixed(1).replace(/\.0$/, '');
    const mVal = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
    const exact = formatNumberForLang(count, lang);

    switch (lang) {
      case 'zh': {
        if (count >= 100_000_000) {
          return `${(count / 100_000_000).toFixed(1).replace(/\.0$/, '')}亿次观看`;
        }
        if (count >= 10_000) {
          return `${(count / 10_000).toFixed(1).replace(/\.0$/, '')}万次观看`;
        }
        return `${exact}次观看`;
      }
      case 'ja': {
        if (count >= 10_000) {
          return `${(count / 10_000).toFixed(1).replace(/\.0$/, '')}万回視聴`;
        }
        return `${exact}回視聴`;
      }
      case 'ko': {
        if (count >= 10_000) {
          return `조회수 ${(count / 10_000).toFixed(1).replace(/\.0$/, '')}만회`;
        }
        return `조회수 ${exact}회`;
      }
      case 'id':
        return count >= 1_000_000
          ? `${mVal} jt x ditonton`
          : count >= 1_000
            ? `${kVal} rb x ditonton`
            : `${exact}x ditonton`;
      case 'vi':
        return count >= 1_000_000
          ? `${mVal} Tr lượt xem`
          : count >= 1_000
            ? `${kVal} N lượt xem`
            : `${exact} lượt xem`;
      case 'ms':
        return count >= 1_000_000
          ? `${mVal} J tontonan`
          : count >= 1_000
            ? `${kVal} K tontonan`
            : `${exact} tontonan`;
      case 'en':
      default:
        return count >= 1_000_000
          ? `${mVal}M views`
          : count >= 1_000
            ? `${kVal}K views`
            : `${exact} views`;
    }
  }

  if (!rawViewsText || rawViewsText === 'YouTube') return 'YouTube';
  if (rawViewsText === 'YouTube Shorts') return 'YouTube Shorts';
  if (rawViewsText === 'เพิ่งลงใหม่') {
    const newMap: Record<Language, string> = {
      th: 'เพิ่งลงใหม่',
      en: 'New',
      zh: '最新发布',
      ja: '新着',
      ko: '신규',
      id: 'Baru',
      vi: 'Mới đăng',
      ms: 'Baharu',
    };
    return newMap[lang];
  }
  return rawViewsText;
}

type TimeUnitKey = 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute';

export function translatePublishedAgo(publishedAgo: string, lang: Language): string {
  if (lang === 'th' || !publishedAgo) return publishedAgo;

  let text = publishedAgo.trim();
  if (text === 'เพิ่งลงใหม่') {
    return {
      en: 'Just now',
      zh: '刚刚',
      ja: 'たった今',
      ko: '방금 전',
      id: 'Baru saja',
      vi: 'Vừa xong',
      ms: 'Baru sahaja',
    }[lang];
  }
  if (text === 'ล่าสุด') {
    return {
      en: 'Latest',
      zh: '最新',
      ja: '最新',
      ko: '최신',
      id: 'Terbaru',
      vi: 'Mới nhất',
      ms: 'Terkini',
    }[lang];
  }
  if (text === 'Shorts') return 'Shorts';

  const isStreamed = text.startsWith('สตรีมแล้วเมื่อ');
  if (isStreamed) {
    text = text.replace(/^สตรีมแล้วเมื่อ\s*/, '');
  }

  const unitPatterns: [RegExp, TimeUnitKey][] = [
    [/(\d+)\s*ปี(?:ที่แล้ว|ที่ผ่านมา)?/, 'year'],
    [/(\d+)\s*เดือน(?:ที่แล้ว|ที่ผ่านมา)?/, 'month'],
    [/(\d+)\s*สัปดาห์(?:ที่แล้ว|ที่ผ่านมา)?/, 'week'],
    [/(\d+)\s*วัน(?:ที่แล้ว|ที่ผ่านมา)?/, 'day'],
    [/(\d+)\s*ชั่วโมง(?:ที่แล้ว|ที่ผ่านมา)?/, 'hour'],
    [/(\d+)\s*นาที(?:ที่แล้ว|ที่ผ่านมา)?/, 'minute'],
  ];

  for (const [re, unitKey] of unitPatterns) {
    const m = text.match(re);
    if (!m) continue;
    const n = Number(m[1]);

    switch (lang) {
      case 'zh': {
        const u = { year: '年', month: '个月', week: '周', day: '天', hour: '小时', minute: '分钟' }[
          unitKey
        ];
        return isStreamed ? `直播于 ${n} ${u}前` : `${n} ${u}前`;
      }
      case 'ja': {
        const u = {
          year: '年',
          month: 'か月',
          week: '週間',
          day: '日',
          hour: '時間',
          minute: '分',
        }[unitKey];
        return isStreamed ? `${n} ${u}前に配信` : `${n} ${u}前`;
      }
      case 'ko': {
        const u = {
          year: '년',
          month: '개월',
          week: '주',
          day: '일',
          hour: '시간',
          minute: '분',
        }[unitKey];
        return isStreamed ? `${n}${u} 전 스트리밍` : `${n}${u} 전`;
      }
      case 'id': {
        const u = {
          year: 'tahun',
          month: 'bulan',
          week: 'minggu',
          day: 'hari',
          hour: 'jam',
          minute: 'menit',
        }[unitKey];
        return isStreamed ? `Streaming ${n} ${u} lalu` : `${n} ${u} lalu`;
      }
      case 'vi': {
        const u = {
          year: 'năm',
          month: 'tháng',
          week: 'tuần',
          day: 'ngày',
          hour: 'giờ',
          minute: 'phút',
        }[unitKey];
        return isStreamed ? `Phát trực tiếp ${n} ${u} trước` : `${n} ${u} trước`;
      }
      case 'ms': {
        const u = {
          year: 'tahun',
          month: 'bulan',
          week: 'minggu',
          day: 'hari',
          hour: 'jam',
          minute: 'minit',
        }[unitKey];
        return isStreamed ? `Distrim ${n} ${u} lalu` : `${n} ${u} lalu`;
      }
      case 'en':
      default: {
        const u = n === 1 ? unitKey : `${unitKey}s`;
        return isStreamed ? `Streamed ${n} ${u} ago` : `${n} ${u} ago`;
      }
    }
  }

  return publishedAgo;
}

export function formatRelativeSeconds(diffSec: number, lang: Language): string {
  const safeSec = Math.max(0, Math.floor(diffSec));
  if (safeSec < 60) {
    return {
      th: 'เมื่อสักครู่',
      en: 'Just now',
      zh: '刚刚',
      ja: 'たった今',
      ko: '방금 전',
      id: 'Baru saja',
      vi: 'Vừa xong',
      ms: 'Baru sahaja',
    }[lang];
  }
  const diffMin = Math.floor(safeSec / 60);
  if (diffMin < 60) {
    return {
      th: `${diffMin} นาทีที่แล้ว`,
      en: `${diffMin}m ago`,
      zh: `${diffMin}分钟前`,
      ja: `${diffMin}分前`,
      ko: `${diffMin}분 전`,
      id: `${diffMin}m lalu`,
      vi: `${diffMin} phút trước`,
      ms: `${diffMin}m lalu`,
    }[lang];
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return {
      th: `${diffHr} ชั่วโมงที่แล้ว`,
      en: `${diffHr}h ago`,
      zh: `${diffHr}小时前`,
      ja: `${diffHr}時間前`,
      ko: `${diffHr}시간 전`,
      id: `${diffHr}j lalu`,
      vi: `${diffHr} giờ trước`,
      ms: `${diffHr}j lalu`,
    }[lang];
  }
  const diffDay = Math.floor(diffHr / 24);
  return {
    th: `${diffDay} วันที่แล้ว`,
    en: `${diffDay}d ago`,
    zh: `${diffDay}天前`,
    ja: `${diffDay}日前`,
    ko: `${diffDay}일 전`,
    id: `${diffDay}h lalu`,
    vi: `${diffDay} ngày trước`,
    ms: `${diffDay}h lalu`,
  }[lang];
}

export interface TermsSectionCopy {
  number: string;
  title: string;
  points: string[];
}

export interface UiStrings {
  // TopBar
  toggleSidebar: string;
  homeAria: string;
  searchPlaceholder: string;
  searchVideosAria: string;
  clearSearchAria: string;
  searchSubmitAria: string;
  trySearchTitle: string;
  backToWebsiteTitle: string;
  backToWebsiteShort: string;
  syncVideosTitle: string;
  syncing: string;
  sync: string;
  selectLanguage: string;
  switchToLightMode: string;
  switchToDarkMode: string;
  lightMode: string;
  darkMode: string;
  accountMenu: string;
  signedIn: string;
  memberTitle: string;
  cloudSyncEnabled: string;
  signOut: string;
  signInTitle: string;
  signIn: string;

  // Sidebar
  navAll: string;
  navVideos: string;
  navShorts: string;
  navLive: string;
  navHistory: string;
  navWatchLater: string;
  navLiked: string;
  closeMenu: string;
  yourLibrary: string;
  officialChannel: string;
  subscribeOnYoutube: string;
  backToMainWebsite: string;
  termsOfServiceNav: string;
  termsShort: string;
  devNotice: string;

  // IntroSplash
  loadingAppAria: string;
  enteringApp: string;

  // App & Catalog
  authPopupClosed: string;
  authPopupBlocked: string;
  authUnauthorizedDomain: (domain: string) => string;
  authSignInFailed: string;
  syncChannelError: string;
  syncServerError: string;
  allVideosHeader: (count: string) => string;
  allShortsHeader: (count: string) => string;
  pastLiveHeader: (count: string) => string;
  signedInSaveNotice: string;
  sessionNotSavedNotice: string;
  signInWithGoogleToSave: string;
  watchHistoryTitle: string;
  clearAllHistory: string;
  watchLaterTitle: string;
  likedVideosTitle: string;
  newUploadFrom: (handle: string) => string;
  watchNow: string;
  dismissNotification: string;
  totalItemsLine: (total: string, videos: string, shorts: string, live: string) => string;
  scrollCategoriesLeft: string;
  scrollCategoriesRight: string;
  sortLatest: string;
  sortPopular: string;
  sortOldest: string;
  sortVideosAria: string;
  searchResultsPrefix: string;
  searchResultsHomeCounts: (regular: string, shortsCount: number, shortsStr: string) => string;
  searchResultsSectionCount: (count: string) => string;
  retry: string;
  syncingArchiveMessage: string;
  noMatchingVideos: string;
  noMatchingHint: string;
  viewAllMedia: string;
  videosAndLiveCount: (count: string) => string;
  matchingShorts: (count: string) => string;
  shortsSeparatedTitle: (count: string) => string;
  viewAllShorts: string;
  showingOf: (shown: string, total: string) => string;
  loadMore: string;
  footerTagline: (handle: string) => string;
  backToWebsiteFull: string;
  termsOfServiceFull: string;
  dismissNotice: string;

  // VideoCard & Thumbnail
  viewChannel: (name: string) => string;
  removeFromWatchLater: string;
  saveToWatchLater: string;
  saved: string;
  watchLaterShort: string;

  // WatchView
  syncedFromYoutube: string;
  subscribersText: (count: string) => string;
  subscribed: string;
  subscribe: string;
  channelNotifications: string;
  notificationsOn: string;
  notificationsMuted: string;
  likeCommentOnYoutube: string;
  dislike: string;
  linkCopied: string;
  share: string;
  save: string;
  embedViewsNotice: string;
  chaptersTitle: string;
  showLess: string;
  more: string;
  commentsHeader: (count: number) => string;
  sortByLabel: string;
  sortTop: string;
  sortNewest: string;
  youLabel: string;
  addCommentPlaceholder: string;
  signInToCommentPlaceholder: string;
  cancel: string;
  commentSubmit: string;
  signInAndComment: string;
  noCommentsYet: string;
  upNext: string;
  autoplay: string;
  fromChannel: (name: string) => string;

  // VideoPlayer
  playVideo: string;
  pause: string;
  play: string;
  nextVideo: string;
  unmute: string;
  mute: string;
  volumeLabel: string;
  captionsLabel: string;
  playbackSpeedLabel: string;
  speedNormal: string;
  theaterModeLabel: string;
  exitFullscreen: string;
  fullscreen: string;

  // SupabaseAuthModal
  authModalSignInTitle: string;
  authModalSignUpTitle: string;
  close: string;
  confirmEmailInfo: string;
  displayName: string;
  yourNamePlaceholder: string;
  email: string;
  password: string;
  processing: string;
  signUp: string;
  or: string;
  continueWithGoogle: string;
  dontHaveAccount: string;
  alreadyHaveAccount: string;

  // Terms of Service
  tosBackHome: string;
  tosBackWebsite: string;
  tosTitle: string;
  tosSubtitle: (handle: string) => string;
  tosOfficialChannelBtn: string;
  tosYoutubeNotice: string;
  tosSections: (handle: string) => TermsSectionCopy[];

  // Quick search presets by query key
  presetLabels: Record<string, string>;

  // PWA Install & Offline
  installAppBtn: string;
  installModalTitle: string;
  installModalSubtitle: string;
  installIosStep1: string;
  installIosStep2: string;
  installIosStep3: string;
  installInAppBrowserHint: string;
  installAndroidFallback: string;
  installDesktopFallback: string;
  installGotIt: string;
  offlineBanner: string;
  offlineTitle: string;
  offlineSubtitle: string;
  offlineRetry: string;
}

const TH_STRINGS: UiStrings = {
  toggleSidebar: 'สลับแถบเมนูด้านข้าง',
  homeAria: 'DICETUBE หน้าแรก',
  searchPlaceholder: 'ค้นหาเพลง เมมเบอร์ VLOG DOCUMENTARY คลิปเก่า...',
  searchVideosAria: 'ค้นหาวิดีโอ',
  clearSearchAria: 'ล้างคำค้นหา',
  searchSubmitAria: 'ค้นหา',
  trySearchTitle: 'ลองค้นหาตามแนวคลิป',
  backToWebsiteTitle: 'กลับสู่เว็บไซต์ prizefordice.com',
  backToWebsiteShort: 'กลับสู่เว็บไซต์',
  syncVideosTitle: 'อัปเดตคลิป',
  syncing: 'กำลังซิงค์...',
  sync: 'อัปเดตคลิป',
  selectLanguage: 'เลือกภาษา',
  switchToLightMode: 'เปลี่ยนเป็นโหมดสว่าง',
  switchToDarkMode: 'เปลี่ยนเป็นโหมดมืด',
  lightMode: 'โหมดสว่าง',
  darkMode: 'โหมดมืด',
  accountMenu: 'เมนูบัญชีผู้ใช้',
  signedIn: 'เข้าสู่ระบบแล้ว',
  memberTitle: 'สมาชิก DICETUBE',
  cloudSyncEnabled: 'บันทึกข้อมูลอัตโนมัติ',
  signOut: 'ออกจากระบบ',
  signInTitle: 'เข้าสู่ระบบด้วย Google เพื่อบันทึกประวัติ',
  signIn: 'เข้าสู่ระบบ',

  navAll: 'ทั้งหมด',
  navVideos: 'วิดีโอ',
  navShorts: 'Shorts',
  navLive: 'ไลฟ์สด',
  navHistory: 'ประวัติการเข้าชม',
  navWatchLater: 'ดูภายหลัง',
  navLiked: 'วิดีโอที่ชอบ',
  closeMenu: 'ปิดเมนู',
  yourLibrary: 'คลังของคุณ',
  officialChannel: 'ช่องทางการ',
  subscribeOnYoutube: 'ติดตามบน YouTube',
  backToMainWebsite: 'กลับสู่เว็บไซต์หลัก',
  termsOfServiceNav: 'ข้อกำหนดการใช้งาน (ToS)',
  termsShort: 'ข้อกำหนด',
  devNotice: 'ขณะนี้เว็บไซต์อยู่ในระหว่างการพัฒนาอย่างต่อเนื่อง หากเกิดข้อผิดพลาดกรุณาติดต่อผู้พัฒนาโดยด่วน',
  installAppBtn: 'ติดตั้งแอป DICETUBE',
  installModalTitle: 'ติดตั้งแอป DICETUBE บนหน้าจอหลัก',
  installModalSubtitle: 'เปิดดูวิดีโอ @dice.sonray ได้เร็วเหมือนแอป ไม่ต้องผ่าน App Store หรือ Google Play',
  installIosStep1: '1. แตะปุ่มแชร์ (ไอคอนสี่เหลี่ยมมีลูกศรชี้ขึ้น) ที่แถบด้านล่างหรือด้านบนของ Safari',
  installIosStep2: '2. เลื่อนลงแล้วแตะ "เพิ่มไปยังหน้าจอโฮม" (Add to Home Screen)',
  installIosStep3: '3. แตะ "เพิ่ม" (Add) มุมขวาบนเพื่อสร้างไอคอน DICETUBE บนหน้าจอ iPhone',
  installInAppBrowserHint: 'คุณกำลังเปิดผ่านเบราว์เซอร์ภายในแอป (เช่น LINE, IG หรือ Facebook) กรุณาแตะเมนู "..." แล้วเลือก "เปิดใน Safari" หรือ "เปิดใน Chrome" ก่อนติดตั้ง',
  installAndroidFallback: 'ใน Chrome แตะเมนู ⋮ มุมขวาบน แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก"',
  installDesktopFallback: 'คลิกไอคอนติดตั้ง (+) ที่แถบที่อยู่ด้านบนของเบราว์เซอร์ หรือเปิดเมนูเบราว์เซอร์แล้วเลือก "ติดตั้ง DICETUBE"',
  installGotIt: 'เข้าใจแล้ว',
  offlineBanner: 'คุณกำลังออฟไลน์ — แสดงเฉพาะส่วนที่แคชไว้ (วิดีโอต้องการอินเทอร์เน็ต)',
  offlineTitle: 'คุณกำลังออฟไลน์อยู่',
  offlineSubtitle: 'การเล่นวิดีโอและข้อมูลล่าสุดของ DICETUBE ต้องเชื่อมต่ออินเทอร์เน็ต กรุณาตรวจสอบสัญญาณแล้วลองใหม่อีกครั้ง',
  offlineRetry: 'ลองเชื่อมต่อใหม่',

  loadingAppAria: 'กำลังโหลด DICETUBE',
  enteringApp: 'กำลังเข้าสู่ DICETUBE...',

  authPopupClosed: 'ปิดหน้าต่างเข้าสู่ระบบแล้ว สามารถกด "เข้าสู่ระบบ" ใหม่อีกครั้งได้ทุกเมื่อ',
  authPopupBlocked: 'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ กรุณาอนุญาตป๊อปอัปสำหรับเว็บไซต์นี้แล้วลองใหม่อีกครั้ง',
  authUnauthorizedDomain: (domain) =>
    `โดเมน "${domain}" ยังไม่ได้รับอนุญาตใน Firebase Authentication (ต้องเพิ่มโดเมนนี้ใน Authorized domains ก่อน)`,
  authSignInFailed: 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
  syncChannelError: 'ไม่สามารถซิงค์ข้อมูลช่อง @dice.sonray ได้',
  syncServerError: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์เพื่อดึงข้อมูลจาก YouTube ได้',
  allVideosHeader: (c) => `วิดีโอทั้งหมด (${c})`,
  allShortsHeader: (c) => `Shorts ทั้งหมด (${c})`,
  pastLiveHeader: (c) => `ไลฟ์สดที่ผ่านมา (${c})`,
  signedInSaveNotice: 'เข้าสู่ระบบแล้ว — ประวัติการรับชม ดูภายหลัง และวิดีโอที่ชอบจะถูกบันทึกไว้ในบัญชีของคุณอัตโนมัติ',
  sessionNotSavedNotice: 'ประวัติการรับชม ดูภายหลัง วิดีโอที่ชอบ จะไม่ถูกบันทึกทุกครั้งที่ออกจากเว็บไซต์ ขออภัยในความไม่สะดวก',
  signInWithGoogleToSave: 'เข้าสู่ระบบเพื่อบันทึกถาวร',
  watchHistoryTitle: 'ประวัติการเข้าชม',
  clearAllHistory: 'ล้างประวัติทั้งหมด',
  watchLaterTitle: 'ดูภายหลัง',
  likedVideosTitle: 'วิดีโอที่ชอบ',
  newUploadFrom: (h) => `มีคลิปใหม่จาก ${h}`,
  watchNow: 'ดูเลย',
  dismissNotification: 'ปิดการแจ้งเตือน',
  totalItemsLine: (t, v, s, l) => `รวมสื่อทั้งหมด ${t} รายการ (วิดีโอ ${v} · Shorts ${s} · ไลฟ์สด ${l})`,
  scrollCategoriesLeft: 'เลื่อนเมนูไปทางซ้าย',
  scrollCategoriesRight: 'เลื่อนเมนูไปทางขวา',
  sortLatest: 'ล่าสุด',
  sortPopular: 'ยอดนิยม',
  sortOldest: 'เก่าสุด',
  sortVideosAria: 'เรียงลำดับวิดีโอ',
  searchResultsPrefix: 'ผลการค้นหาสำหรับ',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `วิดีโอและไลฟ์สด ${reg} รายการ${sc > 0 ? ` · Shorts แยกต่างหาก ${ss} รายการ` : ''}`,
  searchResultsSectionCount: (c) => `พบ ${c} รายการ`,
  retry: 'ลองใหม่',
  syncingArchiveMessage: 'กำลังรวบรวมสื่อทั้งหมดของช่อง @dice.sonray ตั้งแต่คลิปแรกจนถึงปัจจุบัน...',
  noMatchingVideos: 'ไม่พบวิดีโอที่ตรงกับคำค้นหา',
  noMatchingHint: 'ลองเปลี่ยนคำค้นหา (เช่น สอนที, รอซิส, Otto, APO, MV, Fancon) หรือดูสื่อทั้งหมดของช่อง @dice.sonray',
  viewAllMedia: 'ดูสื่อทั้งหมด',
  videosAndLiveCount: (c) => `วิดีโอและไลฟ์สด (${c})`,
  matchingShorts: (c) => `ดู Shorts ที่ตรงกัน (${c})`,
  shortsSeparatedTitle: (c) => `คลิป Shorts แยกต่างหาก (${c})`,
  viewAllShorts: 'ดู Shorts ทั้งหมด',
  showingOf: (shown, total) => `แสดง ${shown} จาก ${total} รายการ`,
  loadMore: 'โหลดเพิ่มเติม',
  footerTagline: (h) => `DICETUBE · ศูนย์รวมสื่อทางการ ${h} และเฉพาะผลงาน DICE บน @tadalabels`,
  backToWebsiteFull: 'กลับสู่เว็บไซต์ (prizefordice.com)',
  termsOfServiceFull: 'ข้อกำหนดการใช้งาน (Terms of Service)',
  dismissNotice: 'ปิดการแจ้งเตือน',

  viewChannel: (n) => `ดูวิดีโอจากช่อง ${n}`,
  removeFromWatchLater: 'นำออกจากดูภายหลัง',
  saveToWatchLater: 'บันทึกไว้ดูภายหลัง',
  saved: 'บันทึกแล้ว',
  watchLaterShort: 'ดูภายหลัง',

  syncedFromYoutube: 'ซิงค์จาก YouTube',
  subscribersText: (c) => `ผู้ติดตาม ${c} คน`,
  subscribed: 'ติดตามแล้ว',
  subscribe: 'ติดตาม',
  channelNotifications: 'การแจ้งเตือนช่อง',
  notificationsOn: 'รับการแจ้งเตือน',
  notificationsMuted: 'ปิดเสียงแจ้งเตือน',
  likeCommentOnYoutube: 'กดไลก์ / คอมเมนต์บน YouTube',
  dislike: 'ไม่ชอบ',
  linkCopied: 'คัดลอกลิงก์แล้ว',
  share: 'แชร์',
  save: 'บันทึก',
  embedViewsNotice: 'เล่นผ่านเครื่องเล่นทางการของ YouTube · ยอดรับชมและเวลาดูจากผู้เล่นนี้จะถูกนับเข้าช่องต้นฉบับบน YouTube โดยตรง',
  chaptersTitle: 'ช่วงเวลาสำคัญ (Chapters)',
  showLess: 'แสดงน้อยลง',
  more: 'เพิ่มเติม',
  commentsHeader: (c) => `ความคิดเห็น ${c} รายการ`,
  sortByLabel: 'เรียงตาม:',
  sortTop: 'ยอดนิยม',
  sortNewest: 'ใหม่ล่าสุด',
  youLabel: 'คุณ',
  addCommentPlaceholder: 'เพิ่มความคิดเห็น...',
  signInToCommentPlaceholder: 'เข้าสู่ระบบด้วย Google เพื่อแสดงความคิดเห็น...',
  cancel: 'ยกเลิก',
  commentSubmit: 'ส่งความคิดเห็น',
  signInAndComment: 'เข้าสู่ระบบเพื่อส่ง',
  noCommentsYet: 'ยังไม่มีความคิดเห็น เป็นคนแรกที่แสดงความคิดเห็นเลย',
  upNext: 'วิดีโอถัดไป',
  autoplay: 'เล่นอัตโนมัติ',
  fromChannel: (n) => `จาก ${n}`,

  playVideo: 'เล่นวิดีโอ',
  pause: 'หยุดชั่วคราว',
  play: 'เล่น',
  nextVideo: 'วิดีโอถัดไป',
  unmute: 'เปิดเสียง',
  mute: 'ปิดเสียง',
  volumeLabel: 'ระดับเสียง',
  captionsLabel: 'คำบรรยาย',
  playbackSpeedLabel: 'ความเร็วในการเล่น',
  speedNormal: 'ปกติ (1x)',
  theaterModeLabel: 'โหมดโรงภาพยนตร์',
  exitFullscreen: 'ออกจากเต็มหน้าจอ',
  fullscreen: 'เต็มหน้าจอ',

  authModalSignInTitle: 'เข้าสู่ระบบ DICETUBE',
  authModalSignUpTitle: 'สมัครสมาชิก DICETUBE',
  close: 'ปิด',
  confirmEmailInfo: 'กรุณาตรวจสอบอีเมลของคุณเพื่อยืนยันบัญชี แล้วเข้าสู่ระบบอีกครั้ง',
  displayName: 'ชื่อที่แสดง',
  yourNamePlaceholder: 'ชื่อของคุณ',
  email: 'อีเมล',
  password: 'รหัสผ่าน',
  processing: 'กำลังดำเนินการ...',
  signUp: 'สมัครสมาชิก',
  or: 'หรือ',
  continueWithGoogle: 'ดำเนินการต่อด้วย Google',
  dontHaveAccount: 'ยังไม่มีบัญชี?',
  alreadyHaveAccount: 'มีบัญชีอยู่แล้ว?',

  tosBackHome: 'กลับหน้าแรก',
  tosBackWebsite: 'กลับสู่เว็บไซต์ prizefordice.com',
  tosTitle: 'ข้อกำหนดการใช้งาน (Terms of Service)',
  tosSubtitle: (h) =>
    `ข้อตกลงการใช้งานสำหรับเว็บศูนย์รวมสื่อวง DICE (${h} และเฉพาะผลงานของ DICE บนช่อง TADA LABELS) · อัปเดตล่าสุด 2 ธันวาคม 2026`,
  tosOfficialChannelBtn: 'ไปที่ช่อง YouTube ทางการ',
  tosYoutubeNotice: 'การใช้งาน YouTube Player บนเว็บไซต์นี้ถือว่าผู้ใช้ยอมรับข้อกำหนดของ YouTube Terms of Service ร่วมด้วย',
  tosSections: (h) => [
    {
      number: '1',
      title: 'ขอบเขตและวัตถุประสงค์ของเว็บไซต์ DICETUBE',
      points: [
        `DICETUBE เป็นเว็บศูนย์รวมสื่อและระบบค้นหาวิดีโอที่ซิงค์ข้อมูลจากช่อง YouTube ทางการของศิลปินวง DICE (${h}) และผลงานเฉพาะของวง DICE บนช่องค่าย TADA LABELS (@tadalabels) รวมถึง BUSDICE และ SONRAY SHOWCASE เฉพาะของวง DICE`,
        'เว็บไซต์นี้จัดทำขึ้นเพื่อให้แฟนคลับและผู้สนใจสามารถค้นหา คัดกรองตามแนวคลิป ยุคสมัย และติดตามผลงานของวง DICE ได้สะดวกและเป็นระเบียบมากยิ่งขึ้น โดยไม่คิดค่าบริการใด ๆ',
      ],
    },
    {
      number: '2',
      title: 'ลิขสิทธิ์และกรรมสิทธิ์ในเนื้อหา',
      points: [
        'วิดีโอ เสียง เพลง ภาพปก คลิปสั้น ชื่อผลงาน และเครื่องหมายการค้าที่ปรากฏบนเว็บไซต์ล้วนเป็นกรรมสิทธิ์ของ DICE, SONRAY MUSIC และเจ้าของสิทธิ์ที่เกี่ยวข้องทั้งหมด',
        'DICETUBE ไม่ได้ดาวน์โหลด ทำซ้ำ แก้ไข หรือโฮสต์ไฟล์วิดีโอไว้บนเซิร์ฟเวอร์ของตนเอง เนื้อหาทั้งหมดถูกแสดงผลผ่านระบบเล่นวิดีโอฝังตัวมาตรฐานของ YouTube (YouTube Official IFrame Embed) โดยตรง',
      ],
    },
    {
      number: '3',
      title: 'การนับยอดรับชมและการสนับสนุนศิลปินอย่างเป็นทางการ',
      points: [
        `ทุกการรับชมวิดีโอผ่านหน้าเว็บ DICETUBE เป็นการเล่นจากต้นฉบับ YouTube โดยตรง เพื่อให้ยอดรับชม (Views) และชั่วโมงการรับชม (Watch Time) ส่งตรงถึงช่อง ${h} ตามเกณฑ์ของ YouTube`,
        'ปุ่มติดตาม (Subscribe), กดถูกใจ และช่องทางแสดงความคิดเห็นจริงบน YouTube จะนำท่านไปยังหน้าเว็บหรือแอป YouTube ทางการโดยตรง ไม่มีการเก็บข้อมูลบัญชี YouTube ของท่านผ่านเว็บไซต์นี้',
      ],
    },
    {
      number: '4',
      title: 'ขอบเขตการใช้งานที่อนุญาตและข้อห้าม',
      points: [
        'ผู้ใช้งานสามารถเปิดรับชม ค้นหา จัดเก็บรายการ "ดูภายหลัง" / "วิดีโอที่ชอบ" และดูประวัติการเข้าชมเพื่อความบันเทิงส่วนตัวได้ตามปกติ',
        'ห้ามนำหน้าเว็บหรือระบบดึงรายการวิดีโอไปใช้ในเชิงพาณิชย์ แอบอ้างเป็นตัวแทนทางการของค่ายเพลงหรือศิลปิน เก็บเกี่ยวข้อมูลอัตโนมัติ (Scraping) เกินสมควร หรือกระทำการที่ละเมิดข้อกำหนดการให้บริการของ YouTube',
      ],
    },
    {
      number: '5',
      title: 'ความเป็นส่วนตัวและการจัดเก็บข้อมูลบนอุปกรณ์',
      points: [
        'DICETUBE ไม่บังคับสมัครสมาชิก ไม่มีการเก็บรหัสผ่าน อีเมล หรือข้อมูลส่วนบุคคลของผู้เข้าชมไว้ในฐานข้อมูลเซิร์ฟเวอร์',
        'ข้อมูลการโต้ตอบภายในหน้าเว็บ (เช่น โหมดสว่าง/มืด ประวัติการเข้าชม รายการดูภายหลัง หรือความคิดเห็นชั่วคราวในหน้าเว็บ) จะทำงานเฉพาะในเบราว์เซอร์ของคุณเท่านั้น ส่วนการเล่นวิดีโอผ่าน YouTube Embed อยู่ภายใต้นโยบายความเป็นส่วนตัวและข้อกำหนดของ YouTube / Google',
      ],
    },
    {
      number: '6',
      title: 'ความพร้อมใช้งานและการปรับปรุงข้อกำหนด',
      points: [
        `ความพร้อมใช้งานของวิดีโอแต่ละรายการขึ้นอยู่กับสถานะบนช่อง ${h} หากเจ้าของช่องตั้งค่าเป็นส่วนตัว ลบคลิป หรือปิดการฝังวิดีโอ (Embed) คลิปดังกล่าวจะไม่สามารถเล่นบนหน้านี้ได้โดยอัตโนมัติ`,
        'ผู้ดูแลเว็บไซต์ขอสงวนสิทธิ์ในการปรับปรุงฟีเจอร์ การจัดหมวดหมู่ หรือแก้ไขข้อกำหนดการใช้งานฉบับนี้ให้เหมาะสมตามการใช้งานจริงโดยไม่จำเป็นต้องแจ้งให้ทราบล่วงหน้า',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': 'DOCUMENTARY ทั้งหมด',
    'VLOG ทั้งหมด': 'VLOG ทั้งหมด',
    'ตั้งแต่เดบิวต์ คลิปเก่า': 'ตั้งแต่เดบิวต์ & คลิปเก่า',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE (ยุคแรก)',
    ตลก: 'ตลก & วาไรตี้',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & เพลงทั้งหมด',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': 'กิน & อาหาร',
    ผี: 'ผี & บ้านผีสิง',
    'เต้น Challenge': 'เต้น & Challenge',
    'เบื้องหลัง Fancon': 'เบื้องหลัง & Fancon',
    'หมาเด็ก อ้อน': 'หมาเด็ก & อ้อน',
  },
};

const EN_STRINGS: UiStrings = {
  toggleSidebar: 'Toggle sidebar',
  homeAria: 'DICETUBE Home',
  searchPlaceholder: 'Search songs, members, VLOG, DOCUMENTARY, debut clips...',
  searchVideosAria: 'Search videos',
  clearSearchAria: 'Clear search',
  searchSubmitAria: 'Search',
  trySearchTitle: 'Try searching by category or era',
  backToWebsiteTitle: 'Back to prizefordice.com',
  backToWebsiteShort: 'Back to Website',
  syncVideosTitle: 'Sync latest videos',
  syncing: 'Syncing...',
  sync: 'Sync',
  selectLanguage: 'Select language',
  switchToLightMode: 'Switch to light mode',
  switchToDarkMode: 'Switch to dark mode',
  lightMode: 'Light mode',
  darkMode: 'Dark mode',
  accountMenu: 'Account menu',
  signedIn: 'Signed in',
  memberTitle: 'DICETUBE Member',
  cloudSyncEnabled: 'Cloud sync enabled',
  signOut: 'Sign out',
  signInTitle: 'Sign in with Google to save your library',
  signIn: 'Sign in',

  navAll: 'All',
  navVideos: 'Videos',
  navShorts: 'Shorts',
  navLive: 'Live',
  navHistory: 'History',
  navWatchLater: 'Watch later',
  navLiked: 'Liked videos',
  closeMenu: 'Close menu',
  yourLibrary: 'Your Library',
  officialChannel: 'Official Channel',
  subscribeOnYoutube: 'Subscribe on YouTube',
  backToMainWebsite: 'Back to Website',
  termsOfServiceNav: 'Terms of Service',
  termsShort: 'Terms',
  devNotice: 'This website is under continuous development. If any error occurs, please contact the developer promptly.',
  installAppBtn: 'Install DICETUBE App',
  installModalTitle: 'Install DICETUBE on Home Screen',
  installModalSubtitle: 'Launch @dice.sonray videos fast like a native app without App Store or Google Play.',
  installIosStep1: '1. Tap the Share button (square with upward arrow) in Safari.',
  installIosStep2: '2. Scroll down and tap "Add to Home Screen".',
  installIosStep3: '3. Tap "Add" at the top right to place DICETUBE on your Home Screen.',
  installInAppBrowserHint: 'You are viewing inside an in-app browser (LINE, Instagram, Facebook, etc.). Open this page in Safari or Chrome first to install.',
  installAndroidFallback: 'In Chrome, tap the ⋮ menu at the top right and choose "Install app" or "Add to Home screen".',
  installDesktopFallback: 'Click the Install icon (+) in the browser address bar, or open the browser menu and select "Install DICETUBE".',
  installGotIt: 'Got it',
  offlineBanner: 'You are offline — showing cached interface (videos require an internet connection).',
  offlineTitle: 'You are offline',
  offlineSubtitle: 'Video playback and live archive updates require an internet connection. Check your connection and try again.',
  offlineRetry: 'Reconnect',

  loadingAppAria: 'Loading DICETUBE',
  enteringApp: 'Entering DICETUBE...',

  authPopupClosed: 'Sign-in window was closed. Click "Sign in" whenever you are ready.',
  authPopupBlocked: 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.',
  authUnauthorizedDomain: (domain) =>
    `Domain "${domain}" is not authorized in Firebase Authentication. Add it to Authorized domains in Firebase Console.`,
  authSignInFailed: 'Could not complete Google Sign-In. Please try again.',
  syncChannelError: 'Unable to sync @dice.sonray channel data.',
  syncServerError: 'Unable to connect to the server to fetch YouTube data.',
  allVideosHeader: (c) => `All Videos (${c})`,
  allShortsHeader: (c) => `All Shorts (${c})`,
  pastLiveHeader: (c) => `Past Live Streams (${c})`,
  signedInSaveNotice: 'Signed in — Watch History, Watch Later, and Liked Videos are automatically saved to your account.',
  sessionNotSavedNotice: 'Watch History, Watch Later, and Liked Videos are not saved whenever you leave the website. We apologize for the inconvenience.',
  signInWithGoogleToSave: 'Sign in with Google to save',
  watchHistoryTitle: 'Watch History',
  clearAllHistory: 'Clear all history',
  watchLaterTitle: 'Watch Later',
  likedVideosTitle: 'Liked Videos',
  newUploadFrom: (h) => `New upload from ${h}`,
  watchNow: 'Watch',
  dismissNotification: 'Dismiss notification',
  totalItemsLine: (t, v, s, l) => `${t} total items (Videos ${v} · Shorts ${s} · Live ${l})`,
  scrollCategoriesLeft: 'Scroll categories left',
  scrollCategoriesRight: 'Scroll categories right',
  sortLatest: 'Latest',
  sortPopular: 'Popular',
  sortOldest: 'Oldest',
  sortVideosAria: 'Sort videos',
  searchResultsPrefix: 'Search results for',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `${reg} videos${sc > 0 ? ` · ${ss} Shorts (shown separately)` : ''}`,
  searchResultsSectionCount: (c) => `${c} items found`,
  retry: 'Retry',
  syncingArchiveMessage: 'Syncing full media archive from @dice.sonray since debut...',
  noMatchingVideos: 'No matching videos found',
  noMatchingHint: 'Try another keyword (e.g., Documentary, Vlog, Mona Lisa, Otto, APO, MV) or browse all @dice.sonray media.',
  viewAllMedia: 'View All Media',
  videosAndLiveCount: (c) => `Videos & Live (${c})`,
  matchingShorts: (c) => `Matching Shorts (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: 'View all Shorts',
  showingOf: (shown, total) => `Showing ${shown} of ${total} items`,
  loadMore: 'Load more',
  footerTagline: (h) => `DICETUBE · Official archive for ${h} & @tadalabels (DICE)`,
  backToWebsiteFull: 'Back to Website (prizefordice.com)',
  termsOfServiceFull: 'Terms of Service',
  dismissNotice: 'Dismiss notice',

  viewChannel: (n) => `View channel ${n}`,
  removeFromWatchLater: 'Remove from Watch later',
  saveToWatchLater: 'Save to Watch later',
  saved: 'Saved',
  watchLaterShort: 'Watch later',

  syncedFromYoutube: 'Synced from YouTube',
  subscribersText: (c) => `${c} subscribers`,
  subscribed: 'Subscribed',
  subscribe: 'Subscribe',
  channelNotifications: 'Channel notifications',
  notificationsOn: 'Notifications on',
  notificationsMuted: 'Notifications muted',
  likeCommentOnYoutube: 'Like / Comment on YouTube',
  dislike: 'Dislike',
  linkCopied: 'Link copied',
  share: 'Share',
  save: 'Save',
  embedViewsNotice: 'Playing via official YouTube Embed · Views and watch time count directly toward the official YouTube channel.',
  chaptersTitle: 'Chapters',
  showLess: 'Show less',
  more: 'More',
  commentsHeader: (c) => `${c} Comments`,
  sortByLabel: 'Sort by:',
  sortTop: 'Top',
  sortNewest: 'Newest',
  youLabel: 'You',
  addCommentPlaceholder: 'Add a comment...',
  signInToCommentPlaceholder: 'Sign in with Google to comment...',
  cancel: 'Cancel',
  commentSubmit: 'Comment',
  signInAndComment: 'Sign in & Comment',
  noCommentsYet: 'No comments yet. Be the first to leave a comment!',
  upNext: 'Up next',
  autoplay: 'Autoplay',
  fromChannel: (n) => `From ${n}`,

  playVideo: 'Play video',
  pause: 'Pause',
  play: 'Play',
  nextVideo: 'Next video',
  unmute: 'Unmute',
  mute: 'Mute',
  volumeLabel: 'Volume',
  captionsLabel: 'Captions (CC)',
  playbackSpeedLabel: 'Playback speed',
  speedNormal: 'Normal (1x)',
  theaterModeLabel: 'Theater mode (T)',
  exitFullscreen: 'Exit full screen',
  fullscreen: 'Full screen (F)',

  authModalSignInTitle: 'Sign in to DICETUBE',
  authModalSignUpTitle: 'Create DICETUBE Account',
  close: 'Close',
  confirmEmailInfo: 'Check your email inbox to confirm your account, then sign in.',
  displayName: 'Display Name',
  yourNamePlaceholder: 'Your name',
  email: 'Email',
  password: 'Password',
  processing: 'Processing...',
  signUp: 'Sign up',
  or: 'or',
  continueWithGoogle: 'Continue with Google',
  dontHaveAccount: "Don't have an account?",
  alreadyHaveAccount: 'Already have an account?',

  tosBackHome: 'Back to Home',
  tosBackWebsite: 'Back to prizefordice.com',
  tosTitle: 'Terms of Service',
  tosSubtitle: (h) =>
    `Usage terms for the official DICE (${h} & TADA LABELS) video archive hub · Last updated December 2, 2026`,
  tosOfficialChannelBtn: 'Official YouTube Channel',
  tosYoutubeNotice: 'Using the embedded YouTube Player on this site is also subject to the YouTube Terms of Service.',
  tosSections: (h) => [
    {
      number: '1',
      title: 'Purpose and Scope of DICETUBE',
      points: [
        `DICETUBE is a dedicated media index and search hub synced exclusively from the official DICE YouTube channel (${h}) and DICE-specific releases on TADA LABELS (@tadalabels), including BUSDICE collaborations and DICE performances at SONRAY SHOWCASE.`,
        'This site is provided free of charge to help fans and viewers browse, search by vibe or era, and follow DICE releases in one organized place.',
      ],
    },
    {
      number: '2',
      title: 'Copyright & Content Ownership',
      points: [
        'All videos, audio, music, thumbnails, titles, and trademarks belong solely to DICE, SONRAY MUSIC, and their respective rights holders.',
        'DICETUBE does not download, re-host, or modify any video files on its own servers. Every video is streamed directly via the official YouTube IFrame Embed Player.',
      ],
    },
    {
      number: '3',
      title: 'Official Views & Channel Engagement',
      points: [
        `Playback through DICETUBE runs on YouTube's official embed player so views and watch time count directly toward the ${h} YouTube channel under YouTube's rules.`,
        'Subscribe, Like, and official YouTube comment links open YouTube directly. This website never requests or stores your YouTube credentials.',
      ],
    },
    {
      number: '4',
      title: 'Permitted Use & Restrictions',
      points: [
        'You may freely watch, search, bookmark Watch Later / Liked items, and browse your viewing history for personal, non-commercial enjoyment.',
        'Commercial exploitation, impersonating the artists or label, abusive automated scraping, or any activity violating YouTube Terms of Service is strictly prohibited.',
      ],
    },
    {
      number: '5',
      title: 'Privacy & Local Browser Storage',
      points: [
        'DICETUBE requires no account registration and stores no passwords, emails, or personal user profiles on any server database.',
        'UI preferences (theme, language, watch history, Watch Later list, and temporary local comments) stay only in your browser. Embedded YouTube playback is governed by Google & YouTube Privacy Policies.',
      ],
    },
    {
      number: '6',
      title: 'Availability & Updates',
      points: [
        `Video availability depends on the ${h} YouTube channel. If an original video is deleted, set to private, or has embedding disabled, it will automatically become unavailable here.`,
        'Site maintainers reserve the right to update search features, categorization, or these Terms of Service at any time without prior notice.',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': 'All DOCUMENTARY',
    'VLOG ทั้งหมด': 'All VLOGs',
    'ตั้งแต่เดบิวต์ คลิปเก่า': 'Debut & Old Clips',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE (Early Era)',
    ตลก: 'Funny & Variety',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & Songs',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': 'Food & Eating',
    ผี: 'Ghost & Haunted',
    'เต้น Challenge': 'Dance & Challenge',
    'เบื้องหลัง Fancon': 'Behind & Fancon',
    'หมาเด็ก อ้อน': 'Cute & Sweet',
  },
};

const ZH_STRINGS: UiStrings = {
  ...EN_STRINGS,
  toggleSidebar: '切换侧边栏',
  homeAria: 'DICETUBE 首页',
  searchPlaceholder: '搜索歌曲、成员、VLOG、纪录片、出道早期视频...',
  searchVideosAria: '搜索视频',
  clearSearchAria: '清除搜索',
  searchSubmitAria: '搜索',
  trySearchTitle: '按分类或时期快速搜索',
  backToWebsiteTitle: '返回 prizefordice.com',
  backToWebsiteShort: '返回官网',
  syncVideosTitle: '同步最新视频',
  syncing: '同步中...',
  sync: '更新',
  selectLanguage: '选择语言',
  switchToLightMode: '切换为浅色模式',
  switchToDarkMode: '切换为深色模式',
  lightMode: '浅色模式',
  darkMode: '深色模式',
  accountMenu: '账号菜单',
  signedIn: '已登录',
  memberTitle: 'DICETUBE 成员',
  cloudSyncEnabled: '云同步已开启',
  signOut: '退出登录',
  signInTitle: '使用 Google 登录以保存收藏',
  signIn: '登录',

  navAll: '全部',
  navVideos: '视频',
  navShorts: 'Shorts',
  navLive: '直播',
  navHistory: '观看历史',
  navWatchLater: '稍后观看',
  navLiked: '赞过的视频',
  closeMenu: '关闭菜单',
  yourLibrary: '我的媒体库',
  officialChannel: '官方频道',
  subscribeOnYoutube: '在 YouTube 订阅',
  backToMainWebsite: '返回主网站',
  termsOfServiceNav: '服务条款 (ToS)',
  termsShort: '条款',
  devNotice: '本网站正在持续开发中，如遇到任何错误，请尽快联系开发者。',
  installAppBtn: '安装 DICETUBE 应用',
  installModalTitle: '将 DICETUBE 安装到主屏幕',
  installModalSubtitle: '无需应用商店即可像原生应用一样快速打开观看 @dice.sonray 视频。',
  installIosStep1: '1. 点击 Safari 底部或顶部的“分享”按钮（带向上箭头的方框）。',
  installIosStep2: '2. 向下滑动并点击“添加到主屏幕”。',
  installIosStep3: '3. 点击右上角“添加”，即可在主屏幕上生成 DICETUBE 图标。',
  installInAppBrowserHint: '您当前正处于应用内浏览器中，请先点击菜单并在 Safari 或 Chrome 中打开后再安装。',
  installAndroidFallback: '在 Chrome 右上角点击 ⋮ 菜单，选择“安装应用”或“添加到主屏幕”。',
  installDesktopFallback: '请点击浏览器地址栏右侧的安装图标 (+)，或在菜单中选择“安装 DICETUBE”。',
  installGotIt: '知道了',
  offlineBanner: '您当前处于离线状态 — 仅显示已缓存界面（播放视频需要网络连接）。',
  offlineTitle: '当前处于离线状态',
  offlineSubtitle: '播放视频及加载最新内容需要网络连接，请检查网络后重试。',
  offlineRetry: '重新连接',

  loadingAppAria: '正在加载 DICETUBE',
  enteringApp: '正在进入 DICETUBE...',

  authPopupClosed: '登录窗口已关闭，您可以随时再次点击“登录”。',
  authPopupBlocked: '浏览器拦截了登录弹窗，请允许此网站的弹窗后重试。',
  authUnauthorizedDomain: (domain) =>
    `域名 "${domain}" 尚未在 Firebase Authentication 中获授权，请将其添加到 Authorized domains。`,
  authSignInFailed: '无法完成 Google 登录，请稍后重试。',
  syncChannelError: '无法同步 @dice.sonray 频道数据。',
  syncServerError: '无法连接服务器获取 YouTube 数据。',
  allVideosHeader: (c) => `全部视频 (${c})`,
  allShortsHeader: (c) => `全部 Shorts (${c})`,
  pastLiveHeader: (c) => `历史直播 (${c})`,
  signedInSaveNotice: '已登录 — 观看历史、稍后观看和赞过的视频将自动保存至您的账号。',
  sessionNotSavedNotice: '每次离开网站后，观看历史、稍后观看和赞过的视频将不会被保存，敬请谅解。',
  signInWithGoogleToSave: '使用 Google 登录以保存',
  watchHistoryTitle: '观看历史',
  clearAllHistory: '清空全部历史',
  watchLaterTitle: '稍后观看',
  likedVideosTitle: '赞过的视频',
  newUploadFrom: (h) => `${h} 发布了新视频`,
  watchNow: '立即观看',
  dismissNotification: '关闭通知',
  totalItemsLine: (t, v, s, l) => `共收录 ${t} 项内容（视频 ${v} · Shorts ${s} · 直播 ${l}）`,
  scrollCategoriesLeft: '向左滚动分类',
  scrollCategoriesRight: '向右滚动分类',
  sortLatest: '最新',
  sortPopular: '热门',
  sortOldest: '最早',
  sortVideosAria: '排序视频',
  searchResultsPrefix: '搜索结果：',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `${reg} 个视频${sc > 0 ? ` · ${ss} 个 Shorts（单独显示）` : ''}`,
  searchResultsSectionCount: (c) => `共找到 ${c} 项`,
  retry: '重试',
  syncingArchiveMessage: '正在同步 @dice.sonray 自出道以来的完整媒体档案...',
  noMatchingVideos: '未找到匹配的视频',
  noMatchingHint: '请尝试其他关键词（如 Documentary、Vlog、Mona Lisa、Otto、APO、MV）或浏览全部内容。',
  viewAllMedia: '查看全部媒体',
  videosAndLiveCount: (c) => `视频与直播 (${c})`,
  matchingShorts: (c) => `匹配的 Shorts (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: '查看全部 Shorts',
  showingOf: (shown, total) => `正在显示 ${shown} / ${total} 项`,
  loadMore: '加载更多',
  footerTagline: (h) => `DICETUBE · ${h} 与 @tadalabels (DICE) 官方影像档案馆`,
  backToWebsiteFull: '返回官网 (prizefordice.com)',
  termsOfServiceFull: '服务条款 (Terms of Service)',
  dismissNotice: '关闭提示',

  viewChannel: (n) => `查看频道 ${n}`,
  removeFromWatchLater: '从稍后观看中移除',
  saveToWatchLater: '保存到稍后观看',
  saved: '已保存',
  watchLaterShort: '稍后观看',

  syncedFromYoutube: '同步自 YouTube',
  subscribersText: (c) => `${c} 位订阅者`,
  subscribed: '已订阅',
  subscribe: '订阅',
  channelNotifications: '频道通知',
  notificationsOn: '已开启通知',
  notificationsMuted: '已静音通知',
  likeCommentOnYoutube: '前往 YouTube 点赞 / 评论',
  dislike: '踩',
  linkCopied: '链接已复制',
  share: '分享',
  save: '收藏',
  embedViewsNotice: '通过 YouTube 官方播放器播放 · 观看次数和观看时长将直接计入官方 YouTube 频道。',
  chaptersTitle: '视频章节',
  showLess: '收起',
  more: '展开',
  commentsHeader: (c) => `${c} 条评论`,
  sortByLabel: '排序方式：',
  sortTop: '热度',
  sortNewest: '最新',
  youLabel: '我',
  addCommentPlaceholder: '添加评论...',
  signInToCommentPlaceholder: '使用 Google 登录后发表评论...',
  cancel: '取消',
  commentSubmit: '评论',
  signInAndComment: '登录并评论',
  noCommentsYet: '暂无评论，快来抢沙发吧！',
  upNext: '接下来播放',
  autoplay: '自动播放',
  fromChannel: (n) => `来自 ${n}`,

  playVideo: '播放视频',
  pause: '暂停',
  play: '播放',
  nextVideo: '下一个视频',
  unmute: '取消静音',
  mute: '静音',
  volumeLabel: '音量',
  captionsLabel: '字幕 (CC)',
  playbackSpeedLabel: '播放速度',
  speedNormal: '正常 (1x)',
  theaterModeLabel: '剧场模式 (T)',
  exitFullscreen: '退出全屏',
  fullscreen: '全屏 (F)',

  authModalSignInTitle: '登录 DICETUBE',
  authModalSignUpTitle: '创建 DICETUBE 账号',
  close: '关闭',
  confirmEmailInfo: '请查收您的邮箱并完成账号验证，然后重新登录。',
  displayName: '显示名称',
  yourNamePlaceholder: '您的名字',
  email: '电子邮箱',
  password: '密码',
  processing: '处理中...',
  signUp: '注册',
  or: '或',
  continueWithGoogle: '使用 Google 继续',
  dontHaveAccount: '还没有账号？',
  alreadyHaveAccount: '已有账号？',

  tosBackHome: '返回首页',
  tosBackWebsite: '返回 prizefordice.com',
  tosTitle: '服务条款 (Terms of Service)',
  tosSubtitle: (h) => `DICE (${h} & TADA LABELS) 官方视频档案馆使用条款 · 最后更新 2026年12月2日`,
  tosOfficialChannelBtn: '前往官方 YouTube 频道',
  tosYoutubeNotice: '在本网站使用嵌入式 YouTube 播放器亦须遵守 YouTube 服务条款。',
  tosSections: (h) => [
    {
      number: '1',
      title: 'DICETUBE 网站目的与范围',
      points: [
        `DICETUBE 是专为 DICE 打造的视频索引与搜索中心，仅同步自 DICE 官方 YouTube 频道（${h}）及 TADA LABELS 频道（@tadalabels）上的 DICE 专属作品（含 BUSDICE 与 SONRAY SHOWCASE）。`,
        '本网站完全免费，方便粉丝与观众按主题或时期搜索并一站式追踪 DICE 全部影像作品。',
      ],
    },
    {
      number: '2',
      title: '版权与内容所有权',
      points: [
        '所有视频、音频、歌曲、封面、标题与商标均归 DICE、SONRAY MUSIC 及相关版权方所有。',
        'DICETUBE 不在自有服务器上下载、托管或修改任何视频文件，所有视频均通过 YouTube 官方 IFrame 播放器直接串流。',
      ],
    },
    {
      number: '3',
      title: '官方播放量统计与支持',
      points: [
        `通过 DICETUBE 播放的视频均运行官方 YouTube 播放器，播放量与观看时长将直接计入 ${h} 频道。`,
        '订阅、点赞及官方评论链接将直接跳转至 YouTube，本站不索取或存储您的 YouTube 账号凭证。',
      ],
    },
    {
      number: '4',
      title: '允许的使用与限制',
      points: [
        '您可以自由观看、搜索、收藏“稍后观看”或“赞过的视频”以供个人非商业欣赏。',
        '严禁将本站用于商业用途、冒充艺人或厂牌、恶意自动化抓取或违反 YouTube 服务条款的行为。',
      ],
    },
    {
      number: '5',
      title: '隐私与本地存储',
      points: [
        '未登录状态下，主题、语言和本地记录仅保存在浏览器中；登录后数据将安全同步至您的账号。',
        '嵌入式 YouTube 播放适用 Google 与 YouTube 隐私政策。',
      ],
    },
    {
      number: '6',
      title: '可用性与条款更新',
      points: [
        `视频可播放状态取决于 ${h} 频道原视频设置。若原视频设为私密、删除或禁止嵌入，本站将无法播放。`,
        '网站维护者保留随时更新功能、分类或本条款的权利，恕不另行通知。',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': '全部纪录片 (Documentary)',
    'VLOG ทั้งหมด': '全部 VLOG',
    'ตั้งแต่เดบิวต์ คลิปเก่า': '出道与早期视频',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE（早期）',
    ตลก: '搞笑与综艺',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV 与歌曲',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': '美食与吃播',
    ผี: '灵异与鬼屋',
    'เต้น Challenge': '舞蹈与挑战',
    'เบื้องหลัง Fancon': '幕后与 Fancon',
    'หมาเด็ก อ้อน': '可爱与撒娇',
  },
};

const JA_STRINGS: UiStrings = {
  ...EN_STRINGS,
  toggleSidebar: 'サイドバーを切り替え',
  homeAria: 'DICETUBE ホーム',
  searchPlaceholder: '曲名、メンバー、VLOG、ドキュメンタリー、初期動画を検索...',
  searchVideosAria: '動画を検索',
  clearSearchAria: '検索をクリア',
  searchSubmitAria: '検索',
  trySearchTitle: 'カテゴリーや時期で検索',
  backToWebsiteTitle: 'prizefordice.com へ戻る',
  backToWebsiteShort: 'サイトへ戻る',
  syncVideosTitle: '最新動画を同期',
  syncing: '同期中...',
  sync: '更新',
  selectLanguage: '言語を選択',
  switchToLightMode: 'ライトモードに切り替え',
  switchToDarkMode: 'ダークモードに切り替え',
  lightMode: 'ライトモード',
  darkMode: 'ダークモード',
  accountMenu: 'アカウントメニュー',
  signedIn: 'ログイン中',
  memberTitle: 'DICETUBE メンバー',
  cloudSyncEnabled: 'クラウド同期が有効',
  signOut: 'ログアウト',
  signInTitle: 'Google でログインしてライブラリを保存',
  signIn: 'ログイン',

  navAll: 'すべて',
  navVideos: '動画',
  navShorts: 'Shorts',
  navLive: 'ライブ',
  navHistory: '視聴履歴',
  navWatchLater: '後で見る',
  navLiked: '高評価した動画',
  closeMenu: 'メニューを閉じる',
  yourLibrary: 'ライブラリ',
  officialChannel: '公式チャンネル',
  subscribeOnYoutube: 'YouTube で登録',
  backToMainWebsite: '公式サイトに戻る',
  termsOfServiceNav: '利用規約 (ToS)',
  termsShort: '利用規約',
  devNotice: '本ウェブサイトは継続的に開発中です。エラーが発生した場合は開発者までご連絡ください。',
  installAppBtn: 'DICETUBE アプリをインストール',
  installModalTitle: 'ホーム画面に DICETUBE を追加',
  installModalSubtitle: 'ストア経由なしで @dice.sonray の動画をアプリのようにすぐ開けます。',
  installIosStep1: '1. Safari の共有ボタン（上向き矢印のアイコン）をタップします。',
  installIosStep2: '2. 下にスクロールして「ホーム画面に追加」をタップします。',
  installIosStep3: '3. 右上の「追加」をタップするとホーム画面にアイコンが作成されます。',
  installInAppBrowserHint: 'アプリ内ブラウザで開いています。インストールするには Safari または Chrome で開き直してください。',
  installAndroidFallback: 'Chrome 右上の ⋮ メニューから「アプリをインストール」または「ホーム画面に追加」を選択してください。',
  installDesktopFallback: 'アドレスバーのインストールアイコン (+)、またはブラウザメニューの「DICETUBE をインストール」をクリックしてください。',
  installGotIt: 'わかりました',
  offlineBanner: 'オフラインです — キャッシュ済みの画面を表示しています（動画再生には通信が必要です）。',
  offlineTitle: 'オフラインです',
  offlineSubtitle: '動画の再生や最新データの取得にはインターネット接続が必要です。接続を確認して再試行してください。',
  offlineRetry: '再接続する',

  loadingAppAria: 'DICETUBE を読み込み中',
  enteringApp: 'DICETUBE へようこそ...',

  authPopupClosed: 'ログインウィンドウが閉じられました。いつでも再度「ログイン」を押してください。',
  authPopupBlocked: 'ブラウザによってポップアップがブロックされました。許可してもう一度お試しください。',
  authUnauthorizedDomain: (domain) =>
    `ドメイン「${domain}」は Firebase Authentication で許可されていません。Authorized domains に追加してください。`,
  authSignInFailed: 'Google ログインを完了できませんでした。もう一度お試しください。',
  syncChannelError: '@dice.sonray チャンネルの同期に失敗しました。',
  syncServerError: 'サーバーに接続して YouTube データを取得できませんでした。',
  allVideosHeader: (c) => `すべての動画 (${c})`,
  allShortsHeader: (c) => `すべての Shorts (${c})`,
  pastLiveHeader: (c) => `過去のライブ配信 (${c})`,
  signedInSaveNotice: 'ログイン中 — 視聴履歴、後で見る、高評価した動画はアカウントに自動保存されます。',
  sessionNotSavedNotice: 'サイトを離れると、視聴履歴・後で見る・高評価した動画は保存されません。ご不便をおかけして申し訳ございません。',
  signInWithGoogleToSave: 'Google でログインして保存',
  watchHistoryTitle: '視聴履歴',
  clearAllHistory: '履歴をすべて削除',
  watchLaterTitle: '後で見る',
  likedVideosTitle: '高評価した動画',
  newUploadFrom: (h) => `${h} の新着動画`,
  watchNow: '視聴する',
  dismissNotification: '通知を閉じる',
  totalItemsLine: (t, v, s, l) => `全 ${t} 件（動画 ${v} · Shorts ${s} · ライブ ${l}）`,
  scrollCategoriesLeft: '左へスクロール',
  scrollCategoriesRight: '右へスクロール',
  sortLatest: '最新',
  sortPopular: '人気順',
  sortOldest: '古い順',
  sortVideosAria: '動画を並び替え',
  searchResultsPrefix: '検索結果：',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `動画 ${reg} 件${sc > 0 ? ` · Shorts ${ss} 件（別枠表示）` : ''}`,
  searchResultsSectionCount: (c) => `${c} 件見つかりました`,
  retry: '再試行',
  syncingArchiveMessage: 'デビューから現在までの @dice.sonray 全アーカイブを同期しています...',
  noMatchingVideos: '一致する動画が見つかりません',
  noMatchingHint: '別のキーワード（Documentary、Vlog、Mona Lisa、Otto、APO、MV など）をお試しください。',
  viewAllMedia: 'すべて表示',
  videosAndLiveCount: (c) => `動画・ライブ (${c})`,
  matchingShorts: (c) => `一致する Shorts (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: 'Shorts をすべて見る',
  showingOf: (shown, total) => `${total} 件中 ${shown} 件を表示中`,
  loadMore: 'さらに読み込む',
  footerTagline: (h) => `DICETUBE · ${h} & @tadalabels (DICE) 公式アーカイブ`,
  backToWebsiteFull: '公式サイトへ (prizefordice.com)',
  termsOfServiceFull: '利用規約 (Terms of Service)',
  dismissNotice: '通知を閉じる',

  viewChannel: (n) => `${n} チャンネルを見る`,
  removeFromWatchLater: '後で見るから削除',
  saveToWatchLater: '後で見るに保存',
  saved: '保存済み',
  watchLaterShort: '後で見る',

  syncedFromYoutube: 'YouTube から同期',
  subscribersText: (c) => `登録者数 ${c} 人`,
  subscribed: '登録済み',
  subscribe: 'チャンネル登録',
  channelNotifications: 'チャンネル通知',
  notificationsOn: '通知オン',
  notificationsMuted: '通知オフ',
  likeCommentOnYoutube: 'YouTube で高評価 / コメント',
  dislike: '低評価',
  linkCopied: 'リンクをコピーしました',
  share: '共有',
  save: '保存',
  embedViewsNotice: '公式 YouTube 埋め込みプレーヤーで再生中 · 視聴回数と再生時間は公式チャンネルに直接反映されます。',
  chaptersTitle: 'チャプター',
  showLess: '一部を表示',
  more: 'もっと見る',
  commentsHeader: (c) => `${c} 件のコメント`,
  sortByLabel: '並べ替え:',
  sortTop: '人気順',
  sortNewest: '新しい順',
  youLabel: 'あなた',
  addCommentPlaceholder: 'コメントを追加...',
  signInToCommentPlaceholder: 'Google でログインしてコメントする...',
  cancel: 'キャンセル',
  commentSubmit: 'コメント',
  signInAndComment: 'ログインして投稿',
  noCommentsYet: 'まだコメントはありません。最初のコメントを投稿しましょう！',
  upNext: '次の動画',
  autoplay: '自動再生',
  fromChannel: (n) => `${n} から`,

  playVideo: '動画を再生',
  pause: '一時停止',
  play: '再生',
  nextVideo: '次の動画',
  unmute: 'ミュート解除',
  mute: 'ミュート',
  volumeLabel: '音量',
  captionsLabel: '字幕 (CC)',
  playbackSpeedLabel: '再生速度',
  speedNormal: '標準 (1x)',
  theaterModeLabel: 'シアターモード (T)',
  exitFullscreen: '全画面表示を終了',
  fullscreen: '全画面表示 (F)',

  authModalSignInTitle: 'DICETUBE にログイン',
  authModalSignUpTitle: 'DICETUBE アカウント作成',
  close: '閉じる',
  confirmEmailInfo: '確認メールをご確認のうえ、アカウントを有効化してからログインしてください。',
  displayName: '表示名',
  yourNamePlaceholder: 'お名前',
  email: 'メールアドレス',
  password: 'パスワード',
  processing: '処理中...',
  signUp: '登録する',
  or: 'または',
  continueWithGoogle: 'Google で続行',
  dontHaveAccount: 'アカウントをお持ちでないですか？',
  alreadyHaveAccount: 'すでにアカウントをお持ちですか？',

  tosBackHome: 'ホームへ戻る',
  tosBackWebsite: 'prizefordice.com へ戻る',
  tosTitle: '利用規約 (Terms of Service)',
  tosSubtitle: (h) => `DICE (${h} & TADA LABELS) 公式アーカイブ利用規約 · 最終更新 2026年12月2日`,
  tosOfficialChannelBtn: '公式 YouTube チャンネルへ',
  tosYoutubeNotice: '本サイトの埋め込みプレーヤーのご利用には YouTube 利用規約も適用されます。',
  tosSections: (h) => [
    {
      number: '1',
      title: 'DICETUBE の目的と範囲',
      points: [
        `DICETUBE は DICE 公式 YouTube チャンネル（${h}）および TADA LABELS（@tadalabels）上の DICE 関連動画（BUSDICE・SONRAY SHOWCASE 含む）のみを同期する専用アーカイブです。`,
        'ファンの皆様が年代・カテゴリー別に検索し、快適に作品を追えるよう無料で提供されています。',
      ],
    },
    {
      number: '2',
      title: '著作権およびコンテンツの所有権',
      points: [
        'すべての動画・音声・楽曲・サムネイル・タイトル・商標は DICE、SONRAY MUSIC および各権利者に帰属します。',
        'DICETUBE は動画をダウンロード・再ホストせず、公式 YouTube IFrame 埋め込みプレーヤーを通じて直接再生します。',
      ],
    },
    {
      number: '3',
      title: '公式再生数のカウントについて',
      points: [
        `DICETUBE での再生は公式 YouTube プレーヤーで行われるため、再生回数や視聴時間は ${h} チャンネルに直接加算されます。`,
        '登録・高評価・公式コメント欄は YouTube へ直接リンクしており、YouTube の認証情報を取得・保存することはありません。',
      ],
    },
    {
      number: '4',
      title: '許可された利用と禁止事項',
      points: [
        '個人の非商用利用の範囲で、視聴・検索・「後で見る」や「高評価」への追加を自由にご利用いただけます。',
        '商用利用、アーティストやレーベルへのなりすまし、過度な自動スクレイピング、YouTube 利用規約に違反する行為は禁止されています。',
      ],
    },
    {
      number: '5',
      title: 'プライバシーとデータ保存',
      points: [
        '未ログイン時の設定・履歴はブラウザ内でのみ動作します。ログイン時はユーザーアカウントに同期されます。',
        '埋め込み再生には Google および YouTube のプライバシーポリシーが適用されます。',
      ],
    },
    {
      number: '6',
      title: '配信状況と規約の変更',
      points: [
        `動画の視聴可否は ${h} チャンネルの公開設定に依存します。非公開・削除・埋め込み無効となった動画は再生できなくなります。`,
        '運営者は事前の通知なく機能や本規約を更新する権利を留保します。',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': 'ドキュメンタリー一覧',
    'VLOG ทั้งหมด': 'VLOG 一覧',
    'ตั้งแต่เดบิวต์ คลิปเก่า': 'デビュー & 初期動画',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE（初期）',
    ตลก: 'バラエティ & 面白集',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & 楽曲',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': 'グルメ & モッパン',
    ผี: 'ホラー & お化け屋敷',
    'เต้น Challenge': 'ダンス & チャレンジ',
    'เบื้องหลัง Fancon': '舞台裏 & Fancon',
    'หมาเด็ก อ้อน': 'かわいい & 甘え集',
  },
};

const KO_STRINGS: UiStrings = {
  ...EN_STRINGS,
  toggleSidebar: '사이드바 전환',
  homeAria: 'DICETUBE 홈',
  searchPlaceholder: '노래, 멤버, VLOG, 다큐멘터리, 데뷔 클립 검색...',
  searchVideosAria: '동영상 검색',
  clearSearchAria: '검색어 지우기',
  searchSubmitAria: '검색',
  trySearchTitle: '카테고리 또는 시기별 추천 검색',
  backToWebsiteTitle: 'prizefordice.com으로 돌아가기',
  backToWebsiteShort: '웹사이트로',
  syncVideosTitle: '최신 동영상 동기화',
  syncing: '동기화 중...',
  sync: '업데이트',
  selectLanguage: '언어 선택',
  switchToLightMode: '라이트 모드로 전환',
  switchToDarkMode: '다크 모드로 전환',
  lightMode: '라이트 모드',
  darkMode: '다크 모드',
  accountMenu: '계정 메뉴',
  signedIn: '로그인됨',
  memberTitle: 'DICETUBE 멤버',
  cloudSyncEnabled: '클라우드 동기화 활성화됨',
  signOut: '로그아웃',
  signInTitle: 'Google로 로그인하여 보관함 저장',
  signIn: '로그인',

  navAll: '전체',
  navVideos: '동영상',
  navShorts: 'Shorts',
  navLive: '라이브',
  navHistory: '시청 기록',
  navWatchLater: '나중에 볼 동영상',
  navLiked: '좋아요 표시한 동영상',
  closeMenu: '메뉴 닫기',
  yourLibrary: '내 보관함',
  officialChannel: '공식 채널',
  subscribeOnYoutube: 'YouTube에서 구독',
  backToMainWebsite: '메인 웹사이트로',
  termsOfServiceNav: '이용약관 (ToS)',
  termsShort: '약관',
  devNotice: '이 웹사이트는 지속적으로 개발 중입니다. 오류가 발생하면 즉시 개발자에게 문의해 주세요.',
  installAppBtn: 'DICETUBE 앱 설치',
  installModalTitle: '홈 화면에 DICETUBE 설치',
  installModalSubtitle: '스토어 없이도 @dice.sonray 영상을 앱처럼 빠르게 실행할 수 있습니다.',
  installIosStep1: '1. Safari 하단 또는 상단의 공유 버튼(위쪽 화살표 아이콘)을 탭하세요.',
  installIosStep2: '2. 아래로 스크롤하여 "홈 화면에 추가"를 탭하세요.',
  installIosStep3: '3. 오른쪽 상단의 "추가"를 탭하면 홈 화면에 DICETUBE 아이콘이 생성됩니다.',
  installInAppBrowserHint: '인앱 브라우저에서 열려 있습니다. 설치하려면 먼저 Safari 또는 Chrome으로 열어 주세요.',
  installAndroidFallback: 'Chrome 오른쪽 상단 ⋮ 메뉴에서 "앱 설치" 또는 "홈 화면에 추가"를 선택하세요.',
  installDesktopFallback: '주소창의 설치 아이콘(+)을 클릭하거나 브라우저 메뉴에서 "DICETUBE 설치"를 선택하세요.',
  installGotIt: '확인',
  offlineBanner: '오프라인 상태입니다 — 캐시된 화면만 표시됩니다(영상 재생은 인터넷 연결 필요).',
  offlineTitle: '오프라인 상태입니다',
  offlineSubtitle: '영상 재생 및 최신 아카이브를 불러오려면 인터넷 연결이 필요합니다. 연결을 확인한 후 다시 시도해 주세요.',
  offlineRetry: '다시 연결',

  loadingAppAria: 'DICETUBE 불러오는 중',
  enteringApp: 'DICETUBE에 입장하는 중...',

  authPopupClosed: '로그인 창이 닫혔습니다. 준비되면 언제든 "로그인"을 다시 눌러주세요.',
  authPopupBlocked: '브라우저에서 로그인 팝업이 차단되었습니다. 팝업을 허용하고 다시 시도해 주세요.',
  authUnauthorizedDomain: (domain) =>
    `도메인 "${domain}"이 Firebase Authentication의 승인된 도메인(Authorized domains)에 등록되어 있지 않습니다.`,
  authSignInFailed: 'Google 로그인을 완료할 수 없습니다. 다시 시도해 주세요.',
  syncChannelError: '@dice.sonray 채널 데이터를 동기화할 수 없습니다.',
  syncServerError: 'YouTube 데이터를 가져오기 위해 서버에 연결할 수 없습니다.',
  allVideosHeader: (c) => `전체 동영상 (${c})`,
  allShortsHeader: (c) => `전체 Shorts (${c})`,
  pastLiveHeader: (c) => `지난 라이브 (${c})`,
  signedInSaveNotice: '로그인됨 — 시청 기록, 나중에 볼 동영상, 좋아요 표시한 동영상이 계정에 자동 저장됩니다.',
  sessionNotSavedNotice: '웹사이트를 나갈 때마다 시청 기록, 나중에 볼 동영상, 좋아요 표시한 동영상이 저장되지 않습니다. 불편을 드려 죄송합니다.',
  signInWithGoogleToSave: 'Google 로그인으로 저장',
  watchHistoryTitle: '시청 기록',
  clearAllHistory: '전체 기록 삭제',
  watchLaterTitle: '나중에 볼 동영상',
  likedVideosTitle: '좋아요 표시한 동영상',
  newUploadFrom: (h) => `${h} 새 동영상 업로드`,
  watchNow: '지금 보기',
  dismissNotification: '알림 닫기',
  totalItemsLine: (t, v, s, l) => `총 ${t}개 미디어 (동영상 ${v} · Shorts ${s} · 라이브 ${l})`,
  scrollCategoriesLeft: '카테고리 왼쪽 스크롤',
  scrollCategoriesRight: '카테고리 오른쪽 스크롤',
  sortLatest: '최신순',
  sortPopular: '인기순',
  sortOldest: '오래된순',
  sortVideosAria: '동영상 정렬',
  searchResultsPrefix: '검색 결과:',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `동영상 ${reg}개${sc > 0 ? ` · Shorts ${ss}개 (별도 표시)` : ''}`,
  searchResultsSectionCount: (c) => `${c}개 항목 찾음`,
  retry: '다시 시도',
  syncingArchiveMessage: '데뷔부터 현재까지 @dice.sonray 전체 미디어를 동기화하는 중...',
  noMatchingVideos: '일치하는 동영상이 없습니다',
  noMatchingHint: '다른 검색어(예: Documentary, Vlog, Mona Lisa, Otto, APO, MV)를 입력해 보세요.',
  viewAllMedia: '전체 미디어 보기',
  videosAndLiveCount: (c) => `동영상 및 라이브 (${c})`,
  matchingShorts: (c) => `일치하는 Shorts (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: '모든 Shorts 보기',
  showingOf: (shown, total) => `전체 ${total}개 중 ${shown}개 표시`,
  loadMore: '더 보기',
  footerTagline: (h) => `DICETUBE · ${h} & @tadalabels (DICE) 공식 아카이브`,
  backToWebsiteFull: '웹사이트로 돌아가기 (prizefordice.com)',
  termsOfServiceFull: '이용약관 (Terms of Service)',
  dismissNotice: '알림 닫기',

  viewChannel: (n) => `${n} 채널 보기`,
  removeFromWatchLater: '나중에 볼 동영상에서 제거',
  saveToWatchLater: '나중에 볼 동영상에 저장',
  saved: '저장됨',
  watchLaterShort: '나중에 보기',

  syncedFromYoutube: 'YouTube에서 동기화됨',
  subscribersText: (c) => `구독자 ${c}명`,
  subscribed: '구독 중',
  subscribe: '구독',
  channelNotifications: '채널 알림',
  notificationsOn: '알림 켜짐',
  notificationsMuted: '알림 꺼짐',
  likeCommentOnYoutube: 'YouTube에서 좋아요 / 댓글 달기',
  dislike: '싫어요',
  linkCopied: '링크 복사됨',
  share: '공유',
  save: '저장',
  embedViewsNotice: '공식 YouTube 임베드 플레이어로 재생 중 · 조회수와 시청 시간은 공식 YouTube 채널에 직접 집계됩니다.',
  chaptersTitle: '챕터',
  showLess: '간략히',
  more: '더보기',
  commentsHeader: (c) => `댓글 ${c}개`,
  sortByLabel: '정렬 기준:',
  sortTop: '인기순',
  sortNewest: '최신순',
  youLabel: '나',
  addCommentPlaceholder: '댓글 추가...',
  signInToCommentPlaceholder: '댓글을 작성하려면 Google로 로그인하세요...',
  cancel: '취소',
  commentSubmit: '댓글',
  signInAndComment: '로그인 후 작성',
  noCommentsYet: '아직 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!',
  upNext: '다음 동영상',
  autoplay: '자동 재생',
  fromChannel: (n) => `${n} 채널`,

  playVideo: '동영상 재생',
  pause: '일시정지',
  play: '재생',
  nextVideo: '다음 동영상',
  unmute: '음소거 해제',
  mute: '음소거',
  volumeLabel: '볼륨',
  captionsLabel: '자막 (CC)',
  playbackSpeedLabel: '재생 속도',
  speedNormal: '보통 (1x)',
  theaterModeLabel: '영화관 모드 (T)',
  exitFullscreen: '전체 화면 종료',
  fullscreen: '전체 화면 (F)',

  authModalSignInTitle: 'DICETUBE 로그인',
  authModalSignUpTitle: 'DICETUBE 회원가입',
  close: '닫기',
  confirmEmailInfo: '이메일 받은편지함에서 계정 인증을 완료한 후 로그인해 주세요.',
  displayName: '표시 이름',
  yourNamePlaceholder: '이름 입력',
  email: '이메일',
  password: '비밀번호',
  processing: '처리 중...',
  signUp: '회원가입',
  or: '또는',
  continueWithGoogle: 'Google로 계속하기',
  dontHaveAccount: '계정이 없으신가요?',
  alreadyHaveAccount: '이미 계정이 있으신가요?',

  tosBackHome: '홈으로 돌아가기',
  tosBackWebsite: 'prizefordice.com으로 이동',
  tosTitle: '이용약관 (Terms of Service)',
  tosSubtitle: (h) => `DICE (${h} & TADA LABELS) 공식 아카이브 이용약관 · 최종 업데이트 2026년 12월 2일`,
  tosOfficialChannelBtn: '공식 YouTube 채널 바로가기',
  tosYoutubeNotice: '본 사이트의 임베드 YouTube 플레이어 사용에는 YouTube 서비스 약관도 함께 적용됩니다.',
  tosSections: (h) => [
    {
      number: '1',
      title: 'DICETUBE의 목적 및 범위',
      points: [
        `DICETUBE는 DICE 공식 YouTube 채널(${h})과 TADA LABELS(@tadalabels)의 DICE 전용 콘텐츠(BUSDICE, SONRAY SHOWCASE 포함)만 동기화하는 전용 아카이브 허브입니다.`,
        '팬들이 DICE의 모든 영상을 테마와 시기별로 편리하게 찾아볼 수 있도록 무료로 제공됩니다.',
      ],
    },
    {
      number: '2',
      title: '저작권 및 콘텐츠 소유권',
      points: [
        '모든 영상, 음원, 썸네일, 제목 및 상표권은 DICE, SONRAY MUSIC 및 해당 권리자에게 귀속됩니다.',
        'DICETUBE는 자체 서버에 영상을 다운로드하거나 호스팅하지 않으며, 공식 YouTube IFrame 플레이어를 통해 직접 재생합니다.',
      ],
    },
    {
      number: '3',
      title: '공식 조회수 및 아티스트 지원',
      points: [
        `DICETUBE를 통한 모든 재생은 공식 YouTube 플레이어로 실행되어 조회수와 시청 시간이 ${h} 채널에 직접 반영됩니다.`,
        '구독, 좋아요 및 댓글 버튼은 공식 YouTube 페이지로 직접 연결되며, YouTube 계정 정보를 수집하지 않습니다.',
      ],
    },
    {
      number: '4',
      title: '허용된 이용 및 제한 사항',
      points: [
        '개인적인 비상업적 감상 목적으로 자유롭게 시청, 검색 및 보관함 기능을 이용하실 수 있습니다.',
        '상업적 이용, 아티스트 및 소속사 사칭, 무분별한 자동 스크래핑, YouTube 약관 위반 행위는 엄격히 금지됩니다.',
      ],
    },
    {
      number: '5',
      title: '개인정보 보호 및 저장',
      points: [
        '비로그인 상태의 설정과 목록은 브라우저 내에서만 작동하며, 로그인 시 계정에 안전하게 동기화됩니다.',
        '임베드 재생에는 Google 및 YouTube 개인정보처리방침이 적용됩니다.',
      ],
    },
    {
      number: '6',
      title: '서비스 가용성 및 약관 변경',
      points: [
        `영상 재생 가능 여부는 ${h} 채널의 원본 설정에 따라 달라집니다. 비공개, 삭제 또는 퍼가기 제한 시 재생되지 않습니다.`,
        '사이트 관리자는 사전 통지 없이 기능, 분류 및 본 약관을 업데이트할 수 있습니다.',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': '다큐멘터리 전체',
    'VLOG ทั้งหมด': 'VLOG 전체',
    'ตั้งแต่เดบิวต์ คลิปเก่า': '데뷔 & 초기 영상',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE (초기)',
    ตลก: '예능 & 웃긴 클립',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & 노래',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': '먹방 & 음식',
    ผี: '공포 & 귀신의 집',
    'เต้น Challenge': '댄스 & 챌린지',
    'เบื้องหลัง Fancon': '비하인드 & 팬콘',
    'หมาเด็ก อ้อน': '귀여움 & 애교 모음',
  },
};

const ID_STRINGS: UiStrings = {
  ...EN_STRINGS,
  toggleSidebar: 'Buka/tutup bilah samping',
  homeAria: 'Beranda DICETUBE',
  searchPlaceholder: 'Cari lagu, anggota, VLOG, dokumenter, klip debut...',
  searchVideosAria: 'Cari video',
  clearSearchAria: 'Hapus pencarian',
  searchSubmitAria: 'Cari',
  trySearchTitle: 'Coba cari berdasarkan kategori atau era',
  backToWebsiteTitle: 'Kembali ke prizefordice.com',
  backToWebsiteShort: 'Kembali ke Situs',
  syncVideosTitle: 'Sinkronkan video terbaru',
  syncing: 'Menyinkronkan...',
  sync: 'Sinkronkan',
  selectLanguage: 'Pilih bahasa',
  switchToLightMode: 'Beralih ke mode terang',
  switchToDarkMode: 'Beralih ke mode gelap',
  lightMode: 'Mode terang',
  darkMode: 'Mode gelap',
  accountMenu: 'Menu akun',
  signedIn: 'Sudah masuk',
  memberTitle: 'Anggota DICETUBE',
  cloudSyncEnabled: 'Sinkronisasi cloud aktif',
  signOut: 'Keluar',
  signInTitle: 'Masuk dengan Google untuk menyimpan pustaka',
  signIn: 'Masuk',

  navAll: 'Semua',
  navVideos: 'Video',
  navShorts: 'Shorts',
  navLive: 'Live',
  navHistory: 'Riwayat',
  navWatchLater: 'Tonton nanti',
  navLiked: 'Video disukai',
  closeMenu: 'Tutup menu',
  yourLibrary: 'Pustaka Anda',
  officialChannel: 'Channel Resmi',
  subscribeOnYoutube: 'Subscribe di YouTube',
  backToMainWebsite: 'Kembali ke Situs Utama',
  termsOfServiceNav: 'Ketentuan Layanan (ToS)',
  termsShort: 'Ketentuan',
  devNotice: 'Situs web ini sedang dalam pengembangan berkelanjutan. Jika terjadi kesalahan, harap segera hubungi pengembang.',
  installAppBtn: 'Instal Aplikasi DICETUBE',
  installModalTitle: 'Instal DICETUBE di Layar Utama',
  installModalSubtitle: 'Buka video @dice.sonray cepat seperti aplikasi tanpa App Store atau Google Play.',
  installIosStep1: '1. Ketuk tombol Bagikan (ikon kotak dengan panah ke atas) di Safari.',
  installIosStep2: '2. Gulir ke bawah lalu ketuk "Tambahkan ke Layar Utama" (Add to Home Screen).',
  installIosStep3: '3. Ketuk "Tambah" (Add) di pojok kanan atas untuk memasang ikon DICETUBE.',
  installInAppBrowserHint: 'Anda membuka dari browser dalam aplikasi. Buka halaman ini di Safari atau Chrome terlebih dahulu untuk menginstal.',
  installAndroidFallback: 'Di Chrome, ketuk menu ⋮ di pojok kanan atas lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".',
  installDesktopFallback: 'Klik ikon Instal (+) di bilah alamat browser atau pilih "Instal DICETUBE" dari menu browser.',
  installGotIt: 'Mengerti',
  offlineBanner: 'Anda sedang offline — menampilkan tampilan cache (video memerlukan internet).',
  offlineTitle: 'Anda sedang offline',
  offlineSubtitle: 'Pemutaran video dan pembaruan terbaru memerlukan koneksi internet. Periksa koneksi Anda lalu coba lagi.',
  offlineRetry: 'Sambungkan kembali',

  loadingAppAria: 'Memuat DICETUBE',
  enteringApp: 'Memasuki DICETUBE...',

  authPopupClosed: 'Jendela masuk ditutup. Klik "Masuk" kapan saja Anda siap.',
  authPopupBlocked: 'Popup masuk diblokir oleh browser Anda. Izinkan popup untuk situs ini lalu coba lagi.',
  authUnauthorizedDomain: (domain) =>
    `Domain "${domain}" belum diizinkan di Firebase Authentication. Tambahkan ke Authorized domains.`,
  authSignInFailed: 'Tidak dapat menyelesaikan Masuk dengan Google. Silakan coba lagi.',
  syncChannelError: 'Gagal menyinkronkan data channel @dice.sonray.',
  syncServerError: 'Tidak dapat terhubung ke server untuk mengambil data YouTube.',
  allVideosHeader: (c) => `Semua Video (${c})`,
  allShortsHeader: (c) => `Semua Shorts (${c})`,
  pastLiveHeader: (c) => `Siaran Langsung Sebelumnya (${c})`,
  signedInSaveNotice: 'Sudah masuk — Riwayat Tontonan, Tonton Nanti, dan Video yang Disukai disimpan otomatis ke akun Anda.',
  sessionNotSavedNotice: 'Riwayat Tontonan, Tonton Nanti, dan Video yang Disukai tidak disimpan setiap kali Anda meninggalkan situs web. Mohon maaf atas ketidaknyamanan ini.',
  signInWithGoogleToSave: 'Masuk dengan Google untuk menyimpan',
  watchHistoryTitle: 'Riwayat Tontonan',
  clearAllHistory: 'Hapus semua riwayat',
  watchLaterTitle: 'Tonton Nanti',
  likedVideosTitle: 'Video yang Disukai',
  newUploadFrom: (h) => `Video baru dari ${h}`,
  watchNow: 'Tonton',
  dismissNotification: 'Tutup notifikasi',
  totalItemsLine: (t, v, s, l) => `${t} total media (Video ${v} · Shorts ${s} · Live ${l})`,
  scrollCategoriesLeft: 'Gulir kategori ke kiri',
  scrollCategoriesRight: 'Gulir kategori ke kanan',
  sortLatest: 'Terbaru',
  sortPopular: 'Populer',
  sortOldest: 'Terlama',
  sortVideosAria: 'Urutkan video',
  searchResultsPrefix: 'Hasil pencarian untuk',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `${reg} video${sc > 0 ? ` · ${ss} Shorts (ditampilkan terpisah)` : ''}`,
  searchResultsSectionCount: (c) => `${c} item ditemukan`,
  retry: 'Coba lagi',
  syncingArchiveMessage: 'Menyinkronkan seluruh arsip media @dice.sonray sejak debut...',
  noMatchingVideos: 'Tidak ada video yang cocok',
  noMatchingHint: 'Coba kata kunci lain (mis. Documentary, Vlog, Mona Lisa, Otto, APO, MV) atau lihat semua media.',
  viewAllMedia: 'Lihat Semua Media',
  videosAndLiveCount: (c) => `Video & Live (${c})`,
  matchingShorts: (c) => `Shorts yang Cocok (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: 'Lihat semua Shorts',
  showingOf: (shown, total) => `Menampilkan ${shown} dari ${total} item`,
  loadMore: 'Muat lebih banyak',
  footerTagline: (h) => `DICETUBE · Arsip resmi untuk ${h} & @tadalabels (DICE)`,
  backToWebsiteFull: 'Kembali ke Situs (prizefordice.com)',
  termsOfServiceFull: 'Ketentuan Layanan (Terms of Service)',
  dismissNotice: 'Tutup pemberitahuan',

  viewChannel: (n) => `Lihat channel ${n}`,
  removeFromWatchLater: 'Hapus dari Tonton nanti',
  saveToWatchLater: 'Simpan ke Tonton nanti',
  saved: 'Disimpan',
  watchLaterShort: 'Tonton nanti',

  syncedFromYoutube: 'Disinkronkan dari YouTube',
  subscribersText: (c) => `${c} subscriber`,
  subscribed: 'Disubscribe',
  subscribe: 'Subscribe',
  channelNotifications: 'Notifikasi channel',
  notificationsOn: 'Notifikasi aktif',
  notificationsMuted: 'Notifikasi dibisukan',
  likeCommentOnYoutube: 'Suka / Komentar di YouTube',
  dislike: 'Tidak suka',
  linkCopied: 'Tautan disalin',
  share: 'Bagikan',
  save: 'Simpan',
  embedViewsNotice: 'Diputar melalui YouTube Embed resmi · Penayangan dan waktu tonton dihitung langsung ke channel YouTube resmi.',
  chaptersTitle: 'Bab (Chapters)',
  showLess: 'Lebih sedikit',
  more: 'Selengkapnya',
  commentsHeader: (c) => `${c} Komentar`,
  sortByLabel: 'Urutkan:',
  sortTop: 'Teratas',
  sortNewest: 'Terbaru',
  youLabel: 'Anda',
  addCommentPlaceholder: 'Tambahkan komentar...',
  signInToCommentPlaceholder: 'Masuk dengan Google untuk berkomentar...',
  cancel: 'Batal',
  commentSubmit: 'Kirim',
  signInAndComment: 'Masuk & Kirim',
  noCommentsYet: 'Belum ada komentar. Jadilah yang pertama berkomentar!',
  upNext: 'Berikutnya',
  autoplay: 'Putar otomatis',
  fromChannel: (n) => `Dari ${n}`,

  playVideo: 'Putar video',
  pause: 'Jeda',
  play: 'Putar',
  nextVideo: 'Video berikutnya',
  unmute: 'Bunyikan',
  mute: 'Bisukan',
  volumeLabel: 'Volume',
  captionsLabel: 'Teks (CC)',
  playbackSpeedLabel: 'Kecepatan pemutaran',
  speedNormal: 'Normal (1x)',
  theaterModeLabel: 'Mode teater (T)',
  exitFullscreen: 'Keluar dari layar penuh',
  fullscreen: 'Layar penuh (F)',

  authModalSignInTitle: 'Masuk ke DICETUBE',
  authModalSignUpTitle: 'Buat Akun DICETUBE',
  close: 'Tutup',
  confirmEmailInfo: 'Periksa kotak masuk email Anda untuk konfirmasi akun, lalu masuk kembali.',
  displayName: 'Nama Tampilan',
  yourNamePlaceholder: 'Nama Anda',
  email: 'Email',
  password: 'Kata Sandi',
  processing: 'Memproses...',
  signUp: 'Daftar',
  or: 'atau',
  continueWithGoogle: 'Lanjutkan dengan Google',
  dontHaveAccount: 'Belum punya akun?',
  alreadyHaveAccount: 'Sudah punya akun?',

  tosBackHome: 'Kembali ke Beranda',
  tosBackWebsite: 'Kembali ke prizefordice.com',
  tosTitle: 'Ketentuan Layanan (Terms of Service)',
  tosSubtitle: (h) =>
    `Ketentuan penggunaan arsip resmi DICE (${h} & TADA LABELS) · Diperbarui 2 Desember 2026`,
  tosOfficialChannelBtn: 'Channel YouTube Resmi',
  tosYoutubeNotice: 'Penggunaan pemutar YouTube tersemat di situs ini juga tunduk pada Ketentuan Layanan YouTube.',
  tosSections: (h) => [
    {
      number: '1',
      title: 'Tujuan dan Ruang Lingkup DICETUBE',
      points: [
        `DICETUBE adalah pusat indeks & pencarian media khusus yang disinkronkan dari channel YouTube resmi DICE (${h}) serta karya DICE di TADA LABELS (@tadalabels), termasuk BUSDICE dan SONRAY SHOWCASE.`,
        'Situs ini disediakan gratis bagi penggemar untuk menelusuri dan mengikuti karya DICE dengan rapi dan mudah.',
      ],
    },
    {
      number: '2',
      title: 'Hak Cipta & Kepemilikan Konten',
      points: [
        'Semua video, audio, musik, gambar mini, judul, dan merek dagang sepenuhnya milik DICE, SONRAY MUSIC, dan pemegang hak terkait.',
        'DICETUBE tidak mengunduh atau meng-host ulang video apa pun. Seluruh video diputar melalui pemutar resmi YouTube IFrame Embed.',
      ],
    },
    {
      number: '3',
      title: 'Penghitungan Penayangan Resmi',
      points: [
        `Pemutaran melalui DICETUBE berjalan di pemutar resmi YouTube sehingga jumlah tontonan langsung masuk ke channel ${h}.`,
        'Tombol Subscribe, Suka, dan komentar resmi mengarah langsung ke YouTube tanpa menyimpan kredensial YouTube Anda.',
      ],
    },
    {
      number: '4',
      title: 'Penggunaan yang Diizinkan & Larangan',
      points: [
        'Anda bebas menonton, mencari, menyimpan daftar Tonton Nanti / Disukai, dan melihat riwayat untuk hiburan pribadi non-komersial.',
        'Dilarang memanfaatkan situs secara komersial, menyamar sebagai artis/label, melakukan scraping otomatis berlebihan, atau melanggar Ketentuan Layanan YouTube.',
      ],
    },
    {
      number: '5',
      title: 'Privasi & Penyimpanan',
      points: [
        'Preferensi tampilan dan daftar saat tidak masuk hanya berjalan di browser Anda; saat masuk akan disinkronkan ke akun Anda.',
        'Pemutaran tersemat tunduk pada Kebijakan Privasi Google & YouTube.',
      ],
    },
    {
      number: '6',
      title: 'Ketersediaan & Pembaruan',
      points: [
        `Ketersediaan video bergantung pada channel YouTube ${h}. Video yang dihapus, diprivasi, atau dinonaktifkan penyematannya tidak akan dapat diputar.`,
        'Pengelola situs berhak memperbarui fitur, kategori, atau ketentuan ini kapan saja tanpa pemberitahuan sebelumnya.',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': 'Semua Dokumenter',
    'VLOG ทั้งหมด': 'Semua VLOG',
    'ตั้งแต่เดบิวต์ คลิปเก่า': 'Debut & Klip Lama',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE (Era Awal)',
    ตลก: 'Lucu & Varietas',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & Lagu',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': 'Kuliner & Makan',
    ผี: 'Horor & Rumah Hantu',
    'เต้น Challenge': 'Tari & Challenge',
    'เบื้องหลัง Fancon': 'Di Balik Layar & Fancon',
    'หมาเด็ก อ้อน': 'Gemas & Manis',
  },
};

const VI_STRINGS: UiStrings = {
  ...EN_STRINGS,
  toggleSidebar: 'Bật/tắt thanh bên',
  homeAria: 'Trang chủ DICETUBE',
  searchPlaceholder: 'Tìm bài hát, thành viên, VLOG, phim tài liệu, clip debut...',
  searchVideosAria: 'Tìm kiếm video',
  clearSearchAria: 'Xóa tìm kiếm',
  searchSubmitAria: 'Tìm kiếm',
  trySearchTitle: 'Thử tìm theo thể loại hoặc thời kỳ',
  backToWebsiteTitle: 'Quay lại prizefordice.com',
  backToWebsiteShort: 'Về trang chính',
  syncVideosTitle: 'Đồng bộ video mới nhất',
  syncing: 'Đang đồng bộ...',
  sync: 'Cập nhật',
  selectLanguage: 'Chọn ngôn ngữ',
  switchToLightMode: 'Chuyển sang chế độ sáng',
  switchToDarkMode: 'Chuyển sang chế độ tối',
  lightMode: 'Chế độ sáng',
  darkMode: 'Chế độ tối',
  accountMenu: 'Menu tài khoản',
  signedIn: 'Đã đăng nhập',
  memberTitle: 'Thành viên DICETUBE',
  cloudSyncEnabled: 'Đã bật đồng bộ đám mây',
  signOut: 'Đăng xuất',
  signInTitle: 'Đăng nhập bằng Google để lưu thư viện',
  signIn: 'Đăng nhập',

  navAll: 'Tất cả',
  navVideos: 'Video',
  navShorts: 'Shorts',
  navLive: 'Trực tiếp',
  navHistory: 'Lịch sử xem',
  navWatchLater: 'Xem sau',
  navLiked: 'Video đã thích',
  closeMenu: 'Đóng menu',
  yourLibrary: 'Thư viện của bạn',
  officialChannel: 'Kênh chính thức',
  subscribeOnYoutube: 'Đăng ký trên YouTube',
  backToMainWebsite: 'Quay lại trang chủ',
  termsOfServiceNav: 'Điều khoản dịch vụ (ToS)',
  termsShort: 'Điều khoản',
  devNotice: 'Trang web đang được phát triển liên tục. Nếu xảy ra lỗi, vui lòng liên hệ ngay với nhà phát triển.',
  installAppBtn: 'Cài đặt ứng dụng DICETUBE',
  installModalTitle: 'Cài đặt DICETUBE lên Màn hình chính',
  installModalSubtitle: 'Mở xem video @dice.sonray nhanh như ứng dụng mà không cần App Store hay Google Play.',
  installIosStep1: '1. Nhấn nút Chia sẻ (biểu tượng ô vuông có mũi tên hướng lên) trên Safari.',
  installIosStep2: '2. Cuộn xuống và nhấn "Thêm vào Màn hình chính" (Add to Home Screen).',
  installIosStep3: '3. Nhấn "Thêm" (Add) ở góc trên bên phải để thêm biểu tượng DICETUBE.',
  installInAppBrowserHint: 'Bạn đang mở trong trình duyệt tích hợp ứng dụng. Hãy mở bằng Safari hoặc Chrome trước khi cài đặt.',
  installAndroidFallback: 'Trong Chrome, nhấn menu ⋮ ở góc trên bên phải và chọn "Cài đặt ứng dụng" hoặc "Thêm vào Màn hình chính".',
  installDesktopFallback: 'Nhấp biểu tượng Cài đặt (+) trên thanh địa chỉ hoặc mở menu trình duyệt và chọn "Cài đặt DICETUBE".',
  installGotIt: 'Đã hiểu',
  offlineBanner: 'Bạn đang ngoại tuyến — đang hiển thị giao diện đã lưu đệm (xem video cần Internet).',
  offlineTitle: 'Bạn đang ngoại tuyến',
  offlineSubtitle: 'Phát video và cập nhật dữ liệu mới nhất cần kết nối Internet. Vui lòng kiểm tra mạng và thử lại.',
  offlineRetry: 'Kết nối lại',

  loadingAppAria: 'Đang tải DICETUBE',
  enteringApp: 'Đang vào DICETUBE...',

  authPopupClosed: 'Cửa sổ đăng nhập đã đóng. Bạn có thể nhấn "Đăng nhập" lại bất cứ lúc nào.',
  authPopupBlocked: 'Trình duyệt đã chặn cửa sổ bật lên. Vui lòng cho phép popup cho trang web này và thử lại.',
  authUnauthorizedDomain: (domain) =>
    `Tên miền "${domain}" chưa được cấp phép trong Firebase Authentication (Authorized domains).`,
  authSignInFailed: 'Không thể hoàn tất đăng nhập Google. Vui lòng thử lại.',
  syncChannelError: 'Không thể đồng bộ dữ liệu kênh @dice.sonray.',
  syncServerError: 'Không thể kết nối tới máy chủ để lấy dữ liệu YouTube.',
  allVideosHeader: (c) => `Tất cả Video (${c})`,
  allShortsHeader: (c) => `Tất cả Shorts (${c})`,
  pastLiveHeader: (c) => `Phát trực tiếp trước đây (${c})`,
  signedInSaveNotice: 'Đã đăng nhập — Lịch sử xem, Xem sau và Video đã thích sẽ tự động lưu vào tài khoản của bạn.',
  sessionNotSavedNotice: 'Lịch sử xem, Xem sau và Video đã thích sẽ không được lưu mỗi khi bạn rời trang web. Xin lỗi vì sự bất tiện này.',
  signInWithGoogleToSave: 'Đăng nhập Google để lưu',
  watchHistoryTitle: 'Lịch sử xem',
  clearAllHistory: 'Xóa toàn bộ lịch sử',
  watchLaterTitle: 'Xem sau',
  likedVideosTitle: 'Video đã thích',
  newUploadFrom: (h) => `Video mới từ ${h}`,
  watchNow: 'Xem ngay',
  dismissNotification: 'Đóng thông báo',
  totalItemsLine: (t, v, s, l) => `Tổng ${t} mục (Video ${v} · Shorts ${s} · Trực tiếp ${l})`,
  scrollCategoriesLeft: 'Cuộn danh mục sang trái',
  scrollCategoriesRight: 'Cuộn danh mục sang phải',
  sortLatest: 'Mới nhất',
  sortPopular: 'Phổ biến',
  sortOldest: 'Cũ nhất',
  sortVideosAria: 'Sắp xếp video',
  searchResultsPrefix: 'Kết quả tìm kiếm cho',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `${reg} video${sc > 0 ? ` · ${ss} Shorts (hiển thị riêng)` : ''}`,
  searchResultsSectionCount: (c) => `Tìm thấy ${c} mục`,
  retry: 'Thử lại',
  syncingArchiveMessage: 'Đang đồng bộ toàn bộ kho lưu trữ @dice.sonray từ khi debut...',
  noMatchingVideos: 'Không tìm thấy video phù hợp',
  noMatchingHint: 'Thử từ khóa khác (ví dụ: Documentary, Vlog, Mona Lisa, Otto, APO, MV) hoặc xem tất cả.',
  viewAllMedia: 'Xem tất cả',
  videosAndLiveCount: (c) => `Video & Trực tiếp (${c})`,
  matchingShorts: (c) => `Shorts phù hợp (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: 'Xem tất cả Shorts',
  showingOf: (shown, total) => `Đang hiển thị ${shown} / ${total} mục`,
  loadMore: 'Tải thêm',
  footerTagline: (h) => `DICETUBE · Kho lưu trữ chính thức của ${h} & @tadalabels (DICE)`,
  backToWebsiteFull: 'Về trang web (prizefordice.com)',
  termsOfServiceFull: 'Điều khoản dịch vụ (Terms of Service)',
  dismissNotice: 'Đóng thông báo',

  viewChannel: (n) => `Xem kênh ${n}`,
  removeFromWatchLater: 'Xóa khỏi Xem sau',
  saveToWatchLater: 'Lưu vào Xem sau',
  saved: 'Đã lưu',
  watchLaterShort: 'Xem sau',

  syncedFromYoutube: 'Đồng bộ từ YouTube',
  subscribersText: (c) => `${c} người đăng ký`,
  subscribed: 'Đã đăng ký',
  subscribe: 'Đăng ký',
  channelNotifications: 'Thông báo kênh',
  notificationsOn: 'Đã bật thông báo',
  notificationsMuted: 'Đã tắt thông báo',
  likeCommentOnYoutube: 'Thích / Bình luận trên YouTube',
  dislike: 'Không thích',
  linkCopied: 'Đã sao chép liên kết',
  share: 'Chia sẻ',
  save: 'Lưu',
  embedViewsNotice: 'Đang phát qua trình phát nhúng chính thức của YouTube · Lượt xem và thời gian xem được tính trực tiếp cho kênh YouTube chính thức.',
  chaptersTitle: 'Các phần (Chapters)',
  showLess: 'Ẩn bớt',
  more: 'Xem thêm',
  commentsHeader: (c) => `${c} bình luận`,
  sortByLabel: 'Sắp xếp:',
  sortTop: 'Hàng đầu',
  sortNewest: 'Mới nhất',
  youLabel: 'Bạn',
  addCommentPlaceholder: 'Viết bình luận...',
  signInToCommentPlaceholder: 'Đăng nhập bằng Google để bình luận...',
  cancel: 'Hủy',
  commentSubmit: 'Bình luận',
  signInAndComment: 'Đăng nhập & Gửi',
  noCommentsYet: 'Chưa có bình luận nào. Hãy là người đầu tiên bình luận!',
  upNext: 'Tiếp theo',
  autoplay: 'Tự động phát',
  fromChannel: (n) => `Từ ${n}`,

  playVideo: 'Phát video',
  pause: 'Tạm dừng',
  play: 'Phát',
  nextVideo: 'Video tiếp theo',
  unmute: 'Bật tiếng',
  mute: 'Tắt tiếng',
  volumeLabel: 'Âm lượng',
  captionsLabel: 'Phụ đề (CC)',
  playbackSpeedLabel: 'Tốc độ phát',
  speedNormal: 'Bình thường (1x)',
  theaterModeLabel: 'Chế độ rạp hát (T)',
  exitFullscreen: 'Thoát toàn màn hình',
  fullscreen: 'Toàn màn hình (F)',

  authModalSignInTitle: 'Đăng nhập DICETUBE',
  authModalSignUpTitle: 'Tạo tài khoản DICETUBE',
  close: 'Đóng',
  confirmEmailInfo: 'Vui lòng kiểm tra hộp thư email để xác nhận tài khoản rồi đăng nhập lại.',
  displayName: 'Tên hiển thị',
  yourNamePlaceholder: 'Tên của bạn',
  email: 'Email',
  password: 'Mật khẩu',
  processing: 'Đang xử lý...',
  signUp: 'Đăng ký',
  or: 'hoặc',
  continueWithGoogle: 'Tiếp tục với Google',
  dontHaveAccount: 'Chưa có tài khoản?',
  alreadyHaveAccount: 'Đã có tài khoản?',

  tosBackHome: 'Về trang chủ',
  tosBackWebsite: 'Về prizefordice.com',
  tosTitle: 'Điều khoản dịch vụ (Terms of Service)',
  tosSubtitle: (h) => `Điều khoản sử dụng kho lưu trữ chính thức DICE (${h} & TADA LABELS) · Cập nhật 2/12/2026`,
  tosOfficialChannelBtn: 'Kênh YouTube chính thức',
  tosYoutubeNotice: 'Việc sử dụng trình phát YouTube nhúng trên trang này cũng tuân theo Điều khoản dịch vụ của YouTube.',
  tosSections: (h) => [
    {
      number: '1',
      title: 'Mục đích và Phạm vi của DICETUBE',
      points: [
        `DICETUBE là trung tâm lưu trữ và tìm kiếm video đồng bộ độc quyền từ kênh YouTube chính thức của DICE (${h}) và các sản phẩm của DICE trên TADA LABELS (@tadalabels), bao gồm BUSDICE và SONRAY SHOWCASE.`,
        'Trang web hoàn toàn miễn phí giúp người hâm mộ tìm kiếm theo chủ đề, giai đoạn và theo dõi hoạt động của DICE dễ dàng hơn.',
      ],
    },
    {
      number: '2',
      title: 'Bản quyền & Quyền sở hữu nội dung',
      points: [
        'Mọi video, âm thanh, âm nhạc, ảnh thu nhỏ, tiêu đề và nhãn hiệu đều thuộc quyền sở hữu của DICE, SONRAY MUSIC và các chủ sở hữu hợp pháp.',
        'DICETUBE không tải về hay lưu trữ tệp video trên máy chủ riêng. Toàn bộ video được phát trực tiếp qua trình phát YouTube IFrame chính thức.',
      ],
    },
    {
      number: '3',
      title: 'Lượt xem chính thức & Hỗ trợ nghệ sĩ',
      points: [
        `Mọi lượt phát trên DICETUBE chạy bằng trình phát nhúng chính thức của YouTube nên lượt xem và thời gian xem được tính trực tiếp cho kênh ${h}.`,
        'Các nút Đăng ký, Thích và bình luận dẫn trực tiếp tới YouTube; trang web không yêu cầu hay lưu giữ thông tin tài khoản YouTube của bạn.',
      ],
    },
    {
      number: '4',
      title: 'Phạm vi sử dụng hợp lệ & Các hành vi bị cấm',
      points: [
        'Bạn có thể thoải mái xem, tìm kiếm, lưu Xem sau / Video đã thích cho mục đích giải trí cá nhân phi thương mại.',
        'Nghiêm cấm khai thác thương mại, mạo danh nghệ sĩ/công ty, thu thập dữ liệu tự động quá mức hoặc vi phạm Điều khoản dịch vụ của YouTube.',
      ],
    },
    {
      number: '5',
      title: 'Quyền riêng tư & Lưu trữ',
      points: [
        'Khi chưa đăng nhập, các tùy chọn giao diện và danh sách tạm thời chỉ hoạt động trên trình duyệt của bạn; khi đăng nhập sẽ được đồng bộ an toàn với tài khoản.',
        'Trình phát YouTube nhúng tuân theo Chính sách quyền riêng tư của Google & YouTube.',
      ],
    },
    {
      number: '6',
      title: 'Tính khả dụng & Cập nhật',
      points: [
        `Tính khả dụng của video phụ thuộc vào kênh ${h}. Nếu video gốc bị xóa, chuyển riêng tư hoặc tắt nhúng, video sẽ không thể phát tại đây.`,
        'Quản trị viên có quyền cập nhật tính năng, phân loại hoặc điều khoản này bất kỳ lúc nào mà không cần báo trước.',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': 'Tất cả phim tài liệu',
    'VLOG ทั้งหมด': 'Tất cả VLOG',
    'ตั้งแต่เดบิวต์ คลิปเก่า': 'Debut & Clip cũ',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE (Thời đầu)',
    ตลก: 'Hài hước & Giải trí',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & Bài hát',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': 'Ẩm thực & Ăn uống',
    ผี: 'Ma & Nhà ma',
    'เต้น Challenge': 'Nhảy & Thử thách',
    'เบื้องหลัง Fancon': 'Hậu trường & Fancon',
    'หมาเด็ก อ้อน': 'Đáng yêu & Dễ thương',
  },
};

const MS_STRINGS: UiStrings = {
  ...EN_STRINGS,
  toggleSidebar: 'Togol bar sisi',
  homeAria: 'Utama DICETUBE',
  searchPlaceholder: 'Cari lagu, ahli, VLOG, dokumentari, klip debut...',
  searchVideosAria: 'Cari video',
  clearSearchAria: 'Kosongkan carian',
  searchSubmitAria: 'Cari',
  trySearchTitle: 'Cuba cari mengikut kategori atau era',
  backToWebsiteTitle: 'Kembali ke prizefordice.com',
  backToWebsiteShort: 'Kembali ke Laman',
  syncVideosTitle: 'Segerak video terkini',
  syncing: 'Menyegerak...',
  sync: 'Kemas kini',
  selectLanguage: 'Pilih bahasa',
  switchToLightMode: 'Tukar ke mod cerah',
  switchToDarkMode: 'Tukar ke mod gelap',
  lightMode: 'Mod cerah',
  darkMode: 'Mod gelap',
  accountMenu: 'Menu akaun',
  signedIn: 'Log masuk',
  memberTitle: 'Ahli DICETUBE',
  cloudSyncEnabled: 'Penyegerakan awan aktif',
  signOut: 'Log keluar',
  signInTitle: 'Log masuk dengan Google untuk menyimpan pustaka',
  signIn: 'Log masuk',

  navAll: 'Semua',
  navVideos: 'Video',
  navShorts: 'Shorts',
  navLive: 'Langsung',
  navHistory: 'Sejarah',
  navWatchLater: 'Tonton nanti',
  navLiked: 'Video disukai',
  closeMenu: 'Tutup menu',
  yourLibrary: 'Pustaka Anda',
  officialChannel: 'Saluran Rasmi',
  subscribeOnYoutube: 'Langgan di YouTube',
  backToMainWebsite: 'Kembali ke Laman Utama',
  termsOfServiceNav: 'Syarat Perkhidmatan (ToS)',
  termsShort: 'Syarat',
  devNotice: 'Laman web ini sedang dibangunkan secara berterusan. Jika berlaku sebarang ralat, sila hubungi pembangun dengan segera.',
  installAppBtn: 'Pasang Aplikasi DICETUBE',
  installModalTitle: 'Pasang DICETUBE di Skrin Utama',
  installModalSubtitle: 'Tonton video @dice.sonray dengan pantas seperti aplikasi tanpa App Store atau Google Play.',
  installIosStep1: '1. Ketik butang Kongsi (ikon petak dengan anak panah ke atas) di Safari.',
  installIosStep2: '2. Tatal ke bawah dan ketik "Tambah ke Skrin Utama" (Add to Home Screen).',
  installIosStep3: '3. Ketik "Tambah" (Add) di bahagian atas kanan untuk menambah ikon DICETUBE.',
  installInAppBrowserHint: 'Anda membuka dalam pelayar dalam aplikasi. Sila buka dalam Safari atau Chrome terlebih dahulu untuk memasang.',
  installAndroidFallback: 'Dalam Chrome, ketik menu ⋮ di bahagian atas kanan dan pilih "Pasang aplikasi" atau "Tambah ke skrin utama".',
  installDesktopFallback: 'Klik ikon Pasang (+) pada bar alamat atau pilih "Pasang DICETUBE" daripada menu pelayar.',
  installGotIt: 'Faham',
  offlineBanner: 'Anda sedang luar talian — memaparkan paparan cache (video memerlukan internet).',
  offlineTitle: 'Anda sedang luar talian',
  offlineSubtitle: 'Main balik video dan kemas kini terkini memerlukan sambungan internet. Semak sambungan anda dan cuba lagi.',
  offlineRetry: 'Sambung semula',

  loadingAppAria: 'Memuatkan DICETUBE',
  enteringApp: 'Memasuki DICETUBE...',

  authPopupClosed: 'Tetingkap log masuk ditutup. Klik "Log masuk" bila-bila masa anda bersedia.',
  authPopupBlocked: 'Tetingkap timbul disekat oleh pelayar anda. Sila benarkan popup untuk laman ini dan cuba lagi.',
  authUnauthorizedDomain: (domain) =>
    `Domain "${domain}" belum dibenarkan dalam Firebase Authentication (Authorized domains).`,
  authSignInFailed: 'Tidak dapat melengkapkan Log Masuk Google. Sila cuba lagi.',
  syncChannelError: 'Tidak dapat menyegerakkan data saluran @dice.sonray.',
  syncServerError: 'Tidak dapat menyambung ke pelayan untuk mendapatkan data YouTube.',
  allVideosHeader: (c) => `Semua Video (${c})`,
  allShortsHeader: (c) => `Semua Shorts (${c})`,
  pastLiveHeader: (c) => `Siaran Langsung Terdahulu (${c})`,
  signedInSaveNotice: 'Log masuk — Sejarah Tontonan, Tonton Nanti dan Video Disukai disimpan automatik ke akaun anda.',
  sessionNotSavedNotice: 'Sejarah Tontonan, Tonton Nanti dan Video Disukai tidak disimpan setiap kali anda meninggalkan laman web. Maaf atas kesulitan ini.',
  signInWithGoogleToSave: 'Log masuk dengan Google untuk simpan',
  watchHistoryTitle: 'Sejarah Tontonan',
  clearAllHistory: 'Kosongkan semua sejarah',
  watchLaterTitle: 'Tonton Nanti',
  likedVideosTitle: 'Video Disukai',
  newUploadFrom: (h) => `Muat naik baharu daripada ${h}`,
  watchNow: 'Tonton',
  dismissNotification: 'Tutup pemberitahuan',
  totalItemsLine: (t, v, s, l) => `Jumlah ${t} item (Video ${v} · Shorts ${s} · Langsung ${l})`,
  scrollCategoriesLeft: 'Tatal kategori ke kiri',
  scrollCategoriesRight: 'Tatal kategori ke kanan',
  sortLatest: 'Terkini',
  sortPopular: 'Popular',
  sortOldest: 'Terlama',
  sortVideosAria: 'Isih video',
  searchResultsPrefix: 'Hasil carian untuk',
  searchResultsHomeCounts: (reg, sc, ss) =>
    `${reg} video${sc > 0 ? ` · ${ss} Shorts (dipaparkan berasingan)` : ''}`,
  searchResultsSectionCount: (c) => `${c} item ditemui`,
  retry: 'Cuba lagi',
  syncingArchiveMessage: 'Menyegerakkan arkib media penuh @dice.sonray sejak debut...',
  noMatchingVideos: 'Tiada video yang sepadan ditemui',
  noMatchingHint: 'Cuba kata kunci lain (cth. Documentary, Vlog, Mona Lisa, Otto, APO, MV) atau lihat semua media.',
  viewAllMedia: 'Lihat Semua Media',
  videosAndLiveCount: (c) => `Video & Langsung (${c})`,
  matchingShorts: (c) => `Shorts Sepadan (${c})`,
  shortsSeparatedTitle: (c) => `Shorts (${c})`,
  viewAllShorts: 'Lihat semua Shorts',
  showingOf: (shown, total) => `Memaparkan ${shown} daripada ${total} item`,
  loadMore: 'Muatkan lagi',
  footerTagline: (h) => `DICETUBE · Arkib rasmi untuk ${h} & @tadalabels (DICE)`,
  backToWebsiteFull: 'Kembali ke Laman (prizefordice.com)',
  termsOfServiceFull: 'Syarat Perkhidmatan (Terms of Service)',
  dismissNotice: 'Tutup notis',

  viewChannel: (n) => `Lihat saluran ${n}`,
  removeFromWatchLater: 'Alih keluar daripada Tonton nanti',
  saveToWatchLater: 'Simpan ke Tonton nanti',
  saved: 'Disimpan',
  watchLaterShort: 'Tonton nanti',

  syncedFromYoutube: 'Disegerakkan daripada YouTube',
  subscribersText: (c) => `${c} pelanggan`,
  subscribed: 'Dilanggan',
  subscribe: 'Langgan',
  channelNotifications: 'Pemberitahuan saluran',
  notificationsOn: 'Pemberitahuan hidup',
  notificationsMuted: 'Pemberitahuan disenyapkan',
  likeCommentOnYoutube: 'Suka / Komen di YouTube',
  dislike: 'Tidak suka',
  linkCopied: 'Pautan disalin',
  share: 'Kongsi',
  save: 'Simpan',
  embedViewsNotice: 'Dimainkan melalui pemain benam rasmi YouTube · Tontonan dan masa tontonan dikira terus ke saluran YouTube rasmi.',
  chaptersTitle: 'Bab (Chapters)',
  showLess: 'Kurangkan',
  more: 'Lagi',
  commentsHeader: (c) => `${c} Komen`,
  sortByLabel: 'Isih mengikut:',
  sortTop: 'Teratas',
  sortNewest: 'Terkini',
  youLabel: 'Anda',
  addCommentPlaceholder: 'Tambah komen...',
  signInToCommentPlaceholder: 'Log masuk dengan Google untuk mengulas...',
  cancel: 'Batal',
  commentSubmit: 'Komen',
  signInAndComment: 'Log masuk & Komen',
  noCommentsYet: 'Tiada komen lagi. Jadilah yang pertama mengulas!',
  upNext: 'Seterusnya',
  autoplay: 'Auto-main',
  fromChannel: (n) => `Daripada ${n}`,

  playVideo: 'Mainkan video',
  pause: 'Jeda',
  play: 'Main',
  nextVideo: 'Video seterusnya',
  unmute: 'Nyahsenyap',
  mute: 'Senyap',
  volumeLabel: 'Kelantangan',
  captionsLabel: 'Sari kata (CC)',
  playbackSpeedLabel: 'Kelajuan main balik',
  speedNormal: 'Normal (1x)',
  theaterModeLabel: 'Mod teater (T)',
  exitFullscreen: 'Keluar skrin penuh',
  fullscreen: 'Skrin penuh (F)',

  authModalSignInTitle: 'Log masuk ke DICETUBE',
  authModalSignUpTitle: 'Cipta Akaun DICETUBE',
  close: 'Tutup',
  confirmEmailInfo: 'Semak peti masuk e-mel anda untuk mengesahkan akaun, kemudian log masuk.',
  displayName: 'Nama Paparan',
  yourNamePlaceholder: 'Nama anda',
  email: 'E-mel',
  password: 'Kata Laluan',
  processing: 'Memproses...',
  signUp: 'Daftar',
  or: 'atau',
  continueWithGoogle: 'Teruskan dengan Google',
  dontHaveAccount: 'Belum mempunyai akaun?',
  alreadyHaveAccount: 'Sudah mempunyai akaun?',

  tosBackHome: 'Kembali ke Utama',
  tosBackWebsite: 'Kembali ke prizefordice.com',
  tosTitle: 'Syarat Perkhidmatan (Terms of Service)',
  tosSubtitle: (h) =>
    `Syarat penggunaan hab arkib rasmi DICE (${h} & TADA LABELS) · Kemas kini terakhir 2 Disember 2026`,
  tosOfficialChannelBtn: 'Saluran YouTube Rasmi',
  tosYoutubeNotice: 'Penggunaan pemain YouTube terbenam di laman ini juga tertakluk kepada Syarat Perkhidmatan YouTube.',
  tosSections: (h) => [
    {
      number: '1',
      title: 'Tujuan dan Skop DICETUBE',
      points: [
        `DICETUBE ialah hab indeks & carian media khusus yang disegerakkan terus daripada saluran YouTube rasmi DICE (${h}) serta karya DICE di TADA LABELS (@tadalabels), termasuk BUSDICE dan SONRAY SHOWCASE.`,
        'Laman ini disediakan secara percuma untuk memudahkan peminat mencari dan mengikuti karya DICE dengan teratur.',
      ],
    },
    {
      number: '2',
      title: 'Hak Cipta & Pemilikan Kandungan',
      points: [
        'Semua video, audio, muzik, lakaran kecil, tajuk dan tanda dagangan adalah hak milik mutlak DICE, SONRAY MUSIC dan pemegang hak berkaitan.',
        'DICETUBE tidak memuat turun atau mengehos semula sebarang fail video. Semua video distrim melalui Pemain Benam YouTube IFrame rasmi.',
      ],
    },
    {
      number: '3',
      title: 'Kiraan Tontonan Rasmi',
      points: [
        `Main balik melalui DICETUBE menggunakan pemain rasmi YouTube supaya tontonan dan masa tonton dikira terus ke saluran ${h}.`,
        'Pautan Langgan, Suka dan komen rasmi membuka YouTube secara langsung tanpa menyimpan kelayakan YouTube anda.',
      ],
    },
    {
      number: '4',
      title: 'Penggunaan Dibenarkan & Larangan',
      points: [
        'Anda bebas menonton, mencari, menyimpan senarai Tonton Nanti / Disukai untuk hiburan peribadi bukan komersial.',
        'Eksploitasi komersial, penyamaran artis atau label, pengikisan automatik berlebihan, atau pelanggaran Syarat Perkhidmatan YouTube adalah dilarang.',
      ],
    },
    {
      number: '5',
      title: 'Privasi & Penyimpanan',
      points: [
        'Tetapan dan senarai ketika tidak log masuk hanya kekal dalam pelayar anda; apabila log masuk akan disegerakkan ke akaun anda.',
        'Main balik terbenam tertakluk kepada Dasar Privasi Google & YouTube.',
      ],
    },
    {
      number: '6',
      title: 'Ketersediaan & Kemas Kini',
      points: [
        `Ketersediaan video bergantung kepada saluran YouTube ${h}. Jika video dipadam, ditetapkan peribadi atau dimatikan pembenamannya, ia tidak dapat dimainkan.`,
        'Pentadbir laman berhak mengemas kini ciri, pengkategorian atau syarat ini pada bila-bila masa tanpa notis terlebih dahulu.',
      ],
    },
  ],
  presetLabels: {
    'DOCUMENTARY ทั้งหมด': 'Semua Dokumentari',
    'VLOG ทั้งหมด': 'Semua VLOG',
    'ตั้งแต่เดบิวต์ คลิปเก่า': 'Debut & Klip Lama',
    'ROLLING OF THE DICE': 'ROLLING OF THE DICE (Era Awal)',
    ตลก: 'Lucu & Varieti',
    'DICE TO MEET YOU': 'DICE TO MEET YOU',
    'MV เพลง': 'MV & Lagu',
    'BUSDICE SONRAY SHOWCASE': 'BUSDICE & SONRAY SHOWCASE',
    'กิน อร่อย': 'Makanan & Makan',
    ผี: 'Hantu & Seram',
    'เต้น Challenge': 'Tarian & Cabaran',
    'เบื้องหลัง Fancon': 'Di Sebalik Tabir & Fancon',
    'หมาเด็ก อ้อน': 'Comel & Manis',
  },
};

export const UI_STRINGS: Record<Language, UiStrings> = {
  th: TH_STRINGS,
  en: EN_STRINGS,
  zh: ZH_STRINGS,
  ja: JA_STRINGS,
  ko: KO_STRINGS,
  id: ID_STRINGS,
  vi: VI_STRINGS,
  ms: MS_STRINGS,
};

export function getUiText(lang: Language): UiStrings {
  return UI_STRINGS[lang] ?? TH_STRINGS;
}
