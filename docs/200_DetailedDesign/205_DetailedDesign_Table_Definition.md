## m_users（ユーザーマスタ）

ログインするユーザーの行。認証基盤の別ユーザー ID は持たない。
物理型は SQLite。この表より下の BIGINT、BOOLEAN、TIMESTAMPTZ、UUID、JSONB は旧 PostgreSQL の呼び方で、D1 では INTEGER、INTEGER の 0/1、TEXT、`m_users.id`、TEXT です。実体は `migrations/0001_initial_schema.sql`。

| No | 物理名              | 論理名      | 型       | NULL     | キー | 説明                                      |
| -- | ---------------- | -------- | ------- | -------- | -- | --------------------------------------- |
| 1  | id               | ユーザーID   | INTEGER | NOT NULL | PK | アプリ内で一意となるユーザーID。                       |
| 2  | display_name     | 表示名      | TEXT    | NOT NULL |    | 画面に表示するユーザー名。                           |
| 3  | family_name      | 姓        | TEXT    | NULL     |    | 本名の姓。                                   |
| 4  | first_name       | 名        | TEXT    | NULL     |    | 本名の名。                                   |
| 5  | family_name_kana | セイ（フリガナ） | TEXT    | NULL     |    | 姓のカナ表記。                                 |
| 6  | first_name_kana  | メイ（フリガナ） | TEXT    | NULL     |    | 名のカナ表記。                                 |
| 7  | email            | メールアドレス  | TEXT    | NOT NULL | UQ | 小文字。空にしない。                              |
| 8  | password_hash    | パスワードハッシュ | TEXT  | NOT NULL |    | `pbkdf2-sha256$反復$salt$hex`。平文は保存しない。 |
| 9  | is_active        | 有効フラグ    | INTEGER | NOT NULL |    | 0 または 1。                                |
| 10 | source_id        | 元レコードID  | INTEGER | NULL     |    | 過去レコードを指す場合に使用。                         |
| 11 | created_at       | 作成日時     | TEXT    | NOT NULL |    | ISO 8601。                                |
| 12 | updated_at       | 更新日時     | TEXT    | NOT NULL |    | アプリが更新する。                               |
| 13 | deleted_at       | 削除日時     | TEXT    | NULL     |    | ソフトデリート。                                |
| 14 | created_by       | 作成者      | INTEGER | NULL     | FK | 挿入後に自分の `id` を入れる。                      |
| 15 | updated_by       | 更新者      | INTEGER | NULL     | FK | `m_users.id`。                            |
| 16 | deleted_by       | 削除者      | INTEGER | NULL     | FK | `m_users.id`。                            |

---

## m_user_share_settings（閲覧者向けの公開設定）

ユーザーごとの公開設定。1 が表示、0 が非表示。行が無いときはすべて表示として扱う。定義は `migrations/0005_viewer_share.sql`。

| No | 物理名 | 論理名 | 型 | NULL | キー | 説明 |
| -- | --- | --- | --- | --- | --- | --- |
| 1 | user_id | ユーザーID | INTEGER | NOT NULL | PK | `m_users.id`。 |
| 2 | hide_all | すべて非表示 | INTEGER | NOT NULL | | 1 のあいだは項目設定より優先して内容を出さない。 |
| 3 | share_mood | 感情スコア | INTEGER | NOT NULL | | 感情スコア（AI分析）。 |
| 4 | share_sleep_hours | 睡眠時間 | INTEGER | NOT NULL | | 就寝・起床。 |
| 5 | share_sleep_quality | 睡眠の質 | INTEGER | NOT NULL | | |
| 6 | share_bath_times | 入浴時刻 | INTEGER | NOT NULL | | |
| 7 | share_wake_level | 起床時の気分 | INTEGER | NOT NULL | | |
| 8 | share_daytime_level | 日中の気分 | INTEGER | NOT NULL | | |
| 9 | share_pre_sleep_level | 就寝前の気分 | INTEGER | NOT NULL | | |
| 10 | share_bipolar_self_level | 躁鬱（自己判定） | INTEGER | NOT NULL | | |
| 11 | share_med_adherence_level | 服薬遵守度 | INTEGER | NOT NULL | | |
| 12 | share_appetite_level | 食欲レベル | INTEGER | NOT NULL | | |
| 13 | share_sleep_desire_level | 睡眠欲レベル | INTEGER | NOT NULL | | |
| 14 | share_exercise_level | 運動レベル | INTEGER | NOT NULL | | |
| 15 | share_systolic | 収縮期血圧 | INTEGER | NOT NULL | | |
| 16 | share_diastolic | 拡張期血圧 | INTEGER | NOT NULL | | |
| 17 | share_pulse | 脈拍 | INTEGER | NOT NULL | | |
| 18 | share_od | OD | INTEGER | NOT NULL | | |
| 19 | share_alcohol | アルコール | INTEGER | NOT NULL | | |
| 20 | share_blood_pressure_screen | 血圧画面 | INTEGER | NOT NULL | | 0 なら `/blood-pressure` を出さない。 |
| 21 | share_income_expense_screen | 収支画面 | INTEGER | NOT NULL | | 0 なら収支画面とダッシュボードの金額を出さない。 |
| 22 | created_at | 作成日時 | TEXT | NOT NULL | | ISO 8601。 |
| 23 | updated_at | 更新日時 | TEXT | NOT NULL | | アプリが更新する。 |

