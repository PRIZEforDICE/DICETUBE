import React, { useCallback, useEffect, useState } from 'react';
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Bookmark,
  Check,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ListFilter,
  ExternalLink,
} from 'lucide-react';
import { Channel, CommentItem, VideoItem } from '../types/video';
import { formatCompactCount, formatTime } from '../data/mockCatalog';
import {
  formatViews,
  Language,
  translateCategory,
  translatePublishedAgo,
} from '../i18n/translations';
import {
  subscribeCommentLikes,
  subscribeVideoComments,
  toggleVideoCommentLike,
} from '../lib/firestoreSync';
import {
  AppUser,
  fetchSupabaseVideoComments,
  toggleSupabaseCommentLike,
} from '../lib/supabaseSync';
import { VideoPlayer } from './VideoPlayer';
import { ChannelAvatar } from './ChannelAvatar';
import { VideoCard } from './VideoCard';

interface WatchViewProps {
  video: VideoItem;
  channels: Record<string, Channel>;
  allVideos: VideoItem[];
  onSelectVideo: (video: VideoItem) => void;
  onSelectChannel: (channelId: string) => void;
  isSubscribed: boolean;
  onToggleSubscribe: (channelId: string) => void;
  likeState: 'liked' | 'disliked' | null;
  onToggleLike: (videoId: string) => void;
  onToggleDislike: (videoId: string) => void;
  isSavedWatchLater: boolean;
  onToggleWatchLater: (videoId: string) => void;
  onAddComment: (videoId: string, text: string) => void | Promise<void>;
  onToggleCommentLike: (videoId: string, commentId: string) => void;
  theaterMode: boolean;
  onToggleTheaterMode: () => void;
  lang?: Language;
  authUser: AppUser | null;
  dbBackend: 'firebase' | 'supabase';
  onSignIn: () => void;
}

interface CommentRowProps {
  videoId: string;
  comment: CommentItem;
  authUser: AppUser | null;
  dbBackend: 'firebase' | 'supabase';
  onSignIn: () => void;
  onRefreshSupabaseComments: () => void;
}

