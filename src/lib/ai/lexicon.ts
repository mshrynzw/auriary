/**
 * 日記本文の感情スコア。外部 API は使わず、単語リストで算出する。
 * 活用は形態素解析を使わず、語幹をリストに含めて部分一致で拾う。
 */

export interface HighlightedWord {
  word: string;
  sentiment: 'positive' | 'negative';
  score: number;
  position: number;
}

export interface SentimentAnalysisResult {
  sentiment: 'positive' | 'neutral' | 'negative';
  score: number;
  confidence: number;
  highlighted_words: HighlightedWord[];
  overall_sentiment_score: number;
  model_used?: string;
}

export const LEXICON_MODEL = 'lexicon';

const POSITIVE_WORDS = [
  '良い',
  'よい',
  'いい',
  '楽しい',
  '楽し',
  '嬉しい',
  '嬉し',
  'うれしい',
  '幸せ',
  'しあわせ',
  '素晴らしい',
  'すばらしい',
  '最高',
  '快適',
  '心地よい',
  'ここちよい',
  '爽快',
  '清々しい',
  'すがすがしい',
  '優しい',
  'やさしい',
  '親切',
  '温かい',
  'あたたかい',
  '穏やか',
  'おだやか',
  '元気',
  '健康',
  '感謝する',
  '感謝',
  '希望',
  '期待',
  '興奮',
  '感動',
  '感激',
  '愛してる',
  '愛する',
  '愛',
  '喜び',
  'よろこび',
  '笑顔',
  'えがお',
  '成功',
  '達成',
  '成長',
  '進歩',
  '改善',
  '向上',
  '楽しむ',
  '笑う',
  '好き',
  '大好き',
  'ありがとう',
  '充実',
  '満足',
  '安心',
  '前向き',
  '積極的',
  'ワクワク',
  'ドキドキ',
];

const NEGATIVE_WORDS = [
  '悪い',
  'わるい',
  '悲しい',
  '悲し',
  'かなしい',
  '辛い',
  'つらい',
  'つら',
  '苦しい',
  '苦し',
  'くるしい',
  '痛い',
  'いたい',
  '怖い',
  'こわい',
  '恐ろしい',
  'おそろしい',
  '嫌',
  'いや',
  '寂しい',
  '寂し',
  'さびしい',
  '虚しい',
  'むなしい',
  'むなし',
  '無力感',
  '無力',
  'だるい',
  'しんどい',
  '疲れた',
  'つかれた',
  '苦痛',
  '痛み',
  'いたみ',
  '苦しみ',
  'くるしみ',
  '不安',
  '心配',
  '恐れ',
  'おそれ',
  '恐怖',
  '怒り',
  'いかり',
  'ストレス',
  '緊張',
  '焦り',
  'あせり',
  '憂鬱',
  'ゆううつ',
  '失望',
  '絶望',
  '孤独',
  '疲労',
  '倦怠',
  '失敗',
  '挫折',
  '後悔',
  '嫌い',
  '憎い',
  'にくい',
  '怒る',
  '落ち込む',
  '焦る',
  '疲れ',
  'つかれ',
  'イライラ',
  '後ろ向き',
  '消極的',
  '無気力',
  'やる気がない',
];

const ENTRIES: Array<{ word: string; sentiment: 'positive' | 'negative' }> = [
  ...POSITIVE_WORDS.map((word) => ({ word, sentiment: 'positive' as const })),
  ...NEGATIVE_WORDS.map((word) => ({ word, sentiment: 'negative' as const })),
].sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word, 'ja'));

function overlaps(start: number, end: number, ranges: Array<[number, number]>): boolean {
  return ranges.some(([rangeStart, rangeEnd]) => start < rangeEnd && end > rangeStart);
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * 本文から 1〜10 の感情スコアと注目ワードを返す。
 * 一致が無いときは 5（ニュートラル）。長い語を先に取り、同じ箇所は一度だけ数える。
 */
export function analyzeSentimentLexicon(text: string): SentimentAnalysisResult {
  const ranges: Array<[number, number]> = [];
  const highlightedWords: HighlightedWord[] = [];

  for (const entry of ENTRIES) {
    let from = 0;
    while (from <= text.length - entry.word.length) {
      const index = text.indexOf(entry.word, from);
      if (index === -1) {
        break;
      }
      const end = index + entry.word.length;
      if (!overlaps(index, end, ranges)) {
        ranges.push([index, end]);
        highlightedWords.push({
          word: entry.word,
          sentiment: entry.sentiment,
          score: entry.sentiment === 'positive' ? 0.7 : -0.7,
          position: index,
        });
      }
      from = index + entry.word.length;
    }
  }

  highlightedWords.sort((a, b) => a.position - b.position);
  const positive = highlightedWords.filter((word) => word.sentiment === 'positive').length;
  const negative = highlightedWords.filter((word) => word.sentiment === 'negative').length;
  const total = positive + negative;
  const overall = total === 0 ? 0 : round3((positive - negative) / total);
  const score = Math.max(1, Math.min(10, Math.round(5 + overall * 4)));
  const sentiment = overall > 0.15 ? 'positive' : overall < -0.15 ? 'negative' : 'neutral';
  const confidence = total === 0 ? 0 : round3(Math.min(1, total / (total + 2)));

  return {
    sentiment,
    score,
    confidence,
    highlighted_words: highlightedWords,
    overall_sentiment_score: overall,
    model_used: LEXICON_MODEL,
  };
}
