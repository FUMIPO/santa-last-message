import { expect, test } from '@playwright/test';

test('保護者が設定を確認し修正・リセットできる', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /サンタからの\s*バトンタッチ/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await expect(
    page.getByText('名前は1〜20文字で入力してください。'),
  ).toBeVisible();
  await page.getByLabel(/お子さまの名前/).fill(' はるか ');
  await page.getByLabel('ちゃん', { exact: true }).check();
  await page.getByLabel(/お子さまの年齢/).selectOption('12');
  await page.getByLabel(/プレゼントを引き継ぐ人/).selectOption('other');
  await page.getByLabel(/その他の呼び方/).fill(' おうちの人 ');
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await expect(
    page.getByRole('heading', { name: '準備ができました' }),
  ).toBeFocused();
  await expect(page.getByText('はるかちゃん', { exact: true })).toBeVisible();
  await expect(page.getByText('おうちの人', { exact: true })).toBeVisible();
  expect(page.url()).not.toContain('はるか');
  await page.getByText('チャットメッセージのプレビュー').click();
  await expect(
    page.getByText(
      '実はな、わしとおうちの人は、プレゼントについて特別な約束をしていたんじゃ。',
    ),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'サンタからのメッセージを受け取る' }),
  ).toBeEnabled();
  await page.getByRole('button', { name: '設定に戻る' }).last().click();
  await expect(page.getByLabel(/お子さまの名前/)).toHaveValue(' はるか ');
  await page.getByRole('button', { name: '最初に戻る' }).click();
  await page.getByRole('button', { name: 'はじめる' }).click();
  await expect(page.getByLabel(/お子さまの名前/)).toHaveValue('');
  await expect(page.getByLabel(/お子さまの年齢/)).toHaveValue('10');
});

test('プライバシーポリシーを開ける', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /プライバシーポリシー/ }).click();
  await expect(
    page.getByRole('heading', { name: /プライバシー\s*ポリシー/ }),
  ).toBeVisible();
  await expect(page.getByText(/フィクションです/)).toBeVisible();
});

test('長い入力、通知音、再読み込み時の初期化', async ({ page }) => {
  const name = '長い名前'.repeat(5);
  const giver = 'おうちの人'.repeat(6);
  await page.goto('/');
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByLabel(/お子さまの名前/).fill(name);
  await page.getByLabel(/プレゼントを引き継ぐ人/).selectOption('other');
  await page.getByLabel(/その他の呼び方/).fill(giver);
  await page.getByLabel('通知音', { exact: true }).check();
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await expect(page.getByText(name, { exact: true })).toBeVisible();
  await expect(page.getByText(giver, { exact: true })).toBeVisible();
  await expect(page.getByText('ON', { exact: true })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
  await page.reload();
  await page.getByRole('button', { name: 'はじめる' }).click();
  await expect(page.getByLabel(/お子さまの名前/)).toHaveValue('');
  await expect(page.getByLabel('通知音', { exact: true })).not.toBeChecked();
});
