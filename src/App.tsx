import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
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
import { rankVideosByQuery } from './utils/searchAlgorithm';
import { Language, translateCategory } from './i18n/translations';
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

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('dicetube_lang');
      return saved === 'en' ? 'en' : 'th';
    } catch {
      return 'th';
    }
  });
  const isEn = lang === 'en';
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
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [watchingVideoId, setWatchingVideoId] = useState<string | null>(null);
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
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice(
          langRef.current === 'en'
            ? 'Sign-in window was closed. Click "Sign in" whenever you are ready.'
            : 'ปิดหน้าต่างเข้าสู่ระบบแล้ว สามารถกด "เข้าสู่ระบบ" ใหม่อีกครั้งได้ทุกเมื่อ'
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice(
          langRef.current === 'en'
            ? 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
            : 'เบราว์เซอร์บล็อกหน้าต่างเข้าสู่ระบบ กรุณาอนุญาตป๊อปอัปสำหรับเว็บไซต์นี้แล้วลองใหม่อีกครั้ง'
        );
      } else {
        setAuthNotice(
          langRef.current === 'en'
            ? 'Could not complete Google Sign-In. Please try again.'
            : 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'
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
        setFetchError(data.error || 'ไม่สามารถซิงค์ข้อมูลช่อง @dice.sonray ได้');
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
      setFetchError('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์เพื่อดึงข้อมูลจาก YouTube ได้');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDiceChannel(true, false);
  }, [fetchDiceChannel]);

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

  const handleOpenVideo = useCallback(
    (video: VideoItem) => {
      setWatchingVideoId(video.id);
      setNewVideoNotice(null);
      setHistoryIds((prev) => [video.id, ...prev.filter((id) => id !== video.id)]);
      window.scrollTo(0, 0);
      persistLibraryPatch(video.id, { watchedAtMs: Date.now() });
    },
    [persistLibraryPatch]
  );

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleGoHome = () => {
    setWatchingVideoId(null);
    setActiveSection('home');
    setActiveCategory('ทั้งหมด');
    setSearchQuery('');
    setTheaterMode(false);
    window.scrollTo(0, 0);
  };

  const handleSelectSection = (section: NavSection) => {
    setWatchingVideoId(null);
    setActiveSection(section);
    setTheaterMode(false);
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
                  author: 'คุณ',
                  authorInitials: 'คุณ',
                  authorColor: '#FF0033',
                  timeAgo: 'เมื่อสักครู่',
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
    if (activeSection === 'videos') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Film className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {isEn
              ? `All Videos (${filteredVideos.length.toLocaleString()})`
              : `วิดีโอทั้งหมด (${filteredVideos.length.toLocaleString()})`}
          </h1>
        </div>
      );
    }

    if (activeSection === 'shorts') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {isEn
              ? `All Shorts (${filteredVideos.length.toLocaleString()})`
              : `Shorts ทั้งหมด (${filteredVideos.length.toLocaleString()})`}
          </h1>
        </div>
      );
    }

    if (activeSection === 'live') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Radio className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {isEn
              ? `Past Live Streams (${filteredVideos.length.toLocaleString()})`
              : `ไลฟ์สดที่ผ่านมา (${filteredVideos.length.toLocaleString()})`}
          </h1>
        </div>
      );
    }

    const sessionNotice = authUser ? (
      <div className="mb-5 px-4 py-2.5 rounded-xl bg-purple-50/75 dark:bg-purple-500/10 backdrop-blur-md border border-purple-200/60 dark:border-purple-400/20 flex items-center gap-2.5 text-xs sm:text-sm text-purple-900 dark:text-purple-200">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
        <span>
          {isEn
            ? 'Signed in — Watch History, Watch Later, and Liked Videos are automatically saved to your account.'
            : 'เข้าสู่ระบบแล้ว — ประวัติการรับชม ดูภายหลัง และวิดีโอที่ชอบจะถูกบันทึกไว้ในบัญชีของคุณอัตโนมัติ'}
        </span>
      </div>
    ) : (
      <div className="mb-5 px-4 py-2.5 rounded-xl bg-white/60 dark:bg-white/[0.05] backdrop-blur-md border border-purple-200/50 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
        <div className="flex items-center gap-2.5 min-w-0">
          <Info className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
          <span>
            {isEn
              ? 'Watch History, Watch Later, and Liked Videos are not saved whenever you leave the website. We apologize for the inconvenience.'
              : 'ประวัติการรับชม ดูภายหลัง วิดีโอที่ชอบ จะไม่ถูกบันทึกทุกครั้งที่ออกจากเว็บไซต์ ขออภัยในความไม่สะดวก'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSignIn}
          disabled={authBusy}
          className="px-3.5 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {isEn ? 'Sign in with Google to save' : 'เข้าสู่ระบบเพื่อบันทึกถาวร'}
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
                {isEn ? 'Watch History' : 'ประวัติการเข้าชม'}
              </h1>
            </div>
            {historyIds.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Clear all history' : 'ล้างประวัติทั้งหมด'}</span>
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
              {isEn ? 'Watch Later' : 'ดูภายหลัง'}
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
              {isEn ? 'Liked Videos' : 'วิดีโอที่ชอบ'}
            </h1>
          </div>
          {sessionNotice}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen relative text-zinc-900 dark:text-[#F1F1F1]">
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
        <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl bg-zinc-900 dark:bg-zinc-800 text-white border border-white/15 shadow-2xl p-3.5 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-[#FF4E45]">
              {isEn
                ? `New upload from ${DICE_YOUTUBE_HANDLE}`
                : `มีคลิปใหม่จาก ${DICE_YOUTUBE_HANDLE}`}
            </div>
            <p className="mt-0.5 text-sm font-medium line-clamp-1">{newVideoNotice.title}</p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenVideo(newVideoNotice)}
            className="px-3 py-1.5 rounded-full bg-[#FF0033] hover:bg-red-700 text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            {isEn ? 'Watch' : 'ดูเลย'}
          </button>
          <button
            type="button"
            onClick={() => setNewVideoNotice(null)}
            aria-label={isEn ? 'Dismiss notification' : 'ปิดการแจ้งเตือน'}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 cursor-pointer shrink-0"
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
            <div className="px-4 sm:px-6 pb-14">
              {/* Official Channel Header on Home */}
              {activeSection === 'home' && !searchQuery.trim() && (
                <div className="mt-4 px-4 sm:px-5 py-4 mb-2 rounded-2xl bg-white/55 dark:bg-white/[0.04] backdrop-blur-md border border-purple-200/50 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <ChannelAvatar channel={channel} size="lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white truncate">
                          {channel.name}
                        </h1>
                        <CheckCircle2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 tabular-nums">
                        {channel.handle} & @tadalabels (DICE)
                        {videos.length > 0 &&
                          (isEn ? (
                            <>
                              {' · '}
                              {videos.length.toLocaleString()} total items (Videos{' '}
                              {archiveStats.videosCount.toLocaleString()} · Shorts{' '}
                              {archiveStats.shortsCount.toLocaleString()} · Live{' '}
                              {archiveStats.liveCount.toLocaleString()})
                            </>
                          ) : (
                            <>
                              {' · '}รวมสื่อทั้งหมด {videos.length.toLocaleString()} รายการ (วิดีโอ{' '}
                              {archiveStats.videosCount.toLocaleString()} · Shorts{' '}
                              {archiveStats.shortsCount.toLocaleString()} · ไลฟ์สด{' '}
                              {archiveStats.liveCount.toLocaleString()})
                            </>
                          ))}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`https://www.youtube.com/channel/${DICE_YOUTUBE_CHANNEL_ID}?sub_confirmation=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-4 rounded-full bg-[#FF0033] hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{isEn ? 'Subscribe on YouTube' : 'ติดตามบน YouTube'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Sticky Category & Sort Bar */}
              {(activeSection === 'home' ||
                activeSection === 'videos' ||
                activeSection === 'shorts' ||
                activeSection === 'live') && (
                <div className="sticky top-14 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-white/55 dark:bg-[#141020]/65 backdrop-blur-xl border-b border-purple-200/35 dark:border-white/[0.06] flex items-center justify-between gap-2.5 flex-nowrap">
                  {activeSection === 'home' ? (
                    <div className="relative flex-1 min-w-0 flex items-center">
                      {canScrollLeft && (
                        <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center pr-3">
                          <button
                            type="button"
                            onClick={() => {
                              categoryScrollRef.current?.scrollBy({ left: -260, behavior: 'smooth' });
                            }}
                            aria-label={isEn ? 'Scroll categories left' : 'เลื่อนเมนูไปทางซ้าย'}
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
                            aria-label={isEn ? 'Scroll categories right' : 'เลื่อนเมนูไปทางขวา'}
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

                  {/* Combined Sort Dropdown: ล่าสุด · ยอดนิยม · เก่าสุด */}
                  {(() => {
                    const sortOptions: { id: SortMode; label: string }[] = [
                      { id: 'newest', label: isEn ? 'Latest' : 'ล่าสุด' },
                      { id: 'popular', label: isEn ? 'Popular' : 'ยอดนิยม' },
                      { id: 'oldest', label: isEn ? 'Oldest' : 'เก่าสุด' },
                    ];
                    const currentSortLabel =
                      sortOptions.find((o) => o.id === sortMode)?.label ??
                      (isEn ? 'Latest' : 'ล่าสุด');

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
                            aria-label={isEn ? 'Sort videos' : 'เรียงลำดับวิดีโอ'}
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
                      {isEn ? (
                        <>
                          Search results for{' '}
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            “{searchQuery}”
                          </span>{' '}
                          ·{' '}
                          {activeSection === 'home'
                            ? `${homeRegularTotal.toLocaleString()} videos${
                                separatedShorts.length > 0
                                  ? ` · ${separatedShorts.length.toLocaleString()} Shorts (shown separately)`
                                  : ''
                              }`
                            : `${filteredVideos.length.toLocaleString()} items found`}
                        </>
                      ) : (
                        <>
                          ผลการค้นหาสำหรับ{' '}
                          <span className="font-semibold text-zinc-900 dark:text-white">
                            “{searchQuery}”
                          </span>{' '}
                          ·{' '}
                          {activeSection === 'home'
                            ? `วิดีโอและไลฟ์สด ${homeRegularTotal.toLocaleString()} รายการ${
                                separatedShorts.length > 0
                                  ? ` · Shorts แยกต่างหาก ${separatedShorts.length.toLocaleString()} รายการ`
                                  : ''
                              }`
                            : `พบ ${filteredVideos.length.toLocaleString()} รายการ`}
                        </>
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
                      <span>{isEn ? 'Retry' : 'ลองใหม่'}</span>
                    </button>
                  </div>
                )}

                {isLoading ? (
                  <div>
                    <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                      {isEn
                        ? 'Syncing full media archive from @dice.sonray since debut...'
                        : 'กำลังรวบรวมสื่อทั้งหมดของช่อง @dice.sonray ตั้งแต่คลิปแรกจนถึงปัจจุบัน...'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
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
                ) : displayedVideos.length === 0 && separatedShorts.length === 0 ? (
                  <div className="py-20 text-center">
                    <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
                      {isEn ? 'No matching videos found' : 'ไม่พบวิดีโอที่ตรงกับคำค้นหา'}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      {isEn
                        ? 'Try another keyword (e.g., Documentary, Vlog, Mona Lisa, Otto, APO, MV) or browse all @dice.sonray media.'
                        : 'ลองเปลี่ยนคำค้นหา (เช่น สอนที, รอซิส, Otto, APO, MV, Fancon) หรือดูสื่อทั้งหมดของช่อง @dice.sonray'}
                    </p>
                    <button
                      type="button"
                      onClick={handleGoHome}
                      className="mt-4 px-5 py-2 rounded-full text-sm font-semibold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
                    >
                      {isEn ? 'View All Media' : 'ดูสื่อทั้งหมด'}
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Main Grid: Videos / Live (or Shorts when inside Shorts tab) */}
                    {displayedVideos.length > 0 && (
                      <>
                        {activeSection === 'home' && searchQuery.trim() && separatedShorts.length > 0 && (
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2">
                              <Film className="w-5 h-5 text-[#FF0033]" />
                              <h2 className="text-lg font-bold text-zinc-900 dark:text-white tabular-nums">
                                {isEn
                                  ? `Videos & Live (${homeRegularTotal.toLocaleString()})`
                                  : `วิดีโอและไลฟ์สด (${homeRegularTotal.toLocaleString()})`}
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSelectSection('shorts')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Zap className="w-3.5 h-3.5 text-[#FF0033]" />
                              <span>
                                {isEn
                                  ? `Matching Shorts (${separatedShorts.length.toLocaleString()})`
                                  : `ดู Shorts ที่ตรงกัน (${separatedShorts.length.toLocaleString()})`}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        <div
                          className={
                            activeSection === 'shorts'
                              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-6'
                              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8'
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
                                {isEn
                                  ? `Shorts (${separatedShorts.length.toLocaleString()})`
                                  : `คลิป Shorts แยกต่างหาก (${separatedShorts.length.toLocaleString()})`}
                              </h2>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSelectSection('shorts')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/50 dark:border-white/10 text-zinc-900 dark:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>{isEn ? 'View all Shorts' : 'ดู Shorts ทั้งหมด'}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-6">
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
                          {isEn
                            ? `Showing ${displayedVideos.length.toLocaleString()} of ${(activeSection === 'home' ? homeRegularTotal : filteredVideos.length).toLocaleString()} items`
                            : `แสดง ${displayedVideos.length.toLocaleString()} จาก ${(activeSection === 'home' ? homeRegularTotal : filteredVideos.length).toLocaleString()} รายการ`}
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
                          {isEn ? 'Load more' : 'โหลดเพิ่มเติม'}
                        </button>
                      </div>
                    )}
                  </>
                )}

                <footer className="mt-12 pt-5 border-t border-purple-200/50 dark:border-white/10 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span>
                      {isEn
                        ? `DICETUBE · Official archive for ${DICE_YOUTUBE_HANDLE} & @tadalabels (DICE)`
                        : `DICETUBE · ศูนย์รวมสื่อทางการ ${DICE_YOUTUBE_HANDLE} และเฉพาะผลงาน DICE บน @tadalabels`}
                    </span>
                    <div className="flex items-center gap-4">
                      <a
                        href="https://prizefordice.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-4"
                      >
                        {isEn ? 'Back to Website (prizefordice.com)' : 'กลับสู่เว็บไซต์ (prizefordice.com)'}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleSelectSection('terms')}
                        className="hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-4 cursor-pointer"
                      >
                        {isEn ? 'Terms of Service' : 'ข้อกำหนดการใช้งาน (Terms of Service)'}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
                    {isEn
                      ? 'This website is under continuous development. If any error occurs, please contact the developer promptly.'
                      : 'ขณะนี้เว็บไซต์อยู่ในระหว่างการพัฒนาอย่างต่อเนื่อง หากเกิดข้อผิดพลาดกรุณาติดต่อผู้พัฒนาโดยด่วน'}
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
        <div className="fixed bottom-4 left-4 z-50 max-w-sm rounded-2xl bg-white/90 dark:bg-[#1a1528]/95 backdrop-blur-xl text-zinc-900 dark:text-zinc-100 border border-purple-200/70 dark:border-purple-400/25 shadow-xl p-3.5 flex items-center gap-3">
          <Info className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
          <p className="flex-1 text-xs sm:text-sm leading-snug">{authNotice}</p>
          <button
            type="button"
            onClick={() => setAuthNotice(null)}
            aria-label={isEn ? 'Dismiss notice' : 'ปิดการแจ้งเตือน'}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-zinc-200/60 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
