import './LiveIndicationCard.css';
import { Radio } from 'lucide-react';

const LiveIndicationCard = ({ isLive = false }: { isLive?: boolean }) => {
  const containerClass = isLive ? 'live-container active' : 'live-container not-active';
  const iconClass = isLive ? 'live-icon blink' : 'live-icon';
  return (
    <div className={containerClass} aria-live={isLive ? 'polite' : 'off'}>
      <Radio className={iconClass} size={16} style={{ color: isLive ? 'var(--white-layer2)' : 'rgba(255,255,255,0.75)' }} />
      <p className="live-text">{isLive ? 'Live' : 'Offline'}</p>
    </div>
  );
};

export default LiveIndicationCard;
