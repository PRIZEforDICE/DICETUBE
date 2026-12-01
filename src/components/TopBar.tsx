import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Menu, Search, X, RefreshCw, Sun, Moon, Globe } from 'lucide-react';
import { VideoItem } from '../types/video';
import { QUICK_SEARCH_PRESETS, rankVideosByQuery } from '../utils/searchAlgorithm';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  videos: VideoItem[];
  onSelectSuggestedVideo: (video: VideoItem) => void;
  onToggleSidebar: () => void;
  onGoHome: () => void;
  onRefreshSync: () => void;
  isRefreshing: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  videos,
  onSelectSuggestedVideo,
  onToggleSidebar,
  onGoHome,
  onRefreshSync,
  isRefreshing,
  theme,
  onToggleTheme,
}) => {
  const [focused, setFocused] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const rankedSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return rankVideosByQuery(videos, searchQuery).slice(0, 6);
  }, [videos, searchQuery]);

  return (
    <header className="sticky top-0 z-40 h-14 bg-white/95 dark:bg-[#0F0F0F]/95 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 px-3 sm:px-4 flex items-center justify-between gap-4 sm:gap-8">
      {/* Zone 1: Menu toggle + DICETUBE uploaded logo */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="สลับแถบเมนูด้านข้าง"
          className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onGoHome}
          aria-label="DICETUBE หน้าแรก"
          className="flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 rounded-md"
        >
          {!logoFailed ? (
            <div className="w-[126px] sm:w-[136px] h-8 overflow-hidden flex items-center justify-center">
              <img
                src="/assets/aistudio/DICETUBEBK-Photoroom_63650f97.png"
                alt="DICETUBE"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="block dark:hidden w-full h-auto max-w-none select-none"
              />
              <img
                src="/assets/aistudio/DICETUBEWT-Photoroom_c644f3c9.png"
                alt="DICETUBE"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="hidden dark:block w-full h-auto max-w-none select-none"
              />
            </div>
          ) : (
            <span className="text-[19px] font-bold tracking-tight text-zinc-900 dark:text-white">
              DICETUBE
            </span>
          )}
        </button>
      </div>

      {/* Zone 2: Smart Search input bar */}
      <div ref={wrapperRef} className="relative flex-1 max-w-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit(searchQuery);
            setFocused(false);
          }}
          className="flex items-center w-full"
        >
          <div
            className={`flex items-center flex-1 h-10 rounded-l-full border transition-colors pl-4 pr-2 ${
              focused
                ? 'border-blue-600 dark:border-blue-500 bg-white dark:bg-[#121212]'
                : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-[#121212]'
            }`}
          >
            <Search className="w-4 h-4 text-zinc-400 mr-2.5 shrink-0 hidden sm:block" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setFocused(true)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาเพลง เมมเบอร์ VLOG DOCUMENTARY คลิปเก่า..."
              aria-label="ค้นหาวิดีโอ"
              className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="ล้างคำค้นหา"
                className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            aria-label="ค้นหา"
            className="h-10 px-4 sm:px-5 rounded-r-full border border-l-0 border-zinc-300 dark:border-zinc-700 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Quick concept presets when focused with empty query, or smart ranked suggestions */}
        {focused && !searchQuery.trim() && (
          <div className="absolute left-0 right-12 mt-1.5 rounded-xl bg-white dark:bg-[#212121] border border-zinc-200 dark:border-zinc-700 shadow-lg p-3 z-50">
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
              ลองค้นหาตามแนวคลิป
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SEARCH_PRESETS.map((preset) => (
                <button
                  key={preset.query}
                  type="button"
                  onClick={() => {
                    onSearchChange(preset.query);
                    onSearchSubmit(preset.query);
                    setFocused(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {focused && searchQuery.trim().length > 0 && rankedSuggestions.length > 0 && (
          <div className="absolute left-0 right-12 mt-1.5 rounded-xl bg-white dark:bg-[#212121] border border-zinc-200 dark:border-zinc-700 shadow-lg py-1.5 z-50 overflow-hidden">
            {rankedSuggestions.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => {
                  onSearchChange(video.title);
                  onSelectSuggestedVideo(video);
                  setFocused(false);
                }}
                className="w-full px-4 py-2 text-left text-sm text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span className="truncate">{video.title}</span>
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
                  {video.category}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Zone 3: Actions (Back to prizefordice.com + Refresh YouTube sync + Theme Toggle) */}
      <div className="flex items-center gap-2 shrink-0">
        <a
          href="https://prizefordice.com"
          target="_blank"
          rel="noopener noreferrer"
          title="กลับสู่เว็บไซต์ prizefordice.com"
          aria-label="กลับสู่เว็บไซต์ prizefordice.com"
          className="h-9 px-3 sm:px-3.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">กลับสู่เว็บไซต์</span>
        </a>

        <button
          type="button"
          onClick={onRefreshSync}
          disabled={isRefreshing}
          className="h-9 px-3.5 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 text-[#FF0033] ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isRefreshing ? 'กำลังซิงค์...' : 'อัปเดตคลิป'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
          title={theme === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด'}
          className="w-9 h-9 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>
      </div>
    </header>
  );
};
