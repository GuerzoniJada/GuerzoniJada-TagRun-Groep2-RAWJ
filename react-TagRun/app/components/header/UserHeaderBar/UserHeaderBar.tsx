import { ChevronLeft } from 'lucide-react';
import './UserHeaderBar.css';

const UserHeaderBar = ({text, avatar}: {text:string; avatar:React.ReactNode}) => {
    return (
      <div className="header-bar-container">
        <ChevronLeft className='header-icon-arrow'/>
        <h3>{text}</h3>
        <div className='avatar-container'>
            {avatar}
        </div>
      </div>
    );
}

export default UserHeaderBar;