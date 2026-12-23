'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { updateDisplayName } from '@/lib/auth/accounts';
import { getDatabase } from '@/lib/db';
import { displayNameFormSchema } from '@/schemas';

export async function saveDisplayNameAction(input: unknown) {
  const { user } = await requireAuth();
  const validated = displayNameFormSchema.safeParse(input);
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
    const result = await updateDisplayName(db, user.id, validated.data.display_name);
    if (!result.ok) {
      return { error: { code: 'UPDATE_FAILED', message: result.message } };
    }
    revalidatePath('/', 'layout');
    revalidatePath('/settings');
    return { display_name: result.user.display_name };
  } catch (error) {
    console.error('表示名の保存に失敗しました', error instanceof Error ? error.message : 'unknown');
    return { error: { code: 'INTERNAL_ERROR', message: '表示名の保存に失敗しました' } };
  }
}
