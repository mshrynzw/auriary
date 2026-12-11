/**
 * 日記本文の感情スコア（AI分析）。
 * 算出はアプリ内の辞書で行い、外部の感情分析 API は呼ばない。
 */

import { analyzeSentimentLexicon, type SentimentAnalysisResult } from './lexicon';

export type { HighlightedWord, SentimentAnalysisResult } from './lexicon';

export async function analyzeSentiment(text: string): Promise<SentimentAnalysisResult> {
  return analyzeSentimentLexicon(text);
}
