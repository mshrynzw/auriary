/**
 * 閲覧者へ返す日記から、非公開の項目を落とす。所有者の読み取りでは使わない。
 */

import type { DiaryRow } from '@/schemas';
import type { ShareSettings } from '@/lib/share-settings';

export function redactDiaryForViewer(diary: DiaryRow, settings: ShareSettings): DiaryRow {
  const shareNote = diary.share_note !== false;
  const sentiment = diary.sentiment_analysis_result;

  return {
    ...diary,
    note: shareNote ? diary.note : null,
    ai_summary: shareNote ? diary.ai_summary : null,
    ai_topics: shareNote ? diary.ai_topics : null,
    sentiment_analysis_result:
      shareNote && sentiment
        ? sentiment
        : sentiment
          ? { ...sentiment, highlighted_words: [] }
          : null,
    mood: settings.share_mood ? diary.mood : null,
    sleep_start_at: settings.share_sleep_hours ? diary.sleep_start_at : null,
    sleep_end_at: settings.share_sleep_hours ? diary.sleep_end_at : null,
    sleep_quality: settings.share_sleep_quality ? diary.sleep_quality : null,
    bath_start_at: settings.share_bath_times ? diary.bath_start_at : null,
    bath_end_at: settings.share_bath_times ? diary.bath_end_at : null,
    wake_level: settings.share_wake_level ? diary.wake_level : null,
    daytime_level: settings.share_daytime_level ? diary.daytime_level : null,
    pre_sleep_level: settings.share_pre_sleep_level ? diary.pre_sleep_level : null,
    bipolar_self_level: settings.share_bipolar_self_level ? diary.bipolar_self_level : null,
    med_adherence_level: settings.share_med_adherence_level ? diary.med_adherence_level : null,
    appetite_level: settings.share_appetite_level ? diary.appetite_level : null,
    sleep_desire_level: settings.share_sleep_desire_level ? diary.sleep_desire_level : null,
    exercise_level: settings.share_exercise_level ? diary.exercise_level : null,
    systolic: settings.share_systolic ? diary.systolic : null,
    diastolic: settings.share_diastolic ? diary.diastolic : null,
    pulse: settings.share_pulse ? diary.pulse : null,
    has_od: settings.share_od ? diary.has_od : null,
    od_times: settings.share_od ? diary.od_times : null,
    has_alcohol: settings.share_alcohol ? diary.has_alcohol : null,
    alcohol_times: settings.share_alcohol ? diary.alcohol_times : null,
  };
}

export function diaryNoteMatchesKeyword(diary: DiaryRow, keyword: string): boolean {
  const needle = keyword.trim().toLowerCase();
  if (needle.length === 0) {
    return true;
  }
  return (diary.note ?? '').toLowerCase().includes(needle);
}