const CommentRow: React.FC<CommentRowProps> = ({
  videoId,
  comment,
  authUser,
  dbBackend,
  onSignIn,
  onRefreshSupabaseComments,
}) => {
  const [likesCount, setLikesCount] = useState(comment.likes);
  const [likedByMe, setLikedByMe] = useState(Boolean(comment.liked));

  useEffect(() => {
    setLikesCount(comment.likes);
    setLikedByMe(Boolean(comment.liked));
  }, [comment.likes, comment.liked]);

  useEffect(() => {
    if (dbBackend !== 'firebase') return;
    const unsub = subscribeCommentLikes(
      videoId,
      comment.id,
      authUser?.uid ?? null,
      (count, me) => {
        setLikesCount(count);
        setLikedByMe(me);
      }
    );
    return () => unsub();
  }, [dbBackend, videoId, comment.id, authUser?.uid]);

  const handleLikeClick = async () => {
    if (!authUser) {
      onSignIn();
      return;
    }
    if (dbBackend === 'supabase') {
      const nextLiked = !likedByMe;
      setLikedByMe(nextLiked);
      setLikesCount((c) => (nextLiked ? c + 1 : Math.max(0, c - 1)));
      await toggleSupabaseCommentLike(comment.id, authUser.uid, likedByMe);
      onRefreshSupabaseComments();
      return;
    }
    await toggleVideoCommentLike(videoId, comment.id, authUser.uid, likedByMe);
  };

  return (
    <div className="flex gap-3 items-start">
      <div
        className="w-9 h-9 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0"
        style={{ backgroundColor: comment.authorColor }}
      >
        {comment.authorInitials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-zinc-900 dark:text-white">{comment.author}</span>
          <span className="text-zinc-500 dark:text-zinc-400">{comment.timeAgo}</span>
        </div>
        <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
          {comment.text}
        </p>
        <div className="mt-1.5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleLikeClick}
            className={`flex items-center gap-1 text-xs cursor-pointer ${
              likedByMe
                ? 'text-[#FF0033] font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${likedByMe ? 'fill-current' : ''}`} />
            <span className="tabular-nums">{likesCount}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const WatchView: React.FC<WatchViewProps> = ({
  video,
  channels,
  allVideos,
  onSelectVideo,
  onSelectChannel,
  isSubscribed,
  onToggleSubscribe,
  likeState,
  onToggleLike,
  onToggleDislike,
  isSavedWatchLater,
  onToggleWatchLater,
  onAddComment,
  onToggleCommentLike: _onToggleCommentLike,
  theaterMode,
  onToggleTheaterMode,
  lang = 'th',
  authUser,
  dbBackend,
  onSignIn,
}) => {
  const isEn = lang === 'en';
  const [currentTime, setCurrentTime] = useState(0);
  const [seekRequest, setSeekRequest] = useState<{ time: number; nonce: number } | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [bellEnabled, setBellEnabled] = useState(true);
  const [autoplay, setAutoplay] = useState(true);
  const [upNextFilter, setUpNextFilter] = useState<'all' | 'channel' | 'category'>('all');
  const [commentText, setCommentText] = useState('');
  const [commentSort, setCommentSort] = useState<'top' | 'newest'>('newest');
  const [remoteComments, setRemoteComments] = useState<CommentItem[]>([]);

  const loadSupabaseComments = useCallback(async () => {
    const items = await fetchSupabaseVideoComments(video.id, authUser?.uid ?? null, lang);
    setRemoteComments(items);
  }, [video.id, authUser?.uid, lang]);

  useEffect(() => {
    if (dbBackend === 'supabase') {
      void loadSupabaseComments();
      return;
    }
    const unsub = subscribeVideoComments(video.id, lang, (items) => {
      setRemoteComments(items);
    });
    return () => unsub();
  }, [dbBackend, video.id, lang, loadSupabaseComments]);

  const channel = channels[video.channelId] || Object.values(channels)[0];

  const isCurrentShort = video.mediaType === 'short';

  const relatedVideos = allVideos
    .filter((v) => v.id !== video.id)
    .filter((v) => (isCurrentShort ? v.mediaType === 'short' : v.mediaType !== 'short'))
    .filter((v) => {
      if (upNextFilter === 'channel') return v.channelId === video.channelId;
      if (upNextFilter === 'category') return v.category === video.category;
      return true;
    })
    .slice(0, 24);

  const handleSeekTo = (time: number) => {
    setSeekRequest({ time, nonce: Date.now() });
  };

  const handleEnded = () => {
    if (!video.youtubeVideoId && autoplay && relatedVideos.length > 0) {
      setCurrentTime(0);
      onSelectVideo(relatedVideos[0]);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    if (!authUser) {
      onSignIn();
      return;
    }
    setCommentText('');
    await onAddComment(video.id, trimmed);
    if (dbBackend === 'supabase') {
      void loadSupabaseComments();
    }
  };

  const mergedComments = remoteComments.length > 0 ? remoteComments : video.comments;
  const sortedComments: CommentItem[] = [...mergedComments].sort((a, b) =>
    commentSort === 'top' ? b.likes - a.likes : 0
  );

  const displayedLikes = video.likesCount + (likeState === 'liked' ? 1 : 0);

  const playerElement = (
    <VideoPlayer
      video={video}
      currentTime={currentTime}
      onTimeUpdate={setCurrentTime}
      seekRequest={seekRequest}
      onEnded={handleEnded}
      onNextVideo={
        relatedVideos.length > 0
          ? () => {
              setCurrentTime(0);
              onSelectVideo(relatedVideos[0]);
            }
          : undefined
      }
      theaterMode={theaterMode}
      onToggleTheaterMode={onToggleTheaterMode}
    />
  );

  const metadataAndComments = (
    <div className="min-w-0">
      <h1 className="mt-3.5 text-lg sm:text-xl font-bold leading-snug text-zinc-900 dark:text-white text-balance">
        {video.title}
      </h1>

      {/* Channel + Actions Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onSelectChannel(channel.id)}
            className="shrink-0 cursor-pointer rounded-full"
          >
            <ChannelAvatar channel={channel} size="lg" />
          </button>

          <div className="min-w-0 mr-2">
            <button
              type="button"
              onClick={() => onSelectChannel(channel.id)}
              className="flex items-center gap-1 text-[15px] font-semibold text-zinc-900 dark:text-white hover:underline cursor-pointer"
            >
              <span className="truncate">{channel.name}</span>
              {channel.verified && (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
              )}
            </button>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
              {channel.isSyncedFromYouTube
                ? `${channel.handle} · ${isEn ? 'Synced from YouTube' : 'ซิงค์จาก YouTube'}`
                : isEn
                  ? `${formatCompactCount(channel.subscribersCount + (isSubscribed ? 1 : 0))} subscribers`
                  : `ผู้ติดตาม ${formatCompactCount(channel.subscribersCount + (isSubscribed ? 1 : 0))} คน`}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {channel.isSyncedFromYouTube && channel.youtubeChannelId ? (
              <a
                href={`https://www.youtube.com/channel/${channel.youtubeChannelId}?sub_confirmation=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-4 rounded-full text-sm font-semibold bg-[#FF0033] hover:bg-red-700 text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>{isEn ? 'Subscribe on YouTube' : 'ติดตามบน YouTube'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onToggleSubscribe(channel.id)}
                className={`h-9 px-4 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isSubscribed
                    ? 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white'
                    : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-900'
                }`}
              >
                {isSubscribed
                  ? isEn
                    ? 'Subscribed'
                    : 'ติดตามแล้ว'
                  : isEn
                    ? 'Subscribe'
                    : 'ติดตาม'}
              </button>
            )}
            {isSubscribed && !channel.isSyncedFromYouTube && (
              <button
                type="button"
                onClick={() => setBellEnabled((b) => !b)}
                aria-label={isEn ? 'Channel notifications' : 'การแจ้งเตือนช่อง'}
                title={
                  bellEnabled
                    ? isEn
                      ? 'Notifications on'
                      : 'รับการแจ้งเตือน'
                    : isEn
                      ? 'Notifications muted'
                      : 'ปิดเสียงแจ้งเตือน'
                }
                className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 flex items-center justify-center cursor-pointer"
              >
                <Bell className={`w-4 h-4 ${bellEnabled ? 'fill-current' : 'opacity-50'}`} />
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {video.youtubeVideoId && (
            <a
              href={`https://www.youtube.com/watch?v=${video.youtubeVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-9 px-3.5 rounded-full bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/50 dark:border-white/10 text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>{isEn ? 'Like / Comment on YouTube' : 'กดไลก์ / คอมเมนต์บน YouTube'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <div className="flex items-center h-9 rounded-full bg-white/65 dark:bg-white/10 backdrop-blur-md border border-purple-200/50 dark:border-white/10 overflow-hidden">
            <button
              type="button"
              onClick={() => onToggleLike(video.id)}
              className={`h-full px-3.5 flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-700 ${
                likeState === 'liked' ? 'text-[#FF0033] dark:text-[#FF4E45]' : ''
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${likeState === 'liked' ? 'fill-current' : ''}`} />
              <span className="tabular-nums">{formatCompactCount(displayedLikes)}</span>
            </button>
            <div className="w-px h-5 bg-zinc-300 dark:bg-zinc-700" />
            <button
              type="button"
              onClick={() => onToggleDislike(video.id)}
              aria-label={isEn ? 'Dislike' : 'ไม่ชอบ'}
              className={`h-full px-3 flex items-center justify-center transition-colors cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-700 ${
                likeState === 'disliked' ? 'text-blue-600 dark:text-blue-400' : ''
              }`}
            >
              <ThumbsDown className={`w-4 h-4 ${likeState === 'disliked' ? 'fill-current' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const shareUrl = video.youtubeVideoId
                ? `https://www.youtube.com/watch?v=${video.youtubeVideoId}`
                : window.location.href;
              navigator.clipboard?.writeText(shareUrl);
              setCopiedShare(true);
              setTimeout(() => setCopiedShare(false), 1800);
            }}
            className="h-9 px-3.5 rounded-full bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 backdrop-blur-md border border-purple-200/50 dark:border-white/10 text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiedShare ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>{isEn ? 'Link copied' : 'คัดลอกลิงก์แล้ว'}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>{isEn ? 'Share' : 'แชร์'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleWatchLater(video.id)}
            className={`h-9 px-3.5 rounded-full text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-md border ${
              isSavedWatchLater
                ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                : 'bg-white/65 hover:bg-white/90 dark:bg-white/10 dark:hover:bg-white/15 border-purple-200/50 dark:border-white/10'
            }`}
          >
            {isSavedWatchLater ? (
              <>
                <Check className="w-4 h-4" />
                <span>{isEn ? 'Saved' : 'บันทึกแล้ว'}</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>{isEn ? 'Save' : 'บันทึก'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {video.youtubeVideoId && (
        <p className="mt-2.5 text-xs text-zinc-600 dark:text-zinc-400">
          {isEn
            ? 'Playing via official YouTube Embed · Views and watch time count directly toward the official YouTube channel.'
            : 'เล่นผ่านเครื่องเล่นทางการของ YouTube · ยอดรับชมและเวลาดูจากผู้เล่นนี้จะถูกนับเข้าช่องต้นฉบับบน YouTube โดยตรง'}
        </p>
      )}

      {/* Expandable Description & Chapters */}
      <div className="mt-4 rounded-xl bg-white/60 dark:bg-white/[0.06] backdrop-blur-md border border-purple-200/50 dark:border-white/10 p-3.5 text-sm">
        <div className="flex flex-wrap items-center gap-2 font-semibold text-zinc-900 dark:text-white tabular-nums">
          <span>{formatViews(video.viewsCount, lang, video.viewsText)}</span>
          {video.publishedDate && (
            <>
              <span aria-hidden="true">·</span>
              <span>{translatePublishedAgo(video.publishedDate, lang)}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="text-zinc-600 dark:text-zinc-300 font-normal">
            {translateCategory(video.category, lang)}
          </span>
        </div>

        <p
          className={`mt-2 text-zinc-800 dark:text-zinc-200 leading-relaxed ${
            descExpanded ? '' : 'line-clamp-2'
          }`}
        >
          {video.description}
        </p>

        {descExpanded && video.chapters.length > 0 && (
          <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-700">
            <h4 className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-2">
              {isEn ? 'Chapters' : 'ช่วงเวลาสำคัญ (Chapters)'}
            </h4>
            <div className="space-y-1.5">
              {video.chapters.map((ch) => (
                <button
                  key={ch.timeSeconds}
                  type="button"
                  onClick={() => handleSeekTo(ch.timeSeconds)}
                  className="w-full flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-700/60 text-left transition-colors cursor-pointer"
                >
                  <span className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                    {formatTime(ch.timeSeconds)}
                  </span>
                  <span className="text-sm text-zinc-900 dark:text-zinc-100">{ch.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDescExpanded((e) => !e)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 dark:text-white hover:underline cursor-pointer"
        >
          {descExpanded ? (
            <>
              <span>{isEn ? 'Show less' : 'แสดงน้อยลง'}</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>{isEn ? 'More' : 'เพิ่มเติม'}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Comments Section */}
      <section className="mt-6">
        <div className="flex items-center gap-6 mb-5">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white tabular-nums">
            {isEn
              ? `${sortedComments.length} Comments`
              : `ความคิดเห็น ${sortedComments.length} รายการ`}
          </h2>
          <button
            type="button"
            onClick={() => setCommentSort((s) => (s === 'top' ? 'newest' : 'top'))}
            className="flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <ListFilter className="w-4 h-4" />
            <span>
              {isEn
                ? `Sort by: ${commentSort === 'top' ? 'Top' : 'Newest'}`
                : `เรียงตาม: ${commentSort === 'top' ? 'ยอดนิยม' : 'ใหม่ล่าสุด'}`}
            </span>
          </button>
        </div>

        {/* Add Comment Form */}
        <form onSubmit={handleSubmitComment} className="flex gap-3 items-start mb-6">
          <div className="w-9 h-9 rounded-full bg-purple-600 text-white text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden">
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || 'User'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <span>
                {authUser?.displayName
                  ? authUser.displayName.slice(0, 2).toUpperCase()
                  : isEn
                    ? 'You'
                    : 'คุณ'}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={1000}
              placeholder={
                authUser
                  ? isEn
                    ? 'Add a comment...'
                    : 'เพิ่มความคิดเห็น...'
                  : isEn
                    ? 'Sign in with Google to comment...'
                    : 'เข้าสู่ระบบด้วย Google เพื่อแสดงความคิดเห็น...'
              }
              className="w-full pb-1.5 bg-transparent border-b border-zinc-300 dark:border-zinc-700 focus:border-zinc-900 dark:focus:border-white text-sm text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
            />
            {commentText.trim().length > 0 && (
              <div className="mt-2.5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCommentText('')}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'ยกเลิก'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                >
                  {authUser
                    ? isEn
                      ? 'Comment'
                      : 'ส่งความคิดเห็น'
                    : isEn
                      ? 'Sign in & Comment'
                      : 'เข้าสู่ระบบเพื่อส่ง'}
                </button>
              </div>
            )}
          </div>
        </form>

        {/* Comments List */}
        {sortedComments.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 py-4">
            {isEn
              ? 'No comments yet. Be the first to leave a comment!'
              : 'ยังไม่มีความคิดเห็น เป็นคนแรกที่แสดงความคิดเห็นเลย'}
          </p>
        ) : (
          <div className="space-y-5">
            {sortedComments.map((comment) => (
              <CommentRow
                key={comment.id}
                videoId={video.id}
                comment={comment}
                authUser={authUser}
                dbBackend={dbBackend}
                onSignIn={onSignIn}
                onRefreshSupabaseComments={() => void loadSupabaseComments()}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );

  const upNextSidebar = (
    <aside className="w-full lg:w-[390px] xl:w-[410px] shrink-0">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
          {isEn ? 'Up next' : 'วิดีโอถัดไป'}
        </h2>
        <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer">
          <span>{isEn ? 'Autoplay' : 'เล่นอัตโนมัติ'}</span>
          <input
            type="checkbox"
            checked={autoplay}
            onChange={(e) => setAutoplay(e.target.checked)}
            className="accent-[#FF0033] cursor-pointer"
          />
        </label>
      </div>

      {/* Filter buttons */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: isEn ? 'All' : 'ทั้งหมด' },
          { id: 'channel', label: isEn ? `From ${channel.name}` : `จาก ${channel.name}` },
          { id: 'category', label: translateCategory(video.category, lang) },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setUpNextFilter(tab.id as 'all' | 'channel' | 'category')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer backdrop-blur-md border ${
              upNextFilter === tab.id
                ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                : 'bg-white/60 text-zinc-800 hover:bg-white/85 border-purple-200/50 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15 dark:border-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {relatedVideos.map((rv) => (
          <VideoCard
            key={rv.id}
            video={rv}
            channel={channels[rv.channelId] || channel}
            onSelect={(selected) => {
              setCurrentTime(0);
              onSelectVideo(selected);
            }}
            isSavedWatchLater={false}
            onToggleWatchLater={onToggleWatchLater}
            layout="horizontal"
            lang={lang}
          />
        ))}
      </div>
    </aside>
  );

  if (theaterMode) {
    return (
      <div className="w-full">
        <div className="w-full bg-black">{playerElement}</div>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-w-0">{metadataAndComments}</div>
          {upNextSidebar}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row gap-6">
      <div className="flex-1 min-w-0">
        {playerElement}
        {metadataAndComments}
      </div>
      {upNextSidebar}
    </div>
  );
};
