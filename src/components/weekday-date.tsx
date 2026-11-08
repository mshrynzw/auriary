import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { weekendColor } from '@/lib/chart-axis-date';

const WEEKDAY_TOKEN = /([（(][月火水木金土日][）)])/;

export function WeekdayDate({ date, pattern }: { date: Date; pattern: string }) {
  const label = format(date, pattern, { locale: ja });
  const color = weekendColor(date);
  const matched = WEEKDAY_TOKEN.exec(label);
  if (!color || !matched || matched.index === undefined) {
    return <>{label}</>;
  }
  const token = matched[1] ?? '';
  const start = matched.index;
  return (
    <>
      {label.slice(0, start)}
      <span style={{ color }}>{token}</span>
      {label.slice(start + token.length)}
    </>
  );
}
