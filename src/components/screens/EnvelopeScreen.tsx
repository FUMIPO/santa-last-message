import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import SnowEffect from '../effects/SnowEffect';
import ChristmasEnvelope from '../card/ChristmasEnvelope';
import type { SantaConfig } from '../../types/santa';
import { childText } from '../../lib/childText';

export default function EnvelopeScreen({
  config,
  onComplete,
}: {
  config: SantaConfig;
  onComplete: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const t = (text: string) => childText(config.age, text);
  useEffect(() => {
    const timer = window.setTimeout(onComplete, reducedMotion ? 0 : 3400);
    return () => window.clearTimeout(timer);
  }, [onComplete, reducedMotion]);

  return (
    <section className="opening-screen">
      <SnowEffect />
      <div className="opening-content">
        <h1 tabIndex={-1}>{t('サンタさんからの贈りもの')}</h1>
        <p>{t('きみだけのカードを開いているよ…')}</p>
        <div className="opening-scene" aria-hidden="true">
          <motion.div
            className="opening-glow"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0, 0.9, 0.5], scale: [0.4, 0.4, 1.4, 1.8] }}
            transition={{ duration: 3 }}
          />
          <motion.div
            className="opening-card"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: [30, 30, -85], opacity: [0, 0, 1] }}
            transition={{ duration: 2.8 }}
          >
            <span>✦</span>Merry
            <br />
            Christmas
          </motion.div>
          <motion.div
            className="opening-envelope"
            initial={{ y: 10 }}
            animate={{ y: [10, 0, 10] }}
            transition={{ duration: 3 }}
          >
            <ChristmasEnvelope config={config} />
            <motion.div
              className="opening-flap"
              initial={{ scaleY: 1 }}
              animate={{ scaleY: [1, 1, -0.5] }}
              transition={{ duration: 2 }}
            />
            <motion.div
              className="opening-wax"
              initial={{ opacity: 1, scale: 1 }}
              animate={{ opacity: [1, 1, 0], scale: [1, 1.2, 0] }}
              transition={{ duration: 1.2 }}
            >
              ✦
            </motion.div>
          </motion.div>
          <motion.div
            className="opening-sparkles"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 0.7] }}
            transition={{ duration: 3 }}
          >
            ✦　✧　✦
          </motion.div>
        </div>
        <button type="button" className="opening-skip" onClick={onComplete}>
          {config.age <= 11 ? t('カードをすぐ見る') : '演出をスキップ'}
        </button>
      </div>
    </section>
  );
}
