import React from 'react';
import './BaseCard.css';

const BasicCard = ({ Name, Band, IconAvatar, ActionIcon }: { Name: string; Band: string; IconAvatar?: React.ReactNode; ActionIcon?: React.ReactNode }) => {
  return (
    <div className="basic-card-container">
      <div className='basic-card-start-container'>
        <div className="icon-avatar">{IconAvatar}</div>
        <div className="text-group">
          <h6 className="Name">{Name}</h6>
          <p className="Band">{Band}</p>
        </div>
      </div>
      <div className="action-icon">{ActionIcon}</div>
    </div>
  );
};
export default BasicCard;
