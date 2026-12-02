import { VideoCategory, VideoItem } from '../types/video';

interface ConceptRule {
  triggers: string[];
  keywords: string[];
  boostCategories?: Exclude<VideoCategory, 'ทั้งหมด'>[];
  isEraRule?: boolean;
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
  'และ',
  'กับ',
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

const ERA_TRIGGER_WORDS = new Set([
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
  'old',
  'early',
  'first',
  '2024',
  'prologue',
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
      'ไดซ์บัสกิ้งทัวร์ทั่วไทย',
      '15 จังหวัด',
      'first concert documentary',
    ],
    boostCategories: ['Documentary'],
    directBoost: 55,
  },
  {
    triggers: [
      'vlog',
      'วล็อก',
      'วล็อค',
      'บล็อก',
      'dice_vlog',
      'vlogทั้งหมด',
      'ชีวิตประจำวัน',
    ],
    keywords: ['vlog', '[vlog]', '#dice_vlog', 'dice_vlog'],
    boostCategories: ['VLOG'],
    directBoost: 60,
  },
  {
    triggers: [
      'studio recording',
      'studio version',
      'official audio',
      'stripped',
      'อัดเสียง',
      'ห้องอัด',
    ],
    keywords: [
      'studio recording',
      'official audio',
      'stripped & live',
      'performance video (studio version)',
      'follow me version',
      'morning ver.',
      '(facetime)',
      '(top view)',
    ],
    boostCategories: ['Studio Recording'],
    directBoost: 56,
  },
  {
    triggers: ['diceary', 'album', 'อัลบั้ม', 'possibilities'],
    keywords: ['album diceary', 'possibilities', '1st album diceary'],
    boostCategories: ['Album DICEary'],
    directBoost: 58,
  },
  {
    triggers: ['year one', 'ครบรอบ 1 ปี', 'birthday but with dice', '1st anniversary'],
    keywords: ['dice year one', 'birthday but with dice', 'ครบรอบ 1 ปีของ dice'],
    boostCategories: ['DICE YEAR ONE'],
    directBoost: 58,
  },
  {
    triggers: ['playlist', 'เพลย์ลิสต์', 'dice playlist'],
    keywords: ['[dice playlist]'],
    boostCategories: ['DICE PLAYLIST'],
    directBoost: 56,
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
      'catexpoขอนแก่น',
      'ครั้งแรกในนามวง',
    ],
    isEraRule: true,
    directBoost: 52,
  },
  {
    triggers: ['ตลก', 'ฮา', 'ขำ', 'จี้', 'กาว', 'ปั่น', 'วาไรตี้', 'funny', 'comedy', 'laugh', 'variety', 'hilarious'],
    keywords: [
      'ตลก',
      'ฮา',
      'ขำ',
      'สนุก',
      'ป่วน',
      'ปั่น',
      'แกล้ง',
      'วาไรตี้',
      'dice to meet you',
      'kook-koo',
      'ลื้อตอบให้ไว',
      'บ้านผีสิง',
      'ศึก',
      'เกม',
      '😂',
      '🤣',
    ],
    boostCategories: ['วาไรตี้ & พิเศษ'],
    directBoost: 45,
  },
  {
    triggers: ['กิน', 'อาหาร', 'ของกิน', 'อร่อย', 'หิว', 'ชิม', 'รีวิวอาหาร', 'food', 'eat', 'eating', 'mukbang', 'yummy', 'snack'],
    keywords: [
      'กิน',
      'ชิม',
      'อร่อย',
      'อาหาร',
      'ซู้ด',
      'รีวิวกิน',
      'ของอร่อย',
      'ลื้อตอบให้ไว แล้วอั๊วจะให้กิน',
      'แซ่บ',
      'ข้าว',
      'ขนม',
      'คาเฟ่',
      'ร้าน',
      '😋',
      '🍜',
      '🍕',
      '🍰',
    ],
    directBoost: 45,
  },
  {
    triggers: ['ผี', 'หลอน', 'กลัว', 'น่ากลัว', 'สยอง', 'ฮาโลวีน', 'ghost', 'horror', 'scary', 'haunted', 'halloween'],
    keywords: [
      'ผี',
      'บ้านผีสิง',
      'ghost',
      'ghost board',
      'กล่องผี',
      'วิญญาณ',
      'kook-koo',
      'หลอน',
      'กรี๊ด',
      'under the castle',
      '👻',
      'halloween',
      'สยอง',
    ],
    directBoost: 50,
  },
  {
    triggers: ['เที่ยว', 'ท่องเที่ยว', 'ทัวร์', 'ทะเล', 'ต่างจังหวัด', 'ต่างประเทศ', 'travel', 'trip', 'tour', 'vacation', 'busan'],
    keywords: [
      'เที่ยว',
      'ทัวร์',
      'บัสกิ้งทัวร์',
      '15 จังหวัด',
      'busan',
      'ปูซาน',
      'โคราช',
      'ทะเล',
      'เทศกาลเที่ยวเมืองไทย',
      'fancon tour',
      '🌊',
      '🏖️',
      '🇰🇷',
    ],
    directBoost: 42,
  },
  {
    triggers: ['เต้น', 'ท่าเต้น', 'ซ้อมเต้น', 'โคฟ', 'โคฟเวอร์', 'ชาเลนจ์', 'dance', 'dancing', 'choreo', 'choreography', 'challenge', 'cover'],
    keywords: [
      'dance',
      'performance',
      'practice',
      'challenge',
      'เต้น',
      'ซ้อม',
      'fancam',
      'cover',
    ],
    boostCategories: ['Dance & Practice'],
    directBoost: 42,
  },
  {
    triggers: ['เพลง', 'ฟังเพลง', 'เอ็มวี', 'มิวสิก', 'ร้องเพลง', 'ซิงเกิล', 'mv', 'music', 'song', 'ost', 'single', 'audio', 'lyric'],
    keywords: [
      'official mv',
      'mv',
      'music',
      'song',
      'ost',
      'single',
      'audio',
      'lyric',
      'fanchant',
      'mona lisa',
      'trap u',
      'yes man',
      'bang',
      'โคตรชอบเลยอ่ะ',
      'พูดไม่คิด',
      'พูดไม่ฟัง',
      'ยิ่งคบยิ่งไม่รัก',
      'billionaire',
      'swipe up',
      'แค่อกยังไม่เท่าไหล่',
      'อยากแชร์เพลงรัก',
      'รอ sis',
      'สอนที',
      'ลองกอด',
      'ล็อกเป้า',
      'โซ๊ะ เดิ้น',
      'season',
    ],
    boostCategories: ['MV & Reaction', 'Studio Recording'],
    directBoost: 42,
  },
  {
    triggers: ['น่ารัก', 'อ้อน', 'ดื้อ', 'หมาเด็ก', 'หล่อ', 'ใจฟู', 'ละมุน', 'cute', 'adorable', 'sweet', 'lovely'],
    keywords: [
      'น่ารัก',
      'อ้อน',
      'ดื้อ',
      'ซน',
      'หมาเด็ก',
      'พี่สาว',
      '🐶',
      '🎀',
      '🥺',
      '💖',
      'ติ่งแฟน',
    ],
    directBoost: 44,
  },
  {
    triggers: ['กีฬา', 'บาส', 'บาสเกตบอล', 'แข่ง', 'แข่งขัน', 'เกม', 'sport', 'basket', 'basketball', 'game', 'match'],
    keywords: [
      'แข่ง',
      'บาส',
      'basket',
      '3 fight 3',
      'เกม',
      'game',
      'ศึก',
      'ทาย',
      'ลื้อตอบให้ไว',
      '⚽',
      '🏀',
      '⛹🏻‍♂️',
    ],
    directBoost: 44,
  },
  {
    triggers: ['เบื้องหลัง', 'กองถ่าย', 'ซ้อม', 'คอนเสิร์ต', 'แฟนคอน', 'behind', 'bts', 'making', 'concert', 'fancon'],
    keywords: [
      'behind the scenes',
      'behind',
      'making',
      'practice',
      'fancon',
      'concert',
      'mystic roll',
      'the entertainer',
      'thunder dome',
      'light as one',
      'เบื้องหลัง',
      'ซ้อม',
    ],
    boostCategories: ['เบื้องหลัง (Behind)', 'Stage & Concert'],
    directBoost: 42,
  },
  {
    triggers: ['รีแอค', 'รีแอคชั่น', 'ปฏิกิริยา', 'reaction', 'react'],
    keywords: ['reaction', 'react', 'dice reaction', 'รีแอค'],
    directBoost: 50,
  },
  {
    triggers: ['ไลฟ์', 'ไลฟ์สด', 'ถ่ายทอดสด', 'live', 'stream'],
    keywords: ['[live]', 'live', 'ไลฟ์'],
    boostCategories: ['ไลฟ์สด'],
    directBoost: 44,
  },
  {
    triggers: ['วันเกิด', 'แฮปปี้เบิร์ดเดย์', 'birthday', 'hbd'],
    keywords: ['birthday', 'happy', 'วันเกิด', '🎂'],
    directBoost: 48,
  },
  {
    triggers: ['ซับไทย', 'ซับอิ้ง', 'อังกฤษ', 'eng sub', 'engsub', 'sub'],
    keywords: ['eng sub', 'engsub'],
    directBoost: 45,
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
  ['รอซิส', 'รอ sis', 'รอsis', 'diceblue'],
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
  ['อยากแชร์เพลงรัก', 'อยากแชร์เรื่องราว', 'your song', 'yoursong'],
  ['โมนาลิซ่า', 'mona lisa', 'monalisa'],
  ['แทรปยู', 'trap u', 'trapu'],
  ['เยสแมน', 'yes man', 'yesman'],
  ['แบง', 'bang'],
  ['สารคดี', 'documentary'],
  ['วล็อก', 'วล็อค', 'vlog', 'dice_vlog'],
  ['โรลลิ่ง', 'rolling of the dice', 'the first roll'],
  ['เดบิวต์', 'เดบิ้ว', 'debut', 'debut showcase'],
  ['บัส', 'bus', 'becauseofyouishine'],
  ['แกลชานี่', 'galchanie'],
];

