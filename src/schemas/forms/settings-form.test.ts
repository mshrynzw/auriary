import { describe, expect, it } from 'vitest';
import { displayNameFormSchema, displayNameMaxLength } from '@/schemas';

describe('表示名フォーム', () => {
  it('前後の空白を除いた表示名を受け取る', () => {
    expect(displayNameFormSchema.parse({ display_name: '  新しい名前  ' })).toEqual({
      display_name: '新しい名前',
    });
  });

  it('空の表示名を拒否する', () => {
    expect(displayNameFormSchema.safeParse({ display_name: '   ' }).success).toBe(false);
  });

  it('上限を超える表示名を拒否する', () => {
    expect(
      displayNameFormSchema.safeParse({ display_name: 'a'.repeat(displayNameMaxLength + 1) })
        .success,
    ).toBe(false);
  });
});
