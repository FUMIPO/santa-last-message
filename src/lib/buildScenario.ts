import type { SantaConfig } from '../types/santa';
import { formatChildName, formatGiftGiver } from './formatGiftGiver';

export function buildScenario(config: SantaConfig) {
  const name = formatChildName(config);
  const giver = formatGiftGiver(config);
  return {
    introduction: [
      'ホッホッホ！ メリークリスマス！',
      `${name}、こんにちは。サンタクロースじゃよ。`,
      `もう${config.age}歳になったんじゃな。大きくなったのう。`,
      '今日は、きみに大切なお話があってメッセージを送ったんじゃ。',
    ],
    firstChoices: ['なあに？', 'うん、聞いてるよ！'],
    handover: [
      `実はな、わしと${giver}との約束には、特別な決まりがあったんじゃ。`,
      `わしがきみにクリスマスプレゼントを届ける契約は、${config.age}年間と決まっていたんじゃよ。`,
      'そして、今年、その約束の期間が満了することになったんじゃ。',
      `これからは、わしに代わって${giver}がクリスマスプレゼントを届けてくれることになったんじゃよ。`,
    ],
    branches: [
      { choice: 'わかった！', reply: 'ホッホッホ！ 本当に大きくなったのう。' },
      {
        choice: '今までありがとう！',
        reply:
          'ありがとう。その言葉は、わしにとって最高のクリスマスプレゼントじゃよ。',
      },
      {
        choice: 'ちょっとさみしいな。',
        reply:
          'そうじゃな。さみしい気持ちになってもいいんじゃよ。これからもクリスマスは、きみにとって特別な日であり続けるからのう。',
      },
    ],
    ending: [
      'プレゼントを届ける役目は変わっても、クリスマスの魔法がなくなるわけではないんじゃ。',
      'これからも、大切な人と過ごすクリスマスを楽しんでおくれ。',
      '今までクリスマスを楽しみにしてくれて、本当にありがとう。',
      '最後に、きみへの特別なクリスマスカードを用意したんじゃ。',
      `メリークリスマス、${name}！`,
    ],
  };
}
