import { Settings } from 'lucide-react';
import './PlayCard.css';
import '../IconCard/IconCard.css';

type PlayCardProps = {
  Icon?: React.ReactNode;
  Color: string;
  Name: string;
  Subtext: string;
  isActive: boolean;
  onSelect: () => void;
  onEdit?: () => void;
  disabled?: boolean;
};

const PlayCard = ({ Icon, Color, Name, Subtext, isActive, onSelect, onEdit, disabled }: PlayCardProps) => {
  const handleEditClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit();
    }
  };

  const handleSelect = () => {
    if (!disabled) {
      onSelect();
    }
  };

  return (
    <div className={`play-card-container ${isActive ? 'active' : 'inactive'} ${disabled ? 'disabled' : ''}`} onClick={handleSelect}>
      <div className="play-card-header">
        <div className={`icon-box ${Color}`}>{Icon}</div>

        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`check-icon ${isActive ? 'visible' : 'hidden'}`}>
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>

      <div className="nav-card-text">
        <h5>{Name}</h5>
        <p className="subtext-navcard">{Subtext}</p>
      </div>

      {isActive && onEdit && (
        <button type="button" className="edit-card visible" onClick={handleEditClick}>
          <Settings className="edit-card-icon visible" />
          <h6 className="edit-card-text visible">Bewerken</h6>
        </button>
      )}
    </div>
  );
};

export default PlayCard;
