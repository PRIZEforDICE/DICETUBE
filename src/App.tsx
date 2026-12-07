import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  Trash2,
  History as HistoryIcon,
  Clock,
  ThumbsUp,
  Zap,
  Film,
  Radio,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  X,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUpDown,
  Check,
  Info,
  WifiOff,
} from 'lucide-react';
import {
  CATEGORIES,
  DICE_YOUTUBE_CHANNEL_ID,
  DICE_YOUTUBE_HANDLE,
  INITIAL_DICE_CHANNEL,
} from './data/mockCatalog';
import { Channel, NavSection, VideoCategory, VideoItem } from './types/video';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { VideoCard } from './components/VideoCard';
import { WatchView } from './components/WatchView';
import { ChannelAvatar } from './components/ChannelAvatar';
import { TermsOfServiceView } from './components/TermsOfServiceView';
import { FloatingDiceBackground } from './components/FloatingDiceBackground';
import { SupabaseAuthModal } from './components/SupabaseAuthModal';
import { IntroSplash } from './components/IntroSplash';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { rankVideosByQuery } from './utils/searchAlgorithm';
import {
  formatNumberForLang,
  formatRelativeSeconds,
  getUiText,
  isSupportedLanguage,
  Language,
  translateCategory,
} from './i18n/translations';
import { auth, googleProvider } from './lib/firebase';
import {
  addVideoComment,
  clearUserWatchHistory,
  ensureUserProfile,
  LibraryEntryDoc,
  saveUserPreferences,
  subscribeUserLibrary,
  upsertLibraryEntry,
} from './lib/firestoreSync';
import {
  addSupabaseVideoComment,
  AppUser,
  clearSupabaseWatchHistory,
  ensureSupabaseUserProfile,
  fetchSupabaseUserLibrary,
  getSupabaseClient,
  saveSupabaseUserPreferences,
  signOutSupabase,
  subscribeSupabaseAuth,
  upsertSupabaseLibraryEntry,
} from './lib/supabaseSync';

const PAGE_BATCH_SIZE = 48;

type SortMode = 'newest' | 'oldest' | 'popular';

const VALID_URL_SECTIONS = new Set<NavSection>([
  'home',
  'videos',
  'shorts',
  'live',
  'history',
  'watch-later',
  'liked',
  'terms',
]);

function getSectionPath(section: NavSection): string {
  return section === 'home' ? '/' : `/${section}`;
}

