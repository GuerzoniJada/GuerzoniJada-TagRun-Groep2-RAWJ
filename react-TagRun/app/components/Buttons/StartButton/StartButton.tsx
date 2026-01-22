import './StartButton.css';
import { Play, Pause } from 'lucide-react';
import { useState } from 'react';

const StartButton = () => {
  const [isActive, setIsActive] = useState(false);
  return (
    <div
      className={`start-button-container ${isActive ? 'active' : 'inactive'}`}
      onClick={() => {
        setIsActive(!isActive);
      }}
    >
      <Play className={`icon-button Play ${isActive ? 'visible' : 'hidden'}`} />
      <Pause className={`icon-button Pauze ${isActive ? 'visible' : 'hidden'}`} />
      <h3 className={`text-button Start ${isActive ? 'visible' : 'hidden'}`}>Start</h3>
        <h3 className={`text-button Stop ${isActive ? 'visible' : 'hidden'}`}>Stop</h3>
    </div>
  );
};
export default StartButton;
