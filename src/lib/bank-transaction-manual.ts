/**
 * 収支明細の手動取り込み。
 * CSV 取り込みの期間上書きで消えないよう、source_file_name に専用マーカーを保存する。
 */

import { z } from 'zod';
import type { SessionDatabase } from '@/lib/auth/session';
import { bankTransactionMemoMaxLength } from '@/schemas';
import { execute, queryAll, readId, readRows } from './sql';

export const MANUAL_BANK_TRANSACTION_SOURCE = '__manual__';

export const manualBankTransactionRecordSchema = z.object({
  txn_date: z.string().date('日付を入力してください'),
  txn_type: z.enum(['支払', '入金'], { message: '取引名を選択してください' }),
  amount: z
    .number({ message: '金額を入力してください' })
    .int('金額は整数で入力してください')
    .min(1, '金額は1円以上で入力してください'),
  description: z.string().max(255, '摘要は255文字以内で入力してください').nullable().optional(),
  purpose_id: z.number().int().positive().nullable().optional(),
  memo: z
    .string()
    .max(
      bankTransactionMemoMaxLength,
      `メモは${bankTransactionMemoMaxLength}文字以内で入力してください`,
    )
    .nullable()
    .optional(),
});

export const manualBankTransactionsPayloadSchema = z.object({
  records: z.array(manualBankTransactionRecordSchema).min(1, '1件以上入力してください'),
});

export type ManualBankTransactionInput = z.infer<typeof manualBankTransactionRecordSchema>;

export type ManualBankTransactionDraft = {
  id: string;
  txn_date: string;
  txn_type: '支払' | '入金';
  amount: string;
  description: string;
  purpose_id: number | null;
  memo: string;
};

export type ManualDraftFieldErrors = Partial<
  Record<'txn_date' | 'txn_type' | 'amount' | 'description' | 'memo', string>
>;

export type ValidateDraftsResult =
  | { ok: true; records: ManualBankTransactionInput[] }
  | { ok: false; rowErrors: Record<string, ManualDraftFieldErrors> };

function normalizeOptionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed.length === 0 ? null : trimmed;
}

export function validateManualBankTransactionDrafts(
  drafts: readonly ManualBankTransactionDraft[],
): ValidateDraftsResult {
  const rowErrors: Record<string, ManualDraftFieldErrors> = {};
  const records: ManualBankTransactionInput[] = [];

  for (const draft of drafts) {
    const errors: ManualDraftFieldErrors = {};
    const trimmedAmount = draft.amount.trim();
    const parsedAmount = trimmedAmount === '' ? Number.NaN : Number(trimmedAmount);

    const candidate = {
      txn_date: draft.txn_date.trim(),
      txn_type: draft.txn_type,
      amount: parsedAmount,
      description: normalizeOptionalText(draft.description),
      purpose_id: draft.purpose_id,
      memo: normalizeOptionalText(draft.memo),
    };

    const parsed = manualBankTransactionRecordSchema.safeParse(candidate);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === 'txn_date' ||
          field === 'txn_type' ||
          field === 'amount' ||
          field === 'description' ||
          field === 'memo'
        ) {
          errors[field] ??= issue.message;
        }
      }
      rowErrors[draft.id] = errors;
      continue;
    }

    records.push(parsed.data);
  }

  if (Object.keys(rowErrors).length > 0 || records.length === 0) {
    return { ok: false, rowErrors };
  }

  return { ok: true, records };
}

export type InsertManualBankTransactionsResult =
  | { ok: true; insertedCount: number }
  | { ok: false; code: 'VALIDATION_ERROR' | 'NOT_FOUND'; message: string };

export async function insertManualBankTransactions(
  db: SessionDatabase,
  userId: number,
  input: readonly ManualBankTransactionInput[],
  now: Date = new Date(),
): Promise<InsertManualBankTransactionsResult> {
  const validated = manualBankTransactionsPayloadSchema.safeParse({ records: input });
  if (!validated.success) {
    return {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: validated.error.issues[0]?.message ?? '入力内容が正しくありません',
    };
  }

  const records = validated.data.records;
  const purposeIds = Array.from(
    new Set(records.map((r) => r.purpose_id).filter((id): id is number => id != null)),
  );
  if (purposeIds.length > 0) {
    const placeholders = purposeIds.map(() => '?').join(', ');
    const rows = readRows(
      await queryAll(
        db,
        `SELECT id FROM m_bank_purposes WHERE user_id = ? AND deleted_at IS NULL AND id IN (${placeholders})`,
        [userId, ...purposeIds],
      ),
    );
    const ownedIds = new Set(
      rows.map((r) => readId(r.id)).filter((id): id is number => id !== null),
    );
    if (purposeIds.some((id) => !ownedIds.has(id))) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: '指定された用途が見つかりません',
      };
    }
  }

  const timestamp = now.toISOString();
  for (const record of records) {
    await execute(
      db,
      'INSERT INTO t_bank_transactions (user_id, txn_date, txn_type, amount, description, memo, purpose_id, source_file_name, created_at, updated_at, created_by, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        userId,
        record.txn_date,
        record.txn_type,
        record.amount,
        normalizeOptionalText(record.description),
        normalizeOptionalText(record.memo),
        record.purpose_id ?? null,
        MANUAL_BANK_TRANSACTION_SOURCE,
        timestamp,
        timestamp,
        userId,
        userId,
      ],
    );
  }

  return { ok: true, insertedCount: records.length };
}
