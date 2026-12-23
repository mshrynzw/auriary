import { z } from 'zod';
import { levelSchema, medicationIdSchema } from '../base';

/**
 * OD情報のフォーム用スキーマ
 * occurred_atはdatetime-local形式の文字列として扱う
 */
export const odTimeFormItemSchema = z.object({
  occurred_at: z.string(), // datetime-local形式（yyyy-MM-ddTHH:mm）
  medication_id: medicationIdSchema.nullable().optional(),
  medication_name: z.string().nullable().optional(),
  amount: z.number().nullable().optional(),
  amount_unit: z.string().nullable().optional(),
  context_memo: z.string().nullable().optional(),
  source_id: z.number().int().positive().nullable().optional(),
});

export type OdTimeFormItem = z.infer<typeof odTimeFormItemSchema>;

/**
 * アルコール摂取情報のフォーム用スキーマ
 * occurred_atはdatetime-local形式の文字列として扱う
 */
export const alcoholTimeFormItemSchema = z.object({
  occurred_at: z.string(), // datetime-local形式（yyyy-MM-ddTHH:mm）
  drink_name: z.string().nullable().optional(),
  amount: z.number().nullable().optional(),
  amount_unit: z.string().nullable().optional(),
  context_memo: z.string().nullable().optional(),
});

export type AlcoholTimeFormItem = z.infer<typeof alcoholTimeFormItemSchema>;

const nullableMeasuredInt = (min: number, max: number) =>
  z
    .union([z.number(), z.string(), z.null()])
    .transform((val) => {
      if (val === '' || val === null) return null;
      const n = typeof val === 'number' ? val : Number(val);
      return Number.isNaN(n) ? val : n;
    })
    .pipe(z.union([z.number().int().min(min).max(max), z.null()]));

const withBloodPressureOrder = <T extends z.ZodType>(schema: T) =>
  schema.refine(
    (data) => {
      const systolic = (data as { systolic?: number | null }).systolic;
      const diastolic = (data as { diastolic?: number | null }).diastolic;
      if (systolic == null || diastolic == null) return true;
      return systolic >= diastolic;
    },
    {
      message: '収縮期血圧は拡張期血圧以上である必要があります',
      path: ['systolic'],
    },
  );

const diaryFormObjectSchema = z.object({
  journal_date: z.string().date('有効な日付を入力してください'),
  note: z.string().max(10000, '日記本文は10000文字以下である必要があります').optional(),
  sleep_quality: levelSchema.optional(),
  bipolar_self_level: levelSchema.optional(),
  wake_level: levelSchema.optional(),
  daytime_level: levelSchema.optional(),
  pre_sleep_level: levelSchema.optional(),
  med_adherence_level: levelSchema.optional(),
  appetite_level: levelSchema.optional(),
  sleep_desire_level: levelSchema.optional(),
  exercise_level: levelSchema.optional(),
  systolic: nullableMeasuredInt(50, 250).optional(),
  diastolic: nullableMeasuredInt(30, 160).optional(),
  pulse: nullableMeasuredInt(30, 220).optional(),
  has_od: z.boolean().optional(),
  od_times: z.array(odTimeFormItemSchema).optional(),
  has_alcohol: z.boolean().optional(),
  alcohol_times: z.array(alcoholTimeFormItemSchema).optional(),
  // datetime-local入力はブラウザが自動的に正しい形式を強制するため、バリデーション不要
  sleep_start_at: z.string().optional(),
  sleep_end_at: z.string().optional(),
  bath_start_at: z.string().optional(),
  bath_end_at: z.string().optional(),
  share_note: z.boolean().optional(),
});

/**
 * 日記作成用フォームスキーマ
 */
export const createDiaryFormSchema = withBloodPressureOrder(diaryFormObjectSchema);

/**
 * 日記更新用フォームスキーマ（すべてオプショナル）
 */
export const updateDiaryFormSchema = withBloodPressureOrder(diaryFormObjectSchema.partial());

export type CreateDiaryFormInput = z.infer<typeof createDiaryFormSchema>;
export type UpdateDiaryFormInput = z.infer<typeof updateDiaryFormSchema>;
