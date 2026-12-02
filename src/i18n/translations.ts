import { VideoCategory } from '../types/video';

export type Language = 'th' | 'en';

export function translateCategory(category: VideoCategory, lang: Language): string {
  if (lang === 'th') return category;
  switch (category) {
    case 'ทั้งหมด':
      return 'All';
    case 'MV & Reaction':
      return 'MV & Reaction';
    case 'Studio Recording':
      return 'Studio Recording';
    case 'Album DICEary':
      return 'Album DICEary';
    case 'DICE YEAR ONE':
      return 'DICE YEAR ONE';
    case 'Stage & Concert':
      return 'Stage & Concert';
    case 'Dance & Practice':
      return 'Dance & Practice';
    case 'VLOG':
      return 'VLOG';
    case 'Documentary':
      return 'Documentary';
    case 'เบื้องหลัง (Behind)':
      return 'Behind The Scenes';
    case 'DICE PLAYLIST':
      return 'DICE PLAYLIST';
    case 'วาไรตี้ & พิเศษ':
      return 'Variety & Special';
    case 'ไลฟ์สด':
      return 'Live';
    case 'Challenge & Shorts':
      return 'Challenge & Shorts';
    default:
      return category;
  }
}

export function formatViews(count: number, lang: Language, rawViewsText?: string): string {
  if (lang === 'th') {
    if (rawViewsText) return rawViewsText;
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

  if (count > 0) {
    if (count >= 1_000_000) {
      const val = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
      return `${val}M views`;
    }
    if (count >= 1_000) {
      const val = (count / 1_000).toFixed(1).replace(/\.0$/, '');
      return `${val}K views`;
    }
    return `${count.toLocaleString()} views`;
  }

  if (!rawViewsText || rawViewsText === 'YouTube') return 'YouTube';
  if (rawViewsText === 'YouTube Shorts') return 'YouTube Shorts';
  if (rawViewsText === 'เพิ่งลงใหม่') return 'New';
  return rawViewsText;
}

export function translatePublishedAgo(publishedAgo: string, lang: Language): string {
  if (lang === 'th' || !publishedAgo) return publishedAgo;

  let text = publishedAgo.trim();
  if (text === 'เพิ่งลงใหม่') return 'Just now';
  if (text === 'ล่าสุด') return 'Latest';
  if (text === 'Shorts') return 'Shorts';

  const isStreamed = text.startsWith('สตรีมแล้วเมื่อ');
  if (isStreamed) {
    text = text.replace(/^สตรีมแล้วเมื่อ\s*/, '');
  }

  const unitMap: [RegExp, string, string][] = [
    [/(\d+)\s*ปี(?:ที่แล้ว|ที่ผ่านมา)?/, 'year', 'years'],
    [/(\d+)\s*เดือน(?:ที่แล้ว|ที่ผ่านมา)?/, 'month', 'months'],
    [/(\d+)\s*สัปดาห์(?:ที่แล้ว|ที่ผ่านมา)?/, 'week', 'weeks'],
    [/(\d+)\s*วัน(?:ที่แล้ว|ที่ผ่านมา)?/, 'day', 'days'],
    [/(\d+)\s*ชั่วโมง(?:ที่แล้ว|ที่ผ่านมา)?/, 'hour', 'hours'],
    [/(\d+)\s*นาที(?:ที่แล้ว|ที่ผ่านมา)?/, 'minute', 'minutes'],
  ];

  for (const [re, singular, plural] of unitMap) {
    const m = text.match(re);
    if (m) {
      const n = Number(m[1]);
      const unit = n === 1 ? singular : plural;
      return isStreamed ? `Streamed ${n} ${unit} ago` : `${n} ${unit} ago`;
    }
  }

  return publishedAgo;
}
