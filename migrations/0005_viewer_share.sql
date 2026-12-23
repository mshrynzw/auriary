-- 閲覧者向けの公開設定。既存ユーザーと既存日記は、デフォルトですべて表示する。

ALTER TABLE t_diaries ADD COLUMN share_note INTEGER NOT NULL DEFAULT 1 CHECK (share_note IN (0, 1));

CREATE TABLE m_user_share_settings (
  user_id INTEGER PRIMARY KEY REFERENCES m_users(id) ON DELETE CASCADE,
  hide_all INTEGER NOT NULL DEFAULT 0 CHECK (hide_all IN (0, 1)),
  share_mood INTEGER NOT NULL DEFAULT 1 CHECK (share_mood IN (0, 1)),
  share_sleep_hours INTEGER NOT NULL DEFAULT 1 CHECK (share_sleep_hours IN (0, 1)),
  share_sleep_quality INTEGER NOT NULL DEFAULT 1 CHECK (share_sleep_quality IN (0, 1)),
  share_bath_times INTEGER NOT NULL DEFAULT 1 CHECK (share_bath_times IN (0, 1)),
  share_wake_level INTEGER NOT NULL DEFAULT 1 CHECK (share_wake_level IN (0, 1)),
  share_daytime_level INTEGER NOT NULL DEFAULT 1 CHECK (share_daytime_level IN (0, 1)),
  share_pre_sleep_level INTEGER NOT NULL DEFAULT 1 CHECK (share_pre_sleep_level IN (0, 1)),
  share_bipolar_self_level INTEGER NOT NULL DEFAULT 1 CHECK (share_bipolar_self_level IN (0, 1)),
  share_med_adherence_level INTEGER NOT NULL DEFAULT 1 CHECK (share_med_adherence_level IN (0, 1)),
  share_appetite_level INTEGER NOT NULL DEFAULT 1 CHECK (share_appetite_level IN (0, 1)),
  share_sleep_desire_level INTEGER NOT NULL DEFAULT 1 CHECK (share_sleep_desire_level IN (0, 1)),
  share_exercise_level INTEGER NOT NULL DEFAULT 1 CHECK (share_exercise_level IN (0, 1)),
  share_systolic INTEGER NOT NULL DEFAULT 1 CHECK (share_systolic IN (0, 1)),
  share_diastolic INTEGER NOT NULL DEFAULT 1 CHECK (share_diastolic IN (0, 1)),
  share_pulse INTEGER NOT NULL DEFAULT 1 CHECK (share_pulse IN (0, 1)),
  share_od INTEGER NOT NULL DEFAULT 1 CHECK (share_od IN (0, 1)),
  share_alcohol INTEGER NOT NULL DEFAULT 1 CHECK (share_alcohol IN (0, 1)),
  share_blood_pressure_screen INTEGER NOT NULL DEFAULT 1 CHECK (share_blood_pressure_screen IN (0, 1)),
  share_income_expense_screen INTEGER NOT NULL DEFAULT 1 CHECK (share_income_expense_screen IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT INTO m_user_share_settings (user_id)
SELECT id FROM m_users WHERE deleted_at IS NULL;
