import { test, expect } from '@playwright/test';

test('収支画面から手動取り込みで複数件の明細を追加できる', async ({ page }) => {
  test.setTimeout(120000);

  await page.goto('/register');
  await page.locator('input[name="display_name"]').waitFor({ state: 'visible', timeout: 30000 });
  await page.fill('input[name="display_name"]', '手動取り込み');
  await page.fill('input[name="email"]', `manual-${Date.now()}@example.com`);
  await page.fill('input[name="password"]', 'testpassword123');
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/diary/, { timeout: 30000 });

  await page.goto('/settings');
  await page.getByLabel('用途名').fill('食費');
  await page.getByRole('button', { name: '追加' }).click();
  await expect(page.getByLabel('食費の名前')).toBeVisible();

  await page.goto('/income-expense');
  await page.getByRole('button', { name: '手動取り込み' }).click();
  await expect(page.getByRole('heading', { name: '手動取り込み' })).toBeVisible();

  // 初期値 0 円のまま「次へ」を押すとエラーになる
  await page.getByRole('button', { name: '次へ' }).click();
  await expect(page.getByText('金額は1円以上で入力してください')).toBeVisible();

  // 1行目を入力
  const row0 = page.getByTestId('manual-row-0');
  await row0.getByLabel('日付 *').fill('2026-12-10');
  await row0.getByLabel('金額（円） *').fill('1200');
  await row0.getByLabel('摘要').fill('コンビニ');
  await row0.getByLabel('用途').click();
  await page.getByRole('option', { name: '食費' }).click();
  await row0.getByLabel('メモ').fill('昼食');

  // 2行目を追加して入力
  await row0.getByRole('button', { name: '行 1 の後に追加' }).click();
  const row1 = page.getByTestId('manual-row-1');
  await row1.getByLabel('日付 *').fill('2026-12-10');
  await row1.getByLabel('取引名 *').click();
  await page.getByRole('option', { name: '入金' }).click();
  await row1.getByLabel('金額（円） *').fill('5000');
  await row1.getByLabel('摘要').fill('臨時収入');

  // 確認モーダルへ進み、戻れることも確認してから実行
  await page.getByRole('button', { name: '次へ' }).click();
  await expect(page.getByRole('heading', { name: '取り込み内容の確認' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'コンビニ' })).toBeVisible();
  await expect(page.getByRole('cell', { name: '臨時収入' })).toBeVisible();

  await page.getByRole('button', { name: '戻る' }).click();
  await expect(page.getByRole('heading', { name: '手動取り込み' })).toBeVisible();

  await page.getByRole('button', { name: '次へ' }).click();
  await page.getByRole('button', { name: '取り込み実行' }).click();

  await expect(page.getByText('2件の明細を追加しました')).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('heading', { name: '取り込み内容の確認' })).not.toBeVisible();
  await expect(page.getByRole('cell', { name: 'コンビニ' })).toBeVisible();
  await expect(page.getByRole('cell', { name: '臨時収入' })).toBeVisible();
});
