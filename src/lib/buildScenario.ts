import type { SantaConfig } from '../types/santa';
import { childTemplate, childText } from './childText';
import { formatChildName, formatGiftGiver } from './formatGiftGiver';

export function buildScenario(config: SantaConfig) {
  const name = formatChildName(config);
  const giver = formatGiftGiver(config);
  const t = childTemplate(config.age);
  const localize = (text: string) => childText(config.age, text);
  return {
    introduction: [
      localize('ホッホッホ！ メリークリスマス！'),
      t`${name}、こんにちは。サンタクロースじゃよ。`,
      t`もう${config.age}歳になったんじゃな。大きくなったのう。`,
      localize('今日は、きみに大切なお話があってメッセージを送ったんじゃ。'),
    ],
    firstChoices: ['なあに？', 'うん、聞いてるよ！'].map(localize),
    handover: [
      t`実はな、わしと${giver}との約束には、特別な決まりがあったんじゃ。`,
      t`わしがきみにクリスマスプレゼントを届ける契約は、${config.age}年間と決まっていたんじゃよ。`,
      localize('そして、今年、その約束の期間が満了することになったんじゃ。'),
      t`これからは、わしに代わって${giver}がクリスマスプレゼントを届けてくれることになったんじゃよ。`,
    ],
    branches: [
      {
        choice: localize('わかった！'),
        reply: localize('ホッホッホ！ 本当に大きくなったのう。'),
      },
      {
        choice: localize('今までありがとう！'),
        reply: localize(
          'ありがとう。その言葉は、わしにとって最高のクリスマスプレゼントじゃよ。',
        ),
      },
      {
        choice: localize('ちょっとさみしいな。'),
        reply: localize(
          'そうじゃな。さみしい気持ちになってもいいんじゃよ。これからもクリスマスは、きみにとって特別な日であり続けるからのう。',
        ),
      },
    ],
    ending: [
      localize(
        'プレゼントを届ける役目は変わっても、クリスマスの魔法がなくなるわけではないんじゃ。',
      ),
      localize('これからも、大切な人と過ごすクリスマスを楽しんでおくれ。'),
      localize('今までクリスマスを楽しみにしてくれて、本当にありがとう。'),
      localize('最後に、きみへの特別なクリスマスカードを用意したんじゃ。'),
      t`メリークリスマス、${name}！`,
    ],
  };
}
