import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useNotificationSound } from '../hooks/useNotificationSound';

afterEach(() => vi.unstubAllGlobals());

test('音声は有効時だけ初期化し、通知音を再生する', () => {
  const start = vi.fn();
  const createOscillator = vi.fn(() => ({
    type: 'sine',
    frequency: { value: 0 },
    connect: vi.fn(),
    disconnect: vi.fn(),
    onended: null,
    start,
    stop: vi.fn(),
  }));
  const close = vi.fn().mockResolvedValue(undefined);
  const constructor = vi.fn().mockImplementation(function () {
    return {
      state: 'running',
      currentTime: 0,
      destination: {},
      createOscillator,
      createGain: () => ({
        gain: {
          value: 0,
          setValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
      }),
      resume: vi.fn().mockResolvedValue(undefined),
      close,
    };
  });
  vi.stubGlobal('AudioContext', constructor);
  const { result, unmount } = renderHook(() => useNotificationSound());
  act(() => {
    result.current.initialize(false);
    result.current.play();
  });
  expect(constructor).not.toHaveBeenCalled();
  act(() => {
    result.current.initialize(true);
    result.current.play();
  });
  expect(constructor).toHaveBeenCalledTimes(1);
  expect(createOscillator).toHaveBeenCalledTimes(3);
  expect(start).toHaveBeenCalledTimes(3);
  unmount();
  expect(close).toHaveBeenCalledTimes(1);
});

test('音声を初期化できない場合はエラーを表示できる', () => {
  vi.stubGlobal('AudioContext', undefined);
  const { result } = renderHook(() => useNotificationSound());
  act(() => result.current.initialize(true));
  expect(result.current.error).toContain('音を再生できません');
});
