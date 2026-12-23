import { z } from 'zod';
import { SHARE_ITEM_KEYS } from '@/lib/share-settings';

const shareFlagSchema = z.boolean();

export const shareSettingsFormSchema = z.object({
  hide_all: shareFlagSchema,
  share_mood: shareFlagSchema,
  share_sleep_hours: shareFlagSchema,
  share_sleep_quality: shareFlagSchema,
  share_bath_times: shareFlagSchema,
  share_wake_level: shareFlagSchema,
  share_daytime_level: shareFlagSchema,
  share_pre_sleep_level: shareFlagSchema,
  share_bipolar_self_level: shareFlagSchema,
  share_med_adherence_level: shareFlagSchema,
  share_appetite_level: shareFlagSchema,
  share_sleep_desire_level: shareFlagSchema,
  share_exercise_level: shareFlagSchema,
  share_systolic: shareFlagSchema,
  share_diastolic: shareFlagSchema,
  share_pulse: shareFlagSchema,
  share_od: shareFlagSchema,
  share_alcohol: shareFlagSchema,
  share_blood_pressure_screen: shareFlagSchema,
  share_income_expense_screen: shareFlagSchema,
});

export type ShareSettingsFormInput = z.infer<typeof shareSettingsFormSchema>;

export const bulkDiaryShareFormSchema = z.object({
  share_note: z.boolean(),
});

export function shareSettingsFormKeys(): readonly string[] {
  return ['hide_all', ...SHARE_ITEM_KEYS];
}