日記本文の公開は日付ごとで、`t_diaries.share_note`（INTEGER 0/1、既定 1）です。0 のとき本文、AI 要約、強調表示を隠します。

---

## t_sessions（セッション）

Cookie のトークンそのものは保存しない。SHA-256 の 16 進 64 文字だけを保存する。

| No | 物理名         | 論理名     | 型       | NULL     | キー | 説明                    |
| -- | ----------- | ------- | ------- | -------- | -- | --------------------- |
| 1  | id          | セッションID | INTEGER | NOT NULL | PK |                       |
| 2  | user_id     | ユーザーID  | INTEGER | NOT NULL | FK | `m_users.id`。         |
| 3  | token_hash  | トークンハッシュ | TEXT    | NOT NULL | UQ | SHA-256 の 16 進。       |
| 4  | expires_at  | 期限      | TEXT    | NOT NULL |    | ISO 8601。発行から 30 日。   |
| 5  | revoked_at  | 失効日時    | TEXT    | NULL     |    | ログアウトで入れる。            |
| 6  | created_at  | 作成日時    | TEXT    | NOT NULL |    | ISO 8601。             |

---

## m_user_daily_defaults（日記のデフォルト設定）

ユーザーごとに、「日記を書かなかった日」に使う**デフォルト値**を保存するマスタ。
強迫観念を減らすための「基準値」を持つテーブル。

| No | 物理名                        | 論理名          | 型           | NULL     | キー | 説明                                  |
| -- | -------------------------- | ------------ | ----------- | -------- | -- | ----------------------------------- |
| 1  | id                         | 日々デフォルトID    | BIGINT      | NOT NULL | PK | レコードID。                             |
| 2  | user_id                    | ユーザーID       | BIGINT      | NOT NULL | FK | `m_users.id`。デフォルトの持ち主。             |
| 3  | sleep_quality_default      | 睡眠の質デフォルト    | SMALLINT    | NOT NULL |    | 0〜10。0=とても悪い〜10=とても良い。デフォルト値は5。                |
| 4  | wake_level_default          | 目覚め時の気分デフォルト | SMALLINT    | NOT NULL |    | 0〜10。0=最悪〜10=とても良い。デフォルト値は5。                   |
| 5  | daytime_level_default       | 日中の気分デフォルト   | SMALLINT    | NOT NULL |    | 0〜10。デフォルト値は5。                                |
| 6  | pre_sleep_level_default     | 就寝前の気分デフォルト  | SMALLINT    | NOT NULL |    | 0〜10。デフォルト値は5。                                |
| 7  | med_adherence_level_default      | 服薬遵守度デフォルト   | SMALLINT    | NOT NULL |    | 0〜10。0=全く飲めず〜10=全部飲めた。デフォルト値は5。                |
| 8  | appetite_level_default     | 食欲レベルデフォルト   | SMALLINT    | NOT NULL |    | 0〜10。0=ない〜10=ある。デフォルト値は5。 |
| 9  | sleep_desire_level_default | 睡眠欲レベルデフォルト  | SMALLINT    | NOT NULL |    | 0〜10。デフォルト値は5。                         |
| 10 | exercise_level_default     | 運動レベルデフォルト   | SMALLINT    | NOT NULL |    | 0〜10。0=全くしない、10=たくさんする。デフォルト値は5。 |
| 11 | source_id                  | 元レコードID      | BIGINT      | NULL     |    | バージョン管理用。                           |
| 12 | created_at                 | 作成日時         | TIMESTAMPTZ | NOT NULL |    | レコード作成日時。                           |
| 13 | updated_at                 | 更新日時         | TIMESTAMPTZ | NOT NULL |    | レコード最終更新日時。                         |
| 14 | deleted_at                 | 削除日時         | TIMESTAMPTZ | NULL     |    | ソフトデリート。                            |
| 15 | created_by                 | 作成者ユーザーUUID  | UUID        | NOT NULL |    |                                     |
| 16 | updated_by                 | 更新者ユーザーUUID  | UUID        | NOT NULL |    |                                     |
| 17 | deleted_by                 | 削除者ユーザーUUID  | UUID        | NULL     |    |                                     |

