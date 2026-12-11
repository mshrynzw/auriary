import { describe, expect, it } from 'vitest';
import { analyzeSentimentLexicon } from './lexicon';

describe('analyzeSentimentLexicon', () => {
  it('一致が無い本文は 5 のニュートラルになる', () => {
    const result = analyzeSentimentLexicon('今日は会議があった。');
    expect(result.sentiment).toBe('neutral');
    expect(result.score).toBe(5);
    expect(result.confidence).toBe(0);
    expect(result.highlighted_words).toEqual([]);
    expect(result.overall_sentiment_score).toBe(0);
    expect(result.model_used).toBe('lexicon');
  });

  it('ポジティブな語と、その活用を 1 件として数える', () => {
    const result = analyzeSentimentLexicon('今日は楽しかった。');
    expect(result.sentiment).toBe('positive');
    expect(result.score).toBe(9);
    expect(result.highlighted_words.map((word) => word.word)).toEqual(['楽し']);
    expect(result.highlighted_words[0]?.position).toBe(3);
  });

  it('ネガティブな語は 1 に近いスコアになる', () => {
    const result = analyzeSentimentLexicon('とても悲しかった。');
    expect(result.sentiment).toBe('negative');
    expect(result.score).toBe(1);
    expect(result.highlighted_words.map((word) => word.word)).toEqual(['悲し']);
  });

  it('長い語を優先し、含まれる短い語は重ねて数えない', () => {
    const result = analyzeSentimentLexicon('疲れたので休んだ。感謝する。');
    expect(result.highlighted_words.map((word) => word.word)).toEqual(['疲れた', '感謝する']);
    expect(result.sentiment).toBe('neutral');
    expect(result.score).toBe(5);
  });

  it('空文字は注目ワードなしの 5 になる', () => {
    const result = analyzeSentimentLexicon('');
    expect(result.score).toBe(5);
    expect(result.highlighted_words).toEqual([]);
  });
});
