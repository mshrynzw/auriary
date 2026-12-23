import { test, expect } from '@playwright/test';

test.describe('設定画面の表示名', () => {
  test('表示名だけを変更でき、メールアドレスは変えられない', async ({ page }) => {
    test.setTimeout(60_000);
    const stamp = Date.now();
    const email = `settings-name-${stamp}@example.com`;
    const originalName = `設定前${stamp}`;
    const nextName = `設定後${stamp}`;

    await page.goto('/register');
    await page.fill('input[name="display_name"]', originalName);
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'testpassword123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/diary/, { timeout: 30000 });

    await page.goto('/settings');
    const displayNameInput = page.getByLabel('表示名');
    const emailInput = page.getByLabel('メールアドレス');
    await expect(displayNameInput).toHaveValue(originalName);
    await expect(displayNameInput).toBeEnabled();
    await expect(emailInput).toHaveValue(email);
    await expect(emailInput).toBeDisabled();

    await displayNameInput.fill(nextName);
    await page.getByRole('button', { name: '保存', exact: true }).click();
    await expect(page.getByText('表示名を保存しました')).toBeVisible();
    await expect(displayNameInput).toHaveValue(nextName);

    await page.goto('/');
    await expect(page.getByText(`${nextName} さん、おかえりなさい`)).toBeVisible();

    await page.goto('/settings');
    await expect(page.getByLabel('表示名')).toHaveValue(nextName);
    await expect(page.getByLabel('メールアドレス')).toHaveValue(email);
    await expect(page.getByLabel('メールアドレス')).toBeDisabled();
  });
});
