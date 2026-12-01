import { VideoCategory, VideoItem } from '../types/video';

interface ConceptRule {
  triggers: string[];
  keywords: string[];
  boostCategories?: Exclude<VideoCategory, 'ทั้งหมด'>[];
  preferOlderEra?: boolean;
  directBoost?: number;
}

const QUERY_FILLER_WORDS = new Set([
  'ทั้งหมด',
  'ทุกตอน',
  'ทุกคลิป',
  'ทุกอัน',
  'ทุกep',
  'ตั้งแต่',
  'เล่ม',
  'เริ่ม',
  'คลิป',
  'วิดีโอ',
  'รวม',
  'ของ',
  'วง',
  'หน่อย',
  'ด้วย',
  'อะไรบ้าง',
  'all',
  'every',
  'full',
  'from',
  'of',
  'the',
  'a',
  'an',
  'in',
  'on',
  'at',
  'to',
  'for',
  'and',
]);

const CONCEPT_RULES: ConceptRule[] = [
  {
    triggers: [
      'documentary',
      'doc',
      'สารคดี',
      'สารคดีทั้งหมด',
      'rolling of the dice',
      'first concert documentary',
      'บัสกิ้งทัวร์',
      '15 จังหวัด',
    ],
    keywords: [
      'documentary',
      'สารคดี',
      'rolling of the dice',
      'the first roll',
      'round one',
      'let’s roll',
      "let's roll",
      'ไดซ์บัสกิ้งทัวร์ทั่วไทย',
      '15 จังหวัด',
      'first concert documentary',
    ],
    boostCategories: ['เบื้องหลัง & Vlog'],
    directBoost: 45,
  },
  {
    triggers: [
      'vlog',
      'vl',
      'วล็อก',
      'วล็อค',
      'บล็อก',
      'dice_vlog',
      'vlogทั้งหมด',
      'ชีวิตประจำวัน',
      'พาไป',
    ],
    keywords: ['vlog', '[vlog]', '#dice_vlog', 'dice_vlog'],
    boostCategories: ['เบื้องหลัง & Vlog'],
    directBoost: 55,
  },
  {
    triggers: [
      'เดบิวต์',
      'เดบิ้ว',
      'เล่มเดบิ้ว',
      'เริ่มเดบิวต์',
      'เริ่มเดบิ้ว',
      'ตั้งแต่เดบิวต์',
      'ตั้งแต่เดบิ้ว',
      'คลิปเก่า',
      'เก่า',
      'เก่าๆ',
      'ยุคแรก',
      'ตั้งแต่แรก',
      'ช่วงแรก',
      'แรกๆ',
      'debut',
      'showcase',
      'old',
      'early',
      'first',
      '2024',
      'prologue',
      'ก่อนจะมาเป็น',
    ],
    keywords: [
      'debut',
      'debut showcase',
      'mona lisa',
      'rolling of the dice',
      'the first roll',
      'round one',
      'let’s roll',
      "let's roll",
      'ก่อนจะมาเป็น',
      'ออกงานครั้งแรก',
      't-pop medley',
      'toty music awards',
      'dice slide',
      'davinci',
      'dice on the run',
      'trap u',
      'yes man',
      'โคตรชอบเลยอ่ะ',
      'พูดไม่ฟัง',
      '19.03.2024',
      '1monthwithdice',
      'songkran',
      'catexpoขอนแก่น',
      'cat expo',
      'ครั้งแรกในนามวง',
    ],
    preferOlderEra: true,
    directBoost: 52,
  },
  {
    triggers: ['ตลก', 'ฮา', 'ขำ', 'จี้', 'กาว', 'ปั่น', 'บันเทิง', 'วาไรตี้', 'funny', 'comedy', 'laugh', 'variety', 'fun', 'hilarious'],
    keywords: [
      'ตลก', 'ฮา', 'ขำ', 'สนุก', 'ป่วน', 'ปั่น', 'ดื้อ', 'ซน', 'แกล้ง', 'วาไรตี้',
      'dice to meet you', 'kook-koo', 'ลื้อตอบให้ไว', 'ซู้ด', 'บ้านผีสิง', 'กรี๊ด',
      'หมาเด็ก', 'ศึก', 'full ep', 'ep.', 'vlog', 'reaction', 'game', 'เกม',
      '😜', '😂', '🤣', '🐶', '👻', 'challenge', 'อ้อน', 'ไม่รู้', 'ตกอยู่ในสถานะ',
    ],
    boostCategories: ['วาไรตี้ & พิเศษ', 'เบื้องหลัง & Vlog'],
  },
  {
    triggers: ['กิน', 'อาหาร', 'ของกิน', 'อร่อย', 'หิว', 'ชิม', 'รีวิวอาหาร', 'food', 'eat', 'eating', 'mukbang', 'yummy', 'snack'],
    keywords: [
      'กิน', 'ชิม', 'อร่อย', 'อาหาร', 'ซู้ด', 'รีวิวกิน', 'ของอร่อย', 'ลื้อตอบให้ไว แล้วอั๊วจะให้กิน',
      'แซ่บ', 'ข้าว', 'ขนม', 'คาเฟ่', 'ร้าน', 'เทศกาลเที่ยวเมืองไทย', '😋', '🍜', '🍕', '🍰',
    ],
    boostCategories: ['วาไรตี้ & พิเศษ', 'เบื้องหลัง & Vlog'],
  },
  {
    triggers: ['ผี', 'หลอน', 'กลัว', 'น่ากลัว', 'สยอง', 'ฮาโลวีน', 'ghost', 'horror', 'scary', 'haunted', 'halloween'],
    keywords: [
      'ผี', 'บ้านผีสิง', 'ghost', 'ghost board', 'กล่องผี', 'วิญญาณ', 'kook-koo',
      'หลอน', 'กรี๊ด', 'under the castle', '👻', 'halloween', 'สยอง',
    ],
    boostCategories: ['วาไรตี้ & พิเศษ', 'เบื้องหลัง & Vlog'],
  },
  {
    triggers: ['เที่ยว', 'ท่องเที่ยว', 'ทัวร์', 'ทะเล', 'ต่างจังหวัด', 'ต่างประเทศ', 'travel', 'trip', 'tour', 'vacation', 'busan'],
    keywords: [
      'เที่ยว', 'ทัวร์', 'บัสกิ้งทัวร์', '15 จังหวัด', 'busan', 'ปูซาน', 'โคราช',
      'ทะเล', 'เทศกาลเที่ยวเมืองไทย', 'vlog', 'fancon tour', 'bangkok', '🌊', '🏖️', '🇰🇷',
    ],
    boostCategories: ['เบื้องหลัง & Vlog'],
  },
  {
    triggers: ['เต้น', 'ท่าเต้น', 'ซ้อมเต้น', 'โคฟ', 'โคฟเวอร์', 'ชาเลนจ์', 'dance', 'dancing', 'choreo', 'choreography', 'challenge', 'cover'],
    keywords: [
      'dance', 'performance', 'practice', 'challenge', 'เต้น', 'ซ้อม', 'fancam',
      'monalisachallenge', 'trapuchallenge', 'bangchallenge', 'สอนที_challenge',
      'รอsis_challenge', 'ลองกอด', 'stage', 'cover',
    ],
    boostCategories: ['Challenge & Shorts', 'MV & Reaction'],
  },
  {
    triggers: ['เพลง', 'ฟังเพลง', 'เอ็มวี', 'มิวสิก', 'ร้องเพลง', 'ซิงเกิล', 'mv', 'music', 'song', 'ost', 'single', 'audio', 'lyric'],
    keywords: [
      'mv', 'official mv', 'music', 'song', 'ost', 'single', 'audio', 'lyric',
      'fanchant', 'mona lisa', 'trap u', 'yes man', 'bang', 'โคตรชอบเลยอ่ะ',
      'พูดไม่คิด', 'พูดไม่ฟัง', 'ยิ่งคบยิ่งไม่รัก', 'billionaire', 'swipe up',
      'แค่อกยังไม่เท่าไหล่', 'อยากแชร์เรื่องราว', 'รอ sis', 'สอนที', 'ลองกอด',
      'ล็อกเป้า', 'โซ๊ะ เดิ้น', 'season', 'performance', 'showcase', 'roll',
    ],
    boostCategories: ['MV & Reaction'],
  },
  {
    triggers: ['น่ารัก', 'อ้อน', 'ดื้อ', 'หมาเด็ก', 'หล่อ', 'ใจฟู', 'ละมุน', 'cute', 'adorable', 'sweet', 'lovely'],
    keywords: [
      'น่ารัก', 'อ้อน', 'ดื้อ', 'ซน', 'หมาเด็ก', 'พี่สาว', 'birthday', 'happy',
      'ลองกอด', '🐶', '🎀', '🥺', '💖', '❤️‍🩹', '✨', 'ติ่งแฟน',
    ],
    boostCategories: ['Challenge & Shorts', 'วาไรตี้ & พิเศษ'],
  },
  {
    triggers: ['กีฬา', 'บาส', 'บาสเกตบอล', 'แข่ง', 'แข่งขัน', 'เกม', 'ลุ้น', 'sport', 'basket', 'basketball', 'game', 'match'],
    keywords: [
      'แข่ง', 'บาส', 'basket', '3 fight 3', 'เกม', 'game', 'ศึก', 'ลุ้น', 'ทาย',
      'ลื้อตอบให้ไว', '⚽', '🏀', '⛹🏻‍♂️', '💪🏻',
    ],
    boostCategories: ['วาไรตี้ & พิเศษ', 'เบื้องหลัง & Vlog'],
  },
  {
    triggers: ['เบื้องหลัง', 'กองถ่าย', 'ซ้อม', 'คอนเสิร์ต', 'แฟนคอน', 'behind', 'bts', 'making', 'concert', 'fancon'],
    keywords: [
      'behind the scenes', 'behind', 'documentary', 'making', 'practice', 'vlog',
      'fancon', 'concert', 'mystic roll', 'the entertainer', 'thunder dome', 'light as one',
      'สารคดี', 'เบื้องหลัง', 'ซ้อม',
    ],
    boostCategories: ['เบื้องหลัง & Vlog'],
  },
  {
    triggers: ['รีแอค', 'รีแอคชั่น', 'ปฏิกิริยา', 'ดูคลิป', 'reaction', 'react'],
    keywords: ['reaction', 'react', 'dice reaction', 'รีแอค'],
    boostCategories: ['MV & Reaction'],
  },
  {
    triggers: ['ไลฟ์', 'ไลฟ์สด', 'ถ่ายทอดสด', 'live', 'stream', 'เทศกาล'],
    keywords: ['live', 'showcase', 'fest', 'stage', 'concert', 'ไลฟ์', 'debut'],
    boostCategories: ['ไลฟ์สด'],
  },
  {
    triggers: ['วันเกิด', 'แฮปปี้เบิร์ดเดย์', 'birthday', 'hbd', 'bd'],
    keywords: ['birthday', 'happy', 'วันเกิด', '🎂', '🎀'],
  },
  {
    triggers: ['ซับไทย', 'ซับอิ้ง', 'อังกฤษ', 'eng', 'sub', 'engsub'],
    keywords: ['eng sub', 'engsub', 'sub'],
  },
];