---

## m_medications（薬マスタ）

処方薬や市販薬など、**薬そのものの情報**を管理するマスタ。

| No | 物理名          | 論理名         | 型           | NULL     | キー | 説明            |
| -- | ------------ | ----------- | ----------- | -------- | -- | ------------- |
| 1  | id           | 薬ID         | BIGINT      | NOT NULL | PK | 薬マスタの一意なID。   |
| 2  | name         | 薬名          | TEXT        | NOT NULL |    | 商品名など。        |
| 3  | generic_name | 一般名（成分名）    | TEXT        | NULL     |    | 有効成分名など。      |
| 4  | memo         | メモ          | TEXT        | NULL     |    | 備考、注意点など自由記述。 |
| 5  | source_id    | 元レコードID     | BIGINT      | NULL     |    | バージョン管理用。     |
| 6  | created_at   | 作成日時        | TIMESTAMPTZ | NOT NULL |    |               |
| 7  | updated_at   | 更新日時        | TIMESTAMPTZ | NOT NULL |    |               |
| 8  | deleted_at   | 削除日時        | TIMESTAMPTZ | NULL     |    |               |
| 9  | created_by   | 作成者ユーザーUUID | UUID        | NOT NULL |    |               |
| 10 | updated_by   | 更新者ユーザーUUID | UUID        | NOT NULL |    |               |
| 11 | deleted_by   | 削除者ユーザーUUID | UUID        | NULL     |    |               |

---

## r_user_medications（ユーザー別処方）

あるユーザーに対して、**どの薬を・いつからいつまで・どのくらいの量で処方されているか**を管理するリレーション。

| No | 物理名           | 論理名         | 型           | NULL     | キー | 説明                  |
| -- | ------------- | ----------- | ----------- | -------- | -- | ------------------- |
| 1  | id            | ユーザー処方ID    | BIGINT      | NOT NULL | PK | レコードID。             |
| 2  | user_id       | ユーザーID      | BIGINT      | NOT NULL | FK | `m_users.id`。       |
| 3  | medication_id | 薬ID         | BIGINT      | NOT NULL | FK | `m_medications.id`。 |
| 4  | dosage_text   | 用法・用量テキスト   | TEXT        | NULL     |    | 「朝1錠・寝る前1錠」など自由入力。  |
| 5  | dose_amount   | 量（数値）       | NUMERIC     | NULL     |    | 1, 0.5 など。          |
| 6  | dose_unit     | 量の単位        | TEXT        | NULL     |    | ‘錠’, ‘mg’ など。       |
| 7  | start_date    | 開始日         | DATE        | NOT NULL |    | 処方開始日。              |
| 8  | end_date      | 終了日         | DATE        | NULL     |    | 終了していなければ NULL。     |
| 9  | is_current    | 現在有効フラグ     | BOOLEAN     | NOT NULL |    | 現在も継続中の処方かどうか。      |
| 10 | source_id     | 元レコードID     | BIGINT      | NULL     |    | バージョン管理用。           |
| 11 | created_at    | 作成日時        | TIMESTAMPTZ | NOT NULL |    |                     |
| 12 | updated_at    | 更新日時        | TIMESTAMPTZ | NOT NULL |    |                     |
| 13 | deleted_at    | 削除日時        | TIMESTAMPTZ | NULL     |    |                     |
| 14 | created_by    | 作成者ユーザーUUID | UUID        | NOT NULL |    |                     |
| 15 | updated_by    | 更新者ユーザーUUID | UUID        | NOT NULL |    |                     |
| 16 | deleted_by    | 削除者ユーザーUUID | UUID        | NULL     |    |                     |

