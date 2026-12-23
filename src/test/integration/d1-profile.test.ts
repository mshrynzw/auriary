/**
 * @vitest-environment node
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { findActiveUserById, registerAccount, updateDisplayName } from '@/lib/auth/accounts';
import type { SessionDatabase, SessionSqlValue, SessionStatement } from '@/lib/auth/session';

const migrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../migrations',
);

describe('D1 の表示名更新', () => {
  let sqlite: DatabaseSync;

  beforeAll(() => {
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA foreign_keys = ON');
    sqlite.exec(fs.readFileSync(path.join(migrationsDir, '0001_initial_schema.sql'), 'utf8'));
    sqlite.exec(fs.readFileSync(path.join(migrationsDir, '0005_viewer_share.sql'), 'utf8'));
  });

  afterAll(() => {
    sqlite.close();
  });

  it('本人の表示名だけを更新し、他人の表示名とメールは変えない', async () => {
    const db = asSessionDatabase(sqlite);
    const owner = await registerAccount(db, {
      email: 'profile-owner@example.com',
      password: 'testpassword123',
      displayName: '本人',
    });
    const other = await registerAccount(db, {
      email: 'profile-other@example.com',
      password: 'testpassword123',
      displayName: '他人',
    });
    expect(owner.ok && other.ok).toBe(true);
    if (!owner.ok || !other.ok) {
      return;
    }

    const updated = await updateDisplayName(db, owner.user.id, '  新しい表示名  ');
    expect(updated).toEqual({
      ok: true,
      user: {
        id: owner.user.id,
        email: 'profile-owner@example.com',
        display_name: '新しい表示名',
      },
    });
    expect(await findActiveUserById(db, owner.user.id)).toEqual({
      id: owner.user.id,
      email: 'profile-owner@example.com',
      display_name: '新しい表示名',
    });
    expect(await findActiveUserById(db, other.user.id)).toEqual({
      id: other.user.id,
      email: 'profile-other@example.com',
      display_name: '他人',
    });
  });

  it('空の表示名は保存しない', async () => {
    const db = asSessionDatabase(sqlite);
    const owner = await registerAccount(db, {
      email: 'profile-empty@example.com',
      password: 'testpassword123',
      displayName: '空チェック',
    });
    expect(owner.ok).toBe(true);
    if (!owner.ok) {
      return;
    }

    const result = await updateDisplayName(db, owner.user.id, '   ');
    expect(result).toEqual({ ok: false, message: '表示名を入力してください' });
    expect((await findActiveUserById(db, owner.user.id))?.display_name).toBe('空チェック');
  });
});

function asSessionDatabase(sqlite: DatabaseSync): SessionDatabase {
  return {
    prepare(query: string): SessionStatement {
      const statement = sqlite.prepare(query);
      let values: SessionSqlValue[] = [];
      const api: SessionStatement = {
        bind(...bound) {
          values = [...bound];
          return api;
        },
        async run() {
          statement.run(...values);
          return { success: true };
        },
        async first() {
          return statement.get(...values) ?? null;
        },
        async all() {
          const rows = statement.all(...values);
          return Array.isArray(rows) ? rows : [];
        },
      };
      return api;
    },
  };
}
