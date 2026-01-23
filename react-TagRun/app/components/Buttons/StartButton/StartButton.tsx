import './StartButton.css';
import { Play } from 'lucide-react';
import { useState, useEffect } from 'react';

interface StartButtonProps {
  disabled?: boolean;
  onStart?: () => void;
}

const StartButton = ({ disabled = false, onStart }: StartButtonProps) => {
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    // Load state from localStorage only on client
    const saved = localStorage.getItem('gameStarted');
    if (saved === 'true') {
      setHasStarted(true);
    }
  }, []);

  const isDisabled = disabled || hasStarted;

  const handleStart = () => {
    if (isDisabled) return;
    if (onStart) onStart();
    setHasStarted(true);
    localStorage.setItem('gameStarted', 'true');
  };

  return (
    <div className={`start-button-container ${isDisabled ? 'disabled' : ''}`.trim()} onClick={handleStart} aria-disabled={isDisabled}>
      {!hasStarted && <Play className="icon-button Play" />}
      <h3 className="text-button Start">{hasStarted ? 'Aan het lopen ...' : 'Start'}</h3>
    </div>
  );
};
export default StartButton;
