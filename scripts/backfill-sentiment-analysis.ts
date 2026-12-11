/**
 * 2026-09-12 から本日まで、mood が空の日記を辞書で採点し D1 を更新する。
 * 本文はローカルで計算する。本文、パスワード、ハッシュは出力しない。
 * 既に mood がある行は変更しない。
 *
 *   pnpm backfill:sentiment
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { analyzeSentimentLexicon } from '../src/lib/ai/lexicon';

const FROM_DATE = '2026-09-12';

const selectSql = `
SELECT id, note
FROM t_diaries
WHERE deleted_at IS NULL
  AND mood IS NULL
  AND note IS NOT NULL
  AND length(trim(note)) > 0
  AND substr(journal_date, 1, 10) >= '${FROM_DATE}'
  AND substr(journal_date, 1, 10) <= '${todayInTokyo()}'
`;

type DiaryNote = { id: number; note: string };

const remoteRows = readRemote(selectSql);
const remoteUpdated = writeRemote(remoteRows);
const local = updateLocal();

console.log(
  JSON.stringify({
    from: FROM_DATE,
    to: todayInTokyo(),
    remoteCandidates: remoteRows.length,
    remoteUpdated,
    localCandidates: local.candidates,
    localUpdated: local.updated,
  }),
);

function todayInTokyo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
}

function readRemote(command: string): DiaryNote[] {
  const result = spawnSync(
    process.execPath,
    [
      path.join('node_modules', 'wrangler', 'bin', 'wrangler.js'),
      'd1',
      'execute',
      'auriary',
      '--remote',
      '--env',
      'production',
      '--json',
      '--command',
      command,
    ],
    {
      cwd: process.cwd(),
      env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' },
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    },
  );
  if (result.status !== 0) {
    throw new Error(redact(result.stderr || '遠隔 D1 の読み取りに失敗しました'));
  }
  const parsed: unknown = JSON.parse(result.stdout);
  const results = Array.isArray(parsed) ? readResults(parsed[0]) : [];
  return results.flatMap((row) => {
    const note = toDiaryNote(row);
    return note ? [note] : [];
  });
}

function writeRemote(rows: DiaryNote[]): number {
  if (rows.length === 0) {
    return 0;
  }
  const sql = rows.map(updateStatement).join('\n');
  const file = path.join(os.tmpdir(), `auriary-mood-${process.pid}.sql`);
  fs.writeFileSync(file, sql);
  try {
    const result = spawnSync(
      process.execPath,
      [
        path.join('node_modules', 'wrangler', 'bin', 'wrangler.js'),
        'd1',
        'execute',
        'auriary',
        '--remote',
        '--env',
        'production',
        '--file',
        file,
        '--json',
      ],
      {
        cwd: process.cwd(),
        env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' },
        encoding: 'utf8',
        maxBuffer: 32 * 1024 * 1024,
      },
    );
    if (result.status !== 0) {
      throw new Error(redact(result.stderr || '遠隔 D1 への書き込みに失敗しました'));
    }
  } finally {
    fs.rmSync(file, { force: true });
  }
  return rows.length;
}

function updateLocal(): { candidates: number; updated: number } {
  let sqlite: DatabaseSync;
  try {
    sqlite = new DatabaseSync(findMigratedSqlite(path.join(process.cwd(), '.wrangler', 'state')));
  } catch {
    return { candidates: 0, updated: 0 };
  }
  sqlite.exec('PRAGMA foreign_keys = ON');
  const rows = sqlite.prepare(selectSql).all();
  const notes = (Array.isArray(rows) ? rows : []).flatMap((row) => {
    const note = toDiaryNote(row);
    return note ? [note] : [];
  });
  const update = sqlite.prepare(
    `UPDATE t_diaries
     SET mood = ?, sentiment_analysis_result = ?
     WHERE id = ? AND mood IS NULL AND deleted_at IS NULL`,
  );
  let updated = 0;
  for (const row of notes) {
    const analysis = analyzeSentimentLexicon(row.note);
    const changed = update.run(analysis.score, JSON.stringify(analysis), row.id);
    updated += changeCount(changed);
  }
  sqlite.close();
  return { candidates: notes.length, updated };
}

function updateStatement(row: DiaryNote): string {
  const analysis = analyzeSentimentLexicon(row.note);
  const json = JSON.stringify(analysis).replaceAll("'", "''");
  return `UPDATE t_diaries SET mood = ${analysis.score}, sentiment_analysis_result = '${json}' WHERE id = ${row.id} AND mood IS NULL AND deleted_at IS NULL;`;
}

function readResults(entry: unknown): unknown[] {
  if (typeof entry !== 'object' || entry === null || !('results' in entry)) {
    return [];
  }
  const results = entry.results;
  return Array.isArray(results) ? results : [];
}

function toDiaryNote(value: unknown): DiaryNote | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const id = readId('id' in value ? value.id : undefined);
  const note = 'note' in value ? value.note : undefined;
  if (id === null || typeof note !== 'string' || note.trim().length === 0) {
    return null;
  }
  return { id, note };
}

function readId(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return value;
  }
  if (typeof value === 'string' && /^[0-9]+$/.test(value)) {
    return Number(value);
  }
  return null;
}

function changeCount(value: unknown): number {
  if (typeof value === 'object' && value !== null && 'changes' in value) {
    const changes = value.changes;
    return typeof changes === 'number' ? changes : 0;
  }
  return 0;
}

function redact(message: string): string {
  return message.replace(/pbkdf2-sha256\$[0-9]+\$[0-9a-f]+\$[0-9a-f]+/g, '[redacted]');
}

function findMigratedSqlite(dir: string): string {
  for (const file of findSqliteFiles(dir)) {
    const db = new DatabaseSync(file);
    try {
      const row = db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 't_sessions'")
        .get();
      const userTable = db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'm_users'")
        .get();
      if (row && userTable) {
        return file;
      }
    } finally {
      db.close();
    }
  }
  throw new Error('ローカル D1 がありません');
}

function findSqliteFiles(dir: string, found: string[] = []): string[] {
  if (!fs.existsSync(dir)) {
    return found;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findSqliteFiles(fullPath, found);
    } else if (entry.name.endsWith('.sqlite') && entry.name !== 'metadata.sqlite') {
      found.push(fullPath);
    }
  }
  return found;
}
