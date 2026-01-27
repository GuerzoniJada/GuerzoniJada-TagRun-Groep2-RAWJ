import { Settings } from 'lucide-react';
import { Link } from 'react-router';
import './PlainPlayCard.css';
import '../IconCard/IconCard.css';

type PlayCardProps = {
  Icon?: React.ReactNode;
  Color: string;
  Name: string;
  Subtext?: React.ReactNode;
  to?: string;
};

const PlainPlayCard = ({ Icon, Color, Name, Subtext, to }: PlayCardProps) => {
  const content = (
    <>
      <div className="play-card-header">
        <div className={`icon-box ${Color}`}>{Icon}</div>

        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="check-icon hidden">
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>

      <div className="nav-card-text">
        <h5>{Name}</h5>
        <div className="subtext-navcard">{Subtext}</div>
      </div>

      <div className="edit-card hidden">
        <Settings className="edit-card-icon hidden" />
        <h6 className="edit-card-text hidden">Bewerken</h6>
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="play-card-link">
        <div className="play-card-container">
          {content}
        </div>
      </Link>
    );
  }

  return (
    <div className="play-card-container">
      {content}
    </div>
  );
};

export default PlainPlayCard;
