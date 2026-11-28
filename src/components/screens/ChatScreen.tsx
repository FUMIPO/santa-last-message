import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { useSantaChat } from '../../hooks/useSantaChat';
import type { SantaConfig } from '../../types/santa';
import SantaIllustration from '../ui/SantaIllustration';
import ChristmasEnvelope from '../card/ChristmasEnvelope';

export default function ChatScreen({
  config,
  playSound,
  soundError,
  onOpenEnvelope,
}: {
  config: SantaConfig;
  playSound: () => void;
  soundError: string;
  onOpenEnvelope: () => void;
}) {
  const { messages, step, choose } = useSantaChat(config, playSound);
  const endRef = useRef<HTMLDivElement>(null);
  const choicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    endRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages, step.id]);

  useEffect(() => {
    if (step.type === 'choice')
      choicesRef.current?.querySelector('button')?.focus();
  }, [step]);

  return (
    <section className="chat-screen">
      <header className="chat-header">
        <div className="chat-avatar">
          <SantaIllustration />
        </div>
        <div>
          <h1 tabIndex={-1}>Santa Claus</h1>
          <p>
            <span aria-hidden="true" /> 北極から接続中
          </p>
        </div>
        <Sparkles className="chat-header-star" size={20} aria-hidden="true" />
      </header>
      {soundError && (
        <p className="chat-sound-error" role="status">
          {soundError}
        </p>
      )}
      <div className="chat-content">
        <div className="chat-date">A MESSAGE FROM THE NORTH POLE</div>
        <div
          className="chat-messages"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
          {messages.map((message) => (
            <div
              className={`chat-row chat-row--${message.sender}`}
              key={message.id}
            >
              {message.sender === 'santa' && (
                <div className="message-avatar">
                  <SantaIllustration />
                </div>
              )}
              <div className="chat-bubble">
                <span className="sr-only">
                  {message.sender === 'santa' ? 'サンタ：' : 'あなた：'}
                </span>
                {message.text}
              </div>
            </div>
          ))}
        </div>
        {step.type === 'message' && (
          <div className="typing-indicator" role="status">
            <span className="typing-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            サンタが入力中…
          </div>
        )}
        {step.type === 'choice' && (
          <div
            className="chat-choices"
            ref={choicesRef}
            role="group"
            tabIndex={-1}
            aria-labelledby="reply-prompt"
          >
            <p id="reply-prompt">おへんじを選んでね</p>
            {step.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                aria-describedby="reply-prompt"
                onClick={() => choose(choice.id)}
              >
                {choice.label}
              </button>
            ))}
          </div>
        )}
        {step.type === 'card' && (
          <div className="chat-attachment">
            <p role="status">サンタさんからの贈りもの</p>
            <button
              type="button"
              className="envelope-button"
              onClick={onOpenEnvelope}
              aria-label="サンタさんからのカードを開く"
            >
              <ChristmasEnvelope config={config} />
              <span>タップして開ける ✦</span>
            </button>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </section>
  );
}
