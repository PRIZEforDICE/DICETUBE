import express from 'express';
import fs from 'fs';
import http from 'http';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isInDist = path.basename(__dirname) === 'dist';
const rootDir = isInDist ? path.resolve(__dirname, '..') : __dirname;

dotenv.config({ path: path.join(rootDir, '.env') });
dotenv.config();

const rawPort = process.env.PORT?.trim();
const PORT: number | string = rawPort
  ? /^\d+$/.test(rawPort)
    ? Number(rawPort)
    : rawPort
  : 3000;
const CHANNEL_ID_RE = /^UC[a-zA-Z0-9_-]{22}$/;
const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const HANDLE_RE = /^@[a-zA-Z0-9_.-]{3,30}$/;
const ALLOWED_YT_HOSTS = new Set(['www.youtube.com', 'youtube.com', 'm.youtube.com']);

const CACHE_TTL_MS = 15 * 60 * 1000;
const channelCache = new Map<string, { expiresAt: number; payload: ChannelArchivePayload }>();

interface ChannelArchiveVideo {
  id: string;
  youtubeVideoId: string;
  mediaType: 'video' | 'short' | 'live';
  title: string;
  channelId: string;
  category:
    | 'MV & Reaction'
    | 'Studio Recording'
    | 'Album DICEary'
    | 'DICE YEAR ONE'
    | 'Stage & Concert'
    | 'Dance & Practice'
    | 'VLOG'
    | 'Documentary'
    | 'เบื้องหลัง (Behind)'
    | 'DICE PLAYLIST'
    | 'วาไรตี้ & พิเศษ'
    | 'ไลฟ์สด'
    | 'Challenge & Shorts';
  viewsCount: number;
  viewsText: string;
  publishedAgo: string;
  publishedDate: string;
  durationSeconds: number;
  durationLabel: string;
  thumbnailUrl: string;
  sceneTheme: 'cinema-reel';
  description: string;
  likesCount: number;
  chapters: [];
  subtitles: [];
  comments: [];
}

const DICE_CHANNEL_ID = 'UCxmo74UP2OUMJehxTkV3Gvw';
const TADA_LABELS_CHANNEL_ID = 'UChvk1ez0-qeKEn12-CYxrzQ';
const DICE_TADA_TITLE_RE = /(?:^|[^a-z])(dice|dicered|diceblue)|busdice/i;

function isDiceTadaVideo(title: string): boolean {
  return DICE_TADA_TITLE_RE.test(title);
}

interface ChannelArchiveChannelMeta {
  id: string;
  youtubeChannelId: string;
  name: string;
  handle: string;
  subscribersCount: number;
  verified: boolean;
  avatarBg: string;
  avatarAccent: string;
  avatarUrl?: string;
  initials: string;
  isSyncedFromYouTube: boolean;
}

interface ChannelArchivePayload {
  channel: ChannelArchiveChannelMeta;
  channels?: ChannelArchiveChannelMeta[];
  videos: ChannelArchiveVideo[];
  stats: {
    totalCount: number;
    videosCount: number;
    shortsCount: number;
    liveCount: number;
  };
}

function httpsGetText(url: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        maxHeaderSize: 65536,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'th,en;q=0.9',
        },
        timeout: 12000,
      },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          const nextUrl = res.headers.location.startsWith('https://www.youtube.com/')
            ? res.headers.location
            : null;
          if (nextUrl) {
            res.resume();
            httpsGetText(nextUrl).then(resolve).catch(reject);
            return;
          }
        }

        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        res.on('end', () => {
          resolve({
            status: res.statusCode || 200,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Request timeout'));
    });
    req.on('error', reject);
  });
}

