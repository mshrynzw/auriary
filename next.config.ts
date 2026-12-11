import { execSync } from 'node:child_process';
import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { appVersionLabel } from './src/lib/app-version';

// next dev のときだけ、wrangler のローカル binding をサーバーから読めるようにする。
if (process.env.NODE_ENV === 'development') {
  void initOpenNextCloudflareForDev();
}

function exactGitTag(): string | null {
  try {
    const tag = execSync('git describe --tags --exact-match HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return tag === '' ? null : tag;
  } catch {
    return null;
  }
}

const appVersion = appVersionLabel(
  process.env.NODE_ENV,
  process.env.NODE_ENV === 'development' ? null : exactGitTag(),
);

const nextConfig: NextConfig = {
  // Next.js 16 では proxy.ts を使う。middleware.ts は作らない。
  // https://nextjs.org/docs/app/api-reference/file-conventions/proxy
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
  },
};

export default nextConfig;
