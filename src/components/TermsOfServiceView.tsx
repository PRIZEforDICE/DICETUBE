import React from 'react';
import {
  ShieldCheck,
  ArrowLeft,
  ExternalLink,
  Copyright,
  PlayCircle,
  Lock,
  Ban,
  RefreshCw,
} from 'lucide-react';
import { DICE_YOUTUBE_CHANNEL_ID, DICE_YOUTUBE_HANDLE } from '../data/mockCatalog';
import { getUiText, Language } from '../i18n/translations';

interface TermsOfServiceViewProps {
  onBackHome: () => void;
  lang?: Language;
}

const SECTION_ICONS = [
  <ShieldCheck key="1" className="w-5 h-5 text-[#FF0033]" />,
  <Copyright key="2" className="w-5 h-5 text-[#FF0033]" />,
  <PlayCircle key="3" className="w-5 h-5 text-[#FF0033]" />,
  <Ban key="4" className="w-5 h-5 text-[#FF0033]" />,
  <Lock key="5" className="w-5 h-5 text-[#FF0033]" />,
  <RefreshCw key="6" className="w-5 h-5 text-[#FF0033]" />,
];

export const TermsOfServiceView: React.FC<TermsOfServiceViewProps> = ({
  onBackHome,
  lang = 'th',
}) => {
  const t = getUiText(lang);
  const sections = t.tosSections(DICE_YOUTUBE_HANDLE);

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 pb-24 md:pb-16">
      <div className="flex flex-wrap items-center gap-2.5 mb-5 sm:mb-6">
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/50 dark:border-white/10 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.tosBackHome}</span>
        </button>
        <a
          href="https://prizefordice.com"
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white/55 hover:bg-white/85 dark:bg-white/5 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/60 dark:border-white/15 transition-colors"
        >
          <span>{t.tosBackWebsite}</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
        </a>
      </div>

      <div className="rounded-2xl border border-purple-200/60 dark:border-white/10 bg-white/65 dark:bg-white/[0.06] backdrop-blur-xl p-4 sm:p-8 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF0033]">
              DICETUBE · {DICE_YOUTUBE_HANDLE} · @tadalabels
            </p>
            <h1 className="mt-1 text-xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {t.tosTitle}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {t.tosSubtitle(DICE_YOUTUBE_HANDLE)}
            </p>
          </div>
          <a
            href={`https://www.youtube.com/channel/${DICE_YOUTUBE_CHANNEL_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-4 rounded-full bg-[#FF0033] hover:bg-red-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.tosOfficialChannelBtn}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((sec, index) => (
          <section
            key={sec.number}
            className="rounded-2xl border border-purple-200/50 dark:border-white/10 bg-white/60 dark:bg-white/[0.05] backdrop-blur-md p-5 sm:p-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-red-500/10 dark:bg-red-500/15 flex items-center justify-center shrink-0">
                {SECTION_ICONS[index] ?? SECTION_ICONS[0]}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                {sec.number}. {sec.title}
              </h2>
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 pl-1">
              {sec.points.map((point, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="text-zinc-400 dark:text-zinc-500 select-none">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-purple-200/50 dark:border-white/10 bg-white/60 dark:bg-white/[0.05] backdrop-blur-md p-5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
        <span>{t.tosYoutubeNotice}</span>
        <a
          href="https://www.youtube.com/t/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white hover:underline whitespace-nowrap"
        >
          <span>YouTube Terms of Service</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
