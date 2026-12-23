import { test, expect } from '@playwright/test';

test.describe('閲覧者機能のE2Eテスト', () => {
  test('ログインせずにユーザーを選び、本文の非公開を反映する', async ({ page }) => {
    test.setTimeout(90_000);
    const stamp = Date.now();
    const ownerEmail = `viewer-owner-${stamp}@example.com`;
    const ownerName = `閲覧対象${stamp}`;

    await page.goto('/register');
    await page.fill('input[name="display_name"]', ownerName);
    await page.fill('input[name="email"]', ownerEmail);
    await page.fill('input[name="password"]', 'testpassword123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/diary/);

    await page.goto('/diary/new');
    await page.fill('input[name="journal_date"]', '2026-12-10');
    await page.fill('textarea[name="note"]', '閲覧者に見せる本文');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/diary/);
    await expect(page.getByText('閲覧者に見せる本文')).toBeVisible();

    await page.goto('/diary/new');
    await page.fill('input[name="journal_date"]', '2026-12-11');
    await page.fill('textarea[name="note"]', '閲覧者に隠す本文');
    await page.getByLabel('閲覧者に日記本文を表示する').click();
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/diary/);

    await page.locator('header').locator('button').last().click();
    await page.getByRole('menu').getByText('ログアウト').click();
    await page.waitForURL(/\/login/);

    await page.goto('/');
    await page.getByRole('link', { name: 'ログインせずに閲覧する' }).click();
    await expect(page).toHaveURL(/\/viewers/);
    await expect(page.getByText(ownerName, { exact: true })).toBeVisible();
    await page
      .locator('[data-slot="card"]')
      .filter({ hasText: ownerName })
      .getByRole('button', { name: 'このユーザーを見る' })
      .click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/diary');
    await expect(page.getByText('閲覧者に見せる本文')).toBeVisible();
    await expect(page.getByText('閲覧者に隠す本文')).toHaveCount(0);
    await expect(page.getByRole('link', { name: '新規作成' })).toHaveCount(0);
  });

  test('すべてを非表示にすると閲覧者には非公開と出る', async ({ page }) => {
    test.setTimeout(60_000);
    const stamp = Date.now();
    const ownerName = `非公開${stamp}`;

    await page.goto('/register');
    await page.fill('input[name="display_name"]', ownerName);
    await page.fill('input[name="email"]', `viewer-hide-${stamp}@example.com`);
    await page.fill('input[name="password"]', 'testpassword123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/diary/);

    await page.goto('/settings');
    const hideAll = page.getByLabel('すべてを非表示');
    await hideAll.click();
    await expect(hideAll).toBeChecked();
    await page.getByRole('button', { name: '表示設定を保存' }).click();
    await expect(page.getByText('表示設定を保存しました')).toBeVisible();

    await page.locator('header').locator('button').last().click();
    await page.getByRole('menu').getByText('ログアウト').click();
    await page.waitForURL(/\/login/);

    await page.goto('/viewers');
    await page
      .locator('[data-slot="card"]')
      .filter({ hasText: ownerName })
      .getByRole('button', { name: 'このユーザーを見る' })
      .click();
    await expect(page.getByText('このユーザーは非公開です')).toBeVisible();
  });

  test('非公開の項目は閲覧者のダッシュボードに出さない', async ({ page }) => {
    test.setTimeout(90_000);
    const stamp = Date.now();
    const ownerName = `項目非公開${stamp}`;

    await page.goto('/register');
    await page.fill('input[name="display_name"]', ownerName);
    await page.fill('input[name="email"]', `viewer-items-${stamp}@example.com`);
    await page.fill('input[name="password"]', 'testpassword123');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/diary/);

    await page.goto('/diary/new');
    await page.fill('input[name="journal_date"]', '2026-12-20');
    await page.fill('textarea[name="note"]', 'ダッシュボード確認用');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/diary/);
    await expect(page.getByText('ダッシュボード確認用')).toBeVisible();

    await page.goto('/settings');
    await expect(page.getByLabel('すべてを非表示')).toBeVisible();
    await page.getByLabel('OD').click();
    await page.getByLabel('アルコール').click();
    await page.getByLabel('収支画面').click();
    await page.getByRole('button', { name: '表示設定を保存' }).click();
    await expect(page.getByText('表示設定を保存しました')).toBeVisible();

    await page.locator('header').locator('button').last().click();
    await page.getByRole('menu').getByText('ログアウト').click();
    await page.waitForURL(/\/login/);

    await page.goto('/viewers');
    await page
      .locator('[data-slot="card"]')
      .filter({ hasText: ownerName })
      .getByRole('button', { name: 'このユーザーを見る' })
      .click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText('ダッシュボード確認用')).toBeVisible();
    await expect(page.getByText('表示項目')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByLabel('OD回数')).toHaveCount(0);
    await expect(page.getByLabel('アルコール摂取回数')).toHaveCount(0);
    await expect(page.getByLabel('支払（合計）')).toHaveCount(0);
    await expect(page.getByLabel('入金（合計）')).toHaveCount(0);
    await expect(page.getByRole('link', { name: '収支' })).toHaveCount(0);
    await expect(page.getByLabel('感情スコア（AI分析）')).toBeVisible();
  });
});
