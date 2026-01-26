import './StartButton.css';
import { Play } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

interface StartButtonProps {
  disabled?: boolean;
  onStart?: () => void;
  resetKey?: number; // increments to reset button to active state
}

const StartButton = ({ disabled = false, onStart, resetKey = 0 }: StartButtonProps) => {
  // Initialize from localStorage synchronously
  const [hasStarted, setHasStarted] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('gameStarted') === 'true';
  });

  // Track previous resetKey to detect changes
  const prevResetKeyRef = useRef(resetKey);

  const isDisabled = disabled || hasStarted;

  const handleStart = () => {
    if (isDisabled) return;
    if (onStart) onStart();
    setHasStarted(true);
    localStorage.setItem('gameStarted', 'true');
  };

  // Reset only when resetKey actually changes (not on initial mount)
  useEffect(() => {
    if (resetKey !== prevResetKeyRef.current) {
      prevResetKeyRef.current = resetKey;
      setHasStarted(false);
      localStorage.removeItem('gameStarted');
    }
  }, [resetKey]);

  return (
    <div className={`start-button-container ${isDisabled ? 'disabled' : ''}`.trim()} onClick={handleStart} aria-disabled={isDisabled}>
      {!hasStarted && <Play className="icon-button Play" />}
      <h3 className="text-button Start">{hasStarted ? 'Aan het lopen ...' : 'Start'}</h3>
    </div>
  );
};
export default StartButton;
