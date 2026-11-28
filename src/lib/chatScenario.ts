import type { SantaConfig } from '../types/santa';
import { buildScenario } from './buildScenario';

export type ChatStep =
  | { id: string; type: 'message'; text: string; nextStepId: string }
  | {
      id: string;
      type: 'choice';
      choices: { id: string; label: string; nextStepId: string }[];
    }
  | { id: string; type: 'card' };

export function buildChatSteps(config: SantaConfig): Record<string, ChatStep> {
  const scenario = buildScenario(config);
  const steps: Record<string, ChatStep> = {};

  function addMessages(prefix: string, messages: string[], nextStepId: string) {
    messages.forEach((text, index) => {
      const id = `${prefix}-${index}`;
      steps[id] = {
        id,
        type: 'message',
        text,
        nextStepId:
          index + 1 < messages.length ? `${prefix}-${index + 1}` : nextStepId,
      };
    });
  }

  addMessages('intro', scenario.introduction, 'first-choice');
  steps['first-choice'] = {
    id: 'first-choice',
    type: 'choice',
    choices: scenario.firstChoices.map((label, index) => ({
      id: `first-${index}`,
      label,
      nextStepId: 'handover-0',
    })),
  };
  addMessages('handover', scenario.handover, 'second-choice');
  steps['second-choice'] = {
    id: 'second-choice',
    type: 'choice',
    choices: scenario.branches.map(({ choice }, index) => ({
      id: `second-${index}`,
      label: choice,
      nextStepId: `branch-${index}`,
    })),
  };
  scenario.branches.forEach(({ reply }, index) => {
    const id = `branch-${index}`;
    steps[id] = { id, type: 'message', text: reply, nextStepId: 'ending-0' };
  });
  addMessages('ending', scenario.ending, 'card');
  steps.card = { id: 'card', type: 'card' };
  return steps;
}

export function getMessageDelay(text: string): number {
  return Math.min(3500, Math.max(1200, 1200 + Array.from(text).length * 40));
}
