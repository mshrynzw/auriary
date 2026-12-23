'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  BookOpen,
  Calendar,
  BarChart3,
  ChartArea,
  HeartPulse,
  Settings,
  LogOut,
  Menu,
  Wallet,
  Eye,
  Undo2,
} from 'lucide-react';
import Link from 'next/link';
import { logoutAction } from '@/app/actions/auth';
import { stopViewingAction } from '@/app/actions/viewer';
import { appVersion } from '@/lib/app-version';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

type SidberProps = {
  displayName: string;
  userEmail: string;
  initials: string;
  showBloodPressure?: boolean;
  showIncomeExpense?: boolean;
  viewingOther?: boolean;
  isAuthenticated?: boolean;
};

export function Sidber({
  displayName,
  userEmail,
  initials,
  showBloodPressure = true,
  showIncomeExpense = true,
  viewingOther = false,
  isAuthenticated = true,
}: SidberProps) {
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  const menuItems = [
    { href: '/dashboard', icon: ChartArea, label: 'ダッシュボード' },
    { href: '/diary', icon: BookOpen, label: '日記' },
    { href: '/calendar', icon: Calendar, label: 'カレンダー' },
    { href: '/analytics', icon: BarChart3, label: '分析' },
    ...(showBloodPressure ? [{ href: '/blood-pressure', icon: HeartPulse, label: '血圧' }] : []),
    ...(showIncomeExpense ? [{ href: '/income-expense', icon: Wallet, label: '収支' }] : []),
    ...(isAuthenticated && !viewingOther
      ? [{ href: '/settings', icon: Settings, label: '設定' }]
      : []),
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">メニューを開く</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px] shadow-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            <span className="text-xl font-bold">auriary</span>
          </SheetTitle>
        </SheetHeader>
        <div className="mt-8 flex flex-col gap-4">
          <div className="flex items-center gap-3 pb-4 border-b">
            <Avatar className="shrink-0">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{displayName}</p>
              {userEmail && (
                <p
                  className="text-xs text-muted-foreground wrap-break-word"
                  style={{ overflowWrap: 'anywhere' }}
                >
                  {userEmail}
                </p>
              )}
            </div>
          </div>

          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
            {isAuthenticated && !viewingOther && (
              <Link
                href="/viewers"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Eye className="h-5 w-5" />
                他のユーザーを閲覧する
              </Link>
            )}
            {isAuthenticated && viewingOther && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    const result = await stopViewingAction();
                    setOpen(false);
                    router.push(result.redirectTo);
                    router.refresh();
                  }}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <Undo2 className="h-5 w-5" />
                  自分の画面に戻る
                </button>
                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <Settings className="h-5 w-5" />
                  設定
                </Link>
              </>
            )}
          </nav>

          {isAuthenticated && (
            <div className="pt-4 border-t">
              <button
                type="button"
                onClick={async () => {
                  setIsLoggingOut(true);
                  try {
                    const result = await logoutAction();
                    if (result?.success && result.redirectTo) {
                      router.push(result.redirectTo);
                    } else if (result?.error) {
                      console.error('Logout error:', result.error);
                      router.push('/login');
                    } else {
                      router.push('/login');
                    }
                  } catch (error) {
                    console.error('Logout error:', error);
                    router.push('/login');
                  } finally {
                    setIsLoggingOut(false);
                  }
                }}
                disabled={isLoggingOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogOut className="h-5 w-5" />
                {isLoggingOut ? 'ログアウト中...' : 'ログアウト'}
              </button>
            </div>
          )}
          <p className="px-3 text-xs text-muted-foreground">{appVersion}</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
