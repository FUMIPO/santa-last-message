import type { GiftGiver, SantaConfig } from '../types/santa';

export const giftGiverOptions: { value: GiftGiver; label: string }[] = [
  { value: 'parents', label: 'ママとパパ' },
  { value: 'mother', label: 'ママ' },
  { value: 'father', label: 'パパ' },
  { value: 'grandparents', label: 'おじいちゃんとおばあちゃん' },
  { value: 'grandfather', label: 'おじいちゃん' },
  { value: 'grandmother', label: 'おばあちゃん' },
  { value: 'other', label: 'その他（自由入力）' },
];

export function formatGiftGiver(config: SantaConfig): string {
  if (config.giftGiver === 'other') {
    if (!config.customGiftGiver) {
      throw new Error('引き継ぐ人の呼び方が設定されていません。');
    }
    return config.customGiftGiver;
  }
  const option = giftGiverOptions.find(
    ({ value }) => value === config.giftGiver,
  );
  if (!option) throw new Error('引き継ぐ人の設定が正しくありません。');
  return option.label;
}

export function formatChildName(config: SantaConfig): string {
  return `${config.childName}${config.honorific}`;
}
