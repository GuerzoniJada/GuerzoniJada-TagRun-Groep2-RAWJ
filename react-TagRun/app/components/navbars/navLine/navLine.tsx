import './navLine.css';
import { useLocation, useNavigate } from 'react-router';
import { useState } from 'react';

const NavLine = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'players' | 'bands'>(() => (location.pathname.includes('management-brace') ? 'bands' : 'players'));

  const handlePlayersClick = () => {
    setActiveTab('players');
    navigate('/admin/management-users');
  };

  const handleBandsClick = () => {
    setActiveTab('bands');
    navigate('/admin/management-brace');
  };

  return (
    <div className="nav-line">
      <button className={`container-nav players ${activeTab === 'players' ? 'selected' : ''}`} onClick={handlePlayersClick}>
        <h5 className={`text-nav players ${activeTab === 'players' ? 'selected' : ''}`}>Spelers</h5>
      </button>
      <button className={`container-nav bands ${activeTab === 'bands' ? 'selected' : ''}`} onClick={handleBandsClick}>
        <h5 className={`text-nav bands ${activeTab === 'bands' ? 'selected' : ''}`}>Bandjes</h5>
      </button>
    </div>
  );
};

export default NavLine;
