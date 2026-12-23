import { requireReadable } from '@/lib/viewer';
import { getDiariesAction } from '@/app/actions/diary';
import { BloodPressureChartsClient } from './blood-pressure-charts-client';
import { PrivateUserNotice } from '@/components/viewer/private-user-notice';
import { redirect } from 'next/navigation';
import { chartShareFlags } from '@/lib/share-chart';

export default async function BloodPressurePage() {
  const context = await requireReadable();
  if (context.hideAll) {
    return <PrivateUserNotice displayName={context.displayName} />;
  }
  if (context.kind === 'viewer' && !context.settings.share_blood_pressure_screen) {
    redirect('/dashboard');
  }

  const result = await getDiariesAction();
  const diaries = result.diaries || [];

  return (
    <div className="aurialy">
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-white/90 mb-6">血圧</h1>
        <BloodPressureChartsClient
          diaries={diaries}
          allowed={chartShareFlags(context.kind === 'viewer' ? context.settings : null)}
        />
      </div>
    </div>
  );
}
