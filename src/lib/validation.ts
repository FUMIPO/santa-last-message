import type { SantaConfig, SettingsDraft } from '../types/santa';

type Errors = Partial<Record<'childName' | 'age' | 'customGiftGiver', string>>;

export type ValidationResult =
  { valid: true; config: SantaConfig } | { valid: false; errors: Errors };

export function validateSettings(draft: SettingsDraft): ValidationResult {
  const errors: Errors = {};
  const childName = draft.childName.trim();
  const customGiftGiver = draft.customGiftGiver.trim();
  const age = Number(draft.age);

  if (Array.from(childName).length < 1 || Array.from(childName).length > 20) {
    errors.childName = '名前は1〜20文字で入力してください。';
  }
  if (!/^(?:[6-9]|1[0-5])$/.test(draft.age) || !Number.isInteger(age)) {
    errors.age = '年齢は6〜15歳から選んでください。';
  }
  if (
    draft.giftGiver === 'other' &&
    (Array.from(customGiftGiver).length < 1 ||
      Array.from(customGiftGiver).length > 30)
  ) {
    errors.customGiftGiver = '呼び方は1〜30文字で入力してください。';
  }
  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    config: {
      childName,
      honorific: draft.honorific,
      age,
      giftGiver: draft.giftGiver,
      ...(draft.giftGiver === 'other' ? { customGiftGiver } : {}),
      soundEnabled: draft.soundEnabled,
    },
  };
}
