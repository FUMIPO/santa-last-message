'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import LandingScreen from './screens/LandingScreen';
import SettingsScreen from './screens/SettingsScreen';
import ReadyScreen from './screens/ReadyScreen';
import NotificationScreen from './screens/NotificationScreen';
import ChatScreen from './screens/ChatScreen';
import EnvelopeScreen from './screens/EnvelopeScreen';
import CardScreen from './screens/CardScreen';
import { useNotificationSound } from '../hooks/useNotificationSound';
import type { SantaConfig, SettingsDraft } from '../types/santa';

const initialDraft: SettingsDraft = {
  childName: '',
  honorific: '',
  age: '10',
  giftGiver: 'parents',
  customGiftGiver: '',
  soundEnabled: false,
};

export default function SantaApp() {
  const [phase, setPhase] = useState<
    | 'landing'
    | 'settings'
    | 'ready'
    | 'notification'
    | 'chat'
    | 'envelope'
    | 'card'
  >('landing');
  const [draft, setDraft] = useState<SettingsDraft>(initialDraft);
  const [config, setConfig] = useState<SantaConfig | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const sound = useNotificationSound();
  const showCard = useCallback(() => {
    setYear(new Date().getFullYear());
    setPhase('card');
  }, []);

  useEffect(() => {
    mainRef.current?.querySelector('h1')?.focus();
    window.scrollTo(0, 0);
  }, [phase]);

  function reset() {
    setDraft(initialDraft);
    setConfig(null);
    setYear(null);
    sound.reset();
    setPhase('landing');
  }

  return (
    <main ref={mainRef} className="app-shell">
      {phase === 'landing' && (
        <LandingScreen onStart={() => setPhase('settings')} />
      )}
      {phase === 'settings' && (
        <SettingsScreen
          draft={draft}
          onChange={setDraft}
          onConfirm={(value) => {
            setConfig(value);
            setPhase('ready');
          }}
          onReset={reset}
        />
      )}
      {phase === 'notification' && config && (
        <NotificationScreen
          age={config.age}
          onRead={() => setPhase('chat')}
          playSound={sound.play}
          soundError={sound.error}
        />
      )}
      {phase === 'envelope' && config && (
        <EnvelopeScreen config={config} onComplete={showCard} />
      )}
      {phase === 'card' && config && year !== null && (
        <CardScreen
          config={config}
          year={year}
          onReplay={() => setPhase('chat')}
          onReset={reset}
        />
      )}
      {phase === 'chat' && config && (
        <ChatScreen
          config={config}
          playSound={sound.play}
          soundError={sound.error}
          onOpenEnvelope={() => setPhase('envelope')}
        />
      )}
      {phase === 'ready' && config && (
        <ReadyScreen
          config={config}
          onEdit={() => setPhase('settings')}
          onReset={reset}
          onStart={() => {
            sound.initialize(config.soundEnabled);
            setPhase('notification');
          }}
        />
      )}
    </main>
  );
}