const ASCII_ONLY_RE = /^[a-z0-9\s]+$/;

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[#@&[\](){}'"`.,!?:;_/|\\~^*+=<>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesTermInText(normText: string, words: string[], term: string): { matched: boolean; exactWord: boolean } {
  if (!term) return { matched: false, exactWord: false };

  if (words.includes(term)) {
    return { matched: true, exactWord: true };
  }

  // Multi-word phrase check with word boundaries for ASCII
  if (term.includes(' ')) {
    if (ASCII_ONLY_RE.test(term)) {
      const re = new RegExp(`(?:^|\\s)${escapeRegExp(term)}(?:$|\\s)`);
      return { matched: re.test(normText), exactWord: true };
    }
    return { matched: normText.includes(term), exactWord: true };
  }

  // Short ASCII tokens (<= 5 chars like "min", "apo", "doc", "mv") MUST match full word only,
  // never inside unrelated words like "mini", "tadapop", "maddoc", "coming".
  if (ASCII_ONLY_RE.test(term)) {
    if (term.length <= 5) {
      return { matched: false, exactWord: false };
    }
    return { matched: normText.includes(term), exactWord: false };
  }

  // Thai words (no spaces between words in Thai)
  if (term.length >= 2 && normText.includes(term)) {
    return { matched: true, exactWord: false };
  }

  return { matched: false, exactWord: false };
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
    if (group.some((alias) => alias === token)) {
      for (const alias of group) out.add(alias);
    }
  }
  return Array.from(out);
}

