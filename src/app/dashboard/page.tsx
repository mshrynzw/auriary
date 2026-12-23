import { getDiariesAction } from '@/app/actions/diary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BookOpen, Calendar, BarChart3, Plus, ArrowRight, Moon } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { SentimentText } from '@/components/diary/sentiment-text';
import { WeekdayDate } from '@/components/weekday-date';
import { requireReadable } from '@/lib/viewer';
import { PrivateUserNotice } from '@/components/viewer/private-user-notice';
import { DiaryEditDeleteButtons } from '@/components/diary/diary-edit-delete-buttons';
import { UnifiedChartClient } from './unified-chart-client';
import { PurposeChartsClient } from './purpose-charts-client';
import { getBankTransactionsAction } from '@/app/actions/bank-transaction';
import { getBankPurposesAction } from '@/app/actions/bank-purpose';
import type { BankPurpose } from '@/schemas/tables/m_bank_purposes';
import { chartShareFlags } from '@/lib/share-chart';

export default async function DashboardPage() {
  const context = await requireReadable();
  if (context.hideAll) {
    return <PrivateUserNotice displayName={context.displayName} />;
  }
  const isAuthenticated = context.canWrite;
  const allowed = chartShareFlags(context.kind === 'viewer' ? context.settings : null);
  const showIncomeExpense = allowed.paymentTotal;
  // 全期間の日記を取得（統計用）
  const [allDiariesResult, allBankTransactionsResult] = await Promise.all([
    getDiariesAction(),
    getBankTransactionsAction(),
  ]);
  const allDiaries = allDiariesResult.diaries || [];
  const allBankTransactions = showIncomeExpense ? allBankTransactionsResult.transactions || [] : [];
  let purposes: BankPurpose[] = [];
  if (showIncomeExpense) {
    const listed = await getBankPurposesAction();
    if ('purposes' in listed) purposes = listed.purposes;
  }

  // 今月の日記を取得
  const now = new Date();
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const thisMonthResult = await getDiariesAction({
    start_date: format(firstDayOfMonth, 'yyyy-MM-dd'),
    end_date: format(lastDayOfMonth, 'yyyy-MM-dd'),
  });
  const thisMonthDiaries = thisMonthResult.diaries || [];

  // 最近の日記（5件）
  const recentDiaries = allDiaries.slice(0, 5);

  // 統計情報の計算
  const totalDiaries = allDiaries.length;
  const thisMonthCount = thisMonthDiaries.length;

  const diariesWithMood = allDiaries.filter((d) => d.mood !== null);
  const avgMood =
    diariesWithMood.length > 0
      ? diariesWithMood.reduce((sum, d) => sum + (d.mood || 0), 0) / diariesWithMood.length
      : null;

  const diariesWithSleepQuality = allDiaries.filter((d) => d.sleep_quality !== null);
  const avgSleepQuality =
    diariesWithSleepQuality.length > 0
      ? diariesWithSleepQuality.reduce((sum, d) => sum + (d.sleep_quality || 0), 0) /
        diariesWithSleepQuality.length
      : null;

  return (
    <div className="aurialy ">
      <div className="container mx-auto py-8 px-4">
        {/* 統計情報カード */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">総日記数</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDiaries}</div>
              <p className="text-xs text-muted-foreground">件</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">今月の日記数</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{thisMonthCount}</div>
              <p className="text-xs text-muted-foreground">件</p>
            </CardContent>
          </Card>

          {allowed.mood && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">平均感情スコア（AI分析）</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgMood ? avgMood.toFixed(1) : '-'}</div>
                <p className="text-xs text-muted-foreground">{avgMood ? '/ 10.0' : 'データなし'}</p>
              </CardContent>
            </Card>
          )}

          {allowed.sleepQuality && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">平均睡眠の質</CardTitle>
                <Moon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {avgSleepQuality ? avgSleepQuality.toFixed(1) : '-'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {avgSleepQuality ? '/ 10.0' : 'データなし'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 統合グラフ */}
        <div className="mb-8">
          <UnifiedChartClient
            diaries={allDiaries}
            transactions={allBankTransactions}
            allowed={allowed}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {showIncomeExpense && (
            <PurposeChartsClient transactions={allBankTransactions} purposes={purposes} />
          )}

          {/* 最近の日記 */}
          <Card className="md:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>最近の日記</CardTitle>
                <Link
                  href="/diary"
                  className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'cursor-pointer')}
                >
                  すべて見る
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentDiaries.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">まだ日記がありません</p>
                  {isAuthenticated && (
                    <Link href="/diary/new" className={cn(buttonVariants(), 'cursor-pointer')}>
                      <Plus className="mr-2 h-4 w-4" />
                      最初の日記を作成
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {recentDiaries.map((diary) => (
                    <div
                      key={diary.id}
                      className="flex items-stretch gap-4 p-4 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <Link href={`/diary/${diary.id}`} className="min-w-0 flex-1 block">
                        <h3 className="font-semibold mb-1">
                          <WeekdayDate
                            date={new Date(diary.journal_date)}
                            pattern="yyyy年M月d日 (E)"
                          />
                        </h3>
                        <div className="text-sm text-muted-foreground line-clamp-2">
                          {diary.note ? (
                            <SentimentText
                              text={diary.note}
                              highlightedWords={
                                diary.sentiment_analysis_result?.highlighted_words || []
                              }
                            />
                          ) : (
                            <span>本文なし</span>
                          )}
                        </div>
                      </Link>
                      <div className="flex shrink-0 flex-col items-end justify-end gap-2">
                        {allowed.mood && diary.mood && (
                          <div className="text-sm font-medium text-right">
                            感情スコア（AI分析）: {diary.mood}/10
                          </div>
                        )}
                        <DiaryEditDeleteButtons
                          diaryId={diary.id}
                          isAuthenticated={isAuthenticated}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* クイックアクション */}
          <Card>
            <CardHeader>
              <CardTitle>クイックアクション</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {isAuthenticated && (
                <Link
                  href="/diary/new"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'w-full justify-start cursor-pointer',
                  )}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  新しい日記を作成
                </Link>
              )}
              <Link
                href="/diary"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'w-full justify-start cursor-pointer',
                )}
              >
                <BookOpen className="mr-2 h-4 w-4" />
                日記一覧
              </Link>
              <Link
                href="/calendar"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'w-full justify-start cursor-pointer',
                )}
              >
                <Calendar className="mr-2 h-4 w-4" />
                カレンダー
              </Link>
              <Link
                href="/analytics"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'w-full justify-start cursor-pointer',
                )}
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                分析
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
