import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

export const CHART_AXIS_TICK_FILL = 'oklch(0.129 0.042 264.695)';
export const CHART_AXIS_SATURDAY_FILL = '#2563eb';
export const CHART_AXIS_SUNDAY_FILL = '#dc2626';

/** 2行・11pxで毎日出せる点数。過去1ヶ月（最大32日ほど）を含む。 */
export const DAILY_AXIS_EVERY_DAY_LIMIT = 35;

export const DAILY_AXIS_FONT_SIZE = 11;

const DAILY_AXIS_LABEL = /^(.*)(（[月火水木金土日]）)$/;

export function formatDailyAxisLabel(date: Date): string {
  return format(date, 'M/d（E）', { locale: ja });
}

export function splitDailyAxisLabel(label: string): { date: string; weekday: string } | null {
  const matched = DAILY_AXIS_LABEL.exec(label);
  if (!matched) return null;
  return { date: matched[1] ?? '', weekday: matched[2] ?? '' };
}

/** 2行のうち広い行。Recharts が間引くときの幅計算に使う。 */
export function dailyAxisMeasureLabel(label: string): string {
  return splitDailyAxisLabel(label)?.weekday ?? label;
}

export function dailyAxisInterval(pointCount: number): 0 | 'preserveEnd' {
  return pointCount <= DAILY_AXIS_EVERY_DAY_LIMIT ? 0 : 'preserveEnd';
}

export function weekendColor(date: Date): string | undefined {
  const day = date.getDay();
  if (day === 0) return CHART_AXIS_SUNDAY_FILL;
  if (day === 6) return CHART_AXIS_SATURDAY_FILL;
  return undefined;
}

export function chartAxisTickFill(label: string, fallback = CHART_AXIS_TICK_FILL): string {
  if (label.endsWith('（土）')) return CHART_AXIS_SATURDAY_FILL;
  if (label.endsWith('（日）')) return CHART_AXIS_SUNDAY_FILL;
  return fallback;
}
