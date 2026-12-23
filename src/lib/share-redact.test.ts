/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_SHARE_SETTINGS } from '@/lib/share-settings';
import { diaryNoteMatchesKeyword, redactDiaryForViewer } from '@/lib/share-redact';
import type { DiaryRow } from '@/schemas';

function diary(overrides: Partial<DiaryRow> = {}): DiaryRow {
  return {
    id: 1,
    user_id: 1 as DiaryRow['user_id'],
    journal_date: '2026-11-06' as unknown as DiaryRow['journal_date'],
    sleep_start_at: '2026-11-05T23:00:00.000Z' as unknown as DiaryRow['sleep_start_at'],
    sleep_end_at: '2026-11-06T07:00:00.000Z' as unknown as DiaryRow['sleep_end_at'],
    bath_start_at: '2026-11-06T21:00:00.000Z' as unknown as DiaryRow['bath_start_at'],
    bath_end_at: '2026-11-06T21:30:00.000Z' as unknown as DiaryRow['bath_end_at'],
    sleep_quality: 7,
    bipolar_self_level: 4,
    wake_level: 6,
    daytime_level: 5,
    pre_sleep_level: 5,
    med_adherence_level: 8,
    appetite_level: 6,
    sleep_desire_level: 4,
    exercise_level: 3,
    systolic: 120,
    diastolic: 80,
    pulse: 70,
    note: '秘密の本文',
    has_od: false,
    od_times: [],
    has_alcohol: false,
    alcohol_times: [],
    ai_summary: '要約',
    ai_topics: { 生活: 1 },
    mood: 8,
    sentiment_analysis_result: {
      sentiment: 'positive',
      score: 8,
      confidence: 0.9,
      highlighted_words: [{ word: '楽しい', sentiment: 'positive', score: 1, position: 0 }],
      overall_sentiment_score: 0.5,
    },
    share_note: true,
    source_id: null,
    created_at: '2026-11-06T00:00:00.000Z',
    updated_at: '2026-11-06T00:00:00.000Z',
    deleted_at: null,
    created_by: 1 as unknown as DiaryRow['created_by'],
    updated_by: 1 as unknown as DiaryRow['updated_by'],
    deleted_by: null,
    ...overrides,
  };
}

describe('閲覧者向けの日記マスク', () => {
  it('日付の本文が非公開なら本文・要約・強調だけを落とし、スコアは残す', () => {
    const redacted = redactDiaryForViewer(diary({ share_note: false }), DEFAULT_SHARE_SETTINGS);
    expect(redacted.note).toBeNull();
    expect(redacted.ai_summary).toBeNull();
    expect(redacted.ai_topics).toBeNull();
    expect(redacted.sentiment_analysis_result?.highlighted_words).toEqual([]);
    expect(redacted.mood).toBe(8);
    expect(redacted.daytime_level).toBe(5);
    expect(redacted.systolic).toBe(120);
  });

  it('項目が非公開ならその値だけを落とす', () => {
    const redacted = redactDiaryForViewer(diary(), {
      ...DEFAULT_SHARE_SETTINGS,
      share_mood: false,
      share_sleep_hours: false,
      share_systolic: false,
    });
    expect(redacted.mood).toBeNull();
    expect(redacted.sleep_start_at).toBeNull();
    expect(redacted.sleep_end_at).toBeNull();
    expect(redacted.systolic).toBeNull();
    expect(redacted.diastolic).toBe(80);
    expect(redacted.note).toBe('秘密の本文');
  });

  it('非公開の本文はキーワード検索に使わない', () => {
    const hidden = redactDiaryForViewer(diary({ share_note: false }), DEFAULT_SHARE_SETTINGS);
    expect(diaryNoteMatchesKeyword(hidden, '秘密')).toBe(false);
    expect(diaryNoteMatchesKeyword(diary(), '秘密')).toBe(true);
  });
});
