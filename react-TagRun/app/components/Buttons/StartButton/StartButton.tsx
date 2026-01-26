import './StartButton.css';
import { Play } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useSocket } from "../../../hooks/useSocket";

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

  // Sync state across tabs/windows if localStorage changes
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gameStarted') {
        setHasStarted(e.newValue === 'true');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Listen to backend live_game updates to reset the button when the run stops server-side
  const { socket } = useSocket();
  useEffect(() => {
    if (!socket) return;

    const handleLiveGame = (data: any) => {
      const game = data?.game || data;
      const isLive = game?.isLive !== undefined ? !!game.isLive : !!(game?.starttime || game?.type_run_name);
      if (!isLive) {
        setHasStarted(false);
        try {
          localStorage.removeItem('gameStarted');
        } catch (e) {
          // ignore
        }
      }
    };

    socket.on('live_game', handleLiveGame);
    // Request current live game once to sync immediately
    try {
      socket.emit('request_live_game');
    } catch (e) {
      // ignore
    }

    return () => {
      socket.off('live_game', handleLiveGame);
    };
  }, [socket]);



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
