import { useCallback, useEffect, useRef, useState } from 'react';

export function useNotificationSound() {
  const contextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(false);
  const [error, setError] = useState('');
  const closeContext = useCallback(() => {
    const context = contextRef.current;
    contextRef.current = null;
    enabledRef.current = false;
    if (context && context.state !== 'closed') {
      void context.close().catch(() => {
        console.error('音声機能の終了に失敗しました。');
      });
    }
  }, []);

  const reset = useCallback(() => {
    closeContext();
    setError('');
  }, [closeContext]);

  const initialize = useCallback((enabled: boolean) => {
    enabledRef.current = enabled;
    setError('');
    if (!enabled) return;
    try {
      const context = new AudioContext();
      contextRef.current = context;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      gain.gain.value = 0;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start();
      oscillator.stop(context.currentTime + 0.01);
      void context.resume().catch(() => {
        if (contextRef.current === context) {
          setError('音を再生できません。メッセージはそのまま読めます。');
        }
      });
    } catch {
      setError('音を再生できません。メッセージはそのまま読めます。');
    }
  }, []);

  const play = useCallback(() => {
    if (!enabledRef.current) return;
    const context = contextRef.current;
    if (!context || context.state !== 'running') {
      setError('音を再生できません。メッセージはそのまま読めます。');
      return;
    }
    try {
      [659.25, 880].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * 0.13;
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
        oscillator.start(start);
        oscillator.stop(start + 0.25);
      });
    } catch {
      setError('音を再生できません。メッセージはそのまま読めます。');
    }
  }, []);

  useEffect(() => closeContext, [closeContext]);

  return { initialize, play, reset, error };
}
