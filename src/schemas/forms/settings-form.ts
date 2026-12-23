import { z } from 'zod';
import { levelSchema, timeStringSchema } from '../base';

export const displayNameMaxLength = 50;

/**
 * 設定画面の表示名フォームスキーマ
 */
export const displayNameFormSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, '表示名を入力してください')
    .max(displayNameMaxLength, `表示名は${displayNameMaxLength}文字以下である必要があります`),
});

export type DisplayNameFormInput = z.infer<typeof displayNameFormSchema>;

/**
 * 日記のデフォルト設定用フォームスキーマ
 */
export const dailyDefaultsFormSchema = z.object({
  sleep_quality_default: levelSchema,
  bipolar_self_level_default: levelSchema,
  wake_level_default: levelSchema,
  daytime_level_default: levelSchema,
  pre_sleep_level_default: levelSchema,
  med_adherence_level_default: levelSchema,
  appetite_level_default: levelSchema,
  sleep_desire_level_default: levelSchema,
  exercise_level_default: levelSchema,
  sleep_start_at_default: timeStringSchema,
  sleep_end_at_default: timeStringSchema,
  bath_start_at_default: timeStringSchema,
  bath_end_at_default: timeStringSchema,
});

export type DailyDefaultsFormInput = z.infer<typeof dailyDefaultsFormSchema>;