function httpsPostJson(url: string, bodyObj: unknown): Promise<unknown> {
  const payload = JSON.stringify(bodyObj);
  return new Promise((resolve, reject) => {
    const req = https.request(
      url,
      {
        method: 'POST',
        maxHeaderSize: 65536,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
        timeout: 12000,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        res.on('end', () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('POST timeout'));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function parseViewsCount(rawText: string): number {
  if (!rawText) return 0;
  const cleaned = rawText.replace(/,/g, '').trim();
  const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return 0;
  const val = parseFloat(numMatch[1]);
  if (cleaned.includes('ล้าน') || /\bM\b/i.test(cleaned)) return Math.round(val * 1_000_000);
  if (cleaned.includes('แสน')) return Math.round(val * 100_000);
  if (cleaned.includes('หมื่น')) return Math.round(val * 10_000);
  if (cleaned.includes('พัน') || /\bK\b/i.test(cleaned)) return Math.round(val * 1_000);
  return Math.round(val);
}

function classifyVideo(
  title: string,
  mediaType: 'video' | 'short' | 'live'
): ChannelArchiveVideo['category'] {
  if (mediaType === 'live') return 'ไลฟ์สด';
  const lower = title.toLowerCase();
  if (mediaType === 'short' || lower.includes('#shorts')) {
    return 'Challenge & Shorts';
  }

  // 1. DICE YEAR ONE (1st Anniversary Fancon & stages)
  if (lower.includes('dice year one') || lower.includes('ครบรอบ 1 ปีของ dice')) {
    return 'DICE YEAR ONE';
  }

  // 2. VLOG (checked before Music/Behind/Album because VLOG titles mention festivals & fansigns)
  if (
    lower.includes('[vlog]') ||
    lower.includes('แวะมา vlog') ||
    lower.includes('dice_vlog') ||
    /\bvlog\b/.test(lower)
  ) {
    return 'VLOG';
  }

  // 3. Album DICEary & 1st Album era
  if (
    lower.includes('album diceary') ||
    (lower.includes('possibilities') && lower.includes('album'))
  ) {
    return 'Album DICEary';
  }

  // 4. DICE PLAYLIST (checked before "making" / "music" so CHEESE's episode stays in DICE PLAYLIST)
  if (lower.includes('[dice playlist]')) {
    return 'DICE PLAYLIST';
  }

  // 5. Behind The Scenes / Behind The Song / Behind Photo Shoot
  if (
    lower.includes('behind the scenes') ||
    lower.includes('behind the song') ||
    lower.includes('behind photo shoot') ||
    lower.includes('making')
  ) {
    return 'เบื้องหลัง (Behind)';
  }

  // 6. Studio Recording & Audio / Vocal versions
  if (
    lower.includes('studio recording') ||
    lower.includes('official audio') ||
    lower.includes('stripped & live') ||
    lower.includes('follow me version') ||
    lower.includes('morning ver.') ||
    lower.includes('(facetime)') ||
    lower.includes('(top view)') ||
    lower.includes('performance video (studio version)')
  ) {
    return 'Studio Recording';
  }

  // 7. Documentary & Moving Postcards & Rolling of the DICE
  if (
    lower.includes('documentary') ||
    lower.includes('สารคดี') ||
    lower.includes('rolling of the dice') ||
    lower.includes('moving postcard')
  ) {
    return 'Documentary';
  }

  // 8. Reaction (checked before MV because reaction titles contain "OFFICIAL MV")
  if (lower.includes('reaction') || lower.includes('react')) {
    return 'MV & Reaction';
  }

  // 9. Dance Practice / Dance Cover / Performance Video / Behind Dance
  if (
    lower.includes('dance practice') ||
    lower.includes('dance cover') ||
    lower.includes('performance video') ||
    lower.includes('halloween dance') ||
    lower.includes('behind dance') ||
    lower.includes('behind  dance')
  ) {
    return 'Dance & Practice';
  }

  // 10. Official MV, Teaser, Prologue & Visualizer
  if (
    lower.includes('official mv') ||
    lower.includes('mv teaser') ||
    lower.includes('mv prologue') ||
    lower.includes('visualizer') ||
    /\bmv\b/.test(lower) ||
    lower.includes('teaser')
  ) {
    return 'MV & Reaction';
  }

  // 11. Stage & Concert Performances (including SONRAY SHOWCASE & BUSDICE LIVE SESSION)
  if (
    lower.includes('stage performance') ||
    lower.includes('sonray showcase') ||
    lower.includes('busdice live session') ||
    lower.includes('center camera') ||
    lower.includes('dice on the run') ||
    lower.includes('tadapop on school') ||
    lower.includes('let the dice roll') ||
    lower.includes('gotchapop') ||
    lower.includes('catexpo') ||
    lower.includes('fanta fest') ||
    lower.includes('rhythms of bangkok') ||
    lower.includes('mixedpop') ||
    lower.includes('siam music fest') ||
    lower.includes('beach boys') ||
    lower.includes('now fest') ||
    lower.includes('t-conic') ||
    lower.includes('pride flower music') ||
    lower.includes('t-pop concert fest') ||
    lower.includes('move on จนโคจรมาเจอกัน') ||
    lower.includes('great celebration concert') ||
    lower.includes('thaiconic songkran') ||
    lower.includes('one bangkok') ||
    lower.includes('major songkran') ||
    lower.includes('bangkok countdown') ||
    lower.includes('thammasat open house') ||
    lower.includes('miss grand') ||
    lower.includes('tiktok awards') ||
    lower.includes('mlb flagship') ||
    lower.includes('free fire idol') ||
    lower.includes('graduate fashion week') ||
    lower.includes('debut showcase') ||
    lower.includes('bondbond music mania') ||
    lower.includes('olympop') ||
    lower.includes('the first concert') ||
    lower.includes('the entertainer') ||
    lower.includes('dice year two') ||
    lower.includes('งานเอสโกลว์') ||
    lower.includes('mint awards') ||
    lower.includes('birthdayperformance') ||
    lower.includes('special collaboration')
  ) {
    return 'Stage & Concert';
  }

  // 12. Pure Variety & Special episodes
  return 'วาไรตี้ & พิเศษ';
}

type ParsedTarget =
  | { kind: 'channelId'; value: string }
  | { kind: 'handle'; value: string }
  | { kind: 'customPath'; value: string };

function parseYouTubeTarget(rawInput: string): ParsedTarget | null {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 250) return null;

  if (CHANNEL_ID_RE.test(trimmed)) {
    return { kind: 'channelId', value: trimmed };
  }
  if (HANDLE_RE.test(trimmed)) {
    return { kind: 'handle', value: trimmed };
  }

  let candidateUrl = trimmed;
  if (!/^https?:\/\//i.test(candidateUrl)) {
    if (candidateUrl.includes('youtube.com/')) {
      candidateUrl = `https://${candidateUrl}`;
    } else if (/^[a-zA-Z0-9_.-]{3,30}$/.test(candidateUrl)) {
      return { kind: 'handle', value: `@${candidateUrl}` };
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(candidateUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!ALLOWED_YT_HOSTS.has(parsed.hostname.toLowerCase())) return null;

    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;

    if (segments[0] === 'channel' && segments[1] && CHANNEL_ID_RE.test(segments[1])) {
      return { kind: 'channelId', value: segments[1] };
    }
    if (HANDLE_RE.test(segments[0])) {
      return { kind: 'handle', value: segments[0] };
    }
    if (
      (segments[0] === 'c' || segments[0] === 'user') &&
      segments[1] &&
      /^[a-zA-Z0-9_.-]{2,50}$/.test(segments[1])
    ) {
      return { kind: 'customPath', value: `/${segments[0]}/${segments[1]}` };
    }
    return null;
  } catch {
    return null;
  }
}

function getBasePath(target: ParsedTarget): string {
  if (target.kind === 'channelId') return `/channel/${target.value}`;
  if (target.kind === 'handle') return `/${target.value}`;
  return target.value;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function parseGridContentItem(
  content: any,
  channelId: string,
  mediaType: 'video' | 'short' | 'live'
): ChannelArchiveVideo | null {
  if (!content) return null;

  if (content.lockupViewModel) {
    const vm = content.lockupViewModel;
    const videoId = vm.contentId;
    if (typeof videoId !== 'string' || !VIDEO_ID_RE.test(videoId)) return null;

    const meta = vm.metadata?.lockupMetadataViewModel;
    const title = meta?.title?.content || 'วิดีโอ YouTube';
    const rows: any[] = meta?.metadata?.contentMetadataViewModel?.metadataRows || [];
    const allParts: any[] = rows.flatMap((row) => row?.metadataParts || []);

    const getPartLabel = (p: any): string =>
      p?.accessibilityLabel || p?.text?.content || '';

    // Handle collab credit rows (e.g. ["TADA LABELS", "และ DICE", "1.1 ล้าน views", "6 วันที่แล้ว"])
    let viewsPart = allParts.find(
      (p) =>
        p?.leadingIcon?.name === 'PLAY_ARROW_OUTLINED' ||
        /การดู|\bviews?\b/i.test(getPartLabel(p))
    );
    let timePart = allParts.find((p) =>
      /ที่แล้ว|ที่ผ่านมา|\bago\b|สตรีมแล้ว|streamed/i.test(getPartLabel(p))
    );

    if (!viewsPart && allParts.length >= 2) {
      viewsPart = allParts[allParts.length - 2];
    }
    if (!timePart && allParts.length >= 1) {
      const candidate = allParts[allParts.length - 1];
      if (candidate !== viewsPart && !/^และ\s+/i.test(getPartLabel(candidate))) {
        timePart = candidate;
      }
    }

    const viewsRaw = getPartLabel(viewsPart);
    const publishedAgo = getPartLabel(timePart);

    const badgeText =
      vm.contentImage?.thumbnailViewModel?.overlays?.[0]?.thumbnailBottomOverlayViewModel
        ?.badges?.[0]?.thumbnailBadgeViewModel?.text || '';

    const durationLabel =
      badgeText || (mediaType === 'live' ? 'LIVE' : mediaType === 'short' ? 'Shorts' : 'YouTube');

    return {
      id: `yt-${videoId}`,
      youtubeVideoId: videoId,
      mediaType,
      title,
      channelId: `yt-${channelId}`,
      category: classifyVideo(title, mediaType),
      viewsCount: parseViewsCount(viewsRaw),
      viewsText: viewsRaw || 'YouTube',
      publishedAgo: publishedAgo || '',
      publishedDate: publishedAgo || '',
      durationSeconds: 0,
      durationLabel,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      sceneTheme: 'cinema-reel',
      description: '',
      likesCount: 0,
      chapters: [],
      subtitles: [],
      comments: [],
    };
  }

  if (content.shortsLockupViewModel) {
    const svm = content.shortsLockupViewModel;
    const videoId =
      svm.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId ||
      (typeof svm.entityId === 'string'
        ? svm.entityId.replace('shorts-shelf-item-', '')
        : '');

    if (typeof videoId !== 'string' || !VIDEO_ID_RE.test(videoId)) return null;

    const title = svm.overlayMetadata?.primaryText?.content || 'YouTube Shorts';
    const viewsRaw = svm.overlayMetadata?.secondaryText?.content || '';

    return {
      id: `yt-${videoId}`,
      youtubeVideoId: videoId,
      mediaType: 'short',
      title,
      channelId: `yt-${channelId}`,
      category: 'Challenge & Shorts',
      viewsCount: parseViewsCount(viewsRaw),
      viewsText: viewsRaw || 'YouTube Shorts',
      publishedAgo: 'Shorts',
      publishedDate: '',
      durationSeconds: 0,
      durationLabel: 'Shorts',
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      sceneTheme: 'cinema-reel',
      description: '',
      likesCount: 0,
      chapters: [],
      subtitles: [],
      comments: [],
    };
  }

  const vr = content.videoRenderer || content.gridVideoRenderer;
  if (vr && typeof vr.videoId === 'string' && VIDEO_ID_RE.test(vr.videoId)) {
    const title =
      vr.title?.runs?.map((r: any) => r.text).join('') ||
      vr.title?.simpleText ||
      'วิดีโอ YouTube';
    const viewsRaw =
      vr.viewCountText?.simpleText ||
      vr.shortViewCountText?.simpleText ||
      '';
    const publishedAgo = vr.publishedTimeText?.simpleText || '';
    const durationLabel = vr.lengthText?.simpleText || (mediaType === 'live' ? 'LIVE' : 'YouTube');

    return {
      id: `yt-${vr.videoId}`,
      youtubeVideoId: vr.videoId,
      mediaType,
      title,
      channelId: `yt-${channelId}`,
      category: classifyVideo(title, mediaType),
      viewsCount: parseViewsCount(viewsRaw),
      viewsText: viewsRaw || 'YouTube',
      publishedAgo,
      publishedDate: publishedAgo,
      durationSeconds: 0,
      durationLabel,
      thumbnailUrl: `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`,
      sceneTheme: 'cinema-reel',
      description: '',
      likesCount: 0,
      chapters: [],
      subtitles: [],
      comments: [],
    };
  }

  return null;
}

async function fetchFullChannelTab(
  basePath: string,
  tabName: 'videos' | 'shorts' | 'streams',
  mediaType: 'video' | 'short' | 'live'
): Promise<{
  channelMeta?: {
    channelId: string;
    name: string;
    handle?: string;
    avatarUrl?: string;
  };
  items: ChannelArchiveVideo[];
}> {
  const pageUrl = `https://www.youtube.com${basePath}/${tabName}`;
  const { status, body: html } = await httpsGetText(pageUrl);
  if (status >= 400) {
    return { items: [] };
  }

  const channelIdMatch =
    html.match(/"channelId":"(UC[a-zA-Z0-9_-]{22})"/) ||
    html.match(/<meta itemprop="identifier" content="(UC[a-zA-Z0-9_-]{22})"/);
  const resolvedChannelId = channelIdMatch?.[1];
  if (!resolvedChannelId || !CHANNEL_ID_RE.test(resolvedChannelId)) {
    return { items: [] };
  }

  const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/i);
  const avatarMatch = html.match(/<meta property="og:image" content="(https:\/\/yt3\.[^"]+)"/i);
  const handleMatch = html.match(/https:\/\/www\.youtube\.com\/(@[a-zA-Z0-9_.-]+)/);

  const apiKey = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/)?.[1];
  const clientVersion = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)?.[1] || '2.20250101.00.00';
  const dataMatch = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
  if (!dataMatch) {
    return { items: [] };
  }

  const data = JSON.parse(dataMatch[1]);
  const tabs: any[] = data.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
  const selectedTab = tabs.find((t) => t.tabRenderer?.selected)?.tabRenderer;
  const gridContents: any[] = selectedTab?.content?.richGridRenderer?.contents || [];

  const collected: ChannelArchiveVideo[] = [];

  const collectFromArray = (arr: any[]): string | null => {
    let nextToken: string | null = null;
    for (const node of arr) {
      if (node.richItemRenderer?.content) {
        const parsed = parseGridContentItem(
          node.richItemRenderer.content,
          resolvedChannelId,
          mediaType
        );
        if (parsed) collected.push(parsed);
      }
      const token =
        node.continuationItemRenderer?.continuationEndpoint?.continuationCommand?.token;
      if (typeof token === 'string' && token.length > 0) {
        nextToken = token;
      }
    }
    return nextToken;
  };

  let continuationToken = collectFromArray(gridContents);
  let pageCount = 1;
  const MAX_PAGES = 60;

  while (continuationToken && apiKey && pageCount < MAX_PAGES) {
    pageCount++;
    try {
      const respJson: any = await httpsPostJson(
        `https://www.youtube.com/youtubei/v1/browse?key=${encodeURIComponent(apiKey)}`,
        {
          context: {
            client: {
              clientName: 'WEB',
              clientVersion,
              hl: 'th',
              gl: 'TH',
            },
          },
          continuation: continuationToken,
        }
      );

      const actions: any[] = respJson?.onResponseReceivedActions || [];
      let nextToken: string | null = null;
      for (const action of actions) {
        const contItems = action.appendContinuationItemsAction?.continuationItems || [];
        const t = collectFromArray(contItems);
        if (t) nextToken = t;
      }
      continuationToken = nextToken;
    } catch {
      break;
    }
  }

  return {
    channelMeta: {
      channelId: resolvedChannelId,
      name: titleMatch?.[1] || 'YouTube Channel',
      handle: handleMatch?.[1],
      avatarUrl: avatarMatch?.[1],
    },
    items: collected,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function estimateAgeMinutes(publishedAgo: string): number {
  const text = (publishedAgo || '').trim();
  if (!text) return 99_999_999;
  if (text === 'เพิ่งลงใหม่' || text === 'ล่าสุด') return 0;

  const patterns: [RegExp, number][] = [
    [/(\d+)\s*(?:นาที|minutes?)/i, 1],
    [/(\d+)\s*(?:ชั่วโมง|hours?)/i, 60],
    [/(\d+)\s*(?:วัน|days?)/i, 60 * 24],
    [/(\d+)\s*(?:สัปดาห์|weeks?)/i, 60 * 24 * 7],
    [/(\d+)\s*(?:เดือน|months?)/i, 60 * 24 * 30],
    [/(\d+)\s*(?:ปี|years?)/i, 60 * 24 * 365],
  ];

  for (const [re, mult] of patterns) {
    const m = text.match(re);
    if (m) return Number(m[1]) * mult;
  }
  return 99_999_999;
}

async function fetchSingleChannelArchive(target: ParsedTarget): Promise<ChannelArchivePayload> {
  const basePath = getBasePath(target);

  const [videosRes, shortsRes, streamsRes] = await Promise.allSettled([
    fetchFullChannelTab(basePath, 'videos', 'video'),
    fetchFullChannelTab(basePath, 'shorts', 'short'),
    fetchFullChannelTab(basePath, 'streams', 'live'),
  ]);

  const videosData = videosRes.status === 'fulfilled' ? videosRes.value : { items: [] };
  const shortsData = shortsRes.status === 'fulfilled' ? shortsRes.value : { items: [] };
  const streamsData = streamsRes.status === 'fulfilled' ? streamsRes.value : { items: [] };

  const meta =
    videosData.channelMeta ||
    shortsData.channelMeta ||
    streamsData.channelMeta;

  if (!meta) {
    throw new Error('Could not resolve YouTube channel');
  }

  // Merge and deduplicate across tabs while preserving category/mediaType
  const seen = new Set<string>();
  const merged: ChannelArchiveVideo[] = [];

  for (const item of [...videosData.items, ...shortsData.items, ...streamsData.items]) {
    if (!seen.has(item.youtubeVideoId)) {
      seen.add(item.youtubeVideoId);
      merged.push(item);
    }
  }

  const initials =
    meta.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase() || 'YT';

  const channelMeta: ChannelArchiveChannelMeta = {
    id: `yt-${meta.channelId}`,
    youtubeChannelId: meta.channelId,
    name: meta.name,
    handle: meta.handle || (target.kind === 'handle' ? target.value : `@${meta.name}`),
    subscribersCount: 0,
    verified: true,
    avatarBg: '#991B1B',
    avatarAccent: '#FFFFFF',
    avatarUrl: meta.avatarUrl,
    initials,
    isSyncedFromYouTube: true,
  };

  return {
    channel: channelMeta,
    channels: [channelMeta],
    videos: merged,
    stats: {
      totalCount: merged.length,
      videosCount: videosData.items.length,
      shortsCount: shortsData.items.length,
      liveCount: streamsData.items.length,
    },
  };
}

async function fetchFullChannelArchive(target: ParsedTarget): Promise<ChannelArchivePayload> {
  const isDiceMain =
    (target.kind === 'channelId' && target.value === DICE_CHANNEL_ID) ||
    (target.kind === 'handle' && target.value.toLowerCase() === '@dice.sonray');

  if (!isDiceMain) {
    return fetchSingleChannelArchive(target);
  }

  const [diceRes, tadaRes] = await Promise.allSettled([
    fetchSingleChannelArchive(target),
    fetchSingleChannelArchive({ kind: 'channelId', value: TADA_LABELS_CHANNEL_ID }),
  ]);

  if (diceRes.status !== 'fulfilled') {
    throw diceRes.reason;
  }

  const dicePayload = diceRes.value;
  if (tadaRes.status !== 'fulfilled') {
    return dicePayload;
  }

  const tadaPayload = tadaRes.value;
  const filteredTadaVideos = tadaPayload.videos.filter((v) => isDiceTadaVideo(v.title));

  // Deduplicate by youtubeVideoId, preferring @dice.sonray if duplicated
  const seen = new Set<string>(dicePayload.videos.map((v) => v.youtubeVideoId));
  const uniqueTadaVideos = filteredTadaVideos.filter((v) => {
    if (seen.has(v.youtubeVideoId)) return false;
    seen.add(v.youtubeVideoId);
    return true;
  });

  // Sort combined items chronologically while preserving each channel's exact YouTube tab sequence for equal age buckets
  const tagged = [
    ...dicePayload.videos.map((v, idx) => ({
      v,
      age: estimateAgeMinutes(v.publishedAgo),
      sourceRank: 0,
      idx,
    })),
    ...uniqueTadaVideos.map((v, idx) => ({
      v,
      age: estimateAgeMinutes(v.publishedAgo),
      sourceRank: 1,
      idx,
    })),
  ];

  const regularAndLive = tagged
    .filter((x) => x.v.mediaType !== 'short')
    .sort((a, b) => {
      if (a.age !== b.age) return a.age - b.age;
      if (a.sourceRank !== b.sourceRank) return a.sourceRank - b.sourceRank;
      return a.idx - b.idx;
    })
    .map((x) => x.v);

  const shorts = tagged
    .filter((x) => x.v.mediaType === 'short')
    .sort((a, b) => {
      if (a.sourceRank !== b.sourceRank) return a.sourceRank - b.sourceRank;
      return a.idx - b.idx;
    })
    .map((x) => x.v);

  const combined = [...regularAndLive, ...shorts];

  return {
    channel: dicePayload.channel,
    channels: [dicePayload.channel, tadaPayload.channel],
    videos: combined,
    stats: {
      totalCount: combined.length,
      videosCount: combined.filter((v) => v.mediaType === 'video').length,
      shortsCount: combined.filter((v) => v.mediaType === 'short').length,
      liveCount: combined.filter((v) => v.mediaType === 'live').length,
    },
  };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function extractXmlTag(xml: string, tag: string): string {
  const escaped = tag.replace(':', '\\:');
  const re = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = xml.match(re);
  return match ? decodeXmlEntities(match[1].trim()) : '';
}

async function fetchLatestRssVideos(channelId: string): Promise<ChannelArchiveVideo[]> {
  if (!CHANNEL_ID_RE.test(channelId)) return [];
  const { status, body: xml } = await httpsGetText(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`
  );
  if (status >= 400 || !xml.includes('<entry>')) return [];

  const entries = xml.split('<entry>').slice(1).map((raw) => raw.split('</entry>')[0] || '');
  const results: ChannelArchiveVideo[] = [];

  for (const entryXml of entries) {
    const videoId = extractXmlTag(entryXml, 'yt:videoId');
    if (!VIDEO_ID_RE.test(videoId)) continue;

    const title = extractXmlTag(entryXml, 'title') || 'วิดีโอ YouTube';
    const published = extractXmlTag(entryXml, 'published');
    const description = extractXmlTag(entryXml, 'media:description') || '';
    const linkMatch = entryXml.match(/<link[^>]+href="([^"]+)"/i);
    const isShort = linkMatch?.[1]?.includes('/shorts/') || title.toLowerCase().includes('challenge');
    const mediaType: 'video' | 'short' = isShort ? 'short' : 'video';

    const viewsMatch = entryXml.match(/<media:statistics[^>]+views="(\d+)"/i);
    const viewsCount = viewsMatch ? Number(viewsMatch[1]) : 0;

    results.push({
      id: `yt-${videoId}`,
      youtubeVideoId: videoId,
      mediaType,
      title,
      channelId: `yt-${channelId}`,
      category: classifyVideo(title, mediaType),
      viewsCount,
      viewsText: viewsCount > 0 ? `การดู ${viewsCount.toLocaleString()} ครั้ง` : 'เพิ่งลงใหม่',
      publishedAgo: published ? 'เพิ่งลงใหม่' : 'ล่าสุด',
      publishedDate: published,
      durationSeconds: 0,
      durationLabel: mediaType === 'short' ? 'Shorts' : 'YouTube',
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      sceneTheme: 'cinema-reel',
      description,
      likesCount: 0,
      chapters: [],
      subtitles: [],
      comments: [],
    });
  }

  return results;
}

const sseClients = new Map<string, Set<express.Response>>();
const knownVideoIdsByChannel = new Map<string, Set<string>>();

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  const distDir = isInDist ? __dirname : path.resolve(__dirname, 'dist');
  const distIndexPath = path.join(distDir, 'index.html');
  const isRunningCompiledJs = __filename.endsWith('.js') || __filename.endsWith('.mjs');
  const isRunningUnderTsx = process.execArgv.some((arg) => arg.includes('tsx'));
  const hasBuiltDist = fs.existsSync(distIndexPath);
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    ((isRunningCompiledJs || !isRunningUnderTsx) && hasBuiltDist);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: isProduction ? 'production' : 'development' });
  });

  // Safe public Supabase client configuration read from Secrets / env vars
  app.get('/api/supabase/config', (_req, res) => {
    const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
    const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
    const valid = /^https:\/\/[a-zA-Z0-9.-]+/.test(url) && anonKey.length > 0;
    res.json(valid ? { enabled: true, url, anonKey } : { enabled: false, url: '', anonKey: '' });
  });

  app.get('/api/youtube/channel', async (req, res) => {
    const query = typeof req.query.query === 'string' ? req.query.query : '';
    const forceRefresh = req.query.refresh === '1';
    const parsedTarget = parseYouTubeTarget(query);
    if (!parsedTarget) {
      res.status(400).json({
        error: 'กรุณาระบุลิงก์ช่อง YouTube, @handle หรือ Channel ID (ขึ้นต้นด้วย UC...) ให้ถูกต้อง',
      });
      return;
    }

    const cacheKey = `${parsedTarget.kind}:${parsedTarget.value}`;
    const cached = channelCache.get(cacheKey);
    if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
      res.json(cached.payload);
      return;
    }

    try {
      const payload = await fetchFullChannelArchive(parsedTarget);
      channelCache.set(cacheKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        payload,
      });
      knownVideoIdsByChannel.set(
        payload.channel.youtubeChannelId,
        new Set(payload.videos.map((v) => v.youtubeVideoId))
      );
      res.json(payload);
    } catch (err) {
      console.error('YouTube channel archive sync error:', err);
      res.status(502).json({
        error: 'ไม่สามารถเชื่อมต่อกับ YouTube ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      });
    }
  });

  // Real-time Server-Sent Events stream for newly published clips
  app.get('/api/youtube/stream', (req, res) => {
    const channelId = typeof req.query.channelId === 'string' ? req.query.channelId.trim() : '';
    if (!CHANNEL_ID_RE.test(channelId)) {
      res.status(400).json({ error: 'Invalid channelId' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let clients = sseClients.get(channelId);
    if (!clients) {
      clients = new Set();
      sseClients.set(channelId, clients);
    }
    clients.add(res);

    res.write(`data: ${JSON.stringify({ type: 'connected', channelId })}\n\n`);

    const keepAlive = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
      clients?.delete(res);
      if (clients && clients.size === 0) {
        sseClients.delete(channelId);
      }
    });
  });

  // Lightweight 25s real-time RSS delta poll for active SSE channels
  const rssPollTimer = setInterval(async () => {
    for (const [channelId, clients] of sseClients.entries()) {
      if (clients.size === 0) continue;
      try {
        const latestPrimary = await fetchLatestRssVideos(channelId);
        let latest = [...latestPrimary];

        if (channelId === DICE_CHANNEL_ID) {
          const latestTada = await fetchLatestRssVideos(TADA_LABELS_CHANNEL_ID);
          latest = [
            ...latest,
            ...latestTada.filter((v) => isDiceTadaVideo(v.title)),
          ];
        }
        if (latest.length === 0) continue;

        let known = knownVideoIdsByChannel.get(channelId);
        if (!known) {
          known = new Set(latest.map((v) => v.youtubeVideoId));
          knownVideoIdsByChannel.set(channelId, known);
          continue;
        }

        const newlyPublished = latest.filter((v) => !known!.has(v.youtubeVideoId));
        if (newlyPublished.length === 0) continue;

        for (const v of newlyPublished) {
          known.add(v.youtubeVideoId);
        }

        // Update cached full archive too
        const cacheKey = `channelId:${channelId}`;
        const cached = channelCache.get(cacheKey);
        if (cached) {
          cached.payload.videos = [...newlyPublished, ...cached.payload.videos];
          cached.payload.stats.totalCount = cached.payload.videos.length;
          cached.payload.stats.videosCount += newlyPublished.filter((v) => v.mediaType === 'video').length;
          cached.payload.stats.shortsCount += newlyPublished.filter((v) => v.mediaType === 'short').length;
        }

        const eventData = JSON.stringify({
          type: 'new_videos',
          videos: newlyPublished,
          stats: cached?.payload.stats,
        });

        for (const client of clients) {
          if (!client.writableEnded) {
            client.write(`data: ${eventData}\n\n`);
          }
        }
      } catch {
        // Ignore transient network errors on background poll
      }
    }
  }, 25000);
  rssPollTimer.unref?.();

  const escapeHtmlAttr = (val: string) =>
    val
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const escapeHtmlText = (val: string) =>
    val.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const buildSeoHtml = (templateHtml: string, req: express.Request): string => {
    const rawHost = req.get('host') || '';
    const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawHost);
    const configuredUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    const baseUrl =
      configuredUrl ||
      (!rawHost || isLocalHost
        ? 'https://dicetube.prizefordice.com'
        : `${req.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https'}://${rawHost}`);

    let title = 'DICETUBE — คลังวิดีโอและผลงานทั้งหมดจากช่อง @dice.sonray';
    let description =
      'DICETUBE แหล่งรวมวิดีโอ MV เบื้องหลัง VLOG ไลฟ์สด และ Shorts ทั้งหมดของวง DICE (@dice.sonray) รับชมและค้นหาคลิปทั้งหมดได้ครบในที่เดียว';
    let canonicalPath = '/';
    let ogImage = `${baseUrl}/pwa-512x512.png`;
    let noIndex = false;

    const cleanPath = req.path.replace(/\/+$/, '') || '/';
    const vParam = typeof req.query.v === 'string' ? req.query.v.trim() : '';

    if (vParam) {
      canonicalPath = `/?v=${encodeURIComponent(vParam)}`;
      const cached = channelCache.get(`channelId:${DICE_CHANNEL_ID}`)?.payload;
      const matched = cached?.videos.find(
        (v) => v.youtubeVideoId === vParam || v.id === vParam || v.id === `yt-${vParam}`
      );
      if (matched) {
        title = `${matched.title} — DICETUBE`;
        description = matched.description?.trim()
          ? matched.description.trim().slice(0, 155)
          : `${matched.title} จากช่อง @dice.sonray บน DICETUBE`;
        if (matched.thumbnailUrl) {
          ogImage = matched.thumbnailUrl;
        }
      }
    } else if (cleanPath === '/videos') {
      canonicalPath = '/videos';
      title = 'วิดีโอ — DICETUBE | @dice.sonray';
      description = 'รวมคลิปวิดีโอ MV รายการ และคอนเทนต์ทั้งหมดของวง DICE (@dice.sonray) บน DICETUBE';
    } else if (cleanPath === '/shorts') {
      canonicalPath = '/shorts';
      title = 'Shorts — DICETUBE | @dice.sonray';
      description = 'รวมคลิปสั้น YouTube Shorts และ Challenge ทั้งหมดของวง DICE (@dice.sonray) บน DICETUBE';
    } else if (cleanPath === '/live') {
      canonicalPath = '/live';
      title = 'ไลฟ์สด — DICETUBE | @dice.sonray';
      description = 'รวมไลฟ์สดที่ผ่านมาทั้งหมดของวง DICE (@dice.sonray) บน DICETUBE';
    } else if (cleanPath === '/terms') {
      canonicalPath = '/terms';
      title = 'ข้อกำหนดการใช้งาน (ToS) — DICETUBE';
      description = 'ข้อกำหนดการใช้งาน (Terms of Service) ของเว็บไซต์ DICETUBE สำหรับแฟนคลับ @dice.sonray';
    } else if (cleanPath === '/history' || cleanPath === '/watch-later' || cleanPath === '/liked') {
      canonicalPath = cleanPath;
      noIndex = true;
    }

    const canonicalUrl = `${baseUrl}${canonicalPath}`;
    let html = templateHtml;

    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(title)}</title>`);
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
    );
    html = html.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtmlAttr(description)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`
    );

    if (noIndex) {
      html = html.replace('</head>', '  <meta name="robots" content="noindex, follow" />\n  </head>');
    }

    return html;
  };

  let cachedDistIndexTemplate: string | null = null;

  const serveBuiltFrontend = () => {
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const baseName = path.basename(filePath);
          if (
            filePath.endsWith('.html') ||
            baseName === 'sw.js' ||
            baseName === 'registerSW.js' ||
            baseName === 'manifest.webmanifest' ||
            baseName === 'robots.txt' ||
            baseName === 'sitemap.xml' ||
            /^workbox-.*\.js$/.test(baseName)
          ) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      if (!fs.existsSync(distIndexPath)) {
        res.status(503).send('Application build not found. Run "npm run build" first.');
        return;
      }
      if (!cachedDistIndexTemplate) {
        cachedDistIndexTemplate = fs.readFileSync(distIndexPath, 'utf8');
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(buildSeoHtml(cachedDistIndexTemplate, req));
    });
  };

  const server = http.createServer(app);

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === 'true' ? false : { server },
        },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (err) {
      if (hasBuiltDist) {
        console.warn('Vite dev middleware unavailable, serving built dist/ instead:', err);
        serveBuiltFrontend();
      } else {
        throw err;
      }
    }
  } else {
    serveBuiltFrontend();
  }

  server.listen(PORT, () => {
    console.log(`DICETUBE server listening on ${PORT} (${isProduction ? 'production' : 'development'})`);
  });

  server.on('error', (err) => {
    console.error('HTTP server error:', err);
    process.exit(1);
  });

  const shutdown = () => {
    clearInterval(rssPollTimer);
    for (const clients of sseClients.values()) {
      for (const client of clients) {
        if (!client.writableEnded) {
          client.end();
        }
      }
    }
    sseClients.clear();
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
