import { formatChildName, formatGiftGiver } from '../../lib/formatGiftGiver';
import type { SantaConfig } from '../../types/santa';
import SantaIllustration from '../ui/SantaIllustration';

export function cardDescription(config: SantaConfig, year: number): string {
  return `Merry Christmas。Special Christmas Certificate。${formatChildName(config)}へ。${config.age}年間、クリスマスを楽しみにしてくれてありがとう。すてきに成長したきみへ、今年からは、わしに代わって${formatGiftGiver(config)}がクリスマスプレゼントを届けてくれることになりました。これからも、クリスマスの魔法と大切な人への思いやりを忘れないでね。With love from the North Pole. Santa Claus. Christmas ${year}`;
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
        <div className="certificate-name">{formatChildName(config)}へ</div>
        <div className="certificate-body">
          <p>{config.age}年間、クリスマスを楽しみにしてくれてありがとう。</p>
          <p>
            すてきに成長したきみへ、
            <br />
            今年からは、わしに代わって
            <br />
            <strong>{formatGiftGiver(config)}</strong>が<br />
            クリスマスプレゼントを届けてくれることになりました。
          </p>
          <p>
            これからも、クリスマスの魔法と
            <br />
            大切な人への思いやりを忘れないでね。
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
