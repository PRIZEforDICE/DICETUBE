import React, { useEffect } from 'react';
import {
  Home,
  Film,
  Zap,
  Radio,
  History,
  Clock,
  ThumbsUp,
  X,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { Channel, NavSection } from '../types/video';
import { ChannelAvatar } from './ChannelAvatar';
import { PWAInstallButton } from './PWAInstallButton';
import { formatNumberForLang, getUiText, Language } from '../i18n/translations';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  channel: Channel;
  lang: Language;
  counts: {
    total: number;
    videos: number;
    shorts: number;
    live: number;
    history: number;
    watchLater: number;
    liked: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  mobileOpen,
  onCloseMobile,
  channel,
  lang,
  counts,
}) => {
  const t = getUiText(lang);
  const getSectionHref = (section: NavSection) => (section === 'home' ? '/' : `/${section}`);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    section: NavSection,
    closeMobile = false
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onSelectSection(section);
    if (closeMobile) onCloseMobile();
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const primaryNav: {
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    { id: 'home', label: t.navAll, icon: <Home className="w-5 h-5" />, count: counts.total },
    { id: 'videos', label: t.navVideos, icon: <Film className="w-5 h-5" />, count: counts.videos },
    { id: 'shorts', label: t.navShorts, icon: <Zap className="w-5 h-5" />, count: counts.shorts },
    { id: 'live', label: t.navLive, icon: <Radio className="w-5 h-5" />, count: counts.live },
  ];

  const libraryNav: {
    id: NavSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'history',
      label: t.navHistory,
      icon: <History className="w-5 h-5" />,
      count: counts.history,
    },
    {
      id: 'watch-later',
      label: t.navWatchLater,
      icon: <Clock className="w-5 h-5" />,
      count: counts.watchLater,
    },
    {
      id: 'liked',
      label: t.navLiked,
      icon: <ThumbsUp className="w-5 h-5" />,
      count: counts.liked,
    },
  ];

  const renderExpandedContent = (isMobile = false) => (
    <div
      className={`flex flex-col h-full py-3 px-2.5 overflow-y-auto ${
        isMobile ? 'pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]' : ''
      }`}
    >
      {isMobile && (
        <div className="flex items-center justify-between px-2 pb-3 mb-2 border-b border-zinc-200 dark:border-zinc-800">
          <div className="w-[122px] h-8 overflow-hidden flex items-center justify-center">
            <img
              src="/assets/aistudio/DICETUBEBK-Photoroom_63650f97.png"
              alt="DICETUBE"
              referrerPolicy="no-referrer"
              className="block dark:hidden w-full h-auto max-w-none select-none"
            />
            <img
              src="/assets/aistudio/DICETUBEWT-Photoroom_c644f3c9.png"
              alt="DICETUBE"
              referrerPolicy="no-referrer"
              className="hidden dark:block w-full h-auto max-w-none select-none"
            />
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={t.closeMenu}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Primary */}
      <div className="space-y-0.5">
        {primaryNav.map((item) => {
          const active = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={getSectionHref(item.id)}
              onClick={(e) => handleNavClick(e, item.id, isMobile)}
              className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-zinc-100 dark:bg-zinc-800/90 font-semibold text-zinc-900 dark:text-white'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 font-normal'
              }`}
            >
              <span className="flex items-center gap-4 min-w-0">
                <span className={active ? 'text-zinc-900 dark:text-white' : ''}>{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                  {formatNumberForLang(item.count, lang)}
                </span>
              )}
            </a>
          );
        })}
      </div>

      <div className="my-3 border-t border-zinc-200 dark:border-zinc-800" />

      {/* Library */}
      <div className="px-3 pb-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        {t.yourLibrary}
      </div>
      <div className="space-y-0.5">
        {libraryNav.map((item) => {
          const active = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={getSectionHref(item.id)}
              onClick={(e) => handleNavClick(e, item.id, isMobile)}
              className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-zinc-100 dark:bg-zinc-800/90 font-semibold text-zinc-900 dark:text-white'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 font-normal'
              }`}
            >
              <span className="flex items-center gap-4 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                  {item.count}
                </span>
              )}
            </a>
          );
        })}
      </div>

      <div className="my-3 border-t border-zinc-200 dark:border-zinc-800" />

      {/* Official Channel */}
      <div className="px-3 pb-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        {t.officialChannel}
      </div>
      <div className="px-2 py-2 rounded-xl bg-white/55 dark:bg-white/[0.05] backdrop-blur-md border border-purple-200/50 dark:border-white/10">
        <div className="flex items-center gap-2.5 px-1">
          <ChannelAvatar channel={channel} size="md" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-zinc-900 dark:text-white truncate">
              {channel.name}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {channel.handle}
            </div>
          </div>
        </div>

        {channel.youtubeChannelId && (
          <a
            href={`https://www.youtube.com/channel/${channel.youtubeChannelId}?sub_confirmation=1`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full h-9 rounded-lg bg-[#FF0033] hover:bg-red-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>{t.subscribeOnYoutube}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}

        <PWAInstallButton
          lang={lang}
          variant="sidebar"
          onAfterAction={isMobile ? onCloseMobile : undefined}
        />
      </div>

      <div className="mt-auto pt-4 space-y-1">
        <div className="mb-3 border-t border-zinc-200 dark:border-zinc-800" />
        <a
          href="https://prizefordice.com"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white transition-colors"
        >
          <span className="flex items-center gap-3 min-w-0">
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.backToMainWebsite}</span>
          </span>
        </a>
        <a
          href="/terms"
          onClick={(e) => handleNavClick(e, 'terms', isMobile)}
          className={`w-full min-h-[40px] flex items-center gap-3 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
            activeSection === 'terms'
              ? 'bg-zinc-100 dark:bg-zinc-800/90 font-semibold text-zinc-900 dark:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-200'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.termsOfServiceNav}</span>
        </a>
        <p className="px-3 pt-2 text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
          Copyright © 2026 dicetube.prizefordice.com. All Rights Reserved.
        </p>
        <p className="px-3 pt-1 text-[10.5px] leading-relaxed text-zinc-400/90 dark:text-zinc-500/90">
          {t.devNotice}
        </p>
      </div>
    </div>
  );

  const mobileBottomNavItems = [
    ...primaryNav,
    { id: 'history' as NavSection, label: t.navHistory, icon: <History className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={`hidden md:block shrink-0 sticky top-14 h-[calc(100dvh-3.5rem)] bg-white/50 dark:bg-[#141020]/55 backdrop-blur-xl border-r border-purple-200/40 dark:border-white/10 transition-[width] duration-150 ${
          collapsed ? 'w-[72px]' : 'w-[240px]'
        }`}
      >
        {collapsed ? (
          <div className="flex flex-col items-center h-full py-2 px-1 gap-1 overflow-y-auto no-scrollbar">
            {[...primaryNav, libraryNav[0], libraryNav[1]].map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`w-16 py-3.5 rounded-xl flex flex-col items-center justify-center gap-1.5 text-[10px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  {item.icon}
                  <span className="truncate max-w-full px-1">{item.label}</span>
                </a>
              );
            })}
            <a
              href="/terms"
              onClick={(e) => handleNavClick(e, 'terms')}
              className={`mt-auto w-16 py-3 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] transition-colors cursor-pointer ${
                activeSection === 'terms'
                  ? 'bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{t.termsShort}</span>
            </a>
          </div>
        ) : (
          renderExpandedContent(false)
        )}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[84vw] h-dvh bg-white/90 dark:bg-[#141020]/95 backdrop-blur-xl shadow-2xl z-10">
            {renderExpandedContent(true)}
          </aside>
        </div>
      )}

      {/* Mobile thumb-zone bottom navigation bar (< md, hidden on ultra-short landscape phones) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden [@media(max-height:480px)]:hidden fixed bottom-0 inset-x-0 z-40 bg-white/85 dark:bg-[#141020]/90 backdrop-blur-xl border-t border-purple-200/50 dark:border-white/10 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-12 px-1">
          {mobileBottomNavItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={getSectionHref(item.id)}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 text-[10px] leading-none transition-colors cursor-pointer ${
                  active
                    ? 'text-[#FF0033] dark:text-[#FF4E45] font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
};
