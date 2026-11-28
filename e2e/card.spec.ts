import { expect, test, type Page } from '@playwright/test';

async function reachCard(page: Page, skipAnimation = true, age = '15') {
  await page.goto('/');
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByLabel(/お子さまの名前/).fill('長い名前'.repeat(5));
  await page.getByLabel(/お子さまの年齢/).selectOption(age);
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

async function expectCardLinesFit(page: Page) {
  const wrappedLines = await page
    .locator('.certificate-name, .certificate-line')
    .evaluateAll((elements) =>
      elements.flatMap((element) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const tops: number[] = [];
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const text = node.textContent ?? '';
          for (let i = 0; i < text.length; i++) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rect = range.getBoundingClientRect();
            if (
              rect.width &&
              !tops.some((top) => Math.abs(top - rect.top) < 2)
            ) {
              tops.push(rect.top);
            }
          }
        }
        return tops.length > 1 ? [element.textContent] : [];
      }),
    );
  expect(wrappedLines).toEqual([]);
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
  await expectCardLinesFit(page);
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

test('共有対応端末でも共有ボタンを表示せず保存できる', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: () => true,
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: () => Promise.resolve(),
    });
  });
  await reachCard(page, false);
  await expect(page.locator('.card-preview img')).toBeVisible({
    timeout: 30000,
  });
  await expect(page.getByRole('button', { name: /共有/ })).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'クリスマスカードを保存する' }),
  ).toBeVisible();
  await expect(
    page.getByText('画像を長押しして保存することもできます。'),
  ).toBeVisible();
});

test('9〜11歳向けカードの各行が意図せず折り返されない', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await reachCard(page, false, '10');
  await expect(page.locator('.card-preview img')).toBeVisible({
    timeout: 30000,
  });
  await expectCardLinesFit(page);
});

test('低年齢向けの表記がプレビューからカード画像まで反映される', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByLabel(/お子さまの名前/).fill('大切な名前'.repeat(4));
  await page.getByLabel(/お子さまの年齢/).selectOption('6');
  await page.getByLabel(/プレゼントを引き継ぐ人/).selectOption('other');
  const giver = '約束の人'.repeat(7) + '約束';
  await page.getByLabel(/その他の呼び方/).fill(giver);
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await page.getByText('チャットメッセージのプレビュー').click();
  await expect(page.locator('.preview-content')).toContainText('6ねんかん');
  await expect(page.locator('.preview-content')).toContainText(
    'やくそくは おわる',
  );
  await page.clock.install();
  await page
    .getByRole('button', { name: 'サンタからのメッセージを受け取る' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'ほっきょくからのおたより' }),
  ).toBeVisible();
  await page.clock.runFor(3000);
  await page.getByRole('button', { name: 'メッセージをよむ' }).click();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await page.getByRole('button', { name: 'なあに？' }).click();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await expect(page.locator('.chat-messages')).toContainText(giver);
  await page.getByRole('button', { name: 'いままでありがとう！' }).click();
  for (let i = 0; i < 6; i++) await page.clock.runFor(3500);
  await page
    .getByRole('button', { name: 'サンタさんからのカードをひらく' })
    .click();
  await page.clock.resume();
  const preview = page.locator('.card-preview img');
  await expect(preview).toBeVisible({ timeout: 30000 });
  await expect(preview).toHaveAttribute('alt', /6ねんかん/);
  await expect(preview).toHaveAttribute('alt', /大切な名前大切な名前/);
  await expect(preview).toHaveAttribute('alt', /約束の人約束の人/);
  expect(
    await preview.evaluate((image: HTMLImageElement) => [
      image.naturalWidth,
      image.naturalHeight,
    ]),
  ).toEqual([1200, 1800]);
  expect(
    await page.locator('.certificate-border').evaluate((border) => {
      const bounds = border.getBoundingClientRect();
      return (
        Array.from(border.children).some((child) => {
          const rect = child.getBoundingClientRect();
          return (
            rect.left < bounds.left ||
            rect.right > bounds.right ||
            rect.top < bounds.top ||
            rect.bottom > bounds.bottom
          );
        }) ||
        Array.from(
          border.querySelectorAll(
            '.certificate-name, .certificate-body, .certificate-body p',
          ),
        ).some(
          (element) =>
            element.scrollHeight > element.clientHeight ||
            element.scrollWidth > element.clientWidth,
        ) ||
        border.scrollHeight > border.clientHeight ||
        border.scrollWidth > border.clientWidth
      );
    }),
  ).toBe(false);
  await expectCardLinesFit(page);
  await expect(
    page.getByRole('link', { name: 'クリスマスカードをほぞんする' }),
  ).toBeVisible();
});
