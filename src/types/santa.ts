export type Honorific = 'ちゃん' | 'くん' | '';

export type GiftGiver =
  | 'parents'
  | 'mother'
  | 'father'
  | 'grandparents'
  | 'grandfather'
  | 'grandmother'
  | 'other';

export interface SantaConfig {
  childName: string;
  honorific: Honorific;
  age: number;
  giftGiver: GiftGiver;
  customGiftGiver?: string;
  soundEnabled: boolean;
}

export interface SettingsDraft {
  childName: string;
  honorific: Honorific;
  age: string;
  giftGiver: GiftGiver;
  customGiftGiver: string;
  soundEnabled: boolean;
}
