/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_SHARE_SETTINGS } from '@/lib/share-settings';
import { bulkDiaryShareFormSchema, shareSettingsFormSchema } from '@/schemas';

describe('公開設定フォーム', () => {
  it('すべて表示の入力を受け取る', () => {
    expect(shareSettingsFormSchema.parse(DEFAULT_SHARE_SETTINGS)).toEqual(DEFAULT_SHARE_SETTINGS);
  });

  it('真偽値以外は拒否する', () => {
    expect(
      shareSettingsFormSchema.safeParse({ ...DEFAULT_SHARE_SETTINGS, hide_all: 1 }).success,
    ).toBe(false);
  });

  it('日記本文の一括設定は真偽値だけを受け取る', () => {
    expect(bulkDiaryShareFormSchema.parse({ share_note: false })).toEqual({ share_note: false });
    expect(bulkDiaryShareFormSchema.safeParse({ share_note: 'no' }).success).toBe(false);
  });
});
