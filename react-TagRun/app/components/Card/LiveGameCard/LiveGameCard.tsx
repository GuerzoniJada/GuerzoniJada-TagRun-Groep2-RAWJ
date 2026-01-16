import './LiveGameCard.css';
import { Clock, Radio } from 'lucide-react';

interface LiveGameCardProps {
  teamScore: string;
  time: string;
  backgroundImage: string;
  onView: () => void;
}

const LiveGameCard = ({ teamScore, time, backgroundImage, onView }: LiveGameCardProps) => {
  return (
    <div className="live-game-card" style={{ backgroundImage: `url(${backgroundImage})` }}>
      <div className="live-game-overlay"></div>
      <div className="live-game-content">
        <div className="live-badge">
          <Radio className="live-icon" size={16} />
          <span>Live</span>
        </div>
        
        <div className="game-info">
          <div className='gameinfo'> 
            <div className='gametext'>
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
