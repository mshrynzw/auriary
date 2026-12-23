/**
 * 閲覧対象のユーザー ID を Cookie に載せる。ログイン用の秘密ではない。
 * 書き込みの条件には使わない。
 */

export const VIEWER_COOKIE = {
  name: 'auriary_viewer',
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
} as const;

export function viewerCookieAttributes(nodeEnv: string | undefined = process.env.NODE_ENV) {
  return {
    httpOnly: VIEWER_COOKIE.httpOnly,
    secure: nodeEnv === 'production',
    sameSite: VIEWER_COOKIE.sameSite,
    path: VIEWER_COOKIE.path,
    maxAge: VIEWER_COOKIE.maxAge,
  };
}

export function parseViewerUserId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const userId = Number(value);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return null;
  }
  return userId;
}
