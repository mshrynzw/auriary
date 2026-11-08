'use client';

import { Calendar, CalendarDayButton } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { WeekdayDate } from '@/components/weekday-date';
import { cn } from '@/lib/utils';
import {
  CHART_AXIS_SATURDAY_FILL,
  CHART_AXIS_SUNDAY_FILL,
  weekendColor,
} from '@/lib/chart-axis-date';
import { useState, type ComponentProps } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import Link from 'next/link';
import { SentimentText } from '@/components/diary/sentiment-text';

type Diary = {
  id: number;
  journal_date: string;
  note: string | null;
  mood: number | null;
  sleep_quality: number | null;
  sentiment_analysis_result?: {
    highlighted_words?: Array<{
      word: string;
      sentiment: 'positive' | 'negative';
      score: number;
      position: number;
    }>;
  } | null;
};

type CalendarViewProps = {
  diaries: Diary[];
};

function weekdayLabel(children: ComponentProps<'th'>['children']): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map((child) => weekdayLabel(child)).join('');
  return '';
}

function CalendarWeekday(props: ComponentProps<'th'>) {
  const label = weekdayLabel(props.children);
  const color =
    label === '日' ? CHART_AXIS_SUNDAY_FILL : label === '土' ? CHART_AXIS_SATURDAY_FILL : undefined;
  return <th {...props} style={color ? { ...props.style, color } : props.style} />;
}

function CalendarWeekendDayButton(props: ComponentProps<typeof CalendarDayButton>) {
  const color = weekendColor(props.day.date);
  const highlighted = Boolean(props.modifiers.selected || props.modifiers.hasDiary);
  return <CalendarDayButton {...props} style={color && !highlighted ? { color } : props.style} />;
}

export function CalendarView({ diaries }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // 日記がある日付をマーク
  const diaryDates = diaries.map((d) => new Date(d.journal_date));

  // 選択された日付の日記を取得
  const selectedDiary = selectedDate
    ? diaries.find(
        (d) =>
          format(new Date(d.journal_date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd'),
      )
    : null;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>カレンダー</CardTitle>
          <CardDescription>日記をカレンダー形式で確認</CardDescription>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            locale={ja}
            selected={selectedDate}
            onSelect={setSelectedDate}
            modifiers={{
              hasDiary: diaryDates,
            }}
            modifiersClassNames={{
              hasDiary: 'bg-primary text-primary-foreground',
            }}
            className="rounded-md border"
            components={{
              Weekday: CalendarWeekday,
              DayButton: CalendarWeekendDayButton,
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>選択日の日記</CardTitle>
          <CardDescription>
            {selectedDate ? (
              <WeekdayDate date={selectedDate} pattern="yyyy年M月d日 (E)" />
            ) : (
              '日付を選択してください'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedDiary ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {selectedDiary.mood && (
                  <Badge variant="outline">感情スコア（AI分析）: {selectedDiary.mood}/10</Badge>
                )}
                {selectedDiary.sleep_quality && (
                  <Badge variant="outline">睡眠: {selectedDiary.sleep_quality}/5</Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground line-clamp-4">
                {selectedDiary.note ? (
                  <SentimentText
                    text={selectedDiary.note}
                    highlightedWords={
                      selectedDiary.sentiment_analysis_result?.highlighted_words || []
                    }
                  />
                ) : (
                  <span>本文なし</span>
                )}
              </div>
              <Link
                href={`/diary/${selectedDiary.id}`}
                className={cn(buttonVariants({ variant: 'outline' }), 'w-full cursor-pointer')}
              >
                詳細を見る
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              {selectedDate ? 'この日の日記はありません' : '日付を選択してください'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
