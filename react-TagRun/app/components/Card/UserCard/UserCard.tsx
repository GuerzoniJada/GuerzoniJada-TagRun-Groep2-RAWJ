import React from 'react';
import './UserCard.css';
import { Pencil } from 'lucide-react';
import { Link } from 'react-router';

const BasicCard = ({ Name, Band, IconAvatar }: { Name: string; Band: string; IconAvatar?: React.ReactNode;  }) => {
  const encodedName = encodeURIComponent(Name);
  return (
    <div className="basic-card-container">
      <div className="basic-card-start-container">
        <div className="icon-avatar">{IconAvatar}</div>
        <div className="text-group">
          <h6 className="Name">{Name}</h6>
          <p className="Band">Bandje: {Band}</p>
        </div>
      </div>
      <Link to={`/admin/management-users-edit?name=${encodedName}`} className="action-icon" aria-label={`Edit ${Name}`}>
        <Pencil />
      </Link>
    </div>
  );
};
export default BasicCard;