const MEMBER_AND_SONG_ALIASES: string[][] = [
  ['อ๊อตโต้', 'ออตโต้', 'otto', 'ottosippavitch', 'sippavitch'],
  ['อะโป', 'อาโป', 'apo', 'apowachirakon', 'wachirakon'],
  ['อเล็กซ์', 'อาเล็กซ์', 'alex', 'alexbuckland', 'buckland'],
  ['แมดด็อก', 'แมดดอก', 'maddoc', 'maddocdavies', 'davies'],
  ['เจย์', 'เจ', 'jay', 'jaykansopon', 'kansopon'],
  ['เฟรม', 'frame', 'frametanannat', 'tanannat'],
  ['โอโบ', 'obo', 'oboaphinat', 'aphinat'],
  ['จีซัง', 'จีซาง', 'jisang', 'jisangakira', 'akira'],
  ['ชีส', 'cheese', 'cheesechayapol', 'chayapol'],
  ['มิน', 'min', 'minthanakrit', 'thanakrit'],
  ['สอนที', 'teach me', 'teachme', 'dicered'],
  ['รอซิส', 'รอ sis', 'รอsis', 'sis', 'diceblue'],
  ['ลองกอด', 'smoke', 'diceblue_ลองกอด'],
  ['ล็อกเป้า', 'lock pao', 'lockpao'],
  ['โซ๊ะเดิ้น', 'โซ๊ะ เดิ้น', 'so dern', 'sodern'],
  ['โคตรชอบเลยอ่ะ', 'โคตรชอบ', 'โคตรชอบเลย', 'hey i like you'],
  ['พูดไม่ฟัง', 'comeback no comeback'],
  ['ยิ่งคบยิ่งไม่รัก', 'why'],
  ['บิลเลียนแนร์', 'billionaire'],
  ['สไวป์อัพ', 'swipe up', 'swipeup'],
  ['ซีซั่น', 'season'],
  ['พูดไม่คิด', 'พูดไม่'],
  ['แค่อกยังไม่เท่าไหล่', 'not that bad'],
  ['อยากแชร์เรื่องราว', 'อยากแชร์รัก', 'your song', 'yoursong'],
  ['โมนาลิซ่า', 'mona lisa', 'monalisa'],
  ['แทรปยู', 'trap u', 'trapu'],
  ['เยสแมน', 'yes man', 'yesman'],
  ['แบง', 'bang'],
  ['สารคดี', 'documentary', 'the documentary'],
  ['วล็อก', 'วล็อค', 'vlog', 'dice_vlog'],
  ['โรลลิ่ง', 'rolling of the dice', 'the first roll'],
  ['เดบิวต์', 'เดบิ้ว', 'debut', 'debut showcase'],
  ['ไดซ์', 'dice', 'sonray', 'dice_sonray', 'sonraymusic'],
  ['บัส', 'bus', 'becauseofyouishine'],
  ['แกลชานี่', 'galchanie'],
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[#@[\](){}'"`.,!?:;_/|\\~^*+=<>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;
  if (Math.abs(la - lb) > 2) return 99;

  const prev = new Array<number>(lb + 1);
  const curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > 2) return 99;
    for (let j = 0; j <= lb; j++) prev[j] = curr[j];
  }
  return prev[lb];
}

