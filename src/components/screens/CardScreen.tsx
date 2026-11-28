import { useRef } from 'react';
import { Download, RotateCcw, Sparkles } from 'lucide-react';
import ChristmasCard, { cardDescription } from '../card/ChristmasCard';
import { useCardExport } from '../../hooks/useCardExport';
import { childText } from '../../lib/childText';
import type { SantaConfig } from '../../types/santa';

export default function CardScreen({
  config,
  year,
  onReplay,
  onReset,
}: {
  config: SantaConfig;
  year: number;
  onReplay: () => void;
  onReset: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { state, retry } = useCardExport(cardRef);
  const t = (text: string) => childText(config.age, text);
  const filename = `santa-christmas-card-${year}.png`;

  return (
    <section className="card-screen">
      <div className="card-page-heading">
        <p className="card-page-eyebrow">
          <Sparkles size={14} aria-hidden="true" /> A GIFT FROM SANTA
        </p>
        <h1 tabIndex={-1}>きみへのクリスマスカード</h1>
        <p>{t('サンタさんからの、特別なおくりもの。')}</p>
      </div>
      <div className="card-render-stage" aria-hidden="true">
        <ChristmasCard config={config} year={year} cardRef={cardRef} />
      </div>
      {state.status === 'loading' && (
        <p className="card-status" role="status">
          {t('カードを準備しています…')}
        </p>
      )}
      {state.status === 'error' && (
        <div className="card-status" role="alert">
          <p>{t('カードの画像を作れませんでした。もう一度お試しください。')}</p>
          <button
            type="button"
            className="button button-outline"
            onClick={retry}
          >
            {t('もう一度つくる')}
          </button>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          <div className="card-preview">
            {/* The generated local blob must remain a native image for iOS long-press saving. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={state.url}
              width={1200}
              height={1800}
              alt={cardDescription(config, year)}
            />
          </div>
          <p className="card-save-hint">
            {t('画像を長押しして保存することもできます。')}
          </p>
          <div className="card-actions">
            <a
              className="button button-green"
              href={state.url}
              download={filename}
            >
              <Download size={18} aria-hidden="true" />
              {t('クリスマスカードを保存する')}
            </a>
          </div>
        </>
      )}
      <div className="card-actions card-actions-secondary">
        <button
          type="button"
          className="button button-outline"
          onClick={onReplay}
        >
          <RotateCcw size={17} aria-hidden="true" />
          {t('もう一度メッセージを見る')}
        </button>
        <button type="button" className="reset-link" onClick={onReset}>
          {t('最初に戻る')}
        </button>
      </div>
    </section>
  );
}
