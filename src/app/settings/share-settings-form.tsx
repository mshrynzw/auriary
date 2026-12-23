'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  bulkSetDiaryShareAction,
  getShareSettingsAction,
  saveShareSettingsAction,
} from '@/app/actions/share-settings';
import { DEFAULT_SHARE_SETTINGS, type ShareItemKey, type ShareSettings } from '@/lib/share-settings';

const ITEM_LABELS: { key: ShareItemKey; label: string }[] = [
  { key: 'share_mood', label: '感情スコア（AI分析）' },
  { key: 'share_sleep_hours', label: '睡眠時間（就寝・起床）' },
  { key: 'share_sleep_quality', label: '睡眠の質' },
  { key: 'share_bath_times', label: '入浴時刻' },
  { key: 'share_wake_level', label: '起床時の気分' },
  { key: 'share_daytime_level', label: '日中の気分' },
  { key: 'share_pre_sleep_level', label: '就寝前の気分' },
  { key: 'share_bipolar_self_level', label: '躁鬱（自己判定）' },
  { key: 'share_med_adherence_level', label: '服薬遵守度' },
  { key: 'share_appetite_level', label: '食欲レベル' },
  { key: 'share_sleep_desire_level', label: '睡眠欲レベル' },
  { key: 'share_exercise_level', label: '運動レベル' },
  { key: 'share_systolic', label: '収縮期血圧' },
  { key: 'share_diastolic', label: '拡張期血圧' },
  { key: 'share_pulse', label: '脈拍' },
  { key: 'share_od', label: 'OD' },
  { key: 'share_alcohol', label: 'アルコール' },
  { key: 'share_blood_pressure_screen', label: '血圧画面' },
  { key: 'share_income_expense_screen', label: '収支画面' },
];

export function ShareSettingsForm() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState<ShareSettings>(DEFAULT_SHARE_SETTINGS);
  const settingsRef = useRef(settings);
  const [bulkTarget, setBulkTarget] = useState<boolean | null>(null);

  const updateSettings = (next: ShareSettings) => {
    settingsRef.current = next;
    setSettings(next);
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      const result = await getShareSettingsAction();
      if (cancelled) {
        return;
      }
      if ('settings' in result) {
        updateSettings(result.settings);
      }
      setIsLoading(false);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    const result = await saveShareSettingsAction(settingsRef.current);
    if ('error' in result && result.error) {
      toast.error(result.error.message);
    } else {
      toast.success('表示設定を保存しました');
    }
    setIsSaving(false);
  };

  const handleBulk = async () => {
    if (bulkTarget === null) {
      return;
    }
    const result = await bulkSetDiaryShareAction({ share_note: bulkTarget });
    if (result.error) {
      toast.error(result.error.message);
    } else {
      toast.success(
        bulkTarget ? 'すべての日記本文を表示にしました' : 'すべての日記本文を非表示にしました',
      );
    }
    setBulkTarget(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>表示設定</CardTitle>
        <CardDescription>
          チェックがある項目は、ログインしていない閲覧者にも表示します。日記本文の日付ごとの設定は、日記の作成・編集画面で行います。
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <Checkbox
                id="hide_all"
                checked={settings.hide_all}
                onCheckedChange={(checked) =>
                  updateSettings({ ...settingsRef.current, hide_all: checked === true })
                }
              />
              <Label htmlFor="hide_all">すべてを非表示</Label>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {ITEM_LABELS.map((item) => (
                <div key={item.key} className="flex items-center gap-2">
                  <Checkbox
                    id={item.key}
                    checked={settings[item.key]}
                    disabled={settings.hide_all}
                    onCheckedChange={(checked) =>
                      updateSettings({ ...settingsRef.current, [item.key]: checked === true })
                    }
                  />
                  <Label htmlFor={item.key}>{item.label}</Label>
                </div>
              ))}
            </div>

            <Button type="button" onClick={() => void handleSave()} disabled={isSaving}>
              {isSaving ? '保存中...' : '表示設定を保存'}
            </Button>

            <div className="space-y-2 border-t pt-4">
              <p className="text-sm font-medium">日記本文の一括設定</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => setBulkTarget(true)}>
                  すべての日記本文を表示
                </Button>
                <Button type="button" variant="outline" onClick={() => setBulkTarget(false)}>
                  すべての日記本文を非表示
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>

      <AlertDialog open={bulkTarget !== null} onOpenChange={(open) => !open && setBulkTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>本当によろしいですか？</AlertDialogTitle>
            <AlertDialogDescription>
              {bulkTarget
                ? 'すべての日記本文を閲覧者に表示します。'
                : 'すべての日記本文を閲覧者から隠します。'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleBulk()}>OK</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