function expandAliases(token: string): string[] {
  const out = new Set<string>([token]);
  for (const group of MEMBER_AND_SONG_ALIASES) {
    if (group.some((alias) => alias === token || (token.length >= 3 && alias.includes(token)))) {
      for (const alias of group) out.add(alias);
    }
  }
  return Array.from(out);
}

function collectConceptMatches(normQuery: string, allTokens: string[]): ConceptRule[] {
  const matched: ConceptRule[] = [];
  for (const rule of CONCEPT_RULES) {
    const hit = rule.triggers.some(
      (trig) =>
        normQuery.includes(trig) ||
        allTokens.some((tok) => tok === trig || (tok.length >= 2 && trig.includes(tok)))
    );
    if (hit) matched.push(rule);
  }
  return matched;
}

export const QUICK_SEARCH_PRESETS: { label: string; query: string }[] = [
  { label: 'DOCUMENTARY ทั้งหมด', query: 'DOCUMENTARY ทั้งหมด' },
  { label: 'VLOG ทั้งหมด', query: 'VLOG ทั้งหมด' },
  { label: 'ตั้งแต่เดบิวต์ & คลิปเก่า', query: 'ตั้งแต่เดบิวต์ คลิปเก่า' },
  { label: 'ROLLING OF THE DICE (ยุคแรก)', query: 'ROLLING OF THE DICE' },
  { label: 'ตลก & วาไรตี้', query: 'ตลก' },
  { label: 'DICE TO MEET YOU', query: 'DICE TO MEET YOU' },
  { label: 'MV & เพลงทั้งหมด', query: 'MV เพลง' },
  { label: 'กิน & อาหาร', query: 'กิน อร่อย' },
  { label: 'ผี & บ้านผีสิง', query: 'ผี' },
  { label: 'เต้น & Challenge', query: 'เต้น Challenge' },
  { label: 'เบื้องหลัง & Fancon', query: 'เบื้องหลัง Fancon' },
  { label: 'หมาเด็ก & อ้อน', query: 'หมาเด็ก อ้อน' },
];