---

## r_user_ext_accounts（外部アカウント連携）

ユーザーごとの **Google / LINE / Cloudflare など外部サービスとの紐付け情報**を管理。

| No | 物理名                     | 論理名              | 型           | NULL     | キー | 説明                                 |
| -- | ----------------------- | ---------------- | ----------- | -------- | -- | ---------------------------------- |
| 1  | id                      | 外部連携ID           | BIGINT      | NOT NULL | PK | レコードID。                            |
| 2  | user_id                 | ユーザーID           | BIGINT      | NOT NULL | FK | `m_users.id`。                      |
| 3  | provider                | プロバイダ種別          | TEXT        | NOT NULL |    | 'google', 'line', 'cloudflare' など。 |
| 4  | ext_user_id        | 外部ユーザーID         | TEXT        | NOT NULL |    | プロバイダ側のユーザー識別子。                    |
| 5  | access_token_encrypted  | アクセストークン（暗号化済み）  | TEXT        | NULL     |    | 必要に応じて保存。                          |
| 6  | refresh_token_encrypted | リフレッシュトークン（暗号化済） | TEXT        | NULL     |    | 同上。                                |
| 7  | token_expires_at        | トークン有効期限         | TIMESTAMPTZ | NULL     |    | アクセストークンの有効期限。                     |
| 8  | source_id               | 元レコードID          | BIGINT      | NULL     |    | バージョン管理用。                          |
| 9  | created_at              | 作成日時             | TIMESTAMPTZ | NOT NULL |    |                                    |
| 10 | updated_at              | 更新日時             | TIMESTAMPTZ | NOT NULL |    |                                    |
| 11 | deleted_at              | 削除日時             | TIMESTAMPTZ | NULL     |    |                                    |
| 12 | created_by              | 作成者ユーザーUUID      | UUID        | NOT NULL |    |                                    |
| 13 | updated_by              | 更新者ユーザーUUID      | UUID        | NOT NULL |    |                                    |
| 14 | deleted_by              | 削除者ユーザーUUID      | UUID        | NULL     |    |                                    |

---

## t_diaries（日記・日次記録）

1日単位での **睡眠・入浴・気分・服薬・日記本文** を記録するメイントランザクションテーブル。
日付＋ユーザー単位で1レコード想定。

| No | 物理名                | 論理名            | 型           | NULL     | キー | 説明                    |
| -- | ------------------ | -------------- | ----------- | -------- | -- | --------------------- |
| 1  | id                 | 日記ID           | BIGINT      | NOT NULL | PK | 日記レコードID。             |
| 2  | user_id            | ユーザーID         | BIGINT      | NOT NULL | FK | `m_users.id`。         |
| 3  | journal_date       | 記録対象日          | DATE        | NOT NULL |    | その日の日記の日付。ユニークキー候補。   |
| 4  | sleep_start_at     | 就寝時刻           | TIMESTAMPTZ | NULL     |    | 寝始めた時刻。               |
| 5  | sleep_end_at       | 起床時刻           | TIMESTAMPTZ | NULL     |    | 起きた時刻。                |
| 6  | bath_start_at      | 入浴開始時刻         | TIMESTAMPTZ | NULL     |    | 風呂に入り始めた時刻。           |
| 7  | bath_end_at        | 入浴終了時刻         | TIMESTAMPTZ | NULL     |    | 風呂から上がった時刻。           |
| 8  | sleep_quality      | 睡眠の質           | SMALLINT    | NULL     |    | 0〜10。0=ほぼ眠れない,10=よく眠れた。 |
| 9  | wake_level          | 起床時の気分         | SMALLINT    | NULL     |    | 0〜10。0=最悪,10=とても良い。     |
| 10 | daytime_level       | 日中の気分          | SMALLINT    | NULL     |    | 0〜10。                  |
| 11 | pre_sleep_level     | 就寝前の気分         | SMALLINT    | NULL     |    | 0〜10。                  |
| 12 | med_adherence_level      | 服薬遵守度          | SMALLINT    | NULL     |    | 0〜10。0=全く飲めず,10=全部飲めた。  |
| 13 | appetite_level     | 食欲レベル          | SMALLINT    | NULL     |    | 0〜10。0=ない〜10=ある。        |
| 14 | sleep_desire_level | 睡眠欲レベル         | SMALLINT    | NULL     |    | 0〜10。                  |
| 15 | exercise_level     | 運動レベル           | SMALLINT    | NULL     |    | 0〜10。0=全くしない、10=たくさんする。 |
| 16 | note      | 日記本文（Markdown） | TEXT        | NULL     |    | 自由記述。Markdownで記録。     |
| 16a | share_note | 本文の公開 | INTEGER | NOT NULL | | 1 で本文を出す。0 で本文、AI 要約、強調表示を隠す。既定 1。 |
| 17 | has_od             | OD発生フラグ        | BOOLEAN     | NULL     |    | その日に OD があったか。        |
| 18 | od_times            | OD情報配列          | JSONB       | NULL     |    | ODの時刻・量・単位・メモを配列で保持。各要素は `{occurred_at, amount, amount_unit, context_memo, source_id}` の形式。 |
| 19 | source_id          | 元レコードID        | BIGINT      | NULL     |    | バージョン管理用。             |
| 20 | created_at         | 作成日時           | TIMESTAMPTZ | NOT NULL |    |                       |
| 21 | updated_at         | 更新日時           | TIMESTAMPTZ | NOT NULL |    |                       |
| 22 | deleted_at         | 削除日時           | TIMESTAMPTZ | NULL     |    |                       |
| 23 | created_by         | 作成者ユーザーUUID    | UUID        | NOT NULL |    |                       |
| 24 | updated_by         | 更新者ユーザーUUID    | UUID        | NOT NULL |    |                       |
| 25 | deleted_by         | 削除者ユーザーUUID    | UUID        | NULL     |    |                       |

