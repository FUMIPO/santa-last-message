import { ArrowLeft, Check, Mail } from 'lucide-react';
import { buildScenario } from '../../lib/buildScenario';
import { formatChildName, formatGiftGiver } from '../../lib/formatGiftGiver';
import type { SantaConfig } from '../../types/santa';

export default function ReadyScreen({
  config,
  onEdit,
  onReset,
  onStart,
}: {
  config: SantaConfig;
  onEdit: () => void;
  onReset: () => void;
  onStart: () => void;
}) {
  const scenario = buildScenario(config);
  return (
    <section className="page-content ready-page">
      <button className="back-link" type="button" onClick={onEdit}>
        <ArrowLeft size={16} aria-hidden="true" /> 設定に戻る
      </button>
      <div className="step-label">
        FOR PARENTS <span>／</span> STEP 02
      </div>
      <div className="ready-icon">
        <Check size={27} aria-hidden="true" />
      </div>
      <h1 tabIndex={-1}>準備ができました</h1>
      <p className="page-lead">
        準備ができました。お子さまにスマートフォンを渡してください。
      </p>
      <div className="summary-card">
        <h2>設定内容</h2>
        <dl>
          <div>
            <dt>お名前</dt>
            <dd>{formatChildName(config)}</dd>
          </div>
          <div>
            <dt>年齢</dt>
            <dd>{config.age}歳</dd>
          </div>
          <div>
            <dt>引き継ぐ人</dt>
            <dd>{formatGiftGiver(config)}</dd>
          </div>
          <div>
            <dt>通知音</dt>
            <dd>{config.soundEnabled ? 'ON' : 'OFF'}</dd>
          </div>
        </dl>
      </div>
      <details className="preview-card">
        <summary>
          <Mail size={18} aria-hidden="true" /> チャットメッセージのプレビュー
        </summary>
        <div className="preview-content">
          <p className="preview-caption">サンタからのメッセージ</p>
          {scenario.introduction.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className="preview-choice">
            返信の選択肢：{scenario.firstChoices.join(' / ')}
          </p>
          {scenario.handover.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className="preview-caption">返信による分岐</p>
          {scenario.branches.map(({ choice, reply }) => (
            <div className="preview-branch" key={choice}>
              <strong>{choice}</strong>
              <p>{reply}</p>
            </div>
          ))}
          {scenario.ending.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </details>
      <button className="button button-green" type="button" onClick={onStart}>
        サンタからのメッセージを受け取る
      </button>
      <button className="button button-outline" type="button" onClick={onEdit}>
        設定に戻る
      </button>
      <button className="reset-link" type="button" onClick={onReset}>
        入力内容を消して最初に戻る
      </button>
    </section>
  );
}
