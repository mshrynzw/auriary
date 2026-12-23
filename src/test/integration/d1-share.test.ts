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
import { insertDiary, listDiaries } from '@/lib/diary-store';
import { redactDiaryForViewer } from '@/lib/share-redact';
import {
  getShareSettings,
  saveShareSettings,
  setAllDiaryNotesShared,
  DEFAULT_SHARE_SETTINGS,
} from '@/lib/share-settings';

const migrationsDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../migrations',
);

describe('D1 の公開設定', () => {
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

  it('登録直後はすべて表示で、他人の設定は変えられない前提で本人だけが保存する', async () => {
    const db = asSessionDatabase(sqlite);
    const owner = await registerAccount(db, {
      email: 'share-owner@example.com',
      password: 'testpassword123',
      displayName: '公開本人',
    });
    const other = await registerAccount(db, {
      email: 'share-other@example.com',
      password: 'testpassword123',
      displayName: '公開他人',
    });
    expect(owner.ok && other.ok).toBe(true);
    if (!owner.ok || !other.ok) {
      return;
    }

    expect(await getShareSettings(db, owner.user.id)).toEqual(DEFAULT_SHARE_SETTINGS);

    await saveShareSettings(db, owner.user.id, {
      ...DEFAULT_SHARE_SETTINGS,
      hide_all: true,
      share_mood: false,
    });
    expect((await getShareSettings(db, owner.user.id)).hide_all).toBe(true);
    expect((await getShareSettings(db, owner.user.id)).share_mood).toBe(false);
    expect(await getShareSettings(db, other.user.id)).toEqual(DEFAULT_SHARE_SETTINGS);
  });

  it('閲覧者向けマスクは非公開の本文を返さず、一括設定は本人の日記だけを変える', async () => {
    const db = asSessionDatabase(sqlite);
    const owner = await registerAccount(db, {
      email: 'share-note@example.com',
      password: 'testpassword123',
      displayName: '本文本人',
    });
    const other = await registerAccount(db, {
      email: 'share-note-other@example.com',
      password: 'testpassword123',
      displayName: '本文他人',
    });
    expect(owner.ok && other.ok).toBe(true);
    if (!owner.ok || !other.ok) {
      return;
    }

    const created = await insertDiary(db, owner.user.id, {
      journal_date: '2026-12-01',
      note: '隠す本文',
      mood: 7,
      share_note: false,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) {
      return;
    }
    await insertDiary(db, other.user.id, {
      journal_date: '2026-12-01',
      note: '他人の本文',
    });

    const listed = await listDiaries(db, owner.user.id);
    const redacted = redactDiaryForViewer(listed[0]!, DEFAULT_SHARE_SETTINGS);
    expect(listed[0]?.note).toBe('隠す本文');
    expect(redacted.note).toBeNull();
    expect(redacted.mood).toBe(7);

    await setAllDiaryNotesShared(db, owner.user.id, true);
    expect((await listDiaries(db, owner.user.id))[0]?.share_note).toBe(true);
    expect((await listDiaries(db, other.user.id))[0]?.note).toBe('他人の本文');
    expect((await listDiaries(db, other.user.id))[0]?.share_note).toBe(true);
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