---

## t_diary_attachments（日記添付）

`t_diaries` に紐づく **画像・動画などの添付ファイル** の情報を管理。

| No | 物理名            | 論理名         | 型           | NULL     | キー | 説明                           |
| -- | -------------- | ----------- | ----------- | -------- | -- | ---------------------------- |
| 1  | id             | 日記添付ID      | BIGINT      | NOT NULL | PK | 添付ファイルレコードID。                |
| 2  | diaries_id     | 日記ID        | BIGINT      | NOT NULL | FK | 紐付く `t_diaries.id`。          |
| 3  | file_path      | ファイルパス      | TEXT        | NOT NULL |    | Supabase Storage などのパス。      |
| 4  | file_type      | ファイル種別      | TEXT        | NOT NULL |    | 'image/png', 'video/mp4' など。 |
| 5  | file_size      | ファイルサイズ     | BIGINT      | NULL     |    | バイト数など。                      |
| 6  | thumbnail_path | サムネイルファイルパス | TEXT        | NULL     |    | 画像のサムネイルがある場合。               |
| 7  | source_id      | 元レコードID     | BIGINT      | NULL     |    | バージョン管理用。                    |
| 8  | created_at     | 作成日時        | TIMESTAMPTZ | NOT NULL |    |                              |
| 9  | updated_at     | 更新日時        | TIMESTAMPTZ | NOT NULL |    |                              |
| 10 | deleted_at     | 削除日時        | TIMESTAMPTZ | NULL     |    |                              |
| 11 | created_by     | 作成者ユーザーUUID | UUID        | NOT NULL |    |                              |
| 12 | updated_by     | 更新者ユーザーUUID | UUID        | NOT NULL |    |                              |
| 13 | deleted_by     | 削除者ユーザーUUID | UUID        | NULL     |    |                              |

---

## t_overdoses（OD記録）

いつ・何を・どれだけ OD したか、その状況を記録するテーブル。

