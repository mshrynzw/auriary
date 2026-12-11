/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { appVersionLabel } from './app-version';

describe('画面に出す版', () => {
  it('開発サーバーではタグがあっても dev', () => {
    expect(appVersionLabel('development', 'v01.001.20261211')).toBe('dev');
  });

  it('本番ビルドでは付いているタグを出す', () => {
    expect(appVersionLabel('production', ' v01.001.20261211 ')).toBe('v01.001.20261211');
  });

  it('タグの無い本番ビルドは dev', () => {
    expect(appVersionLabel('production', null)).toBe('dev');
    expect(appVersionLabel('production', '  ')).toBe('dev');
    expect(appVersionLabel(undefined, undefined)).toBe('dev');
  });
});
