import './LiveGameCard.css';
import { Clock, Radio } from 'lucide-react';

interface LiveGameCardProps {
  isLive?: boolean;
  teamScore: string;
  time: string;
  backgroundImage: string;
  onView: () => void;
}

const LiveGameCard = ({ isLive = false, teamScore, time, backgroundImage, onView }: LiveGameCardProps) => {
  const badgeClass = isLive ? 'live-badge active' : 'live-badge';
  return (
    <div className="live-game-card" style={{ backgroundImage: `url(${backgroundImage})` }}>
      <div className="live-game-overlay"></div>
      <div className="live-game-content">
        <div className={badgeClass}>
          <Radio className={isLive ? 'live-icon blink' : 'live-icon'} size={16} style={{ color: isLive ? 'var(--white-layer2)' : 'rgba(255,255,255,0.7)' }} />
          <span>{isLive ? 'Live' : 'Offline'}</span>
        </div>

        <div className="game-info">
          <div className="gameinfo">
            <div className="gametext">
              <h5 className="team-score">{teamScore}</h5>
              <div className="game-time">
                <Clock size={16} />
                <span>Tijd: {time}</span>
              </div>
            </div>
            <button className="view-button" onClick={onView}>
              Bekijken
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveGameCard;
