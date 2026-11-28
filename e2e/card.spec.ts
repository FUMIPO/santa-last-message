import { expect, test, type Page } from '@playwright/test';

async function reachCard(page: Page, skipAnimation = true) {
  await page.goto('/');
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByLabel(/お子さまの名前/).fill('長い名前'.repeat(5));
  await page.getByLabel(/お子さまの年齢/).selectOption('15');
  await page.getByLabel(/プレゼントを引き継ぐ人/).selectOption('other');
  await page.getByLabel(/その他の呼び方/).fill('おうちの人'.repeat(6));
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await page.clock.install({ time: new Date('2031-12-25T12:00:00Z') });
  await page
    .getByRole('button', { name: 'サンタからのメッセージを受け取る' })
    .click();
  await page.clock.runFor(3000);
  await page.getByRole('button', { name: 'メッセージを読む' }).click();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await page.getByRole('button', { name: 'なあに？' }).click();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await page.getByRole('button', { name: '今までありがとう！' }).click();
  for (let i = 0; i < 6; i++) await page.clock.runFor(3500);
  await expect(
    page.getByText(
      'ありがとう。その言葉は、わしにとって最高のクリスマスプレゼントじゃよ。',
    ),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'サンタさんからのカードを開く' })
    .click();
  await page.clock.resume();
  if (skipAnimation) {
    await page.getByRole('button', { name: '演出をスキップ' }).click();
  }
  await expect(
    page.getByRole('heading', { name: 'きみへのクリスマスカード' }),
  ).toBeVisible({ timeout: 10000 });
}

test('長い入力をカードに反映し、1200×1800 PNG を保存して初期化する', async ({
  page,
}) => {
  await reachCard(page);
  const preview = page.locator('.card-preview img');
  await expect(preview).toBeVisible({ timeout: 30000 });
  const year = await page.evaluate(() => new Date().getFullYear());
  expect(year).toBe(2031);
  await expect(preview).toHaveAttribute('alt', /長い名前長い名前/);
  await expect(preview).toHaveAttribute('alt', /おうちの人おうちの人/);
  await expect(preview).toHaveAttribute('alt', new RegExp(`Christmas ${year}`));
  expect(
    await preview.evaluate((image: HTMLImageElement) => [
      image.naturalWidth,
      image.naturalHeight,
    ]),
  ).toEqual([1200, 1800]);
  const overflow = await page
    .locator('.certificate-border')
    .evaluate((border) => {
      const rect = border.getBoundingClientRect();
      return (
        Array.from(border.children).some((child) => {
          const bounds = child.getBoundingClientRect();
          return (
            bounds.left < rect.left ||
            bounds.right > rect.right ||
            bounds.top < rect.top ||
            bounds.bottom > rect.bottom
          );
        }) ||
        Array.from(
          border.querySelectorAll(
            '.certificate-name, .certificate-body, .certificate-body p',
          ),
        ).some((element) => {
          return (
            element.scrollHeight > element.clientHeight ||
            element.scrollWidth > element.clientWidth
          );
        }) ||
        border.scrollHeight > border.clientHeight ||
        border.scrollWidth > border.clientWidth
      );
    });
  expect(overflow).toBe(false);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'クリスマスカードを保存する' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(`santa-christmas-card-${year}.png`);
  const path = await download.path();
  expect(path).not.toBeNull();
  const { readFile } = await import('node:fs/promises');
  if (!path) throw new Error('ダウンロードされた画像を読み込めません。');
  const png = await readFile(path);
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(1800);
  await page.getByRole('button', { name: '最初に戻る' }).click();
  await page.getByRole('button', { name: 'はじめる' }).click();
  await expect(page.getByLabel(/お子さまの名前/)).toHaveValue('');
});

test('開封演出後にカードから同じ設定でメッセージを再生できる', async ({
  page,
}) => {
  await reachCard(page, false);
  await expect(page.locator('.card-preview img')).toBeVisible({
    timeout: 30000,
  });
  await page.getByRole('button', { name: 'もう一度メッセージを見る' }).click();
  await expect(
    page.getByRole('heading', { name: 'Santa Claus' }),
  ).toBeVisible();
  await expect(page.getByText('サンタが入力中…')).toBeVisible();
  await expect(page.getByText('設定内容')).not.toBeVisible();
});

test('画像共有に対応した端末ではタップで PNG を共有できる', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: (data: ShareData) => data.files?.[0]?.type === 'image/png',
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: (data: ShareData) => {
        if (!document.documentElement.dataset.shareAttempted) {
          document.documentElement.dataset.shareAttempted = 'yes';
          throw new Error('share unavailable');
        }
        document.documentElement.dataset.sharedFile = data.files?.[0]?.name;
        return Promise.resolve();
      },
    });
  });
  await reachCard(page, false);
  const shareButton = page.getByRole('button', { name: 'カードを共有する' });
  await expect(shareButton).toBeVisible({ timeout: 30000 });
  await shareButton.click();
  await expect(
    page.getByRole('alert').filter({ hasText: '共有できませんでした' }),
  ).toBeVisible();
  await shareButton.click();
  await expect(
    page.getByRole('alert').filter({ hasText: '共有できませんでした' }),
  ).not.toBeVisible();
  const year = await page.evaluate(() => new Date().getFullYear());
  await expect(page.locator('html')).toHaveAttribute(
    'data-shared-file',
    `santa-christmas-card-${year}.png`,
  );
});
