import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import SantaApp from '../components/SantaApp';
import { buildScenario } from '../lib/buildScenario';
import { formatChildName, formatGiftGiver } from '../lib/formatGiftGiver';
import { validateSettings } from '../lib/validation';
import type { SettingsDraft } from '../types/santa';

const draft: SettingsDraft = {
  childName: ' はるか ',
  honorific: 'ちゃん',
  age: '10',
  giftGiver: 'parents',
  customGiftGiver: '',
  soundEnabled: false,
};

describe('設定の検証', () => {
  test('名前とその他の呼び方を整え、設定に反映する', () => {
    const result = validateSettings({
      ...draft,
      giftGiver: 'other',
      customGiftGiver: ' おうちの人 ',
    });
    expect(result.valid).toBe(true);
    if (!result.valid) throw new Error('設定が無効でした');
    expect(result.config.childName).toBe('はるか');
    expect(formatChildName(result.config)).toBe('はるかちゃん');
    expect(formatGiftGiver(result.config)).toBe('おうちの人');
  });

  test.each([
    { ...draft, childName: '　' },
    { ...draft, childName: 'あ'.repeat(21) },
    { ...draft, age: '5' },
    { ...draft, age: '15.5' },
    { ...draft, age: '' },
    { ...draft, giftGiver: 'other' as const, customGiftGiver: ' ' },
    { ...draft, giftGiver: 'other' as const, customGiftGiver: 'あ'.repeat(31) },
  ])('不正な入力を拒否する %#', (input) => {
    expect(validateSettings(input).valid).toBe(false);
  });

  test('範囲の端と敬称なし、その他以外では不要な自由入力を扱う', () => {
    const result = validateSettings({
      ...draft,
      childName: 'あ'.repeat(20),
      honorific: '',
      age: '6',
      giftGiver: 'mother',
      customGiftGiver: '前の入力',
    });
    expect(result.valid).toBe(true);
    if (!result.valid) throw new Error('設定が無効でした');
    expect(formatChildName(result.config)).toBe('あ'.repeat(20));
    expect(formatGiftGiver(result.config)).toBe('ママ');
    expect(result.config.customGiftGiver).toBeUndefined();
    expect(validateSettings({ ...draft, age: '15' }).valid).toBe(true);
  });
});

test('プレビュー用シナリオは設定と分岐を反映する', () => {
  const result = validateSettings({
    ...draft,
    giftGiver: 'mother',
    honorific: '',
  });
  if (!result.valid) throw new Error('設定が無効でした');
  const scenario = buildScenario(result.config);
  expect(scenario.introduction[1]).toContain('はるか、');
  expect(scenario.handover[0]).toContain('ママ');
  expect(scenario.handover[1]).toContain('10年間');
  expect(scenario.branches.map(({ choice }) => choice)).toEqual([
    'わかった！',
    '今までありがとう！',
    'ちょっとさみしいな。',
  ]);
  expect(scenario.branches[2].reply).toContain('さみしい気持ちになってもいい');
});

test('入力エラー、確認、修正、初期化ができる', () => {
  render(<SantaApp />);
  fireEvent.click(screen.getByRole('button', { name: 'はじめる' }));
  fireEvent.click(screen.getByRole('button', { name: '内容を確認する' }));
  expect(
    screen.getByText('名前は1〜20文字で入力してください。'),
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/お子さまの名前/)).toHaveFocus();
  fireEvent.change(screen.getByLabelText(/お子さまの名前/), {
    target: { value: ' はるか ' },
  });
  fireEvent.click(screen.getByLabelText('ちゃん'));
  fireEvent.change(screen.getByLabelText(/プレゼントを引き継ぐ人/), {
    target: { value: 'other' },
  });
  fireEvent.click(screen.getByRole('button', { name: '内容を確認する' }));
  expect(
    screen.getByText('呼び方は1〜30文字で入力してください。'),
  ).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/その他の呼び方/), {
    target: { value: ' おうちの人 ' },
  });
  fireEvent.click(screen.getByRole('button', { name: '内容を確認する' }));
  expect(
    screen.getByRole('heading', { name: '準備ができました' }),
  ).toHaveFocus();
  const summary = screen.getByRole('heading', {
    name: '設定内容',
  }).parentElement;
  if (!summary) throw new Error('設定内容がありません');
  expect(within(summary).getByText('はるかちゃん')).toBeInTheDocument();
  expect(within(summary).getByText('おうちの人')).toBeInTheDocument();
  fireEvent.click(screen.getByText('チャットメッセージのプレビュー'));
  expect(
    screen.getByText(/わしとおうちの人は、プレゼントについて約束/),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'サンタからのメッセージを受け取る' }),
  ).toBeEnabled();
  fireEvent.click(screen.getAllByRole('button', { name: '設定に戻る' })[1]);
  expect(screen.getByLabelText(/お子さまの名前/)).toHaveValue(' はるか ');
  fireEvent.click(screen.getByRole('button', { name: '最初に戻る' }));
  fireEvent.click(screen.getByRole('button', { name: 'はじめる' }));
  expect(screen.getByLabelText(/お子さまの名前/)).toHaveValue('');
  expect(screen.getByLabelText(/お子さまの年齢/)).toHaveValue('10');
});
