'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { getAuth } from '@/lib/auth';
import { findActiveUserById } from '@/lib/auth/accounts';
import { getDatabase } from '@/lib/db';
import { queryAll, readRows } from '@/lib/sql';
import { VIEWER_COOKIE, parseViewerUserId, viewerCookieAttributes } from '@/lib/viewer-cookie';

export type ViewerUser = {
  id: number;
  display_name: string;
};

export async function listViewerUsersAction(): Promise<{ users: ViewerUser[] }> {
  try {
    const db = await getDatabase();
    const rows = readRows(
      await queryAll(
        db,
        'SELECT id, display_name FROM m_users WHERE deleted_at IS NULL AND is_active = 1 ORDER BY display_name ASC, id ASC',
      ),
    );
    const users: ViewerUser[] = [];
    for (const row of rows) {
      if (typeof row.id === 'number' && typeof row.display_name === 'string') {
        users.push({ id: row.id, display_name: row.display_name });
      } else if (typeof row.id === 'bigint' && typeof row.display_name === 'string') {
        users.push({ id: Number(row.id), display_name: row.display_name });
      }
    }
    return { users };
  } catch (error) {
    console.error(
      '閲覧ユーザー一覧の取得に失敗しました',
      error instanceof Error ? error.message : 'unknown',
    );
    return { users: [] };
  }
}

export async function startViewingAction(userId: number) {
  const parsed = parseViewerUserId(String(userId));
  if (parsed === null) {
    return { error: { code: 'VALIDATION_ERROR', message: 'ユーザーを選択してください' } };
  }

  try {
    const db = await getDatabase();
    const viewed = await findActiveUserById(db, parsed);
    if (!viewed) {
      return { error: { code: 'NOT_FOUND', message: 'ユーザーが見つかりません' } };
    }

    const { userProfile } = await getAuth();
    const cookieStore = await cookies();
    if (userProfile && userProfile.id === viewed.id) {
      cookieStore.set(VIEWER_COOKIE.name, '', { ...viewerCookieAttributes(), maxAge: 0 });
      revalidatePath('/');
      return { success: true, redirectTo: '/dashboard' };
    }

    cookieStore.set(VIEWER_COOKIE.name, String(viewed.id), viewerCookieAttributes());
    revalidatePath('/');
    return { success: true, redirectTo: '/dashboard' };
  } catch (error) {
    console.error('閲覧の開始に失敗しました', error instanceof Error ? error.message : 'unknown');
    return { error: { code: 'INTERNAL_ERROR', message: '閲覧を開始できませんでした' } };
  }
}

export async function stopViewingAction() {
  const cookieStore = await cookies();
  cookieStore.set(VIEWER_COOKIE.name, '', { ...viewerCookieAttributes(), maxAge: 0 });
  revalidatePath('/');
  const { userProfile } = await getAuth();
  return { success: true, redirectTo: userProfile ? '/dashboard' : '/viewers' };
}