| No | 物理名             | 論理名         | 型           | NULL     | キー | 説明                               |
| -- | --------------- | ----------- | ----------- | -------- | -- | -------------------------------- |
| 1  | id              | OD記録ID      | BIGINT      | NOT NULL | PK | ODレコードID。                        |
| 2  | user_id         | ユーザーID      | BIGINT      | NOT NULL | FK | `m_users.id`。                    |
| 3  | occurred_at     | OD発生日時      | TIMESTAMPTZ | NOT NULL |    | ODした日時。                          |
| 4  | medication_id   | 薬ID         | BIGINT      | NULL     | FK | `m_medications.id`。マスタ登録されている場合。 |
| 5  | medication_name | 薬名（自由入力）    | TEXT        | NULL     |    | 市販薬など、マスタ外の名称。                   |
| 6  | amount          | 摂取量         | NUMERIC     | NULL     |    | 錠数や mg など。                       |
| 7  | amount_unit     | 摂取量単位       | TEXT        | NULL     |    | '錠', 'mg' など。                    |
| 8  | note    | 状況メモ        | TEXT        | NULL     |    | きっかけや状況など。                       |
| 9  | source_id       | 元レコードID     | BIGINT      | NULL     |    | バージョン管理用。                        |
| 10 | created_at      | 作成日時        | TIMESTAMPTZ | NOT NULL |    |                                  |
| 11 | updated_at      | 更新日時        | TIMESTAMPTZ | NOT NULL |    |                                  |
| 12 | deleted_at      | 削除日時        | TIMESTAMPTZ | NULL     |    |                                  |
| 13 | created_by      | 作成者ユーザーUUID | UUID        | NOT NULL |    |                                  |
| 14 | updated_by      | 更新者ユーザーUUID | UUID        | NOT NULL |    |                                  |
| 15 | deleted_by      | 削除者ユーザーUUID | UUID        | NULL     |    |                                  |

---

## r_diary_overdoses（日記とODの関連）

`t_diaries` と `t_overdoses` を関連付けるリレーションテーブル。
1つの日記に複数のOD記録を紐付けることが可能。

| No | 物理名          | 論理名         | 型           | NULL     | キー | 説明                  |
| -- | ------------ | ----------- | ----------- | -------- | -- | ------------------- |
| 1  | id           | 関連ID        | BIGINT      | NOT NULL | PK | レコードID。             |
| 2  | diary_id     | 日記ID        | BIGINT      | NOT NULL | FK | `t_diaries.id`。      |
| 3  | overdose_id  | OD記録ID      | BIGINT      | NOT NULL | FK | `t_overdoses.id`。    |
| 4  | source_id    | 元レコードID     | BIGINT      | NULL     |    | バージョン管理用。           |
| 5  | created_at   | 作成日時        | TIMESTAMPTZ | NOT NULL |    |                     |
| 6  | updated_at   | 更新日時        | TIMESTAMPTZ | NOT NULL |    |                     |
| 7  | deleted_at   | 削除日時        | TIMESTAMPTZ | NULL     |    |                     |
| 8  | created_by   | 作成者ユーザーUUID | UUID        | NOT NULL |    |                     |
| 9  | updated_by   | 更新者ユーザーUUID | UUID        | NOT NULL |    |                     |
| 10 | deleted_by   | 削除者ユーザーUUID | UUID        | NULL     |    |                     |

---

## t_medication_intakes（服薬実績）

その日どれくらい**実際に薬を飲めたか**を、処方単位で記録するテーブル。

| No | 物理名                | 論理名         | 型           | NULL     | キー | 説明                       |
| -- | ------------------ | ----------- | ----------- | -------- | -- | ------------------------ |
| 1  | id                 | 服薬実績ID      | BIGINT      | NOT NULL | PK | レコードID。                  |
| 2  | user_id            | ユーザーID      | BIGINT      | NOT NULL | FK | `m_users.id`。            |
| 3  | user_medication_id | ユーザー処方ID    | BIGINT      | NOT NULL | FK | `r_user_medications.id`。 |
| 4  | intake_date        | 服薬対象日       | DATE        | NOT NULL |    | どの日の服薬か。                 |
| 5  | adherence_score    | 服薬遵守度スコア    | SMALLINT    | NULL     |    | 0〜10。0=全く飲めず〜10=全部飲めた。     |
| 6  | note               | メモ          | TEXT        | NULL     |    | 「朝だけ飲めた」など補足。            |
| 7  | source_id          | 元レコードID     | BIGINT      | NULL     |    | バージョン管理用。                |
| 8  | created_at         | 作成日時        | TIMESTAMPTZ | NOT NULL |    |                          |
| 9  | updated_at         | 更新日時        | TIMESTAMPTZ | NOT NULL |    |                          |
| 10 | deleted_at         | 削除日時        | TIMESTAMPTZ | NULL     |    |                          |
| 11 | created_by         | 作成者ユーザーUUID | UUID        | NOT NULL |    |                          |
| 12 | updated_by         | 更新者ユーザーUUID | UUID        | NOT NULL |    |                          |
| 13 | deleted_by         | 削除者ユーザーUUID | UUID        | NULL     |    |                          |
