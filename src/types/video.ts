export type VideoCategory =
  | 'ทั้งหมด'
  | 'Challenge & Shorts'
  | 'MV & Reaction'
  | 'เบื้องหลัง & Vlog'
  | 'ไลฟ์สด'
  | 'วาไรตี้ & พิเศษ';

export type NavSection =
  | 'home'
  | 'videos'
  | 'shorts'
  | 'live'
  | 'history'
  | 'watch-later'
  | 'liked'
  | 'terms';

export type MediaType = 'video' | 'short' | 'live';

export type ArtworkVariant =
  | 'code-architecture'
  | 'retro-arcade'
  | 'podcast-wave'
  | 'space-orbit'
  | 'finance-chart'
  | 'indie-cinema'
  | 'short-street'
  | 'short-kitchen'
  | 'short-synth'
  | 'short-trail'
  | 'short-design';

export type SceneTheme =
  | 'tokyo-rain'
  | 'desk-waveform'
  | 'thai-curry'
  | 'mountain-mist'
  | 'lofi-vinyl'
  | 'coffee-pour'
  | 'code-terminal'
  | 'arcade-grid'
  | 'podcast-eq'
  | 'cosmic-orbit'
  | 'market-pulse'
  | 'cinema-reel';

export interface Channel {
  id: string;
  youtubeChannelId?: string;
  name: string;
  handle: string;
  subscribersCount: number;
  verified: boolean;
  avatarBg: string;
  avatarAccent: string;
  avatarUrl?: string;
  initials: string;
  isSyncedFromYouTube?: boolean;
}

export interface ChapterItem {
  timeSeconds: number;
  label: string;
}

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

export interface CommentItem {
  id: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  timeAgo: string;
  text: string;
  likes: number;
  liked?: boolean;
  replies?: CommentItem[];
}

export interface VideoItem {
  id: string;
  youtubeVideoId?: string;
  mediaType?: MediaType;
  title: string;
  channelId: string;
  category: Exclude<VideoCategory, 'ทั้งหมด'>;
  viewsCount: number;
  viewsText?: string;
  publishedAgo: string;
  publishedDate: string;
  durationSeconds: number;
  durationLabel: string;
  thumbnailUrl?: string;
  artworkVariant?: ArtworkVariant;
  sceneTheme: SceneTheme;
  videoFileUrl?: string;
  description: string;
  likesCount: number;
  chapters: ChapterItem[];
  subtitles: SubtitleCue[];
  comments: CommentItem[];
}

export interface ShortItem {
  id: string;
  title: string;
  channelId: string;
  viewsLabel: string;
  likesCount: number;
  commentsCount: number;
  artworkVariant: ArtworkVariant;
  sceneTheme: SceneTheme;
  durationSeconds: number;
  caption: string;
}
