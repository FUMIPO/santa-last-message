import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { toBlob } from 'html-to-image';
import CardScreen from '../components/screens/CardScreen';
import ChristmasCard, {
  cardDescription,
} from '../components/card/ChristmasCard';
import type { SantaConfig } from '../types/santa';

vi.mock('html-to-image', () => ({ toBlob: vi.fn() }));

const config: SantaConfig = {
  childName: 'はるか',
  honorific: 'ちゃん',
  age: 12,
  giftGiver: 'other',
  customGiftGiver: 'おうちの人',
  soundEnabled: false,
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('低年齢向けカードと画像の代替テキストは同じ表記で入力内容を保持する', () => {
  const young = {
    ...config,
    age: 6,
    childName: '大切',
    customGiftGiver: '約束の人',
  };
  const { container } = render(
    <ChristmasCard config={young} year={2032} cardRef={createRef()} />,
  );
  const description = cardDescription(young, 2032);
  for (const phrase of [
    '大切ちゃんへ',
    '6ねんかん',
    '約束の人',
    'クリスマスの まほう',
  ]) {
    expect(container).toHaveTextContent(phrase);
    expect(description).toContain(phrase);
  }
});

test('画像生成失敗を通知し、再試行で入力内容を反映しURLを解放する', async () => {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
  const create = vi.fn(() => 'blob:card');
  const revoke = vi.fn();
  vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke });
  vi.stubGlobal(
    'Image',
    class {
      src = '';
      naturalWidth = 1200;
      naturalHeight = 1800;
      decode() {
        return Promise.resolve();
      }
    },
  );
  vi.mocked(toBlob)
    .mockRejectedValueOnce(new Error('画像生成失敗'))
    .mockResolvedValueOnce(new Blob(['png'], { type: 'image/png' }));
  const { unmount } = render(
    <CardScreen
      config={config}
      year={2032}
      onReplay={vi.fn()}
      onReset={vi.fn()}
    />,
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'カードの画像を作れませんでした',
  );
  fireEvent.click(screen.getByRole('button', { name: 'もう一度つくる' }));
  const image = await screen.findByRole('img');
  expect(image).toHaveAttribute(
    'alt',
    expect.stringContaining('はるかちゃんへ'),
  );
  expect(image).toHaveAttribute('alt', expect.stringContaining('12年間'));
  expect(image).toHaveAttribute('alt', expect.stringContaining('おうちの人'));
  expect(image).toHaveAttribute(
    'alt',
    expect.stringContaining('Christmas 2032'),
  );
  expect(
    screen.getByRole('link', { name: 'クリスマスカードを保存する' }),
  ).toHaveAttribute('download', 'santa-christmas-card-2032.png');
  expect(toBlob).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({ width: 400, height: 600, pixelRatio: 3 }),
  );
  unmount();
  await waitFor(() => expect(revoke).toHaveBeenCalledWith('blob:card'));
});
