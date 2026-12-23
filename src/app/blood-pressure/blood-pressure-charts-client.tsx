'use client';

import dynamic from 'next/dynamic';
import { type DiaryRow } from '@/schemas';
import { ALL_CHART_SHARE_FLAGS, type ChartShareFlags } from '@/lib/share-chart';

const BloodPressureChartsNoSSR = dynamic(
  () => import('./blood-pressure-charts').then((mod) => mod.BloodPressureCharts),
  {
    ssr: false,
    loading: () => (
      <div className="text-center py-8 text-muted-foreground">グラフを読み込み中...</div>
    ),
  },
);

type BloodPressureChartsClientProps = {
  diaries: DiaryRow[];
  allowed?: ChartShareFlags;
};

export function BloodPressureChartsClient({
  diaries,
  allowed = ALL_CHART_SHARE_FLAGS,
}: BloodPressureChartsClientProps) {
  return <BloodPressureChartsNoSSR diaries={diaries} allowed={allowed} />;
}
