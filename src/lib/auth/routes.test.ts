/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { authRedirectTarget, requiresSession, requiresViewerOrSession } from './routes';

describe('ルート保護', () => {
  it('設定と日記の作成・編集はセッションが必要', () => {
    expect(requiresSession('/settings')).toBe(true);
    expect(requiresSession('/diary/new')).toBe(true);
    expect(requiresSession('/diary/12/edit')).toBe(true);
    expect(requiresViewerOrSession('/calendar')).toBe(true);
    expect(requiresViewerOrSession('/analytics/mood')).toBe(true);
    expect(requiresViewerOrSession('/blood-pressure')).toBe(true);
  });

  it('日記一覧とダッシュボードは未認証でも開ける', () => {
    expect(requiresSession('/diary')).toBe(false);
    expect(requiresSession('/dashboard')).toBe(false);
    expect(requiresSession('/diary/12')).toBe(false);
  });

  it('未認証の保護ページはログインへ、認証済みのログイン画面は日記へ', () => {
    expect(authRedirectTarget('/settings', false)).toBe('/login');
    expect(authRedirectTarget('/diary', false)).toBeNull();
    expect(authRedirectTarget('/login', true)).toBe('/diary');
    expect(authRedirectTarget('/register', true)).toBe('/diary');
    expect(authRedirectTarget('/settings', true)).toBeNull();
  });

  it('閲覧 Cookie がある未ログインはカレンダー・分析・血圧を開ける', () => {
    expect(authRedirectTarget('/calendar', false, true)).toBeNull();
    expect(authRedirectTarget('/analytics', false, true)).toBeNull();
    expect(authRedirectTarget('/blood-pressure', false, true)).toBeNull();
    expect(authRedirectTarget('/settings', false, true)).toBe('/login');
    expect(authRedirectTarget('/diary/new', false, true)).toBe('/login');
    expect(authRedirectTarget('/calendar', false, false)).toBe('/login');
  });
});