export function scoreVideoMatch(video: VideoItem, rawQuery: string): number {
  const normQuery = normalizeText(rawQuery);
  if (!normQuery) return 0;

  const rawTitleLower = video.title.toLowerCase();
  const normTitle = normalizeText(video.title);
  const normCategory = normalizeText(video.category);
  const normPublished = normalizeText(video.publishedAgo);
  const titleWords = normTitle.split(' ').filter(Boolean);
  const rawTokens = normQuery.split(' ').filter(Boolean);

  // Concept matching uses full query + raw tokens before stripping modifier/filler words
  const conceptRules = collectConceptMatches(normQuery, rawTokens);

  const meaningfulTokens = rawTokens.filter((t) => !QUERY_FILLER_WORDS.has(t));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;
  const cleanedPhrase = tokens.join(' ');

  let score = 0;

  // 1. Direct exact phrase match in title (full query or filler-stripped phrase)
  if (normTitle.includes(normQuery)) {
    score += 160;
    if (normTitle.startsWith(normQuery)) score += 25;
  } else if (cleanedPhrase && normTitle.includes(cleanedPhrase)) {
    score += 130;
    if (normTitle.startsWith(cleanedPhrase)) score += 25;
  }

  // 2. Direct token + alias + fuzzy matching
  let matchedTokenCount = 0;
  for (const token of tokens) {
    const variants = expandAliases(token);
    let bestTokenScore = 0;

    for (const variant of variants) {
      const isPrimary = variant === token;
      const weight = isPrimary ? 1 : 0.88;

      if (normTitle.includes(variant)) {
        const wordExact = titleWords.includes(variant);
        bestTokenScore = Math.max(bestTokenScore, (wordExact ? 52 : 38) * weight);
      } else if (normCategory.includes(variant) || normPublished.includes(variant)) {
        bestTokenScore = Math.max(bestTokenScore, 26 * weight);
      } else if (isPrimary && token.length >= 3) {
        const maxDist = token.length >= 6 ? 2 : 1;
        for (const word of titleWords) {
          if (Math.abs(word.length - token.length) > maxDist) continue;
          const dist = levenshtein(token, word);
          if (dist <= maxDist) {
            bestTokenScore = Math.max(bestTokenScore, dist === 1 ? 24 : 15);
            break;
          }
        }
      }
    }

    if (bestTokenScore > 0) {
      matchedTokenCount++;
      score += bestTokenScore;
    }
  }

  if (tokens.length > 1 && matchedTokenCount === tokens.length) {
    score += 55;
  }

  // 3. Semantic concept/intent cluster expansion (e.g. "DOCUMENTARY", "ตั้งแต่เดบิวต์", "ตลก", "กิน", "ผี")
  let conceptHits = 0;
  let wantsOlderEra = false;

  for (const rule of conceptRules) {
    if (rule.preferOlderEra) {
      wantsOlderEra = true;
    }
    let ruleKeywordMatched = false;
    for (const kw of rule.keywords) {
      if (rawTitleLower.includes(kw) || normTitle.includes(kw)) {
        score += rule.directBoost ?? 34;
        conceptHits++;
        ruleKeywordMatched = true;
      }
    }
    if ((ruleKeywordMatched || matchedTokenCount > 0) && rule.boostCategories?.includes(video.category)) {
      score += 22;
    }
  }

  // 4. Era matching for old / debut queries using YouTube age metadata ("2 ปีที่แล้ว", "1 ปีที่แล้ว")
  if (wantsOlderEra) {
    if (normPublished.includes('2 ป')) {
      score += 58;
      conceptHits++;
    } else if (normPublished.includes('1 ป')) {
      score += 24;
      conceptHits++;
    }
  }

  // Require strong relevance if query had specific multi-token terms like "rolling of the dice"
  if (tokens.length > 1 && matchedTokenCount === 1 && tokens.includes('dice') && conceptHits === 0) {
    return 0;
  }

  if (matchedTokenCount === 0 && conceptHits === 0) {
    return 0;
  }

  // 5. Mild popularity tie-breaker so iconic clips surface cleanly
  score += Math.log10(Math.max(1, video.viewsCount) + 1) * 3;

  return score;
}

export function rankVideosByQuery(videos: VideoItem[], rawQuery: string): VideoItem[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return videos;

  const scored: { video: VideoItem; score: number }[] = [];
  for (const video of videos) {
    const score = scoreVideoMatch(video, trimmed);
    if (score >= 28) {
      scored.push({ video, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((item) => item.video);
}
