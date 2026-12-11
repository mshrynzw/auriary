/**
 * 画面に出す版。本番ビルドは git タグ、開発サーバーは dev。
 * package.json の version は使わない。
 */

export function appVersionLabel(
  nodeEnv: string | undefined,
  tag: string | null | undefined,
): string {
  if (nodeEnv === 'development') return 'dev';
  const trimmed = tag?.trim() ?? '';
  return trimmed === '' ? 'dev' : trimmed;
}

export const appVersion = appVersionLabel(
  process.env.NODE_ENV,
  process.env.NEXT_PUBLIC_APP_VERSION,
);
