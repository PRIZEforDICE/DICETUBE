import { Channel, VideoCategory } from '../types/video';

export const DICE_YOUTUBE_CHANNEL_ID = 'UCxmo74UP2OUMJehxTkV3Gvw';
export const DICE_YOUTUBE_HANDLE = '@dice.sonray';

export const CATEGORIES: VideoCategory[] = [
  'ทั้งหมด',
  'MV & Reaction',
  'Studio Recording',
  'Album DICEary',
  'DICE YEAR ONE',
  'Stage & Concert',
  'Dance & Practice',
  'VLOG',
  'Documentary',
  'เบื้องหลัง (Behind)',
  'DICE PLAYLIST',
  'วาไรตี้ & พิเศษ',
  'ไลฟ์สด',
  'Challenge & Shorts',
];

export const INITIAL_DICE_CHANNEL: Channel = {
  id: `yt-${DICE_YOUTUBE_CHANNEL_ID}`,
  youtubeChannelId: DICE_YOUTUBE_CHANNEL_ID,
  name: 'DICE',
  handle: DICE_YOUTUBE_HANDLE,
  subscribersCount: 0,
  verified: true,
  avatarBg: '#991B1B',
  avatarAccent: '#FFFFFF',
  avatarUrl:
    'https://yt3.googleusercontent.com/2vCqZdmMsfnDIPZUWye8BGvcYAVGlc6v8oKz4MuBm6OKYefDlHQoKUyTGmkUBZAX1fxfeNxCtUo=s900-c-k-c0x00ffffff-no-rj',
  initials: 'D',
  isSyncedFromYouTube: true,
};

export function formatViewsThai(count: number): string {
  if (count >= 1_000_000) {
    const val = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `การดู ${val} ล้าน ครั้ง`;
  }
  if (count >= 100_000) {
    const val = Math.round(count / 10_000);
    return `การดู ${val} แสน ครั้ง`;
  }
  if (count >= 1_000) {
    const val = (count / 1_000).toFixed(1).replace(/\.0$/, '');
    return `การดู ${val}K ครั้ง`;
  }
  return `การดู ${count} ครั้ง`;
}

export function formatCompactCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(count);
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
