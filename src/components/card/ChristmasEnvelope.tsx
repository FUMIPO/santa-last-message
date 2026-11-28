import { formatChildName } from '../../lib/formatGiftGiver';
import type { SantaConfig } from '../../types/santa';

export default function ChristmasEnvelope({ config }: { config: SantaConfig }) {
  return (
    <div className="envelope-art" aria-hidden="true">
      <div className="envelope-stamp">
        <span>NORTH</span>
        <strong>✦</strong>
        <span>POLE</span>
      </div>
      <div className="envelope-address">
        <span>To</span>
        <strong>{formatChildName(config)}</strong>
        <small>From Santa Claus</small>
      </div>
      <div className="envelope-seal">✦</div>
    </div>
  );
}
