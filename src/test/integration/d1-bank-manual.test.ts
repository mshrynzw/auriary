/**
 * @vitest-environment node
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { registerAccount } from '@/lib/auth/accounts';
import type { SessionDatabase, SessionSqlValue, SessionStatement } from '@/lib/auth/session';
import { createBankPurpose } from '@/lib/bank-purpose';
import {
  insertManualBankTransactions,
  MANUAL_BANK_TRANSACTION_SOURCE,
} from '@/lib/bank-transaction-manual';

const migrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../migrations',
);

describe('D1 の収支手動取り込み', () => {
  let sqlite: DatabaseSync;

  beforeAll(() => {
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA foreign_keys = ON');
    sqlite.exec(fs.readFileSync(path.join(migrationsDir, '0001_initial_schema.sql'), 'utf8'));
    sqlite.exec(fs.readFileSync(path.join(migrationsDir, '0002_bank_purposes.sql'), 'utf8'));
    sqlite.exec(
      fs.readFileSync(
        path.join(migrationsDir, '0003_simplify_bank_purpose_color_check.sql'),
        'utf8',
      ),
    );
    sqlite.exec(fs.readFileSync(path.join(migrationsDir, '0005_viewer_share.sql'), 'utf8'));
  });

  afterAll(() => {
    sqlite.close();
  });

  it('手動で明細を追加でき、他人の用途は拒否され、CSV 置換で消えない', async () => {
    const db = asSessionDatabase(sqlite);
    const userA = await register(db, 'manual-a@example.com');
    const userB = await register(db, 'manual-b@example.com');

    const purposeA = await createBankPurpose(db, userA, { name: '食費', textColor: '#dc2626' });
    const purposeB = await createBankPurpose(db, userB, { name: '交通費', textColor: '#2563eb' });
    if (!purposeA.ok || !purposeB.ok) throw new Error('用途の作成に失敗しました');

    const invalid = await insertManualBankTransactions(db, userA, [
      { txn_date: '2026-12-10', txn_type: '支払', amount: 0 },
    ]);
    expect(invalid).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' });

    const stolen = await insertManualBankTransactions(db, userA, [
      {
        txn_date: '2026-12-10',
        txn_type: '支払',
        amount: 500,
        purpose_id: purposeB.purpose.id,
      },
    ]);
    expect(stolen).toMatchObject({ ok: false, code: 'NOT_FOUND' });

    const inserted = await insertManualBankTransactions(db, userA, [
      {
        txn_date: '2026-12-10',
        txn_type: '支払',
        amount: 1200,
        description: 'コンビニ',
        purpose_id: purposeA.purpose.id,
        memo: '昼食',
      },
      {
        txn_date: '2026-12-10',
        txn_type: '入金',
        amount: 5000,
        description: '臨時収入',
        purpose_id: null,
        memo: null,
      },
    ]);
    expect(inserted).toEqual({ ok: true, insertedCount: 2 });

    // 同期間の CSV 置換相当の DELETE を実行しても手動行は残る
    sqlite
      .prepare(
        'DELETE FROM t_bank_transactions WHERE user_id = ? AND txn_date >= ? AND txn_date <= ? AND (source_file_name IS NULL OR source_file_name != ?)',
      )
      .run(userA, '2026-12-01', '2026-12-31', MANUAL_BANK_TRANSACTION_SOURCE);

    const rows = sqlite
      .prepare(
        'SELECT txn_date, txn_type, amount, description, purpose_id, memo, source_file_name FROM t_bank_transactions WHERE user_id = ? ORDER BY id ASC',
      )
      .all(userA);
    expect(rows).toEqual([
      {
        txn_date: '2026-12-10',
        txn_type: '支払',
        amount: 1200,
        description: 'コンビニ',
        purpose_id: purposeA.purpose.id,
        memo: '昼食',
        source_file_name: MANUAL_BANK_TRANSACTION_SOURCE,
      },
      {
        txn_date: '2026-12-10',
        txn_type: '入金',
        amount: 5000,
        description: '臨時収入',
        purpose_id: null,
        memo: null,
        source_file_name: MANUAL_BANK_TRANSACTION_SOURCE,
      },
    ]);
  });
});

async function register(db: SessionDatabase, email: string): Promise<number> {
  const registered = await registerAccount(db, {
    email,
    password: 'testpassword123',
    displayName: '手動取り込みテスト',
  });
  if (!registered.ok) throw new Error(registered.message);
  return registered.user.id;
}

function asSessionDatabase(sqlite: DatabaseSync): SessionDatabase {
  return {
    prepare(query: string): SessionStatement {
      const statement = sqlite.prepare(query);
      let boundValues: readonly SessionSqlValue[] = [];
      return {
        bind(...values: readonly SessionSqlValue[]): SessionStatement {
          boundValues = values;
          return this;
        },
        async run() {
          statement.run(...boundValues);
          return { success: true };
        },
        async first() {
          return statement.get(...boundValues) ?? null;
        },
        async all() {
          return statement.all(...boundValues) as unknown[];
        },
      };
    },
  };
}