function collectConceptMatches(normQuery: string, rawTokens: string[]): ConceptRule[] {
  const matched: ConceptRule[] = [];
  for (const rule of CONCEPT_RULES) {
    const hit = rule.triggers.some((trig) => {
      if (rawTokens.includes(trig)) return true;
      if (trig.includes(' ')) {
        return normQuery.includes(trig);
      }
      if (ASCII_ONLY_RE.test(trig)) {
        const re = new RegExp(`(?:^|\\s)${escapeRegExp(trig)}(?:$|\\s)`);
        return re.test(normQuery);
      }
      // Thai trigger inside joined Thai query (e.g. "เพลงรัก" contains "เพลง")
      return trig.length >= 3 && normQuery.includes(trig);
    });
    if (hit) matched.push(rule);
  }
  return matched;
}

export const QUICK_SEARCH_PRESETS: { label: string; labelEn: string; query: string }[] = [
  { label: 'DOCUMENTARY ทั้งหมด', labelEn: 'All DOCUMENTARY', query: 'DOCUMENTARY ทั้งหมด' },
  { label: 'VLOG ทั้งหมด', labelEn: 'All VLOGs', query: 'VLOG ทั้งหมด' },
  { label: 'ตั้งแต่เดบิวต์ & คลิปเก่า', labelEn: 'Debut & Old Clips', query: 'ตั้งแต่เดบิวต์ คลิปเก่า' },
  { label: 'ROLLING OF THE DICE (ยุคแรก)', labelEn: 'ROLLING OF THE DICE (Early Era)', query: 'ROLLING OF THE DICE' },
  { label: 'ตลก & วาไรตี้', labelEn: 'Funny & Variety', query: 'ตลก' },
  { label: 'DICE TO MEET YOU', labelEn: 'DICE TO MEET YOU', query: 'DICE TO MEET YOU' },
  { label: 'MV & เพลงทั้งหมด', labelEn: 'MV & Songs', query: 'MV เพลง' },
  { label: 'BUSDICE & SONRAY SHOWCASE', labelEn: 'BUSDICE & SONRAY SHOWCASE', query: 'BUSDICE SONRAY SHOWCASE' },
  { label: 'กิน & อาหาร', labelEn: 'Food & Eating', query: 'กิน อร่อย' },
  { label: 'ผี & บ้านผีสิง', labelEn: 'Ghost & Haunted', query: 'ผี' },
  { label: 'เต้น & Challenge', labelEn: 'Dance & Challenge', query: 'เต้น Challenge' },
  { label: 'เบื้องหลัง & Fancon', labelEn: 'Behind & Fancon', query: 'เบื้องหลัง Fancon' },
  { label: 'หมาเด็ก & อ้อน', labelEn: 'Cute & Sweet', query: 'หมาเด็ก อ้อน' },
];

