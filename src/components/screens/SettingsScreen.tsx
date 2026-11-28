import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { giftGiverOptions } from '../../lib/formatGiftGiver';
import { validateSettings } from '../../lib/validation';
import type { SantaConfig, SettingsDraft } from '../../types/santa';

type Errors = Partial<Record<'childName' | 'age' | 'customGiftGiver', string>>;

export default function SettingsScreen({
  draft,
  onChange,
  onConfirm,
  onReset,
}: {
  draft: SettingsDraft;
  onChange: (draft: SettingsDraft) => void;
  onConfirm: (config: SantaConfig) => void;
  onReset: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const ageRef = useRef<HTMLSelectElement>(null);
  const customRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateSettings(draft);
    if (!result.valid) {
      setErrors(result.errors);
      if (result.errors.childName) nameRef.current?.focus();
      else if (result.errors.age) ageRef.current?.focus();
      else if (result.errors.customGiftGiver) customRef.current?.focus();
      return;
    }
    setErrors({});
    onConfirm(result.config);
  }

  return (
    <section className="page-content">
      <button className="back-link" type="button" onClick={onReset}>
        <ArrowLeft size={16} aria-hidden="true" /> 最初に戻る
      </button>
      <div className="step-label">
        FOR PARENTS <span>／</span> STEP 01
      </div>
      <h1 tabIndex={-1}>
        サンタさんへの
        <br />
        お手紙の準備
      </h1>
      <p className="page-lead">
        お子さまにぴったりのメッセージを
        <br />
        お届けするために、教えてください。
      </p>
      <div className="notice">
        <LockKeyhole size={17} aria-hidden="true" />
        <p>入力内容はこの端末のメモリ内だけで使用します。</p>
      </div>
      <form className="settings-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="child-name">
            お子さまの名前 <span className="required">必須</span>
          </label>
          <p className="field-hint">いつも呼んでいるお名前を入力してください</p>
          <input
            ref={nameRef}
            id="child-name"
            type="text"
            value={draft.childName}
            onChange={(event) =>
              onChange({ ...draft, childName: event.target.value })
            }
            placeholder="例：はるか"
            autoComplete="off"
            aria-invalid={Boolean(errors.childName)}
            aria-describedby={errors.childName ? 'name-error' : undefined}
          />
          {errors.childName && (
            <p className="field-error" id="name-error" role="alert">
              {errors.childName}
            </p>
          )}
        </div>
        <fieldset className="field">
          <legend>
            お名前の呼び方 <span className="required">必須</span>
          </legend>
          <p className="field-hint">お名前につける敬称を選んでください</p>
          <div className="radio-group">
            {(['ちゃん', 'くん', ''] as const).map((value) => (
              <label className="radio-option" key={value || 'none'}>
                <input
                  type="radio"
                  name="honorific"
                  value={value}
                  checked={draft.honorific === value}
                  onChange={() => onChange({ ...draft, honorific: value })}
                />
                <span>{value || 'なし'}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="age">
            お子さまの年齢 <span className="required">必須</span>
          </label>
          <select
            ref={ageRef}
            id="age"
            value={draft.age}
            onChange={(event) =>
              onChange({ ...draft, age: event.target.value })
            }
            aria-invalid={Boolean(errors.age)}
            aria-describedby={errors.age ? 'age-error' : undefined}
          >
            {Array.from({ length: 10 }, (_, index) => index + 6).map((age) => (
              <option key={age} value={age}>
                {age}歳
              </option>
            ))}
          </select>
          {errors.age && (
            <p className="field-error" id="age-error" role="alert">
              {errors.age}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="gift-giver">
            プレゼントを引き継ぐ人 <span className="required">必須</span>
          </label>
          <p className="field-hint">お子さまに伝える呼び方を選んでください</p>
          <select
            id="gift-giver"
            value={draft.giftGiver}
            onChange={(event) => {
              const option = giftGiverOptions.find(
                ({ value }) => value === event.target.value,
              );
              if (option) onChange({ ...draft, giftGiver: option.value });
            }}
          >
            {giftGiverOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {draft.giftGiver === 'other' && (
          <div className="field custom-field">
            <label htmlFor="custom-giver">
              その他の呼び方 <span className="required">必須</span>
            </label>
            <input
              ref={customRef}
              id="custom-giver"
              type="text"
              value={draft.customGiftGiver}
              onChange={(event) =>
                onChange({ ...draft, customGiftGiver: event.target.value })
              }
              placeholder="例：おうちの人"
              autoComplete="off"
              aria-invalid={Boolean(errors.customGiftGiver)}
              aria-describedby={
                errors.customGiftGiver ? 'giver-error' : undefined
              }
            />
            {errors.customGiftGiver && (
              <p className="field-error" id="giver-error" role="alert">
                {errors.customGiftGiver}
              </p>
            )}
          </div>
        )}
        <div className="sound-setting">
          <div>
            <label htmlFor="sound">通知音</label>
            <p className="field-hint">メッセージが届くときに音を鳴らします</p>
            <p className="sound-state">{draft.soundEnabled ? 'ON' : 'OFF'}</p>
          </div>
          <label className="switch">
            <input
              id="sound"
              type="checkbox"
              checked={draft.soundEnabled}
              onChange={(event) =>
                onChange({ ...draft, soundEnabled: event.target.checked })
              }
            />
            <span aria-hidden="true" />
          </label>
        </div>
        <button className="button button-green" type="submit">
          内容を確認する <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
