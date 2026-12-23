'use client';

import { useRouter } from 'next/navigation';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Eye } from 'lucide-react';
import Link from 'next/link';

export function ViewerNavButton() {
  return (
    <Link
      href="/viewers"
      className={cn(buttonVariants(), 'shadow-lg hover:shodow-2xl cursor-pointer')}
    >
      <Eye className="mr-2 h-4 w-4" />
      他のユーザーを閲覧する
    </Link>
  );
}

export function ReturnToOwnScreenButton({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const { stopViewingAction } = await import('@/app/actions/viewer');
        const result = await stopViewingAction();
        router.push(result.redirectTo);
        router.refresh();
      }}
    >
      自分の画面に戻る
    </button>
  );
}