export function scoreVideoMatch(video: VideoItem, rawQuery: string): number {
  const normQuery = normalizeText(rawQuery);
  if (!normQuery) return 0;

  const rawTitleLower = video.title.toLowerCase();
  const normTitle = normalizeText(video.title);
  const normCategory = normalizeText(video.category);
  const normPublished = normalizeText(video.publishedAgo);
  const isTadaChannel = video.channelId === 'yt-UChvk1ez0-qeKEn12-CYxrzQ';
  const titleWords = normTitle.split(' ').filter(Boolean);
  const categoryWords = normCategory.split(' ').filter(Boolean);
  const publishedWords = normPublished.split(' ').filter(Boolean);
  const rawTokens = normQuery.split(' ').filter(Boolean);

  const conceptRules = collectConceptMatches(normQuery, rawTokens);

  const meaningfulTokens = rawTokens.filter((t) => !QUERY_FILLER_WORDS.has(t));
  const tokens = meaningfulTokens.length > 0 ? meaningfulTokens : rawTokens;
  const nonEraTokens = tokens.filter((t) => !ERA_TRIGGER_WORDS.has(t));
  const hasTopicBeyondEra =
    nonEraTokens.length > 0 || conceptRules.some((r) => !r.isEraRule);
  const cleanedPhrase = tokens.join(' ');

  let score = 0;

  // 1. Direct exact phrase match in title (full query or filler-stripped phrase)
  const fullPhraseMatch = matchesTermInText(normTitle, titleWords, normQuery);
  const cleanPhraseMatch = cleanedPhrase
    ? matchesTermInText(normTitle, titleWords, cleanedPhrase)
    : { matched: false, exactWord: false };

  let phraseMatched = false;
  if (fullPhraseMatch.matched) {
    score += 170;
    if (normTitle.startsWith(normQuery)) score += 25;
    phraseMatched = true;
  } else if (cleanPhraseMatch.matched && (!hasTopicBeyondEra || !ERA_TRIGGER_WORDS.has(cleanedPhrase))) {
    score += 140;
    if (normTitle.startsWith(cleanedPhrase)) score += 25;
    phraseMatched = true;
  }

  // 2. Direct token + alias + fuzzy matching
  let matchedTokenCount = 0;
  let matchedNonEraNonGenericCount = 0;

  for (const token of tokens) {
    if (tokens.length > 1 && token.length === 1) continue;

    const variants = expandAliases(token);
    let bestTokenScore = 0;

    for (const variant of variants) {
      const isPrimary = variant === token;
      const weight = isPrimary ? 1 : 0.9;

      const titleHit = matchesTermInText(normTitle, titleWords, variant);
      if (titleHit.matched) {
        bestTokenScore = Math.max(bestTokenScore, (titleHit.exactWord ? 56 : 40) * weight);
      } else if (
        matchesTermInText(normCategory, categoryWords, variant).matched ||
        matchesTermInText(normPublished, publishedWords, variant).matched
      ) {
        bestTokenScore = Math.max(bestTokenScore, 24 * weight);
      } else if (isPrimary && token.length >= 4) {
        const maxDist = token.length >= 7 ? 2 : 1;
        for (const word of titleWords) {
          if (Math.abs(word.length - token.length) > maxDist) continue;
          const dist = levenshtein(token, word);
          if (dist <= maxDist) {
            bestTokenScore = Math.max(bestTokenScore, dist === 1 ? 26 : 16);
            break;
          }
        }
      }
    }

    if (bestTokenScore === 0 && isTadaChannel && ['tada', 'tadalabels', 'labels', 'lebals'].includes(token)) {
      bestTokenScore = 48;
    }

    if (bestTokenScore > 0) {
      matchedTokenCount++;
      if (!ERA_TRIGGER_WORDS.has(token) && token !== 'dice') {
        matchedNonEraNonGenericCount++;
      }
      score += bestTokenScore;
    }
  }

  if (tokens.length > 1 && matchedTokenCount === tokens.length) {
    score += 65;
  }

  // 3. Semantic concept/intent cluster expansion
  let nonEraConceptHits = 0;
  let eraConceptHits = 0;
  let wantsOlderEra = false;

  for (const rule of conceptRules) {
    if (rule.isEraRule) {
      wantsOlderEra = true;
    }

    let ruleKeywordMatched = false;
    for (const kw of rule.keywords) {
      const hitInTitle = ASCII_ONLY_RE.test(kw)
        ? matchesTermInText(normTitle, titleWords, kw).matched
        : rawTitleLower.includes(kw) || normTitle.includes(kw);

      if (hitInTitle) {
        score += rule.directBoost ?? 36;
        if (rule.isEraRule) {
          eraConceptHits++;
        } else {
          nonEraConceptHits++;
        }
        ruleKeywordMatched = true;
      }
    }

    if (
      (ruleKeywordMatched || matchedNonEraNonGenericCount > 0) &&
      rule.boostCategories?.includes(video.category)
    ) {
      score += 20;
    }
  }

  // 4. Era scoring:
  // If user asked for a topic + old/debut (e.g. "VLOG เก่า", "MV เดบิวต์"),
  // require the topic itself to match FIRST, then boost older clips.
  if (hasTopicBeyondEra && nonEraTokens.length > 0) {
    if (!phraseMatched && matchedNonEraNonGenericCount === 0 && nonEraConceptHits === 0) {
      return 0;
    }
  }

  if (wantsOlderEra) {
    if (normPublished.includes('2 ป') || normPublished.includes('2 year')) {
      score += 58;
      eraConceptHits++;
    } else if (normPublished.includes('1 ป') || normPublished.includes('1 year')) {
      score += 22;
      eraConceptHits++;
    }
  }

  // Require strong relevance if multi-token query only matched generic channel name "dice"
  if (
    tokens.length > 1 &&
    !phraseMatched &&
    matchedNonEraNonGenericCount === 0 &&
    nonEraConceptHits === 0 &&
    eraConceptHits === 0
  ) {
    return 0;
  }

  if (matchedTokenCount === 0 && nonEraConceptHits === 0 && eraConceptHits === 0) {
    return 0;
  }

  // 5. Mild popularity tie-breaker
  score += Math.log10(Math.max(1, video.viewsCount) + 1) * 2.5;

  return score;
}

export function rankVideosByQuery(videos: VideoItem[], rawQuery: string): VideoItem[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return videos;

  const scored: { video: VideoItem; score: number }[] = [];
  for (const video of videos) {
    const score = scoreVideoMatch(video, trimmed);
    if (score >= 30) {
      scored.push({ video, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((item) => item.video);
}
