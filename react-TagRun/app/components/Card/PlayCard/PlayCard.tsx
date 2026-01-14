import { Settings } from 'lucide-react';
import './PlayCard.css';

const PlayCard = ({ Icon, Color, Name, Subtext }: { Icon?: React.ReactNode; Color: string; Name: String; Subtext: String }) => {
  return (
    <div className="play-card-container">
      <div className="play-card-header">
        <div className={`icon-box ${Color}`}>{Icon}</div>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="check-icon">
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>
      <div className="nav-card-text">
        <h5>{Name}</h5>
        <p className="subtext-navcard">{Subtext}</p>
      </div>
      <div className="edit-card">
        <Settings  className='edit-card-icon'/>
        <p className='edit-card-text'>Bewerken</p>
      </div>
    </div>
  );
};

export default PlayCard;
