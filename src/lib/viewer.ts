/**
 * 画面が読むデータの範囲。書き込みは常にセッションの user_id を使う。
 * 閲覧 Cookie の user_id は、公開設定で絞った読み取りにだけ使う。
 */

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth } from '@/lib/auth';
import { findActiveUserById } from '@/lib/auth/accounts';
import { getDatabase } from '@/lib/db';
import { getShareSettings, type ShareSettings } from '@/lib/share-settings';
import { parseViewerUserId, VIEWER_COOKIE } from '@/lib/viewer-cookie';

export type ReadContext =
  | {
      kind: 'owner';
      userId: number;
      displayName: string;
      canWrite: true;
      viewingOther: false;
      hideAll: false;
      settings: null;
    }
  | {
      kind: 'viewer';
      userId: number;
      displayName: string;
      canWrite: false;
      viewingOther: true;
      hideAll: boolean;
      settings: ShareSettings;
    }
  | {
      kind: 'none';
      userId: null;
      displayName: null;
      canWrite: false;
      viewingOther: false;
      hideAll: false;
      settings: null;
    };

const NONE: ReadContext = {
  kind: 'none',
  userId: null,
  displayName: null,
  canWrite: false,
  viewingOther: false,
  hideAll: false,
  settings: null,
};

export async function getReadContext(): Promise<ReadContext> {
  const { userProfile } = await getAuth();
  const viewerId = await readViewerUserId();

  if (viewerId !== null) {
    if (userProfile && userProfile.id === viewerId) {
      return ownerContext(userProfile.id, userProfile.display_name);
    }

    try {
      const db = await getDatabase();
      const viewed = await findActiveUserById(db, viewerId);
      if (viewed) {
        const settings = await getShareSettings(db, viewed.id);
        return {
          kind: 'viewer',
          userId: viewed.id,
          displayName: viewed.display_name,
          canWrite: false,
          viewingOther: true,
          hideAll: settings.hide_all,
          settings,
        };
      }
    } catch (error) {
      console.error(
        '閲覧対象の取得に失敗しました',
        error instanceof Error ? error.message : 'unknown',
      );
    }
  }

  if (userProfile) {
    return ownerContext(userProfile.id, userProfile.display_name);
  }

  return NONE;
}

export async function requireReadable(): Promise<Exclude<ReadContext, { kind: 'none' }>> {
  const context = await getReadContext();
  if (context.kind === 'none') {
    redirect('/viewers');
  }
  return context;
}

export async function readViewerUserId(): Promise<number | null> {
  const cookieStore = await cookies();
  return parseViewerUserId(cookieStore.get(VIEWER_COOKIE.name)?.value);
}

function ownerContext(userId: number, displayName: string): ReadContext {
  return {
    kind: 'owner',
    userId,
    displayName,
    canWrite: true,
    viewingOther: false,
    hideAll: false,
    settings: null,
  };
}