function readUrlRouteState(): { videoParam: string | null; section: NavSection } {
  if (typeof window === 'undefined') {
    return { videoParam: null, section: 'home' };
  }
  try {
    const pathSegment = window.location.pathname.replace(/^\/+|\/+$/g, '') as NavSection;
    const params = new URLSearchParams(window.location.search);
    const videoParam = params.get('v') || params.get('video');
    const secRaw = params.get('section') as NavSection | null;
    const section = VALID_URL_SECTIONS.has(pathSegment)
      ? pathSegment
      : secRaw && VALID_URL_SECTIONS.has(secRaw)
        ? secRaw
        : 'home';
    return { videoParam: videoParam ? videoParam.trim() : null, section };
  } catch {
    return { videoParam: null, section: 'home' };
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const initialRoute = useMemo(() => readUrlRouteState(), []);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('dicetube_lang');
      return isSupportedLanguage(saved) ? saved : 'th';
    } catch {
      return 'th';
    }
  });
  const t = getUiText(lang);
  const [channel, setChannel] = useState<Channel>(INITIAL_DICE_CHANNEL);
  const [extraChannels, setExtraChannels] = useState<Channel[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [archiveStats, setArchiveStats] = useState({
    totalCount: 0,
    videosCount: 0,
    shortsCount: 0,
    liveCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [newVideoNotice, setNewVideoNotice] = useState<VideoItem | null>(null);

  const [showSplash, setShowSplash] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>(initialRoute.section);
  const [watchingVideoId, setWatchingVideoId] = useState<string | null>(null);
  const pendingDeepLinkRef = useRef<string | null>(initialRoute.videoParam);
  const [activeCategory, setActiveCategory] = useState<VideoCategory>('ทั้งหมด');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_BATCH_SIZE);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);

  const [likeMap, setLikeMap] = useState<Record<string, 'liked' | 'disliked'>>({});
  const [watchLaterIds, setWatchLaterIds] = useState<string[]>([]);
  const [historyIds, setHistoryIds] = useState<string[]>([]);
  const [dbBackend, setDbBackend] = useState<'firebase' | 'supabase'>('firebase');
  const [authUser, setAuthUser] = useState<AppUser | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [supabaseAuthOpen, setSupabaseAuthOpen] = useState(false);
  const [libraryEntries, setLibraryEntries] = useState<Record<string, LibraryEntryDoc>>({});

  const loadMoreRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const authBusyRef = useRef(false);
  const profileReadyRef = useRef<Promise<unknown>>(Promise.resolve());
  const themeRef = useRef(theme);
  const langRef = useRef(lang);
  themeRef.current = theme;
  langRef.current = lang;
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('dicetube_lang', lang);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [lang]);

  const refreshSupabaseUserData = useCallback(async (uid: string) => {
    const savedPrefs = await ensureSupabaseUserProfile(uid, themeRef.current, langRef.current);
    if (savedPrefs) {
      setTheme(savedPrefs.theme);
      setLang(savedPrefs.lang);
    }
    const lib = await fetchSupabaseUserLibrary(uid);
    setLibraryEntries(lib.entriesByVideoId);
    setHistoryIds(lib.historyIds);
    setWatchLaterIds(lib.watchLaterIds);
    setLikeMap(lib.likeMap);
  }, []);

  useEffect(() => {
    let active = true;
    let unsubAuth: (() => void) | null = null;
    let unsubLibrary: (() => void) | null = null;

    void getSupabaseClient().then((sb) => {
      if (!active) return;

      if (sb) {
        setDbBackend('supabase');
        unsubAuth = subscribeSupabaseAuth((user) => {
          setAuthUser(user);
          if (!user) {
            setLibraryEntries({});
            setHistoryIds([]);
            setWatchLaterIds([]);
            setLikeMap({});
            profileReadyRef.current = Promise.resolve();
            return;
          }
          profileReadyRef.current = refreshSupabaseUserData(user.uid).catch((err) => {
            console.error('Supabase profile sync error:', err);
          });
        });
        return;
      }

      setDbBackend('firebase');
      void getRedirectResult(auth).catch((error) => {
        if (!active) return;
        const code = (error as { code?: string })?.code;
        console.error('Google redirect Sign-In failed:', code || error);
        const currentText = getUiText(langRef.current);
        if (code === 'auth/unauthorized-domain') {
          setAuthNotice(currentText.authUnauthorizedDomain(window.location.hostname));
        } else {
          setAuthNotice(
            code ? `${currentText.authSignInFailed} (${code})` : currentText.authSignInFailed
          );
        }
      });
      unsubAuth = onAuthStateChanged(auth, (fbUser) => {
        if (unsubLibrary) {
          unsubLibrary();
          unsubLibrary = null;
        }

        const mappedUser: AppUser | null = fbUser
          ? {
              uid: fbUser.uid,
              displayName: fbUser.displayName,
              photoURL: fbUser.photoURL,
            }
          : null;
        setAuthUser(mappedUser);

        if (!fbUser) {
          setLibraryEntries({});
          setHistoryIds([]);
          setWatchLaterIds([]);
          setLikeMap({});
          profileReadyRef.current = Promise.resolve();
          return;
        }

        const readyPromise = ensureUserProfile(fbUser, themeRef.current, langRef.current)
          .then((savedPrefs) => {
            if (savedPrefs) {
              setTheme(savedPrefs.theme);
              setLang(savedPrefs.lang);
            }
          })
          .catch((err) => {
            console.error('Failed to initialize user profile:', err);
          });
        profileReadyRef.current = readyPromise;

        unsubLibrary = subscribeUserLibrary(
          fbUser.uid,
          (lib) => {
            setLibraryEntries(lib.entriesByVideoId);
            setHistoryIds(lib.historyIds);
            setWatchLaterIds(lib.watchLaterIds);
            setLikeMap(lib.likeMap);
          },
          (err) => {
            console.error('Firestore library subscription error:', err);
          }
        );
      });
    });

    return () => {
      active = false;
      if (unsubAuth) unsubAuth();
      if (unsubLibrary) unsubLibrary();
    };
  }, [refreshSupabaseUserData]);

  const handleSignIn = useCallback(async () => {
    if (dbBackend === 'supabase') {
      setAuthNotice(null);
      setSupabaseAuthOpen(true);
      return;
    }

    if (authBusyRef.current) return;
    authBusyRef.current = true;
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      const currentText = getUiText(langRef.current);
      const isStandaloneWindow = (() => {
        try {
          return window.self === window.top;
        } catch {
          return false;
        }
      })();

      if (
        isStandaloneWindow &&
        (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment')
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          const rCode = (redirectError as { code?: string })?.code;
          console.error('Google Sign-In redirect fallback failed:', rCode || redirectError);
          setAuthNotice(
            rCode ? `${currentText.authSignInFailed} (${rCode})` : currentText.authSignInFailed
          );
          return;
        }
      }

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice(currentText.authPopupClosed);
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice(currentText.authPopupBlocked);
      } else if (code === 'auth/unauthorized-domain') {
        setAuthNotice(currentText.authUnauthorizedDomain(window.location.hostname));
      } else {
        console.error('Google Sign-In failed:', code || error);
        setAuthNotice(
          code ? `${currentText.authSignInFailed} (${code})` : currentText.authSignInFailed
        );
      }
    } finally {
      authBusyRef.current = false;
      setAuthBusy(false);
    }
  }, [dbBackend]);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      if (dbBackend === 'supabase') {
        await signOutSupabase();
      } else {
        await signOut(auth);
      }
    } catch (error) {
      console.error('Sign-out failed:', error);
    } finally {
      setAuthBusy(false);
    }
  }, [dbBackend]);

  const handleToggleTheme = useCallback(() => {
    const next = themeRef.current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (authUser) {
      void profileReadyRef.current.then(() =>
        dbBackend === 'supabase'
          ? saveSupabaseUserPreferences(authUser.uid, next, langRef.current)
          : saveUserPreferences(authUser.uid, next, langRef.current)
      );
    }
  }, [authUser, dbBackend]);

  const handleChangeLang = useCallback(
    (nextLang: Language) => {
      setLang(nextLang);
      if (authUser) {
        void profileReadyRef.current.then(() =>
          dbBackend === 'supabase'
            ? saveSupabaseUserPreferences(authUser.uid, themeRef.current, nextLang)
            : saveUserPreferences(authUser.uid, themeRef.current, nextLang)
        );
      }
    },
    [authUser, dbBackend]
  );

  const fetchDiceChannel = useCallback(async (isInitial = false, forceRefresh = false) => {
    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setFetchError(null);

    try {
      const url = `/api/youtube/channel?query=${encodeURIComponent(DICE_YOUTUBE_CHANNEL_ID)}${
        forceRefresh ? '&refresh=1' : ''
      }`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (!resp.ok) {
        setFetchError(data.error || getUiText(langRef.current).syncChannelError);
        return;
      }

      if (data.channel) {
        setChannel({
          ...data.channel,
          handle: DICE_YOUTUBE_HANDLE,
        });
      }
      if (Array.isArray(data.channels)) {
        setExtraChannels(data.channels);
      }
      if (data.stats) {
        setArchiveStats(data.stats);
      }
      if (Array.isArray(data.videos)) {
        setVideos((prev) => {
          const prevMap = new Map(prev.map((v) => [v.id, v]));
          return data.videos.map((incoming: VideoItem) => {
            const existing = prevMap.get(incoming.id);
            return existing
              ? { ...incoming, comments: existing.comments }
              : incoming;
          });
        });
      }
    } catch {
      setFetchError(getUiText(langRef.current).syncServerError);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDiceChannel(true, false);
  }, [fetchDiceChannel]);

  // Automatically re-sync channel catalog when connectivity returns after an offline error
  const prevOnlineRef = useRef(isOnline);
  useEffect(() => {
    const wasOffline = !prevOnlineRef.current;
    prevOnlineRef.current = isOnline;
    if (wasOffline && isOnline && (fetchError || videos.length === 0)) {
      void fetchDiceChannel(videos.length === 0, false);
    }
  }, [isOnline, fetchError, videos.length, fetchDiceChannel]);

  // Resolve initial or browser-history video deep link (?v=<id>) once catalog loads
  useEffect(() => {
    const target = pendingDeepLinkRef.current;
    if (!target || videos.length === 0) return;
    const matched = videos.find(
      (v) => v.id === target || v.youtubeVideoId === target || v.id === `yt-${target}`
    );
    pendingDeepLinkRef.current = null;
    if (matched) {
      setWatchingVideoId(matched.id);
    }
  }, [videos]);

  useEffect(() => {
    const handlePopState = () => {
      const { videoParam, section } = readUrlRouteState();
      if (videoParam) {
        const matched = videos.find(
          (v) => v.id === videoParam || v.youtubeVideoId === videoParam || v.id === `yt-${videoParam}`
        );
        if (matched) {
          setWatchingVideoId(matched.id);
          return;
        }
        pendingDeepLinkRef.current = videoParam;
        return;
      }
      pendingDeepLinkRef.current = null;
      setWatchingVideoId(null);
      setActiveSection(section);
      setTheaterMode(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [videos]);

  // Real-time Server-Sent Events stream for instant updates when @dice.sonray publishes a new video
  useEffect(() => {
    const streamUrl = `/api/youtube/stream?channelId=${encodeURIComponent(DICE_YOUTUBE_CHANNEL_ID)}`;
    const es = new EventSource(streamUrl);

    es.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'new_videos' && Array.isArray(msg.videos) && msg.videos.length > 0) {
          const incoming: VideoItem[] = msg.videos;
          setVideos((prev) => {
            const existingIds = new Set(prev.map((v) => v.id));
            const uniqueNew = incoming.filter((v) => !existingIds.has(v.id));
            if (uniqueNew.length === 0) return prev;
            return [...uniqueNew, ...prev];
          });
          if (msg.stats) {
            setArchiveStats(msg.stats);
          }
          setNewVideoNotice(incoming[0]);
        }
      } catch {
        // Ignore malformed SSE frames
      }
    };

    return () => {
      es.close();
    };
  }, []);

  // Reset pagination batch whenever filter/sort/section changes
  useEffect(() => {
    setVisibleLimit(PAGE_BATCH_SIZE);
  }, [activeSection, activeCategory, sortMode, searchQuery]);

  const updateCategoryScrollButtons = useCallback(() => {
    const el = categoryScrollRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    if (activeSection !== 'home') return;
    updateCategoryScrollButtons();
    const el = categoryScrollRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('resize', updateCategoryScrollButtons);
    const timer = window.setTimeout(updateCategoryScrollButtons, 80);

    return () => {
      el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', updateCategoryScrollButtons);
      window.clearTimeout(timer);
    };
  }, [activeSection, lang, sidebarCollapsed, watchingVideoId, updateCategoryScrollButtons]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const channelsMap = useMemo(() => {
    const map: Record<string, Channel> = { [channel.id]: channel };
    for (const ch of extraChannels) {
      map[ch.id] = ch.id === channel.id ? { ...ch, handle: DICE_YOUTUBE_HANDLE } : ch;
    }
    return map;
  }, [channel, extraChannels]);

  const watchingVideo = useMemo(
    () => videos.find((v) => v.id === watchingVideoId) ?? null,
    [videos, watchingVideoId]
  );

  // Sync per-route <title>, <meta name="description">, OpenGraph, Twitter, and canonical URL for SEO
  useEffect(() => {
    const baseDescription =
      'DICETUBE แหล่งรวมวิดีโอ MV เบื้องหลัง VLOG ไลฟ์สด และ Shorts ทั้งหมดของวง DICE (@dice.sonray) รับชมและค้นหาคลิปทั้งหมดได้ครบในที่เดียว';

    let pageTitle = 'DICETUBE — คลังวิดีโอและผลงานทั้งหมดจากช่อง @dice.sonray';
    let pageDescription = baseDescription;
    let canonicalPath = getSectionPath(activeSection);

    if (watchingVideo) {
      pageTitle = `${watchingVideo.title} — DICETUBE`;
      pageDescription = watchingVideo.description?.trim()
        ? watchingVideo.description.trim().slice(0, 155)
        : `${watchingVideo.title} จากช่อง @dice.sonray บน DICETUBE`;
      canonicalPath = `/?v=${encodeURIComponent(watchingVideo.youtubeVideoId || watchingVideo.id)}`;
    } else if (activeSection === 'videos') {
      pageTitle = `${t.navVideos} — DICETUBE | @dice.sonray`;
      pageDescription = 'รวมคลิปวิดีโอ MV รายการ และคอนเทนต์ทั้งหมดของวง DICE (@dice.sonray) บน DICETUBE';
    } else if (activeSection === 'shorts') {
      pageTitle = `Shorts — DICETUBE | @dice.sonray`;
      pageDescription = 'รวมคลิปสั้น YouTube Shorts และ Challenge ทั้งหมดของวง DICE (@dice.sonray) บน DICETUBE';
    } else if (activeSection === 'live') {
      pageTitle = `${t.navLive} — DICETUBE | @dice.sonray`;
      pageDescription = 'รวมไลฟ์สดที่ผ่านมาทั้งหมดของวง DICE (@dice.sonray) บน DICETUBE';
    } else if (activeSection === 'history') {
      pageTitle = `${t.navHistory} — DICETUBE`;
    } else if (activeSection === 'watch-later') {
      pageTitle = `${t.navWatchLater} — DICETUBE`;
    } else if (activeSection === 'liked') {
      pageTitle = `${t.navLiked} — DICETUBE`;
    } else if (activeSection === 'terms') {
      pageTitle = `${t.termsOfServiceNav} — DICETUBE`;
      pageDescription = 'ข้อกำหนดการใช้งาน (Terms of Service) ของเว็บไซต์ DICETUBE สำหรับแฟนคลับ @dice.sonray';
    }

    document.title = pageTitle;

    const canonicalUrl = `${window.location.origin}${canonicalPath}`;
    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      const el = document.querySelector(`meta[${attr}="${key}"]`);
      if (el) el.setAttribute('content', content);
    };

    setMeta('name', 'description', pageDescription);
    setMeta('property', 'og:title', pageTitle);
    setMeta('property', 'og:description', pageDescription);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'twitter:title', pageTitle);
    setMeta('name', 'twitter:description', pageDescription);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', canonicalUrl);
    }
  }, [watchingVideo, activeSection, t.navVideos, t.navLive, t.navHistory, t.navWatchLater, t.navLiked, t.termsOfServiceNav]);

  const likedIds = useMemo(
    () => Object.keys(likeMap).filter((id) => likeMap[id] === 'liked'),
    [likeMap]
  );

  const persistLibraryPatch = useCallback(
    (
      videoId: string,
      patch: Partial<Pick<LibraryEntryDoc, 'watchedAtMs' | 'watchLater' | 'reaction'>>
    ) => {
      if (!authUser) return;
      const existing = libraryEntries[videoId];
      const nextEntry: LibraryEntryDoc = {
        userId: authUser.uid,
        videoId,
        watchedAtMs:
          patch.watchedAtMs !== undefined ? patch.watchedAtMs : existing?.watchedAtMs ?? 0,
        watchLater:
          patch.watchLater !== undefined ? patch.watchLater : existing?.watchLater ?? false,
        reaction: patch.reaction !== undefined ? patch.reaction : existing?.reaction ?? 'none',
      };
      setLibraryEntries((prev) => ({ ...prev, [videoId]: nextEntry }));

      void profileReadyRef.current.then(() =>
        dbBackend === 'supabase'
          ? upsertSupabaseLibraryEntry(authUser.uid, videoId, patch, existing)
          : upsertLibraryEntry(authUser.uid, videoId, patch, existing)
      );
    },
    [authUser, dbBackend, libraryEntries]
  );

  const syncBrowserUrl = useCallback((urlPath: string) => {
    if (typeof window === 'undefined') return;
    try {
      const current = `${window.location.pathname}${window.location.search}`;
      if (current !== urlPath) {
        window.history.pushState(null, '', urlPath);
      }
    } catch {
      // Ignore history errors in restricted sandboxed contexts
    }
  }, []);

  const handleOpenVideo = useCallback(
    (video: VideoItem) => {
      pendingDeepLinkRef.current = null;
      setWatchingVideoId(video.id);
      setNewVideoNotice(null);
      setHistoryIds((prev) => [video.id, ...prev.filter((id) => id !== video.id)]);
      syncBrowserUrl(`/?v=${encodeURIComponent(video.youtubeVideoId || video.id)}`);
      window.scrollTo(0, 0);
      persistLibraryPatch(video.id, { watchedAtMs: Date.now() });
    },
    [persistLibraryPatch, syncBrowserUrl]
  );

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleGoHome = () => {
    pendingDeepLinkRef.current = null;
    setWatchingVideoId(null);
    setActiveSection('home');
    setActiveCategory('ทั้งหมด');
    setSearchQuery('');
    setTheaterMode(false);
    syncBrowserUrl('/');
    window.scrollTo(0, 0);
  };

  const handleSelectSection = (section: NavSection) => {
    pendingDeepLinkRef.current = null;
    setWatchingVideoId(null);
    setActiveSection(section);
    setTheaterMode(false);
    syncBrowserUrl(getSectionPath(section));
    window.scrollTo(0, 0);
  };

  const handleToggleLike = (videoId: string) => {
    const nextReaction = likeMap[videoId] === 'liked' ? 'none' : 'liked';
    setLikeMap((prev) => {
      if (nextReaction === 'none') {
        const next = { ...prev };
        delete next[videoId];
        return next;
      }
      return { ...prev, [videoId]: 'liked' };
    });
    persistLibraryPatch(videoId, { reaction: nextReaction });
  };

  const handleToggleDislike = (videoId: string) => {
    const nextReaction = likeMap[videoId] === 'disliked' ? 'none' : 'disliked';
    setLikeMap((prev) => {
      if (nextReaction === 'none') {
        const next = { ...prev };
        delete next[videoId];
        return next;
      }
      return { ...prev, [videoId]: 'disliked' };
    });
    persistLibraryPatch(videoId, { reaction: nextReaction });
  };

  const handleToggleWatchLater = (videoId: string) => {
    const nextWatchLater = !watchLaterIds.includes(videoId);
    setWatchLaterIds((prev) =>
      nextWatchLater ? [videoId, ...prev] : prev.filter((id) => id !== videoId)
    );
    persistLibraryPatch(videoId, { watchLater: nextWatchLater });
  };

  const handleClearHistory = () => {
    setHistoryIds([]);
    if (authUser) {
      void profileReadyRef.current.then(() =>
        dbBackend === 'supabase'
          ? clearSupabaseWatchHistory(authUser.uid)
          : clearUserWatchHistory(authUser.uid, libraryEntries)
      );
    }
  };

  const handleAddComment = async (videoId: string, text: string) => {
    if (authUser) {
      if (dbBackend === 'supabase') {
        await addSupabaseVideoComment(videoId, authUser, text);
        return;
      }
      if (auth.currentUser) {
        await addVideoComment(videoId, auth.currentUser, text);
      }
      return;
    }
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId
          ? {
              ...v,
              comments: [
                {
                  id: `c-${Date.now()}`,
                  author: t.youLabel,
                  authorInitials: t.youLabel.slice(0, 2).toUpperCase(),
                  authorColor: '#FF0033',
                  timeAgo: formatRelativeSeconds(0, lang),
                  text,
                  likes: 0,
                },
                ...v.comments,
              ],
            }
          : v
      )
    );
  };

  const handleToggleCommentLike = (videoId: string, commentId: string) => {
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId
          ? {
              ...v,
              comments: v.comments.map((c) =>
                c.id === commentId
                  ? {
                      ...c,
                      liked: !c.liked,
                      likes: c.liked ? Math.max(0, c.likes - 1) : c.likes + 1,
                    }
                  : c
              ),
            }
          : v
      )
    );
  };

  const videoOrderMap = useMemo(
    () => new Map(videos.map((v, idx) => [v.id, idx])),
    [videos]
  );

  const filteredVideos = useMemo(() => {
    let list = videos;

    if (activeSection === 'videos') {
      list = list.filter((v) => v.mediaType === 'video');
    } else if (activeSection === 'shorts') {
      list = list.filter((v) => v.mediaType === 'short');
    } else if (activeSection === 'live') {
      list = list.filter((v) => v.mediaType === 'live');
    } else if (activeSection === 'history') {
      list = historyIds
        .map((id) => videos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
    } else if (activeSection === 'watch-later') {
      list = watchLaterIds
        .map((id) => videos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
    } else if (activeSection === 'liked') {
      list = likedIds
        .map((id) => videos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
    }

    if (activeSection === 'home' && activeCategory !== 'ทั้งหมด') {
      list = list.filter((v) => v.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const ranked = rankVideosByQuery(list, searchQuery);
      if (sortMode === 'oldest') {
        return [...ranked].sort(
          (a, b) => (videoOrderMap.get(b.id) ?? 0) - (videoOrderMap.get(a.id) ?? 0)
        );
      }
      if (sortMode === 'popular') return [...ranked].sort((a, b) => b.viewsCount - a.viewsCount);
      return ranked;
    }

    if (sortMode === 'oldest') {
      return [...list].reverse();
    }
    if (sortMode === 'popular') {
      return [...list].sort((a, b) => b.viewsCount - a.viewsCount);
    }

    return list;
  }, [
    videos,
    videoOrderMap,
    activeSection,
    historyIds,
    watchLaterIds,
    likedIds,
    activeCategory,
    searchQuery,
    sortMode,
  ]);

  const displayedVideos = useMemo(() => {
    if (activeSection === 'home') {
      return filteredVideos
        .filter((v) => v.mediaType !== 'short')
        .slice(0, visibleLimit);
    }
    return filteredVideos.slice(0, visibleLimit);
  }, [activeSection, filteredVideos, visibleLimit]);

  const homeRegularTotal = useMemo(() => {
    if (activeSection !== 'home') return filteredVideos.length;
    return filteredVideos.filter((v) => v.mediaType !== 'short').length;
  }, [activeSection, filteredVideos]);

  const separatedShorts = useMemo(() => {
    if (activeSection !== 'home') return [];
    if (searchQuery.trim() || activeCategory === 'Challenge & Shorts') {
      return filteredVideos.filter((v) => v.mediaType === 'short');
    }
    return [];
  }, [activeSection, searchQuery, activeCategory, filteredVideos]);

  // Auto-load next batch on scroll
  useEffect(() => {
    const el = loadMoreRef.current;
    const total = activeSection === 'home' ? homeRegularTotal : filteredVideos.length;
    if (!el || visibleLimit >= total) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleLimit((prev) => Math.min(total, prev + PAGE_BATCH_SIZE));
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleLimit, activeSection, homeRegularTotal, filteredVideos.length]);

  const renderSectionHeader = () => {
    const countText = formatNumberForLang(filteredVideos.length, lang);

    if (activeSection === 'videos') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Film className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {t.allVideosHeader(countText)}
          </h1>
        </div>
      );
    }

    if (activeSection === 'shorts') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {t.allShortsHeader(countText)}
          </h1>
        </div>
      );
    }

    if (activeSection === 'live') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Radio className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {t.pastLiveHeader(countText)}
          </h1>
        </div>
      );
    }

    const sessionNotice = authUser ? (
      <div className="mb-5 px-4 py-2.5 rounded-xl bg-purple-50/75 dark:bg-purple-500/10 backdrop-blur-md border border-purple-200/60 dark:border-purple-400/20 flex items-center gap-2.5 text-xs sm:text-sm text-purple-900 dark:text-purple-200">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
        <span>{t.signedInSaveNotice}</span>
      </div>
    ) : (
      <div className="mb-5 px-4 py-2.5 rounded-xl bg-white/60 dark:bg-white/[0.05] backdrop-blur-md border border-purple-200/50 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-2.5 min-w-0">
          <Info className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
          <span>{t.sessionNotSavedNotice}</span>
        </div>
        <button
          type="button"
          onClick={handleSignIn}
          disabled={authBusy}
          className="px-3.5 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {t.signInWithGoogleToSave}
        </button>
      </div>
    );

    if (activeSection === 'history') {
      return (
        <div>
          <div className="mb-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <HistoryIcon className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
              <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
                {t.watchHistoryTitle}
              </h1>
            </div>
            {historyIds.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clearAllHistory}</span>
              </button>
            )}
          </div>
          {sessionNotice}
        </div>
      );
    }

    if (activeSection === 'watch-later') {
      return (
        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
              {t.watchLaterTitle}
            </h1>
          </div>
          {sessionNotice}
        </div>
      );
    }

    if (activeSection === 'liked') {
      return (
        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <ThumbsUp className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
              {t.likedVideosTitle}
            </h1>
          </div>
          {sessionNotice}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-dvh relative text-zinc-900 dark:text-[#F1F1F1]">
      <FloatingDiceBackground />
      {showSplash && (
        <IntroSplash
          lang={lang}
          isArchiveLoading={isLoading}
          onFinish={handleSplashFinish}
        />
      )}
      <div className="relative z-10">
      <TopBar
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (watchingVideoId && q.trim()) {
            setWatchingVideoId(null);
            setActiveSection('home');
          }
        }}
        onSearchSubmit={() => {
          setWatchingVideoId(null);
          setActiveSection('home');
          setActiveCategory('ทั้งหมด');
        }}
        videos={videos}
        onSelectSuggestedVideo={handleOpenVideo}
        onToggleSidebar={() => {
          if (window.innerWidth < 768) {
            setMobileSidebarOpen((o) => !o);
          } else {
            setSidebarCollapsed((c) => !c);
          }
        }}
        onGoHome={handleGoHome}
        onRefreshSync={() => fetchDiceChannel(false, true)}
        isRefreshing={isRefreshing}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        lang={lang}
        onChangeLang={handleChangeLang}
        authUser={authUser}
        authBusy={authBusy}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Real-time new video toast banner */}
      {newVideoNotice && (
        <div className="fixed bottom-16 md:bottom-4 inset-x-3 sm:inset-x-auto sm:right-4 z-50 sm:max-w-sm rounded-2xl bg-zinc-900 dark:bg-zinc-800 text-white border border-white/15 shadow-2xl p-3.5 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-[#FF4E45]">
              {t.newUploadFrom(DICE_YOUTUBE_HANDLE)}
            </div>
            <p className="mt-0.5 text-sm font-medium line-clamp-1">{newVideoNotice.title}</p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenVideo(newVideoNotice)}
            className="px-3 py-1.5 rounded-full bg-[#FF0033] hover:bg-red-700 text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            {t.watchNow}
          </button>
          <button
            type="button"
            onClick={() => setNewVideoNotice(null)}
            aria-label={t.dismissNotification}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          collapsed={Boolean(watchingVideo) || sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          channel={channel}
          lang={lang}
          counts={{
            total: archiveStats.totalCount || videos.length,
            videos: archiveStats.videosCount,
            shorts: archiveStats.shortsCount,
            live: archiveStats.liveCount,
            history: historyIds.length,
            watchLater: watchLaterIds.length,
            liked: likedIds.length,
          }}
        />

        <main className="flex-1 min-w-0">
          {watchingVideo ? (
            <WatchView
              video={watchingVideo}
              channels={channelsMap}
              allVideos={videos}
              onSelectVideo={handleOpenVideo}
              onSelectChannel={() => handleGoHome()}
              isSubscribed={true}
              onToggleSubscribe={() => {}}
              likeState={likeMap[watchingVideo.id] ?? null}
              onToggleLike={handleToggleLike}
              onToggleDislike={handleToggleDislike}
              isSavedWatchLater={watchLaterIds.includes(watchingVideo.id)}
              onToggleWatchLater={handleToggleWatchLater}
              onAddComment={handleAddComment}
              onToggleCommentLike={handleToggleCommentLike}
              theaterMode={theaterMode}
              onToggleTheaterMode={() => setTheaterMode((m) => !m)}
              lang={lang}
              authUser={authUser}
              dbBackend={dbBackend}
              onSignIn={handleSignIn}
            />
          ) : activeSection === 'terms' ? (
            <TermsOfServiceView onBackHome={handleGoHome} lang={lang} />
          ) : (
            <div className="px-3 sm:px-6 pb-24 md:pb-14">
              {/* Official Channel Header on Home */}
              {activeSection === 'home' && !searchQuery.trim() && (
                <div className="mt-3 sm:mt-4 p-3.5 sm:px-5 sm:py-4 mb-2 rounded-2xl bg-white/55 dark:bg-white/[0.04] backdrop-blur-md border border-purple-200/50 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                    <ChannelAvatar channel={channel} size="lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-white truncate">
                          {channel.name}
                        </h1>
                        <CheckCircle2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 tabular-nums leading-snug">
                        {channel.handle} & @tadalabels (DICE)
                        {videos.length > 0 && (
                          <>
                            {' · '}
                            {t.totalItemsLine(
                              formatNumberForLang(videos.length, lang),
                              formatNumberForLang(archiveStats.videosCount, lang),
                              formatNumberForLang(archiveStats.shortsCount, lang),
                              formatNumberForLang(archiveStats.liveCount, lang)
                            )}
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                    <PWAInstallButton lang={lang} variant="pill" />
                    <a
                      href={`https://www.youtube.com/channel/${DICE_YOUTUBE_CHANNEL_ID}?sub_confirmation=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 sm:h-9 w-full sm:w-auto px-4 rounded-full bg-[#FF0033] hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{t.subscribeOnYoutube}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}

              {/* Category & Sort Bar (sticky on tablet/desktop, natural flow on mobile) */}
              {(activeSection === 'home' ||
                activeSection === 'videos' ||
                activeSection === 'shorts' ||
                activeSection === 'live') && (
                <div className="md:sticky md:top-14 z-30 -mx-3 sm:-mx-6 px-3 sm:px-6 py-2.5 sm:py-3 bg-white/55 dark:bg-[#141020]/65 backdrop-blur-xl border-b border-purple-200/35 dark:border-white/[0.06] flex items-center justify-between gap-2 sm:gap-2.5 flex-nowrap">
                  {activeSection === 'home' ? (
                    <div className="relative flex-1 min-w-0 flex items-center">
                      {canScrollLeft && (
                        <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center pr-3">
                          <button
                            type="button"
                            onClick={() => {
                              categoryScrollRef.current?.scrollBy({ left: -260, behavior: 'smooth' });
                            }}
                            aria-label={t.scrollCategoriesLeft}
                            className="w-8 h-8 rounded-full bg-white/85 dark:bg-[#221c33]/90 backdrop-blur-md border border-purple-200/70 dark:border-white/15 shadow-sm flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-white dark:hover:bg-[#2e2644] cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <div
                        ref={categoryScrollRef}
                        onScroll={updateCategoryScrollButtons}
                        className="flex items-center gap-2 overflow-x-auto scroll-smooth no-scrollbar w-full py-0.5"
                      >
                        {CATEGORIES.map((category) => {
                          const active = activeCategory === category;
                          return (
                            <button
                              key={category}
                              type="button"
                              onClick={() => setActiveCategory(category)}
                              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer backdrop-blur-md border ${
                                active
                                  ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-[#F1F1F1] dark:border-[#F1F1F1] dark:text-zinc-900'
                                  : 'bg-white/60 border-purple-200/50 text-zinc-800 hover:bg-white/85 dark:bg-white/10 dark:border-white/10 dark:text-[#F1F1F1] dark:hover:bg-white/20'
                              }`}
                            >
                              {translateCategory(category, lang)}
                            </button>
                          );
                        })}
                      </div>

                      {canScrollRight && (
                        <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center pl-3">
                          <button
                            type="button"
                            onClick={() => {
                              categoryScrollRef.current?.scrollBy({ left: 260, behavior: 'smooth' });
                            }}
                            aria-label={t.scrollCategoriesRight}
                            className="w-8 h-8 rounded-full bg-white/85 dark:bg-[#221c33]/90 backdrop-blur-md border border-purple-200/70 dark:border-white/15 shadow-sm flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-white dark:hover:bg-[#2e2644] cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div />
                  )}

                  {/* Combined Sort Dropdown */}
                  {(() => {
                    const sortOptions: { id: SortMode; label: string }[] = [
                      { id: 'newest', label: t.sortLatest },
                      { id: 'popular', label: t.sortPopular },
                      { id: 'oldest', label: t.sortOldest },
                    ];
                    const currentSortLabel =
                      sortOptions.find((o) => o.id === sortMode)?.label ?? t.sortLatest;

                    return (
                      <div ref={sortDropdownRef} className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setSortMenuOpen((o) => !o)}
                          aria-expanded={sortMenuOpen}
                          aria-haspopup="listbox"
                          className="h-9 px-3 rounded-lg bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/60 dark:border-white/15 text-zinc-900 dark:text-[#F1F1F1] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ArrowUpDown className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                          <span>{currentSortLabel}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-zinc-500 transition-transform ${
                              sortMenuOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {sortMenuOpen && (
                          <div
                            role="listbox"
                            aria-label={t.sortVideosAria}
                            className="absolute right-0 mt-1.5 w-36 rounded-xl bg-white/85 dark:bg-[#1a1528]/90 backdrop-blur-xl border border-purple-200/60 dark:border-white/15 shadow-xl py-1 z-40"
                          >
                            {sortOptions.map((opt) => {
                              const selected = sortMode === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  role="option"
                                  aria-selected={selected}
                                  onClick={() => {
                                    setSortMode(opt.id);
                                    setSortMenuOpen(false);
                                  }}
                                  className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                    selected
                                      ? 'bg-zinc-100 dark:bg-zinc-700/70 font-semibold text-zinc-900 dark:text-white'
                                      : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-700/40'
                                  }`}
                                >
                                  <span>{opt.label}</span>
                                  {selected && <Check className="w-4 h-4 text-[#FF0033]" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className={activeSection === 'home' ? 'pt-3' : 'pt-6'}>
                {searchQuery.trim() && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-600 dark:text-zinc-400 tabular-nums">
                    <p>
                      {t.searchResultsPrefix}{' '}
                      <span className="font-semibold text-zinc-900 dark:text-white">
                        “{searchQuery}”
                      </span>{' '}
                      ·{' '}
                      {activeSection === 'home'
                        ? t.searchResultsHomeCounts(
                            formatNumberForLang(homeRegularTotal, lang),
                            separatedShorts.length,
                            formatNumberForLang(separatedShorts.length, lang)
                          )
                        : t.searchResultsSectionCount(
                            formatNumberForLang(filteredVideos.length, lang)
                          )}
                    </p>
                  </div>
                )}

                {renderSectionHeader()}

                {fetchError && (
                  <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 flex items-center justify-between gap-4">
                    <p className="text-sm text-red-700 dark:text-red-300">{fetchError}</p>
                    <button
                      type="button"
                      onClick={() => fetchDiceChannel(true, true)}
                      className="px-3.5 py-1.5 rounded-full bg-[#FF0033] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t.retry}</span>
                    </button>
                  </div>
                )}

                {isLoading ? (
                  <div>
                    <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                      {t.syncingArchiveMessage}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-x-4 sm:gap-y-8">
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <div key={idx} className="animate-pulse">
                          <div className="aspect-video rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                          <div className="mt-3 flex gap-3">
                            <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 rounded bg-zinc-200 dark:bg-zinc-800 w-5/6" />
                              <div className="h-3 rounded bg-zinc-200 dark:bg-zinc-800 w-1/2" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : !isOnline && videos.length === 0 ? (
                  <div className="my-6 p-6 sm:p-8 rounded-2xl bg-white/65 dark:bg-white/[0.05] backdrop-blur-md border border-purple-200/60 dark:border-white/10 text-center max-w-lg mx-auto">
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3">
                      <WifiOff className="w-6 h-6" />
                    </div>
                    <p className="text-base font-bold text-zinc-900 dark:text-white">
                      {t.offlineTitle}
                    </p>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {t.offlineSubtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => fetchDiceChannel(true, true)}
                      className="mt-5 px-5 py-2.5 rounded-full text-sm font-semibold bg-purple-600 hover:bg-purple-700 text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>{t.offlineRetry}</span>
                    </button>
                  </div>
                ) : displayedVideos.length === 0 && separatedShorts.length === 0 ? (
                  <div className="py-20 text-center">
                    <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
                      {t.noMatchingVideos}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      {t.noMatchingHint}
                    </p>
                    <button
                      type="button"
                      onClick={handleGoHome}
                      className="mt-4 px-5 py-2 rounded-full text-sm font-semibold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
                    >
                      {t.viewAllMedia}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Main Grid: Videos / Live (or Shorts when inside Shorts tab) */}
                    {displayedVideos.length > 0 && (
                      <>
                        {activeSection === 'home' && searchQuery.trim() && separatedShorts.length > 0 && (
                          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2">
                              <Film className="w-5 h-5 text-[#FF0033]" />
                              <h2 className="text-lg font-bold text-zinc-900 dark:text-white tabular-nums">
                                {t.videosAndLiveCount(formatNumberForLang(homeRegularTotal, lang))}
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSelectSection('shorts')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Zap className="w-3.5 h-3.5 text-[#FF0033]" />
                              <span>
                                {t.matchingShorts(formatNumberForLang(separatedShorts.length, lang))}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        <div
                          className={
                            activeSection === 'shorts'
                              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 sm:gap-y-6'
                              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 sm:gap-x-4 sm:gap-y-8'
                          }
                        >
                          {displayedVideos.map((video) => (
                            <VideoCard
                              key={video.id}
                              video={video}
                              channel={channelsMap[video.channelId] ?? channel}
                              onSelect={handleOpenVideo}
                              onSelectChannel={() => handleGoHome()}
                              isSavedWatchLater={watchLaterIds.includes(video.id)}
                              onToggleWatchLater={handleToggleWatchLater}
                              aspectRatio={
                                activeSection === 'shorts' || video.mediaType === 'short'
                                  ? '9:16'
                                  : '16:9'
                              }
                              lang={lang}
                            />
                          ))}
                        </div>
                      </>
                    )}

                    {/* Separated Shorts Shelf (shown during search or Challenge & Shorts category) */}
                    {activeSection === 'home' &&
                      (searchQuery.trim().length > 0 || activeCategory === 'Challenge & Shorts') &&
                      separatedShorts.length > 0 && (
                        <section className="mt-10 pt-8 border-t border-purple-200/50 dark:border-white/10">
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2">
                              <Zap className="w-5 h-5 text-[#FF0033]" />
                              <h2 className="text-lg font-bold text-zinc-900 dark:text-white tabular-nums">
                                {t.shortsSeparatedTitle(
                                  formatNumberForLang(separatedShorts.length, lang)
                                )}
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSelectSection('shorts')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/50 dark:border-white/10 text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>{t.viewAllShorts}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 sm:gap-4 sm:gap-y-6">
                            {separatedShorts.slice(0, 12).map((shortItem) => (
                              <VideoCard
                                key={shortItem.id}
                                video={shortItem}
                                channel={channelsMap[shortItem.channelId] ?? channel}
                                onSelect={handleOpenVideo}
                                onSelectChannel={() => handleGoHome()}
                                isSavedWatchLater={watchLaterIds.includes(shortItem.id)}
                                onToggleWatchLater={handleToggleWatchLater}
                                aspectRatio="9:16"
                                lang={lang}
                              />
                            ))}
                          </div>
                        </section>
                      )}

                    {visibleLimit <
                      (activeSection === 'home' ? homeRegularTotal : filteredVideos.length) && (
                      <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-3">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                          {t.showingOf(
                            formatNumberForLang(displayedVideos.length, lang),
                            formatNumberForLang(
                              activeSection === 'home' ? homeRegularTotal : filteredVideos.length,
                              lang
                            )
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleLimit((prev) =>
                              Math.min(
                                activeSection === 'home'
                                  ? homeRegularTotal
                                  : filteredVideos.length,
                                prev + PAGE_BATCH_SIZE
                              )
                            )
                          }
                          className="px-6 py-2.5 rounded-full bg-white/70 hover:bg-white/95 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/60 dark:border-white/15 text-sm font-semibold transition-colors cursor-pointer"
                        >
                          {t.loadMore}
                        </button>
                      </div>
                    )}
                  </>
                )}

                <footer className="mt-12 pt-5 border-t border-purple-200/50 dark:border-white/10 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span>{t.footerTagline(DICE_YOUTUBE_HANDLE)}</span>
                    <div className="flex items-center gap-4">
                      <a
                        href="https://prizefordice.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-4"
                      >
                        {t.backToWebsiteFull}
                      </a>
                      <a
                        href="/terms"
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault();
                            handleSelectSection('terms');
                          }
                        }}
                        className="hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-4 cursor-pointer"
                      >
                        {t.termsOfServiceFull}
                      </a>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
                    {t.devNotice}
                  </p>
                </footer>
              </div>
            </div>
          )}
        </main>
      </div>
      <SupabaseAuthModal
        open={supabaseAuthOpen}
        onClose={() => setSupabaseAuthOpen(false)}
        lang={lang}
        onSuccess={() => {
          if (authUser) void refreshSupabaseUserData(authUser.uid);
        }}
      />

      {/* Auth feedback toast */}
      {authNotice && (
        <div className="fixed bottom-16 md:bottom-4 inset-x-3 sm:inset-x-auto sm:left-4 z-50 sm:max-w-sm rounded-2xl bg-white/95 dark:bg-[#1a1528]/95 backdrop-blur-xl text-zinc-900 dark:text-zinc-100 border border-purple-200/70 dark:border-purple-400/25 shadow-xl p-3.5 flex items-center gap-3">
          <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <p className="flex-1 text-xs sm:text-sm leading-snug">{authNotice}</p>
          <button
            type="button"
            onClick={() => setAuthNotice(null)}
            aria-label={t.dismissNotice}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <OfflineIndicator lang={lang} />
      </div>
    </div>
  );
}
