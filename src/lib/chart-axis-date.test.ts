/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import {
  CHART_AXIS_SATURDAY_FILL,
  CHART_AXIS_SUNDAY_FILL,
  CHART_AXIS_TICK_FILL,
  chartAxisTickFill,
  dailyAxisInterval,
  dailyAxisMeasureLabel,
  formatDailyAxisLabel,
  splitDailyAxisLabel,
  weekendColor,
} from './chart-axis-date';

describe('日別の横軸ラベル', () => {
  it('月/日と曜日を付ける', () => {
    expect(formatDailyAxisLabel(new Date(2026, 10, 7))).toBe('11/7（土）');
    expect(formatDailyAxisLabel(new Date(2026, 10, 8))).toBe('11/8（日）');
    expect(formatDailyAxisLabel(new Date(2026, 10, 9))).toBe('11/9（月）');
    expect(formatDailyAxisLabel(new Date(2026, 9, 26))).toBe('10/26（月）');
  });
});

describe('日別ラベルの2行', () => {
  it('日付と曜日に分ける', () => {
    expect(splitDailyAxisLabel('11/7（土）')).toEqual({ date: '11/7', weekday: '（土）' });
    expect(splitDailyAxisLabel('10/26（月）')).toEqual({ date: '10/26', weekday: '（月）' });
    expect(splitDailyAxisLabel('10/26〜11/1')).toBeNull();
    expect(splitDailyAxisLabel('2026年11月')).toBeNull();
  });

  it('幅計算は曜日の行を使い、1ヶ月分は毎日出す', () => {
    expect(dailyAxisMeasureLabel('11/7（土）')).toBe('（土）');
    expect(dailyAxisMeasureLabel('10/5〜10/11')).toBe('10/5〜10/11');
    expect(dailyAxisInterval(31)).toBe(0);
    expect(dailyAxisInterval(35)).toBe(0);
    expect(dailyAxisInterval(36)).toBe('preserveEnd');
  });
});

describe('土日の文字色', () => {
  it('土曜は青、日曜は赤、平日は色を付けない', () => {
    expect(weekendColor(new Date(2026, 10, 7))).toBe(CHART_AXIS_SATURDAY_FILL);
    expect(weekendColor(new Date(2026, 10, 8))).toBe(CHART_AXIS_SUNDAY_FILL);
    expect(weekendColor(new Date(2026, 10, 9))).toBeUndefined();
  });
});

describe('横軸の文字色', () => {
  it('土曜は青、日曜は赤、平日と期間ラベルは軸の色', () => {
    expect(chartAxisTickFill(formatDailyAxisLabel(new Date(2026, 10, 7)))).toBe(
      CHART_AXIS_SATURDAY_FILL,
    );
    expect(chartAxisTickFill(formatDailyAxisLabel(new Date(2026, 10, 8)))).toBe(
      CHART_AXIS_SUNDAY_FILL,
    );
    expect(chartAxisTickFill(formatDailyAxisLabel(new Date(2026, 10, 9)))).toBe(
      CHART_AXIS_TICK_FILL,
    );
    expect(chartAxisTickFill('10/26〜11/1', '#111')).toBe('#111');
    expect(chartAxisTickFill('2026年11月')).toBe(CHART_AXIS_TICK_FILL);
    expect(chartAxisTickFill('11/7')).toBe(CHART_AXIS_TICK_FILL);
    expect(chartAxisTickFill('（土）')).toBe(CHART_AXIS_SATURDAY_FILL);
    expect(chartAxisTickFill('（日）')).toBe(CHART_AXIS_SUNDAY_FILL);
  });
});
