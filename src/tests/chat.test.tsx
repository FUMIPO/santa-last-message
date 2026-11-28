import { act, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import ChatScreen from '../components/screens/ChatScreen';
import NotificationScreen from '../components/screens/NotificationScreen';
import { advanceChat } from '../hooks/useSantaChat';
import { buildChatSteps, getMessageDelay } from '../lib/chatScenario';
import { buildScenario } from '../lib/buildScenario';
import type { SantaConfig } from '../types/santa';

const config: SantaConfig = {
  childName: 'はるか',
  honorific: 'ちゃん',
  age: 10,
  giftGiver: 'mother',
  soundEnabled: false,
};

afterEach(() => {
  vi.useRealTimers();
});

test('メッセージの長さに応じた待機時間は1.2〜3.5秒', () => {
  expect(getMessageDelay('')).toBe(1200);
  expect(getMessageDelay('あ'.repeat(10))).toBe(1600);
  expect(getMessageDelay('あ'.repeat(200))).toBe(3500);
});

describe('チャット分岐', () => {
  test.each([
    ['second-0', 'ホッホッホ！ 本当に大きくなったのう。'],
    ['second-1', '最高のクリスマスプレゼント'],
    ['second-2', 'さみしい気持ちになってもいい'],
  ])('選択 %s に応じた返事に進み、連打を無視する', (choiceId, reply) => {
    const steps = buildChatSteps(config);
    const action = {
      type: 'choose' as const,
      stepId: 'second-choice',
      choiceId,
    };
    const state = advanceChat(
      { stepId: 'second-choice', messages: [] },
      action,
      steps,
    );
    expect(advanceChat(state, action, steps)).toBe(state);
    const received = advanceChat(
      state,
      { type: 'receive', stepId: state.stepId },
      steps,
    );
    expect(received.messages).toHaveLength(2);
    expect(received.messages[1].text).toContain(reply);
    expect(received.stepId).toBe('ending-0');
  });
});

test.each([
  [6, '6ねんかん', 'けいやく', 'やくそく'],
  [8, '8ねんかん', 'けいやく', 'やくそく'],
  [9, '9年間', 'けいやく', '約束'],
  [11, '11年間', 'けいやく', '約束'],
  [12, '12年間', '契約', '約束'],
  [15, '15年間', '契約', '約束'],
])(
  '%i歳の表記と入力した名前・呼び方を保つ',
  (age, years, contract, promise) => {
    const scenario = buildScenario({
      ...config,
      age,
      childName: '大切',
      giftGiver: 'other',
      customGiftGiver: '約束の人',
    });
    expect(scenario.introduction[1]).toContain('大切ちゃん');
    expect(scenario.handover[0]).toContain('約束の人');
    expect(scenario.handover[0]).toContain(`との${promise}`);
    expect(scenario.handover[1]).toContain(years);
    expect(scenario.handover[1]).toContain(contract);
  },
);

test('Strict Modeでも順次表示し、返信まで待機し、タイマーを解除する', () => {
  vi.useFakeTimers();
  const sound = vi.fn();
  const { unmount } = render(
    <StrictMode>
      <ChatScreen
        config={config}
        playSound={sound}
        soundError=""
        onOpenEnvelope={vi.fn()}
      />
    </StrictMode>,
  );
  expect(screen.getByText('サンタが入力中…')).toBeInTheDocument();
  expect(
    screen.queryByText('ホッホッホ！ メリークリスマス！'),
  ).not.toBeInTheDocument();
  act(() =>
    vi.advanceTimersByTime(
      getMessageDelay('ホッホッホ！ メリークリスマス！') - 1,
    ),
  );
  expect(sound).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getAllByText('ホッホッホ！ メリークリスマス！')).toHaveLength(
    1,
  );
  expect(sound).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(3500));
  expect(screen.getByRole('button', { name: 'なあに？' })).toBeVisible();
  act(() => vi.advanceTimersByTime(10000));
  expect(sound).toHaveBeenCalledTimes(4);
  fireEvent.click(screen.getByRole('button', { name: 'なあに？' }));
  expect(screen.getByText('サンタが入力中…')).toBeInTheDocument();
  expect(screen.getByText('なあに？')).toBeInTheDocument();
  unmount();
  act(() => vi.advanceTimersByTime(10000));
  expect(sound).toHaveBeenCalledTimes(4);
});

test('通知は遅れて一度だけ表示・再生される', () => {
  vi.useFakeTimers();
  const sound = vi.fn();
  const { unmount } = render(
    <StrictMode>
      <NotificationScreen
        age={12}
        onRead={vi.fn()}
        playSound={sound}
        soundError=""
      />
    </StrictMode>,
  );
  expect(
    screen.queryByRole('button', { name: 'メッセージを読む' }),
  ).not.toBeInTheDocument();
  act(() => vi.advanceTimersByTime(2500));
  expect(
    screen.getByRole('button', { name: 'メッセージを読む' }),
  ).toBeVisible();
  expect(sound).toHaveBeenCalledTimes(1);
  unmount();
});
