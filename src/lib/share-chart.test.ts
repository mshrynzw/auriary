/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_SHARE_SETTINGS } from '@/lib/share-settings';
import { ALL_CHART_SHARE_FLAGS, chartShareFlags } from '@/lib/share-chart';

describe('グラフに出す公開項目', () => {
  it('所有者はすべて出す', () => {
    expect(chartShareFlags(null)).toEqual(ALL_CHART_SHARE_FLAGS);
  });

  it('非公開の項目はグラフにも出さない', () => {
    const flags = chartShareFlags({
      ...DEFAULT_SHARE_SETTINGS,
      share_od: false,
      share_alcohol: false,
      share_income_expense_screen: false,
      share_mood: false,
    });
    expect(flags.odTimes).toBe(false);
    expect(flags.alcoholTimes).toBe(false);
    expect(flags.paymentTotal).toBe(false);
    expect(flags.depositTotal).toBe(false);
    expect(flags.mood).toBe(false);
    expect(flags.sleepHours).toBe(true);
  });
});
