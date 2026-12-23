/**
 * 閲覧者のグラフに出してよい項目。所有者が自分の画面を見るときはすべて出す。
 */

import type { ShareSettings } from '@/lib/share-settings';

export type ChartShareFlags = {
  mood: boolean;
  sleepHours: boolean;
  sleepQuality: boolean;
  bipolarSelfLevel: boolean;
  wakeLevel: boolean;
  daytimeLevel: boolean;
  preSleepLevel: boolean;
  medAdherenceLevel: boolean;
  appetiteLevel: boolean;
  sleepDesireLevel: boolean;
  exerciseLevel: boolean;
  odTimes: boolean;
  alcoholTimes: boolean;
  paymentTotal: boolean;
  depositTotal: boolean;
  systolic: boolean;
  diastolic: boolean;
  pulse: boolean;
};

export const ALL_CHART_SHARE_FLAGS: ChartShareFlags = {
  mood: true,
  sleepHours: true,
  sleepQuality: true,
  bipolarSelfLevel: true,
  wakeLevel: true,
  daytimeLevel: true,
  preSleepLevel: true,
  medAdherenceLevel: true,
  appetiteLevel: true,
  sleepDesireLevel: true,
  exerciseLevel: true,
  odTimes: true,
  alcoholTimes: true,
  paymentTotal: true,
  depositTotal: true,
  systolic: true,
  diastolic: true,
  pulse: true,
};

export function chartShareFlags(settings: ShareSettings | null): ChartShareFlags {
  if (!settings) {
    return { ...ALL_CHART_SHARE_FLAGS };
  }
  return {
    mood: settings.share_mood,
    sleepHours: settings.share_sleep_hours,
    sleepQuality: settings.share_sleep_quality,
    bipolarSelfLevel: settings.share_bipolar_self_level,
    wakeLevel: settings.share_wake_level,
    daytimeLevel: settings.share_daytime_level,
    preSleepLevel: settings.share_pre_sleep_level,
    medAdherenceLevel: settings.share_med_adherence_level,
    appetiteLevel: settings.share_appetite_level,
    sleepDesireLevel: settings.share_sleep_desire_level,
    exerciseLevel: settings.share_exercise_level,
    odTimes: settings.share_od,
    alcoholTimes: settings.share_alcohol,
    paymentTotal: settings.share_income_expense_screen,
    depositTotal: settings.share_income_expense_screen,
    systolic: settings.share_systolic,
    diastolic: settings.share_diastolic,
    pulse: settings.share_pulse,
  };
}
