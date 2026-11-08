'use client';

import { Text } from 'recharts';
import {
  chartAxisTickFill,
  CHART_AXIS_TICK_FILL,
  DAILY_AXIS_FONT_SIZE,
  splitDailyAxisLabel,
} from '@/lib/chart-axis-date';

type WeekdayAxisTickProps = {
  x?: number | string;
  y?: number | string;
  payload?: { value?: string | number };
  fill?: string;
  fontSize?: number | string;
  angle?: number;
  textAnchor?: 'start' | 'middle' | 'end' | 'inherit';
  verticalAnchor?: 'start' | 'middle' | 'end';
  className?: string;
};

export function WeekdayAxisTick({
  x = 0,
  y = 0,
  payload,
  fill = CHART_AXIS_TICK_FILL,
  fontSize = 12,
  angle,
  textAnchor,
  verticalAnchor,
  className,
}: WeekdayAxisTickProps) {
  const label = payload?.value == null ? '' : String(payload.value);
  const parts = splitDailyAxisLabel(label);
  if (parts) {
    const xPos = Number(x);
    const yPos = Number(y);
    return (
      <text
        x={xPos}
        y={yPos}
        textAnchor="middle"
        fontSize={DAILY_AXIS_FONT_SIZE}
        className={className}
      >
        <tspan x={xPos} dy={12} fill={fill}>
          {parts.date}
        </tspan>
        <tspan x={xPos} dy={14} fill={chartAxisTickFill(parts.weekday, fill)}>
          {parts.weekday}
        </tspan>
      </text>
    );
  }
  return (
    <Text
      x={x}
      y={y}
      fill={fill}
      fontSize={fontSize}
      angle={angle}
      textAnchor={textAnchor}
      verticalAnchor={verticalAnchor}
      className={className}
    >
      {label}
    </Text>
  );
}
