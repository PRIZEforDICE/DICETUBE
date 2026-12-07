import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Menu,
  Search,
  X,
  RefreshCw,
  Sun,
  Moon,
  Globe,
  ExternalLink,
  Check,
  LogIn,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { VideoItem } from '../types/video';
import { QUICK_SEARCH_PRESETS, rankVideosByQuery } from '../utils/searchAlgorithm';
import { getUiText, Language, LANGUAGE_OPTIONS, translateCategory } from '../i18n/translations';
import { AppUser } from '../lib/supabaseSync';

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
  lang: Language;
  onChangeLang: (lang: Language) => void;
  authUser: AppUser | null;
  authBusy?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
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
  lang,
  onChangeLang,
  authUser,
  authBusy = false,
  onSignIn,
  onSignOut,
}) => {
  const t = getUiText(lang);
  const currentLangOption = LANGUAGE_OPTIONS.find((o) => o.code === lang) ?? LANGUAGE_OPTIONS[0];
  const [focused, setFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktopSearch = wrapperRef.current?.contains(target);
      const inMobileSearch = mobileSearchRef.current?.contains(target);
      if (!inDesktopSearch && !inMobileSearch) {
        setFocused(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(target)) {
        setLangMenuOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setAccountMenuOpen(false);
        setFocused(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      const id = window.setTimeout(() => mobileInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [mobileSearchOpen]);

  const rankedSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return rankVideosByQuery(videos, searchQuery).slice(0, 6);
  }, [videos, searchQuery]);

  const renderSuggestionsDropdown = (isMobileOverlay: boolean) => {
    const positioningClass = isMobileOverlay
      ? 'fixed inset-x-3 top-14 mt-1.5'
      : 'absolute left-0 right-12 mt-1.5';

    if (focused && !searchQuery.trim()) {
      return (
        <div
          className={`${positioningClass} rounded-xl bg-white/95 dark:bg-[#1a1528]/95 backdrop-blur-xl border border-purple-200/60 dark:border-white/15 shadow-xl p-3 z-50 max-h-[65dvh] overflow-y-auto`}
        >
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
            {t.trySearchTitle}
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
                  setMobileSearchOpen(false);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-100 transition-colors cursor-pointer"
              >
                {t.presetLabels[preset.query] ?? (lang === 'th' ? preset.label : preset.labelEn)}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (focused && searchQuery.trim().length > 0 && rankedSuggestions.length > 0) {
      return (
        <div
          className={`${positioningClass} rounded-xl bg-white/95 dark:bg-[#1a1528]/95 backdrop-blur-xl border border-purple-200/60 dark:border-white/15 shadow-xl py-1.5 z-50 overflow-y-auto max-h-[65dvh]`}
        >
          {rankedSuggestions.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => {
                onSearchChange(video.title);
                onSelectSuggestedVideo(video);
                setFocused(false);
                setMobileSearchOpen(false);
              }}
              className="w-full px-3.5 sm:px-4 py-2.5 text-left text-sm text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">{video.title}</span>
              </span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
                {translateCategory(video.category, lang)}
              </span>
            </button>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] min-h-[calc(3.5rem+env(safe-area-inset-top))] bg-white/70 dark:bg-[#141020]/75 backdrop-blur-xl border-b border-purple-200/50 dark:border-white/10 pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:px-4 flex items-center justify-between gap-2 sm:gap-5">
      {/* Expanded Mobile Search Mode (< sm) */}
      {mobileSearchOpen ? (
        <div ref={mobileSearchRef} className="flex sm:hidden items-center gap-1.5 w-full relative">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(false);
              setFocused(false);
            }}
            aria-label={t.close}
            className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchQuery);
              setFocused(false);
              setMobileSearchOpen(false);
            }}
            className="flex items-center flex-1 min-w-0"
          >
            <div className="flex items-center flex-1 min-w-0 h-10 rounded-l-full border border-purple-500 dark:border-purple-400 bg-white/90 dark:bg-[#1a1528]/90 backdrop-blur-md pl-3.5 pr-1.5">
              <input
                ref={mobileInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setFocused(true)}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchVideosAria}
                className="w-full min-w-0 bg-transparent text-base sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={t.clearSearchAria}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              aria-label={t.searchSubmitAria}
              className="h-10 px-4 rounded-r-full border border-l-0 border-purple-500 dark:border-purple-400 bg-purple-50/80 dark:bg-white/10 text-zinc-800 dark:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {renderSuggestionsDropdown(true)}
        </div>
      ) : (
        <>
          {/* Zone 1: Menu toggle + DICETUBE uploaded logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={t.toggleSidebar}
              className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={onGoHome}
              aria-label={t.homeAria}
              className="flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 rounded-md"
            >
              {!logoFailed ? (
                <div className="w-[104px] sm:w-[136px] h-8 overflow-hidden flex items-center justify-center">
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
                <span className="text-[18px] sm:text-[19px] font-bold tracking-tight text-zinc-900 dark:text-white">
                  DICETUBE
                </span>
              )}
            </button>
          </div>

          {/* Zone 2: Smart Search input bar (Tablet & Desktop >= sm) */}
          <div ref={wrapperRef} className="hidden sm:block relative flex-1 max-w-xl min-w-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit(searchQuery);
                setFocused(false);
              }}
              className="flex items-center w-full"
            >
              <div
                className={`flex items-center flex-1 min-w-0 h-10 rounded-l-full border transition-colors pl-4 pr-2 backdrop-blur-md ${
                  focused
                    ? 'border-purple-500 dark:border-purple-400 bg-white/85 dark:bg-[#1a1528]/85'
                    : 'border-purple-200/70 dark:border-white/15 bg-white/60 dark:bg-white/5'
                }`}
              >
                <Search className="w-4 h-4 text-zinc-400 mr-2.5 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setFocused(true)}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchVideosAria}
                  className="w-full min-w-0 bg-transparent text-base sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label={t.clearSearchAria}
                    className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                aria-label={t.searchSubmitAria}
                className="h-10 px-4 sm:px-5 rounded-r-full border border-l-0 border-purple-200/70 dark:border-white/15 bg-white/75 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {renderSuggestionsDropdown(false)}
          </div>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Mobile Search Trigger (< sm) */}
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(true);
                setFocused(true);
              }}
              aria-label={t.searchSubmitAria}
              className="sm:hidden w-10 h-10 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <a
              href="https://prizefordice.com"
              target="_blank"
              rel="noopener noreferrer"
              title={t.backToWebsiteTitle}
              aria-label={t.backToWebsiteTitle}
              className="hidden md:inline-flex h-9 px-3 lg:px-3.5 rounded-full border border-purple-200/70 dark:border-white/15 bg-white/65 hover:bg-white/90 dark:bg-white/5 dark:hover:bg-white/15 backdrop-blur-md text-zinc-800 dark:text-zinc-100 text-sm font-medium items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{t.backToWebsiteShort}</span>
            </a>

            <button
              type="button"
              onClick={onRefreshSync}
              disabled={isRefreshing}
              title={t.syncVideosTitle}
              aria-label={t.syncVideosTitle}
              className="w-10 h-10 sm:w-auto sm:h-9 sm:px-3.5 rounded-full border border-purple-200/60 dark:border-white/10 bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md text-zinc-900 dark:text-zinc-100 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 text-[#FF0033] ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isRefreshing ? t.syncing : t.sync}</span>
            </button>

            {/* Globe Language Selector (8 languages) */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((o) => !o)}
                aria-label={t.selectLanguage}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                title={currentLangOption.label}
                className={`w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  langMenuOpen
                    ? 'bg-purple-100 dark:bg-purple-500/25 text-purple-700 dark:text-purple-200'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Globe className="w-4.5 h-4.5" />
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t.selectLanguage}
                  className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] max-h-[75dvh] overflow-y-auto rounded-2xl bg-white/95 dark:bg-[#1a1528]/95 backdrop-blur-xl border border-purple-200/70 dark:border-white/15 shadow-2xl p-2 z-50"
                >
                  <div className="px-3 pt-1 pb-2 text-xs font-medium text-zinc-400 dark:text-zinc-400">
                    {t.selectLanguage}
                  </div>
                  <div className="space-y-0.5">
                    {LANGUAGE_OPTIONS.map((option) => {
                      const selected = lang === option.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onChangeLang(option.code);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full px-3.5 py-2.5 rounded-full text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            selected
                              ? 'bg-gradient-to-r from-[#6C5CE7] to-[#7D66FF] text-white font-semibold shadow-sm'
                              : 'text-zinc-800 dark:text-zinc-100 hover:bg-purple-50 dark:hover:bg-white/10 font-medium'
                          }`}
                        >
                          <span className="truncate">{option.label}</span>
                          {selected && <Check className="w-4 h-4 text-white shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? t.switchToLightMode : t.switchToDarkMode}
              title={theme === 'dark' ? t.lightMode : t.darkMode}
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Google Auth Sign-In / Account Menu */}
            {authUser ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-label={t.accountMenu}
                  title={authUser.displayName || t.signedIn}
                  className="w-10 h-10 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-purple-300/70 dark:border-purple-400/35 bg-purple-600 text-white text-xs font-semibold flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-purple-400/50 transition-all"
                >
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={authUser.displayName || 'User'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{(authUser.displayName || 'D').slice(0, 1).toUpperCase()}</span>
                  )}
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-52 max-w-[calc(100vw-1.5rem)] rounded-xl bg-white/95 dark:bg-[#1a1528]/95 backdrop-blur-xl border border-purple-200/60 dark:border-white/15 shadow-lg py-2 z-50">
                    <div className="px-3.5 pb-2 border-b border-purple-200/40 dark:border-white/10">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                        {authUser.displayName || t.memberTitle}
                      </p>
                      <p className="text-[11px] text-purple-600 dark:text-purple-400 mt-0.5">
                        {t.cloudSyncEnabled}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full mt-1 px-3.5 py-2.5 text-left text-sm flex items-center gap-2 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                      <span>{t.signOut}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                title={t.signInTitle}
                aria-label={t.signInTitle}
                className="w-10 h-10 sm:w-auto sm:h-9 sm:px-3 rounded-full border border-purple-300/70 dark:border-purple-400/30 bg-white/75 hover:bg-white/95 dark:bg-purple-500/20 dark:hover:bg-purple-500/30 backdrop-blur-md text-purple-800 dark:text-purple-200 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.signIn}</span>
              </button>
            )}
          </div>
        </>
      )}
    </header>
  );
};

