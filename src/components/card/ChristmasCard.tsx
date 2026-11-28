import { formatChildName, formatGiftGiver } from '../../lib/formatGiftGiver';
import type { SantaConfig } from '../../types/santa';
import SantaIllustration from '../ui/SantaIllustration';

function cardText(config: SantaConfig) {
  const young = config.age <= 8;
  const middle = config.age <= 11;
  return {
    name: `${formatChildName(config)}へ`,
    thanks: young
      ? [
          `${config.age}ねんかん、クリスマスを`,
          'たのしみにしてくれて ありがとう。',
        ]
      : [`${config.age}年間、クリスマスを`, '楽しみにしてくれてありがとう。'],
    grown: young ? 'おおきくなった きみへ、' : 'すてきに成長したきみへ、',
    handover: young
      ? 'ことしからは、わしに かわって'
      : '今年からは、わしに代わって',
    giver: formatGiftGiver(config),
    gift: young
      ? ['クリスマスプレゼントを', 'とどけてくれることに なりました。']
      : ['クリスマスプレゼントを', '届けてくれることになりました。'],
    wish: young
      ? [
          'これからも、クリスマスの まほうと',
          'たいせつな ひとへの やさしさを',
          'わすれないでね。',
        ]
      : middle
        ? [
            'これからも、クリスマスの魔法と',
            '大切な人へのやさしさを',
            '忘れないでね。',
          ]
        : [
            'これからも、クリスマスの魔法と',
            '大切な人への思いやりを',
            '忘れないでね。',
          ],
  };
}

export function cardDescription(config: SantaConfig, year: number): string {
  const text = cardText(config);
  return `Merry Christmas。Special Christmas Certificate。${text.name}。${text.thanks.join('')}${text.grown}${text.handover}${text.giver}が${text.gift.join('')}${text.wish.join('')}With love from the North Pole. Santa Claus. Christmas ${year}`;
}

export default function ChristmasCard({
  config,
  year,
  cardRef,
}: {
  config: SantaConfig;
  year: number;
  cardRef: React.RefObject<HTMLDivElement | null>;
}) {
  const text = cardText(config);
  const nameSize = Math.min(17, 300 / Array.from(text.name).length);
  const giverSize = Math.min(12, 300 / (Array.from(text.giver).length + 1));
  return (
    <div className="certificate" ref={cardRef}>
      <div className="certificate-border">
        <svg
          className="certificate-holly"
          viewBox="0 0 42 42"
          aria-hidden="true"
        >
          <path
            d="M21 25C10 24 6 16 7 5c8 2 15 6 17 17M21 25c7-8 15-8 19-4-4 8-11 12-19 7"
            fill="#315743"
            stroke="#1b4331"
            strokeWidth="1.5"
          />
          <circle cx="20" cy="27" r="4" fill="#8b2332" />
          <circle cx="25" cy="25" r="4" fill="#a32e3b" />
        </svg>
        <svg
          className="certificate-tree"
          viewBox="0 0 32 42"
          aria-hidden="true"
        >
          <path
            d="M16 3 6 18h5L3 28h7l-6 7h24l-6-7h7l-8-10h5z"
            fill="#315743"
          />
          <path d="M14 35h4v5h-4z" fill="#987348" />
          <path d="M16 0l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#b4954e" />
        </svg>
        <div className="certificate-ornament" aria-hidden="true">
          ✦　❧　✦
        </div>
        <div className="certificate-title">Merry Christmas</div>
        <div className="certificate-subtitle">
          SPECIAL CHRISTMAS CERTIFICATE
        </div>
        <div className="certificate-santa">
          <SantaIllustration />
        </div>
        <div className="certificate-name" style={{ fontSize: nameSize }}>
          {text.name}
        </div>
        <div className="certificate-body">
          <p>
            {text.thanks.map((line) => (
              <span className="certificate-line" key={line}>
                {line}
              </span>
            ))}
          </p>
          <p>
            <span className="certificate-line">{text.grown}</span>
            <span className="certificate-line">{text.handover}</span>
            <span className="certificate-line" style={{ fontSize: giverSize }}>
              <strong>{text.giver}</strong>が
            </span>
            {text.gift.map((line) => (
              <span className="certificate-line" key={line}>
                {line}
              </span>
            ))}
          </p>
          <p>
            {text.wish.map((line) => (
              <span className="certificate-line" key={line}>
                {line}
              </span>
            ))}
          </p>
        </div>
        <div className="certificate-signature">
          <span>With love from the North Pole.</span>
          <strong>Santa Claus</strong>
        </div>
        <div className="certificate-footer">
          <div className="certificate-stamp">
            <span>NORTH POLE</span>
            <b>✦</b>
            <span>OFFICIAL</span>
          </div>
          <span>Christmas {year}</span>
        </div>
      </div>
    </div>
  );
}
