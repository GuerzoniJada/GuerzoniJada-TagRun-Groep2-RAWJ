import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import './UserHeaderBar.css';

const UserHeaderBar = ({ text, avatar, onBackClick, onAvatarClick }: { text: string; avatar: React.ReactNode; onBackClick?: () => void; onAvatarClick?: () => void }) => {
  const navigate = useNavigate();

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
    } else {
      navigate('/scoreboard');
    }
  };

  return (
    <div className="header-bar-container">
      <ChevronLeft className="header-icon-arrow" onClick={handleBackClick} style={{ cursor: 'pointer' }} />
      <h3>{text}</h3>
      <div className="avatar-container-img" onClick={onAvatarClick} style={{ cursor: onAvatarClick ? 'pointer' : 'default' }}>
        {avatar}
      </div>
    </div>
  );
};

export default UserHeaderBar;
