import React from 'react';
import './BaseCard.css';

const BasicCard = ({ Name, Band, IconAvatar, ActionIcon }: { Name: string; Band: string; IconAvatar?: React.ReactNode; ActionIcon?: React.ReactNode }) => {
  return (
    <div className="basic-card-container">
      <div className='basic-card-start-container'>
        <div className="icon-avatar">{IconAvatar}</div>
        <div className="text-group">
          <p className="Name">{Name}</p>
          <h6 className="Band">{Band}</h6>
        </div>
      </div>
      <div className="action-icon">{ActionIcon}</div>
    </div>
  );
};
export default BasicCard;
