import type { SantaConfig } from '../types/santa';
import { childTemplate, childText } from './childText';
import { formatChildName, formatGiftGiver } from './formatGiftGiver';

export function buildScenario(config: SantaConfig) {
  const name = formatChildName(config);
  const giver = formatGiftGiver(config);
  const t = childTemplate(config.age);
  const localize = (text: string) => childText(config.age, text);
  const young = config.age <= 8;
  const handover =
    config.age <= 8
      ? [
          `じつはな、わしと${giver}は、ある やくそくを していたんじゃ。`,
          `きみへの プレゼントは、わしが ${config.age}ねんかん とどけると きめていたんじゃよ。`,
          'そして ことしで、わしが プレゼントを とどける やくそくは おわるんじゃ。',
          `これからは、わしに かわって${giver}が クリスマスプレゼントを とどけてくれるんじゃよ。`,
        ]
      : config.age <= 11
        ? [
            `実はな、わしと${giver}は、プレゼントについて約束していたんじゃ。`,
            `わしがきみにプレゼントを届けるのは、${config.age}年間と決めていたんじゃよ。`,
            'そして今年で、わしがプレゼントを届ける約束は終わるんじゃ。',
            `これからは、わしに代わって${giver}がクリスマスプレゼントを届けてくれるんじゃよ。`,
          ]
        : [
            `実はな、わしと${giver}は、プレゼントについて特別な約束をしていたんじゃ。`,
            `わしがきみにクリスマスプレゼントを届けるのは、${config.age}年間と決まっていたんじゃよ。`,
            'そして今年、その約束の期間が終わりを迎えるんじゃ。',
            `これからは、わしに代わって${giver}がクリスマスプレゼントを届けてくれることになったんじゃよ。`,
          ];
  return {
    introduction: [
      localize('ホッホッホ！ メリークリスマス！'),
      t`${name}、こんにちは。サンタクロースじゃよ。`,
      young
        ? `もう ${config.age}さいに なったんじゃな。おおきくなったのう。`
        : t`もう${config.age}歳になったんじゃな。大きくなったのう。`,
      young
        ? 'きょうは、きみに たいせつな おはなしが あって、メッセージを おくったんじゃ。'
        : localize(
            '今日は、きみに大切なお話があってメッセージを送ったんじゃ。',
          ),
    ],
    firstChoices: ['なあに？', 'うん、聞いてるよ！'].map(localize),
    handover,
    branches: [
      {
        choice: localize('わかった！'),
        reply: localize('ホッホッホ！ 本当に大きくなったのう。'),
      },
      {
        choice: localize('今までありがとう！'),
        reply: young
          ? 'ありがとう。その ことばは、わしにとって いちばん うれしい クリスマスプレゼントじゃよ。'
          : localize(
              'ありがとう。その言葉は、わしにとって最高のクリスマスプレゼントじゃよ。',
            ),
      },
      {
        choice: localize('ちょっとさみしいな。'),
        reply: young
          ? 'そうじゃな。さみしい きもちに なっても いいんじゃよ。これからも クリスマスは、きみにとって とくべつな ひじゃからのう。'
          : localize(
              'そうじゃな。さみしい気持ちになってもいいんじゃよ。これからもクリスマスは、きみにとって特別な日であり続けるからのう。',
            ),
      },
    ],
    ending: [
      young
        ? 'プレゼントを とどける ひとが かわっても、クリスマスの まほうは なくならないんじゃよ。'
        : localize(
            'プレゼントを届ける役目は変わっても、クリスマスの魔法がなくなるわけではないんじゃ。',
          ),
      young
        ? 'これからも、たいせつな ひとと クリスマスを たのしんでおくれ。'
        : localize('これからも、大切な人と過ごすクリスマスを楽しんでおくれ。'),
      young
        ? 'いままで クリスマスを たのしみにしてくれて、ほんとうに ありがとう。'
        : localize('今までクリスマスを楽しみにしてくれて、本当にありがとう。'),
      young
        ? 'さいごに、きみへの とくべつな クリスマスカードを よういしたんじゃ。'
        : localize('最後に、きみへの特別なクリスマスカードを用意したんじゃ。'),
      t`メリークリスマス、${name}！`,
    ],
  };
}
