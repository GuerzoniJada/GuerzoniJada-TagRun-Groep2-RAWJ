import React from 'react';
import './UserCard.css';
import { Pencil } from 'lucide-react';

const BasicCard = ({ Name, Band, IconAvatar }: { Name: string; Band: string; IconAvatar?: React.ReactNode;  }) => {
  return (
    <div className="basic-card-container">
      <div className="basic-card-start-container">
        <div className="icon-avatar">{IconAvatar}</div>
        <div className="text-group">
          <h6 className="Name">{Name}</h6>
          <p className="Band">Bandje: {Band}</p>
        </div>
      </div>
      <button className="action-icon">
        <Pencil />
      </button>
    </div>
  );
};
export default BasicCard;
