import { useEffect, useMemo, useReducer, useRef } from 'react';
import {
  buildChatSteps,
  getMessageDelay,
  type ChatStep,
} from '../lib/chatScenario';
import type { SantaConfig } from '../types/santa';

export interface ChatMessage {
  id: string;
  sender: 'santa' | 'child';
  text: string;
}

interface ChatState {
  stepId: string;
  messages: ChatMessage[];
}

type ChatAction =
  | { type: 'receive'; stepId: string }
  | { type: 'choose'; stepId: string; choiceId: string };

export function advanceChat(
  state: ChatState,
  action: ChatAction,
  steps: Record<string, ChatStep>,
): ChatState {
  if (state.stepId !== action.stepId) return state;
  const step = steps[state.stepId];
  if (!step)
    throw new Error(`チャットのステップが見つかりません: ${state.stepId}`);

  if (action.type === 'receive' && step.type === 'message') {
    return {
      stepId: step.nextStepId,
      messages: [
        ...state.messages,
        { id: step.id, sender: 'santa', text: step.text },
      ],
    };
  }
  if (action.type === 'choose' && step.type === 'choice') {
    const choice = step.choices.find(({ id }) => id === action.choiceId);
    if (!choice) throw new Error('チャットの返信が見つかりません。');
    return {
      stepId: choice.nextStepId,
      messages: [
        ...state.messages,
        { id: choice.id, sender: 'child', text: choice.label },
      ],
    };
  }
  return state;
}

export function useSantaChat(config: SantaConfig, playSound: () => void) {
  const steps = useMemo(() => buildChatSteps(config), [config]);
  const [state, dispatch] = useReducer(
    (current: ChatState, action: ChatAction) =>
      advanceChat(current, action, steps),
    { stepId: 'intro-0', messages: [] },
  );
  const step = steps[state.stepId];
  if (!step)
    throw new Error(`チャットのステップが見つかりません: ${state.stepId}`);
  const lastSoundId = useRef<string | null>(null);

  useEffect(() => {
    if (step.type !== 'message') return;
    const timer = window.setTimeout(
      () => dispatch({ type: 'receive', stepId: step.id }),
      getMessageDelay(step.text),
    );
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    const lastMessage = state.messages.at(-1);
    if (
      lastMessage?.sender === 'santa' &&
      lastSoundId.current !== lastMessage.id
    ) {
      lastSoundId.current = lastMessage.id;
      playSound();
    }
  }, [state.messages, playSound]);

  return {
    messages: state.messages,
    step,
    choose: (choiceId: string) =>
      dispatch({ type: 'choose', stepId: step.id, choiceId }),
  };
}
