import { expect, test, type Page } from '@playwright/test';

async function checkLayout(page: Page) {
  const issues = await page.evaluate(() => {
    const tooSmall = Array.from(
      document.querySelectorAll(
        'button, a.button, .radio-option, .switch, .preview-card summary',
      ),
    )
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          (rect.width < 44 || rect.height < 44)
        );
      })
      .map((element) => element.textContent?.trim() || element.className);
    return {
      tooSmall,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  expect(issues).toEqual({ tooSmall: [], overflow: false });
}

test('キーボード、動きの軽減、モバイル表示と通信を確認する', async ({
  page,
}) => {
  const externalRequests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.origin !== 'http://127.0.0.1:3181'
    ) {
      externalRequests.push(url.origin);
    }
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const scroll = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (options) {
      if (typeof options === 'object' && options?.behavior) {
        document.documentElement.dataset.scrollBehavior = options.behavior;
      }
      return scroll.call(this, options);
    };
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: () => false,
    });
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  await checkLayout(page);
  await page.getByRole('button', { name: 'はじめる' }).click();
  await expect(
    page.getByRole('heading', { name: /サンタさんへの/ }),
  ).toBeFocused();
  await page.getByLabel(/お子さまの名前/).fill('さくら');
  await page.getByLabel(/プレゼントを引き継ぐ人/).selectOption('mother');
  await checkLayout(page);
  await page.setViewportSize({ width: 568, height: 320 });
  await checkLayout(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await expect(page.getByText('さくら', { exact: true })).toBeVisible();
  await page.clock.install();
  await page
    .getByRole('button', { name: 'サンタからのメッセージを受け取る' })
    .click();
  await page.clock.runFor(3000);
  await expect(page.getByRole('img', { name: 'みどく' })).toBeVisible();
  await checkLayout(page);
  await page.getByRole('button', { name: 'メッセージを読む' }).click();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await expect(page.locator('html')).toHaveAttribute(
    'data-scroll-behavior',
    'auto',
  );
  await expect(
    page.getByRole('group', { name: 'おへんじを選んでね' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'なあに？' })).toBeFocused();
  await page.keyboard.press('Enter');
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await expect(page.getByText(/わしとママとの約束/)).toBeVisible();
  await checkLayout(page);
  await page.getByRole('button', { name: 'わかった！' }).click();
  for (let i = 0; i < 6; i++) await page.clock.runFor(3500);
  await page
    .getByRole('button', { name: 'サンタさんからのカードを開く' })
    .click();
  await page.clock.resume();
  await expect(page.locator('.card-preview img')).toBeVisible({
    timeout: 30000,
  });
  await expect(page.locator('.card-preview img')).toHaveAttribute(
    'alt',
    /さくらへ/,
  );
  await expect(page.locator('.card-preview img')).toHaveAttribute(
    'alt',
    /ママが/,
  );
  await expect(
    page.getByRole('button', { name: 'カードを共有する' }),
  ).not.toBeVisible();
  await expect(
    page.getByText('画像を長おしして保存することもできます。'),
  ).toBeVisible();
  await checkLayout(page);
  expect(
    await page.evaluate(() => [
      location.search,
      location.hash,
      localStorage.length,
      sessionStorage.length,
    ]),
  ).toEqual(['', '', 0, 0]);
  expect(await page.context().cookies()).toEqual([]);
  expect(externalRequests).toEqual([]);
});
