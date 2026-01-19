import "./LiveIndicationCard.css";
import { Radio } from "lucide-react";

const LiveIndicationCard = ({ isLive = false }: { isLive?: boolean }) => {
  const iconClass = isLive ? 'live-icon blink' : 'live-icon';
  return (
    <div className="live-container" aria-live={isLive ? 'polite' : 'off'}>
      <Radio className={iconClass} size={16} style={{ color: isLive ? '#22c55e' : 'rgba(255,255,255,0.75)' }} />
      <p className="live-text">{isLive ? 'Live' : 'Offline'}</p>
    </div>
  );
}

export default LiveIndicationCard;