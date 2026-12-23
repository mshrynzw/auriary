/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest';
import { parseViewerUserId } from '@/lib/viewer-cookie';

describe('閲覧 Cookie のユーザー ID', () => {
  it('正の整数だけを受け取る', () => {
    expect(parseViewerUserId('12')).toBe(12);
    expect(parseViewerUserId('0')).toBeNull();
    expect(parseViewerUserId('-1')).toBeNull();
    expect(parseViewerUserId('1.5')).toBeNull();
    expect(parseViewerUserId('abc')).toBeNull();
    expect(parseViewerUserId(undefined)).toBeNull();
  });
});
