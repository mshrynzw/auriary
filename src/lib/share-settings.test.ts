/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_SHARE_SETTINGS, readShareSettings } from '@/lib/share-settings';

describe('公開設定の読み取り', () => {
  it('行が無いときはすべて表示にする', () => {
    expect(readShareSettings({})).toEqual(DEFAULT_SHARE_SETTINGS);
  });

  it('0 は非表示、1 は表示にする', () => {
    const settings = readShareSettings({
      hide_all: 1,
      share_mood: 0,
      share_income_expense_screen: 0,
    });
    expect(settings.hide_all).toBe(true);
    expect(settings.share_mood).toBe(false);
    expect(settings.share_income_expense_screen).toBe(false);
    expect(settings.share_daytime_level).toBe(true);
  });
});
