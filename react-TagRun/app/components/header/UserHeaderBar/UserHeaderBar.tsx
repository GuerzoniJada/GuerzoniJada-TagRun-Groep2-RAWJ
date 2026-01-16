import { ChevronLeft } from 'lucide-react';
import './UserHeaderBar.css';

const UserHeaderBar = ({text, avatar, onBackClick, onAvatarClick}: {text:string; avatar:React.ReactNode; onBackClick?: () => void; onAvatarClick?: () => void}) => {
    return (
      <div className="header-bar-container">
        <ChevronLeft className='header-icon-arrow' onClick={onBackClick} style={{ cursor: onBackClick ? 'pointer' : 'default' }}/>
        <h3>{text}</h3>
        <div className='avatar-container-img' onClick={onAvatarClick} style={{ cursor: onAvatarClick ? 'pointer' : 'default' }}>
            {avatar}
        </div>
      </div>
    );
}

export default UserHeaderBar;