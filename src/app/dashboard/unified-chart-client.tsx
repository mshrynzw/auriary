'use client';

import dynamic from 'next/dynamic';
import { type BankTransactionRow, type DiaryRow } from '@/schemas';
import { ALL_CHART_SHARE_FLAGS, type ChartShareFlags } from '@/lib/share-chart';

const UnifiedChartNoSSR = dynamic(() => import('./charts').then((mod) => mod.UnifiedChart), {
  ssr: false,
  loading: () => <div className="text-center py-8 text-muted-foreground">グラフを読み込み中...</div>,
});

type UnifiedChartClientProps = {
  diaries: DiaryRow[];
  transactions: BankTransactionRow[];
  allowed?: ChartShareFlags;
};

export function UnifiedChartClient({
  diaries,
  transactions,
  allowed = ALL_CHART_SHARE_FLAGS,
}: UnifiedChartClientProps) {
  return <UnifiedChartNoSSR diaries={diaries} transactions={transactions} allowed={allowed} />;
}
