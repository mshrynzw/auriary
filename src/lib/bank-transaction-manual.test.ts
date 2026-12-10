/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import {
  validateManualBankTransactionDrafts,
  type ManualBankTransactionDraft,
} from './bank-transaction-manual';

function makeDraft(
  overrides: Partial<ManualBankTransactionDraft> = {},
): ManualBankTransactionDraft {
  return {
    id: 'row-1',
    txn_date: '2026-12-10',
    txn_type: '支払',
    amount: '1200',
    description: 'スーパー',
    purpose_id: 1,
    memo: '昼食',
    ...overrides,
  };
}

describe('手動取り込みフォームの検証', () => {
  it('有効な行を正規化して返す', () => {
    const result = validateManualBankTransactionDrafts([
      makeDraft({ description: '  スーパー  ', memo: '   ' }),
      makeDraft({
        id: 'row-2',
        txn_type: '入金',
        amount: '5000',
        purpose_id: null,
        description: '',
      }),
    ]);

    expect(result).toEqual({
      ok: true,
      records: [
        {
          txn_date: '2026-12-10',
          txn_type: '支払',
          amount: 1200,
          description: 'スーパー',
          purpose_id: 1,
          memo: null,
        },
        {
          txn_date: '2026-12-10',
          txn_type: '入金',
          amount: 5000,
          description: null,
          purpose_id: null,
          memo: '昼食',
        },
      ],
    });
  });

  it('金額が0円や空欄、小数、日付不正はエラーになる', () => {
    const result = validateManualBankTransactionDrafts([
      makeDraft({ id: 'zero', amount: '0' }),
      makeDraft({ id: 'empty-amount', amount: '' }),
      makeDraft({ id: 'decimal', amount: '100.5' }),
      makeDraft({ id: 'bad-date', txn_date: '' }),
    ]);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.rowErrors['zero']?.amount).toBe('金額は1円以上で入力してください');
    expect(result.rowErrors['empty-amount']?.amount).toBe('金額を入力してください');
    expect(result.rowErrors['decimal']?.amount).toBe('金額は整数で入力してください');
    expect(result.rowErrors['bad-date']?.txn_date).toBe('日付を入力してください');
  });
});
