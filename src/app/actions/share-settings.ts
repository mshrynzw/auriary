'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { getDatabase } from '@/lib/db';
import {
  getShareSettings,
  saveShareSettings,
  setAllDiaryNotesShared,
  type ShareSettings,
} from '@/lib/share-settings';
import { bulkDiaryShareFormSchema, shareSettingsFormSchema } from '@/schemas';

export async function getShareSettingsAction(): Promise<
  { settings: ShareSettings } | { error: { code: string; message: string } }
> {
  const { user } = await requireAuth();
  try {
    const db = await getDatabase();
    return { settings: await getShareSettings(db, user.id) };
  } catch (error) {
    console.error(
      '公開設定の取得に失敗しました',
      error instanceof Error ? error.message : 'unknown',
    );
    return { error: { code: 'INTERNAL_ERROR', message: '公開設定の取得に失敗しました' } };
  }
}

export async function saveShareSettingsAction(input: unknown) {
  const { user } = await requireAuth();
  const validated = shareSettingsFormSchema.safeParse(input);
  if (!validated.success) {
    return {
      error: {
        code: 'VALIDATION_ERROR',
        message: validated.error.issues[0]?.message ?? '入力内容を確認してください',
      },
    };
  }

  try {
    const db = await getDatabase();
    const settings = await saveShareSettings(db, user.id, validated.data);
    revalidatePath('/settings');
    return { settings };
  } catch (error) {
    console.error(
      '公開設定の保存に失敗しました',
      error instanceof Error ? error.message : 'unknown',
    );
    return { error: { code: 'INTERNAL_ERROR', message: '公開設定の保存に失敗しました' } };
  }
}

export async function bulkSetDiaryShareAction(input: unknown) {
  const { user } = await requireAuth();
  const validated = bulkDiaryShareFormSchema.safeParse(input);
  if (!validated.success) {
    return {
      error: {
        code: 'VALIDATION_ERROR',
        message: validated.error.issues[0]?.message ?? '入力内容を確認してください',
      },
    };
  }

  try {
    const db = await getDatabase();
    await setAllDiaryNotesShared(db, user.id, validated.data.share_note);
    revalidatePath('/settings');
    revalidatePath('/diary');
    return { success: true };
  } catch (error) {
    console.error(
      '日記本文の一括公開設定に失敗しました',
      error instanceof Error ? error.message : 'unknown',
    );
    return { error: { code: 'INTERNAL_ERROR', message: '日記本文の一括設定に失敗しました' } };
  }
}
