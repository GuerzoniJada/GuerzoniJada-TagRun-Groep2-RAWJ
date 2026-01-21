import React from 'react';
import './BandCard.css';
import { Trash } from 'lucide-react';

type Props = { BandjeID: string; User: string; onDelete: () => void };

const BandCard = ({ BandjeID, User, onDelete }: Props) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // debug log to ensure click is received
      // eslint-disable-next-line no-console
      console.log('BandCard onDelete clicked', BandjeID);
    } catch {}
    onDelete();
  };

  return (
    <div className="basic-card-container">
      <div className="basic-card-start-container">
        <div className="icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="icon-band">
            <path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05" />
            <path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05" />
            <circle cx="12" cy="12" r="6" />
          </svg>
        </div>
        <div className="text-group">
          <h6 className="Name">ID: Bandje {BandjeID}</h6>
          <p className="Band">Verbonden aan: {User}</p>
        </div>
      </div>
      <button className="action-btn action-icon" type="button" aria-label="Verwijder bandje" onClick={handleClick}>
        <Trash />
      </button>
    </div>
  );
};

export default BandCard;
