import { expect, test } from '@playwright/test';

test('通知から分岐チャットと贈りものまで進む（音声OFF）', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByLabel(/お子さまの名前/).fill('はるか');
  await page.getByLabel('ちゃん', { exact: true }).check();
  await page.getByLabel(/プレゼントを引き継ぐ人/).selectOption('mother');
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await page.evaluate(() => {
    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      value: new Proxy(window.AudioContext, {
        construct(target, args, newTarget) {
          document.documentElement.dataset.audioContexts = 'created';
          return Reflect.construct(target, args, newTarget);
        },
      }),
    });
  });
  await page.clock.install();
  await page
    .getByRole('button', { name: 'サンタからのメッセージを受け取る' })
    .click();
  await expect(
    page.getByRole('heading', { name: '北きょくからのおたより' }),
  ).toBeVisible();
  await expect(page.getByText('設定内容')).not.toBeVisible();
  await page.clock.runFor(1500);
  await expect(
    page.getByRole('button', { name: 'メッセージを読む' }),
  ).not.toBeVisible();
  await page.clock.runFor(1500);
  await expect(
    page.getByRole('button', { name: 'メッセージを読む' }),
  ).toBeVisible();
  await expect(page.locator('.notification-card')).toHaveCSS(
    'background-color',
    'rgb(255, 253, 247)',
  );
  await expect(page.locator('.santa-avatar')).toHaveCSS('width', '58px');
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-audio-contexts',
    'created',
  );
  await page.getByRole('button', { name: 'メッセージを読む' }).click();
  await expect(page.locator('.chat-header')).toHaveCSS(
    'background-color',
    'rgb(22, 61, 48)',
  );
  await expect(page.getByText('サンタが入力中…')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await expect(
    page.getByText('はるかちゃん、こんにちは。サンタクロースじゃよ。'),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'なあに？' })).toBeVisible();
  await page.clock.runFor(10000);
  await expect(
    page.getByText(/実はな、わしとママは、プレゼントについて約束/),
  ).not.toBeVisible();
  await page.getByRole('button', { name: 'うん、聞いてるよ！' }).click();
  for (let i = 0; i < 4; i++) await page.clock.runFor(3500);
  await expect(
    page.getByText(/実はな、わしとママは、プレゼントについて約束/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'ちょっとさみしいな。' }).click();
  for (let i = 0; i < 6; i++) await page.clock.runFor(3500);
  await expect(page.getByText(/さみしい気持ちになってもいい/)).toBeVisible();
  await expect(
    page.getByText('メリークリスマス、はるかちゃん！'),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'サンタさんからのカードを開く' }),
  ).toBeVisible();
  expect(page.url()).not.toContain('はるか');
});

test('通知音ONでは開始タップでAudioContextを初期化する', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'はじめる' }).click();
  await page.getByLabel(/お子さまの名前/).fill('はるか');
  await page.getByLabel('通知音', { exact: true }).check();
  await page.getByRole('button', { name: '内容を確認する' }).click();
  await page.evaluate(() => {
    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      value: new Proxy(window.AudioContext, {
        construct(target, args, newTarget) {
          document.documentElement.dataset.audioContexts = 'created';
          return Reflect.construct(target, args, newTarget);
        },
      }),
    });
  });
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-audio-contexts',
    'created',
  );
  await page
    .getByRole('button', { name: 'サンタからのメッセージを受け取る' })
    .click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-audio-contexts',
    'created',
  );
  await expect(
    page.getByRole('button', { name: 'メッセージを読む' }),
  ).toBeVisible();
  await expect(page.locator('.notification-card')).toHaveCSS(
    'background-color',
    'rgb(255, 253, 247)',
  );
  await expect(
    page.getByText('音を再生できません。メッセージはそのまま読めます。'),
  ).not.toBeVisible();
});
