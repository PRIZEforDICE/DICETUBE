import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { rankVideosByQuery } from './utils/searchAlgorithm';

const PAGE_BATCH_SIZE = 48;

type SortMode = 'newest' | 'oldest' | 'popular';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [channel, setChannel] = useState<Channel>(INITIAL_DICE_CHANNEL);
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

  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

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

  const channelsMap = useMemo(() => ({ [channel.id]: channel }), [channel]);

  const watchingVideo = useMemo(
    () => videos.find((v) => v.id === watchingVideoId) ?? null,
    [videos, watchingVideoId]
  );

  const likedIds = useMemo(
    () => Object.keys(likeMap).filter((id) => likeMap[id] === 'liked'),
    [likeMap]
  );

  const handleOpenVideo = useCallback((video: VideoItem) => {
    setWatchingVideoId(video.id);
    setNewVideoNotice(null);
    setHistoryIds((prev) => [video.id, ...prev.filter((id) => id !== video.id)]);
    window.scrollTo(0, 0);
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
    setLikeMap((prev) => {
      const current = prev[videoId];
      if (current === 'liked') {
        const next = { ...prev };
        delete next[videoId];
        return next;
      }
      return { ...prev, [videoId]: 'liked' };
    });
  };

  const handleToggleDislike = (videoId: string) => {
    setLikeMap((prev) => {
      const current = prev[videoId];
      if (current === 'disliked') {
        const next = { ...prev };
        delete next[videoId];
        return next;
      }
      return { ...prev, [videoId]: 'disliked' };
    });
  };

  const handleToggleWatchLater = (videoId: string) => {
    setWatchLaterIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [videoId, ...prev]
    );
  };

  const handleAddComment = (videoId: string, text: string) => {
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

  const displayedVideos = useMemo(
    () => filteredVideos.slice(0, visibleLimit),
    [filteredVideos, visibleLimit]
  );

  // Auto-load next batch on scroll
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || visibleLimit >= filteredVideos.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleLimit((prev) => Math.min(filteredVideos.length, prev + PAGE_BATCH_SIZE));
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visibleLimit, filteredVideos.length]);

  const renderSectionHeader = () => {
    if (activeSection === 'videos') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Film className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            วิดีโอทั้งหมด ({filteredVideos.length.toLocaleString()})
          </h1>
        </div>
      );
    }

    if (activeSection === 'shorts') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            Shorts ทั้งหมด ({filteredVideos.length.toLocaleString()})
          </h1>
        </div>
      );
    }

    if (activeSection === 'live') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Radio className="w-5 h-5 text-[#FF0033]" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white tabular-nums">
            ไลฟ์สดที่ผ่านมา ({filteredVideos.length.toLocaleString()})
          </h1>
        </div>
      );
    }

    if (activeSection === 'history') {
      return (
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <HistoryIcon className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
              ประวัติการเข้าชม
            </h1>
          </div>
          {historyIds.length > 0 && (
            <button
              type="button"
              onClick={() => setHistoryIds([])}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ล้างประวัติทั้งหมด</span>
            </button>
          )}
        </div>
      );
    }

    if (activeSection === 'watch-later') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">ดูภายหลัง</h1>
        </div>
      );
    }

    if (activeSection === 'liked') {
      return (
        <div className="mb-5 flex items-center gap-2.5">
          <ThumbsUp className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
          <h1 className="text-xl font-bold text-zinc-900 dark:text-white">วิดีโอที่ชอบ</h1>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0F0F0F] text-zinc-900 dark:text-[#F1F1F1]">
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
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {/* Real-time new video toast banner */}
      {newVideoNotice && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl bg-zinc-900 dark:bg-zinc-800 text-white border border-white/15 shadow-2xl p-3.5 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-[#FF4E45]">
              มีคลิปใหม่จาก {DICE_YOUTUBE_HANDLE}
            </div>
            <p className="mt-0.5 text-sm font-medium line-clamp-1">{newVideoNotice.title}</p>
          </div>
          <button
            type="button"
            onClick={() => handleOpenVideo(newVideoNotice)}
            className="px-3 py-1.5 rounded-full bg-[#FF0033] hover:bg-red-700 text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
          >
            ดูเลย
          </button>
          <button
            type="button"
            onClick={() => setNewVideoNotice(null)}
            aria-label="ปิดการแจ้งเตือน"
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
            />
          ) : activeSection === 'terms' ? (
            <TermsOfServiceView onBackHome={handleGoHome} />
          ) : (
            <div className="px-4 sm:px-6 pb-14">
              {/* Official Channel Header on Home */}
              {activeSection === 'home' && !searchQuery.trim() && (
                <div className="pt-5 pb-4 mb-2 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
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
                        {channel.handle}
                        {videos.length > 0 && (
                          <>
                            {' · '}รวมสื่อทั้งหมด {videos.length.toLocaleString()} รายการ (วิดีโอ{' '}
                            {archiveStats.videosCount.toLocaleString()} · Shorts{' '}
                            {archiveStats.shortsCount.toLocaleString()} · ไลฟ์สด{' '}
                            {archiveStats.liveCount.toLocaleString()})
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`https://www.youtube.com/channel/${DICE_YOUTUBE_CHANNEL_ID}?sub_confirmation=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-4 rounded-full bg-[#FF0033] hover:bg-red-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>ติดตามบน YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Sticky Category & Sort Bar */}
              {(activeSection === 'home' ||
                activeSection === 'videos' ||
                activeSection === 'shorts' ||
                activeSection === 'live') && (
                <div className="sticky top-14 z-30 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-white/95 dark:bg-[#0F0F0F]/95 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
                  {activeSection === 'home' ? (
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                      {CATEGORIES.map((category) => {
                        const active = activeCategory === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            onClick={() => setActiveCategory(category)}
                            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              active
                                ? 'bg-zinc-900 text-white dark:bg-[#F1F1F1] dark:text-zinc-900'
                                : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-[#272727] dark:text-[#F1F1F1] dark:hover:bg-[#3F3F3F]'
                            }`}
                          >
                            {category}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div />
                  )}

                  {/* Sort buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[
                      { id: 'newest', label: searchQuery.trim() ? 'ตรงที่สุด' : 'ล่าสุด' },
                      { id: 'oldest', label: 'ตั้งแต่คลิปแรก' },
                      { id: 'popular', label: 'ยอดนิยม' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortMode(opt.id as SortMode)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          sortMode === opt.id
                            ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                            : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={activeSection === 'home' ? 'pt-3' : 'pt-6'}>
                {searchQuery.trim() && (
                  <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400 tabular-nums">
                    ผลการค้นหาสำหรับ <span className="font-semibold text-zinc-900 dark:text-white">“{searchQuery}”</span> · พบ {filteredVideos.length.toLocaleString()} รายการ
                  </p>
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
                      <span>ลองใหม่</span>
                    </button>
                  </div>
                )}

                {isLoading ? (
                  <div>
                    <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
                      กำลังรวบรวมสื่อทั้งหมดของช่อง @dice.sonray ตั้งแต่คลิปแรกจนถึงปัจจุบัน...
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
                ) : displayedVideos.length === 0 ? (
                  <div className="py-20 text-center">
                    <p className="text-base font-semibold text-zinc-800 dark:text-zinc-200">
                      ไม่พบวิดีโอที่ตรงกับคำค้นหา
                    </p>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      ลองเปลี่ยนคำค้นหา (เช่น สอนที, รอซิส, Otto, APO, MV, Fancon) หรือดูสื่อทั้งหมดของช่อง @dice.sonray
                    </p>
                    <button
                      type="button"
                      onClick={handleGoHome}
                      className="mt-4 px-5 py-2 rounded-full text-sm font-semibold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:opacity-90 cursor-pointer"
                    >
                      ดูสื่อทั้งหมด
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                      {displayedVideos.map((video) => (
                        <VideoCard
                          key={video.id}
                          video={video}
                          channel={channel}
                          onSelect={handleOpenVideo}
                          onSelectChannel={() => handleGoHome()}
                          isSavedWatchLater={watchLaterIds.includes(video.id)}
                          onToggleWatchLater={handleToggleWatchLater}
                        />
                      ))}
                    </div>

                    {visibleLimit < filteredVideos.length && (
                      <div ref={loadMoreRef} className="mt-10 flex flex-col items-center gap-3">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                          แสดง {displayedVideos.length.toLocaleString()} จาก{' '}
                          {filteredVideos.length.toLocaleString()} รายการ
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleLimit((prev) =>
                              Math.min(filteredVideos.length, prev + PAGE_BATCH_SIZE)
                            )
                          }
                          className="px-6 py-2.5 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-sm font-semibold transition-colors cursor-pointer"
                        >
                          โหลดเพิ่มเติม
                        </button>
                      </div>
                    )}
                  </>
                )}

                <footer className="mt-12 pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>DICETUBE · ศูนย์รวมสื่อทางการ {DICE_YOUTUBE_HANDLE}</span>
                  <div className="flex items-center gap-4">
                    <a
                      href="https://prizefordice.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-4"
                    >
                      กลับสู่เว็บไซต์ (prizefordice.com)
                    </a>
                    <button
                      type="button"
                      onClick={() => handleSelectSection('terms')}
                      className="hover:text-zinc-900 dark:hover:text-zinc-200 underline underline-offset-4 cursor-pointer"
                    >
                      ข้อกำหนดการใช้งาน (Terms of Service)
                    </button>
                  </div>
                </footer>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
