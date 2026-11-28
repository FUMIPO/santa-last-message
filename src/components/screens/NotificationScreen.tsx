import { useEffect, useRef, useState } from 'react';
import { Mail, Sparkles } from 'lucide-react';
import { childText } from '../../lib/childText';
import SnowEffect from '../effects/SnowEffect';
import SantaIllustration from '../ui/SantaIllustration';

export default function NotificationScreen({
  onRead,
  playSound,
  soundError,
  age,
}: {
  onRead: () => void;
  playSound: () => void;
  soundError: string;
  age: number;
}) {
  const [arrived, setArrived] = useState(false);
  const played = useRef(false);
  const t = (text: string) => childText(age, text);

  useEffect(() => {
    const timer = window.setTimeout(() => setArrived(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (arrived && !played.current) {
      played.current = true;
      playSound();
    }
  }, [arrived, playSound]);

  return (
    <section className="notification-screen">
      <SnowEffect />
      <div className="notification-content">
        <p className="notification-stars" aria-hidden="true">
          ✦　✧　✦
        </p>
        <h1 tabIndex={-1}>{t('北極からのおたより')}</h1>
        <p className="notification-lead" role="status">
          {arrived
            ? t('きみにメッセージが届いたよ')
            : t('きらきらした何かが、こちらに向かっているよ…')}
        </p>
        {soundError && (
          <p className="sound-error" role="status">
            {t(soundError)}
          </p>
        )}
        {arrived && (
          <div className="notification-card">
            <div className="notification-top">
              <Sparkles size={15} aria-hidden="true" /> NEW MESSAGE{' '}
              <span>いま</span>
            </div>
            <div className="notification-sender">
              <div className="santa-avatar">
                <SantaIllustration />
              </div>
              <div>
                <strong>Santa Claus</strong>
                <p>{t('北極からの新着メッセージ')}</p>
              </div>
              <span
                className="unread-icon"
                role="img"
                aria-label={age <= 8 ? 'まだ よんでいない' : t('未読')}
              >
                <Mail size={18} aria-hidden="true" />
              </span>
            </div>
            <button
              type="button"
              className="button button-green"
              onClick={onRead}
            >
              {t('メッセージを読む')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
