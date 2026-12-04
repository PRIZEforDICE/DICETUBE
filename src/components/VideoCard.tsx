import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Channel, VideoItem } from '../types/video';
import { VideoThumbnail } from './VideoThumbnail';
import { ChannelAvatar } from './ChannelAvatar';
import { formatViews, getUiText, Language, translatePublishedAgo } from '../i18n/translations';

interface VideoCardProps {
  video: VideoItem;
  channel: Channel;
  onSelect: (video: VideoItem) => void;
  onSelectChannel?: (channelId: string) => void;
  isSavedWatchLater: boolean;
  onToggleWatchLater: (videoId: string) => void;
  layout?: 'grid' | 'horizontal';
  aspectRatio?: '16:9' | '9:16';
  lang?: Language;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  channel,
  onSelect,
  onSelectChannel,
  isSavedWatchLater,
  onToggleWatchLater,
  layout = 'grid',
  aspectRatio = '16:9',
  lang = 'th',
}) => {
  const t = getUiText(lang);
  const viewsDisplay = formatViews(video.viewsCount, lang, video.viewsText);
  const publishedDisplay = translatePublishedAgo(video.publishedAgo, lang);

  if (layout === 'horizontal') {
    return (
      <article
        onClick={() => onSelect(video)}
        className="group flex gap-2.5 cursor-pointer rounded-xl p-1.5 -m-1.5 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/40 transition-colors"
      >
        <div className="w-[136px] sm:w-[168px] shrink-0">
          <VideoThumbnail
            title={video.title}
            thumbnailUrl={video.thumbnailUrl}
            artworkVariant={video.artworkVariant}
            durationLabel={video.durationLabel}
            isSavedWatchLater={isSavedWatchLater}
            onToggleWatchLater={() => onToggleWatchLater(video.id)}
            compact
            lang={lang}
          />
        </div>
        <div className="flex-1 min-w-0 py-0.5">
          <h3 className="text-[13px] sm:text-sm font-semibold leading-snug text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:text-zinc-700 dark:group-hover:text-white">
            {video.title}
          </h3>
          <div className="mt-1 sm:mt-1.5 flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="truncate">{channel.name}</span>
            {channel.verified && (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
            <span className="truncate">{viewsDisplay}</span>
            {publishedDisplay && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{publishedDisplay}</span>
              </>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(video)}
      className="group flex flex-col cursor-pointer rounded-2xl p-1.5 sm:p-2 -m-1.5 sm:-m-2 bg-white/45 hover:bg-white/75 dark:bg-white/[0.03] dark:hover:bg-white/[0.08] backdrop-blur-sm border border-white/60 dark:border-white/[0.07] transition-all"
    >
      <VideoThumbnail
        title={video.title}
        thumbnailUrl={video.thumbnailUrl}
        artworkVariant={video.artworkVariant}
        durationLabel={video.durationLabel}
        aspectRatio={aspectRatio}
        isSavedWatchLater={isSavedWatchLater}
        onToggleWatchLater={() => onToggleWatchLater(video.id)}
        lang={lang}
      />

      <div className="mt-3 flex gap-3 items-start">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectChannel?.(channel.id);
          }}
          className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
          aria-label={t.viewChannel(channel.name)}
        >
          <ChannelAvatar channel={channel} />
        </button>

        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-semibold leading-snug text-zinc-900 dark:text-[#F1F1F1] line-clamp-2">
            {video.title}
          </h3>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectChannel?.(channel.id);
            }}
            className="mt-1 flex items-center gap-1 text-[13px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <span className="truncate">{channel.name}</span>
            {channel.verified && (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
            )}
          </button>

          <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-zinc-600 dark:text-zinc-400 tabular-nums">
            <span className="truncate">{viewsDisplay}</span>
            {publishedDisplay && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{publishedDisplay}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
