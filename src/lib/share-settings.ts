/**
 * 閲覧者向けの公開設定。チェックあり（1）が表示。
 * hide_all が 1 のあいだは、ほかの項目より優先して内容を出さない。
 */

import type { SessionDatabase } from '@/lib/auth/session';
import { asBoolean, execute, isRecord, queryFirst } from '@/lib/sql';

export const SHARE_ITEM_KEYS = [
  'share_mood',
  'share_sleep_hours',
  'share_sleep_quality',
  'share_bath_times',
  'share_wake_level',
  'share_daytime_level',
  'share_pre_sleep_level',
  'share_bipolar_self_level',
  'share_med_adherence_level',
  'share_appetite_level',
  'share_sleep_desire_level',
  'share_exercise_level',
  'share_systolic',
  'share_diastolic',
  'share_pulse',
  'share_od',
  'share_alcohol',
  'share_blood_pressure_screen',
  'share_income_expense_screen',
] as const;

export type ShareItemKey = (typeof SHARE_ITEM_KEYS)[number];

export type ShareSettings = {
  hide_all: boolean;
} & Record<ShareItemKey, boolean>;

export const DEFAULT_SHARE_SETTINGS: ShareSettings = {
  hide_all: false,
  share_mood: true,
  share_sleep_hours: true,
  share_sleep_quality: true,
  share_bath_times: true,
  share_wake_level: true,
  share_daytime_level: true,
  share_pre_sleep_level: true,
  share_bipolar_self_level: true,
  share_med_adherence_level: true,
  share_appetite_level: true,
  share_sleep_desire_level: true,
  share_exercise_level: true,
  share_systolic: true,
  share_diastolic: true,
  share_pulse: true,
  share_od: true,
  share_alcohol: true,
  share_blood_pressure_screen: true,
  share_income_expense_screen: true,
};

const SELECT_SQL = `SELECT hide_all, ${SHARE_ITEM_KEYS.join(', ')} FROM m_user_share_settings WHERE user_id = ?`;

export async function getShareSettings(
  db: SessionDatabase,
  userId: number,
): Promise<ShareSettings> {
  const row = await queryFirst(db, SELECT_SQL, [userId]);
  if (!isRecord(row)) {
    return { ...DEFAULT_SHARE_SETTINGS };
  }
  return readShareSettings(row);
}

export async function ensureShareSettings(
  db: SessionDatabase,
  userId: number,
  now: Date = new Date(),
): Promise<void> {
  const timestamp = now.toISOString();
  await execute(
    db,
    `INSERT OR IGNORE INTO m_user_share_settings (user_id, created_at, updated_at) VALUES (?, ?, ?)`,
    [userId, timestamp, timestamp],
  );
}

export async function saveShareSettings(
  db: SessionDatabase,
  userId: number,
  settings: ShareSettings,
  now: Date = new Date(),
): Promise<ShareSettings> {
  await ensureShareSettings(db, userId, now);
  const timestamp = now.toISOString();
  const assignments = ['hide_all = ?', ...SHARE_ITEM_KEYS.map((key) => `${key} = ?`), 'updated_at = ?'];
  const values = [
    settings.hide_all ? 1 : 0,
    ...SHARE_ITEM_KEYS.map((key) => (settings[key] ? 1 : 0)),
    timestamp,
    userId,
  ];
  await execute(
    db,
    `UPDATE m_user_share_settings SET ${assignments.join(', ')} WHERE user_id = ?`,
    values,
  );
  return getShareSettings(db, userId);
}

export async function setAllDiaryNotesShared(
  db: SessionDatabase,
  userId: number,
  shareNote: boolean,
  now: Date = new Date(),
): Promise<void> {
  await execute(
    db,
    'UPDATE t_diaries SET share_note = ?, updated_at = ?, updated_by = ? WHERE user_id = ? AND deleted_at IS NULL',
    [shareNote ? 1 : 0, now.toISOString(), userId, userId],
  );
}

export function readShareSettings(row: Record<string, unknown>): ShareSettings {
  const settings: ShareSettings = { ...DEFAULT_SHARE_SETTINGS };
  settings.hide_all = asBoolean(row.hide_all) === true;
  for (const key of SHARE_ITEM_KEYS) {
    const value = asBoolean(row[key]);
    settings[key] = value !== false;
  }
  return settings;
}

export function isShareItemKey(value: string): value is ShareItemKey {
  return (SHARE_ITEM_KEYS as readonly string[]).includes(value);
}
