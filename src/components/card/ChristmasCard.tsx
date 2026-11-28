import { formatChildName, formatGiftGiver } from '../../lib/formatGiftGiver';
import { childTemplate, childText } from '../../lib/childText';
import type { SantaConfig } from '../../types/santa';
import SantaIllustration from '../ui/SantaIllustration';

function cardText(config: SantaConfig) {
  const t = childTemplate(config.age);
  const localize = (text: string) => childText(config.age, text);
  return {
    name: `${formatChildName(config)}へ`,
    thanks: t`${config.age}年間、クリスマスを楽しみにしてくれてありがとう。`,
    grown: localize('すてきに成長したきみへ、'),
    handover: localize('今年からは、わしに代わって'),
    giver: formatGiftGiver(config),
    gift: localize('クリスマスプレゼントを届けてくれることになりました。'),
    magic: localize('これからも、クリスマスの魔法と'),
    kindness: localize('大切な人への思いやりを忘れないでね。'),
  };
}

export function cardDescription(config: SantaConfig, year: number): string {
  const text = cardText(config);
  return `Merry Christmas。Special Christmas Certificate。${text.name}。${text.thanks}${text.grown}${text.handover}${text.giver}が${text.gift}${text.magic}${text.kindness}With love from the North Pole. Santa Claus. Christmas ${year}`;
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
        <div className="certificate-name">{text.name}</div>
        <div className="certificate-body">
          <p>{text.thanks}</p>
          <p>
            {text.grown}
            <br />
            {text.handover}
            <br />
            <strong>{text.giver}</strong>が<br />
            {text.gift}
          </p>
          <p>
            {text.magic}
            <br />
            {text.kindness}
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
