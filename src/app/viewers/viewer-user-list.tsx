'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { startViewingAction, type ViewerUser } from '@/app/actions/viewer';
import { toast } from 'sonner';

export function ViewerUserList({ users }: { users: ViewerUser[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<number | null>(null);

  const handleSelect = async (userId: number) => {
    setPendingId(userId);
    try {
      const result = await startViewingAction(userId);
      if (result.error) {
        toast.error(result.error.message);
        return;
      }
      router.push(result.redirectTo);
      router.refresh();
    } finally {
      setPendingId(null);
    }
  };

  if (users.length === 0) {
    return <p className="text-muted-foreground">閲覧できるユーザーがいません</p>;
  }

  return (
    <div className="grid gap-3">
      {users.map((user) => (
        <Card key={user.id}>
          <CardContent className="flex items-center justify-between py-4">
            <p className="font-medium">{user.display_name}</p>
            <Button
              type="button"
              onClick={() => void handleSelect(user.id)}
              disabled={pendingId !== null}
            >
              {pendingId === user.id ? '移動中...' : 'このユーザーを見る'}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
