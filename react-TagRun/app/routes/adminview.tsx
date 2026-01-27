import type { Route } from './+types/adminview';
import '../styles/adminview.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import "../components/navbars/navbar/BasicNav.css";
import BraceletsStatus from '../components/Card/BraceletsStatus/BraceletsStatus';
import '../components/Card/BraceletsStatus/BraceletsStatus.css';
import LiveGameCard from '../components/Card/LiveGameCard/LiveGameCard';
import '../components/Card/LiveGameCard/LiveGameCard.css';
import useSocket from '~/hooks/useSocket';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Gamepad, Users, BarChart2, MapPin, Gamepad2, LogOut } from 'lucide-react';
import PlainPlayCard from '~/components/Card/PlainPlayCard/PlainPlayCard';
import '../components/Card/PlainPlayCard/PlainPlayCard.css';
import { resetSession } from '~/services/api';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Admin View - TagRun' }, { name: 'description', content: 'Admin View' }];
}

export default function AdminView() {
  const { socket, isConnected } = useSocket();
  const navigate = useNavigate();
  const [braceletsCount, setBraceletsCount] = useState<number>(0);
  const [checkpointsCount, setCheckpointsCount] = useState<number>(0);
  const [lastUpdate, setLastUpdate] = useState<string>('—');
  const [currentTime, setCurrentTime] = useState<string>(new Date().toLocaleTimeString());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLiveRun, setIsLiveRun] = useState(false);
  const [liveRunnerName, setLiveRunnerName] = useState<string | null>(null);
  const [liveRunnerTime, setLiveRunnerTime] = useState<string>('--:--');
  const [gameTypeName, setGameTypeName] = useState<string>('');
  const [elapsedTime, setElapsedTime] = useState<string>('00:00');
  const startTimeRef = useRef<{ raw: string; parsed: number } | null>(null);

  const fetchBracelets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('http://172.30.248.104:8000/bracelets');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const list = json.bracelets || [];
      setBraceletsCount(list.length);
      // Verwijder de setLastUpdate hier - wordt nu elke seconde bijgewerkt
      setError(null);
    } catch (e) {
      console.warn('Failed to fetch bracelets', e);
      setError('Fout bij ophalen bandjes');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCheckpoints = useCallback(async () => {
    try {
      const res = await fetch('http://172.30.248.104:8000/checkpoints');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const cps = json.checkpoints || [];
      // count connected/available checkpoints
      const connected = cps.filter((c: any) => Number(c.available) === 1).length;
      setCheckpointsCount(connected);
    } catch (e) {
      console.warn('Failed to fetch checkpoints', e);
    }
  }, []);

  const debounceRef = useRef<number | null>(null);
  const debouncedFetch = useCallback(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    // debounce 500ms
    debounceRef.current = window.setTimeout(() => {
      fetchBracelets();
      fetchCheckpoints();
      debounceRef.current = null;
    }, 500) as unknown as number;
  }, [fetchBracelets, fetchCheckpoints]);

  useEffect(() => {
    fetchBracelets();
    fetchCheckpoints();

    // refresh when relevant socket events arrive (debounced)
    if (socket) {
      socket.on('B2F_connect', debouncedFetch);
      socket.on('sessie_ranking_update', debouncedFetch);
      socket.on('connect', debouncedFetch);

      // Handle live_game event voor game info
      const handleLiveGame = (data: any) => {
        console.log('[AdminView] live_game data:', data);
        const gameData = data?.game || data;

        const isLive = gameData?.isLive !== undefined ? !!gameData.isLive : !!(gameData?.starttime || gameData?.type_run_name);
        setIsLiveRun(isLive);

        // Haal game type naam op
        const runTypeName = gameData?.type_run_name || gameData?.mode || gameData?.name || '';
        setGameTypeName(runTypeName);

        // Parse starttime ALLEEN eerste keer
        if (isLive && gameData?.starttime && !startTimeRef.current) {
          const timeStr = gameData.starttime.toString();
          const parts = timeStr.split(':');
          if (parts.length >= 3) {
            const hours = parseInt(parts[0], 10) || 0;
            const minutes = parseInt(parts[1], 10) || 0;
            const secParts = parts[2].split('.');
            const seconds = parseInt(secParts[0], 10) || 0;
            const milliseconds = parseInt(secParts[1], 10) || 0;

            const startTimeMs = hours * 3600000 + minutes * 60000 + seconds * 1000 + milliseconds;
            startTimeRef.current = { raw: timeStr, parsed: startTimeMs };
          }
        }

        // Reset als de run stopt
        if (!isLive) {
          startTimeRef.current = null;
          setElapsedTime('00:00');
          setGameTypeName('');
        }

        debouncedFetch();
      };

      // live_runner_update contains runner info { runner, isLive }
      const handleLive = (data: any) => {
        debouncedFetch();
        const runner = data?.runner;
        if (runner) {
          setLiveRunnerName(runner.name || null);
          setLiveRunnerTime(runner.time || '--:--');
        } else {
          setLiveRunnerName(null);
          setLiveRunnerTime('--:--');
        }
      };

      socket.on('live_game', handleLiveGame);
      socket.on('live_runner_update', handleLive);

      return () => {
        socket.off('B2F_connect', debouncedFetch);
        socket.off('sessie_ranking_update', debouncedFetch);
        socket.off('connect', debouncedFetch);
        socket.off('live_game', handleLiveGame);
        socket.off('live_runner_update', handleLive);
      };
    }
  }, [socket, debouncedFetch]);

  // polling fallback every second for more realtime updates
  useEffect(() => {
    const id = setInterval(fetchBracelets, 60000);
    return () => clearInterval(id);
  }, [fetchBracelets]);

  // Request live_game data periodically
  useEffect(() => {
    if (isConnected && socket) {
      socket.emit('request_live_game');

      const interval = setInterval(() => {
        socket.emit('request_live_game');
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isConnected, socket]);

  // Timer effect: update elapsed time every second
  useEffect(() => {
    if (!isLiveRun || !startTimeRef.current) return;

    const timer = setInterval(() => {
      if (!startTimeRef.current) return;

      const now = new Date();
      const currentTimeMs = now.getHours() * 3600000 + now.getMinutes() * 60000 + now.getSeconds() * 1000 + now.getMilliseconds();
      let elapsed = currentTimeMs - startTimeRef.current.parsed;

      if (elapsed < 0) {
        elapsed += 24 * 3600000;
      }

      const totalSeconds = Math.floor(elapsed / 1000);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

      setElapsedTime(timeStr);
    }, 1000);

    return () => clearInterval(timer);
  }, [isLiveRun]);

  // Update current time every second for BraceletsStatus
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="adminview-wrapper">
      <div className="adminview-scroll">
        <div className="adminview-container">
          <div className="adminview-header">
            <h3 className="adminview-title">Overzicht</h3>
            <button
              className="logout-btn"
              onClick={async () => {
                // Reset session: clear active_users and current session runs
                try {
                  await resetSession();
                  console.log('Session reset completed');
                } catch (e) {
                  console.error('Failed to reset session:', e);
                }

                // Clear local storage
                try {
                  localStorage.removeItem('auth');
                  localStorage.removeItem('token');
                } catch (e) {
                  // ignore
                }

                // Disconnect socket
                try {
                  (socket as any)?.disconnect?.();
                } catch (e) {
                  // ignore
                }

                // Navigate to login
                navigate('/admin/login');
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
          <div style={{ marginTop: '2rem' }} className="bracelets-status-card">
            <div style={{ position: 'relative' }}>
              <BraceletsStatus count={braceletsCount} lastUpdate={loading ? 'Laden...' : currentTime} onManage={() => navigate('/admin/management-brace')} image="/images/Background-pictures/3d-rendering-hand-holding-bracelet.jpg" />
              {loading && <div className="av-spinner" aria-hidden="true" />}
              {error && <div className="bracelets-error">{error}</div>}
            </div>
          </div>
          <h5 className="section-title">Live Spel</h5>
          <div className="live-game-section">
            <LiveGameCard isLive={isLiveRun} teamScore={isLiveRun ? gameTypeName : 'Geen live spel'} time={isLiveRun ? elapsedTime : '00:00'} backgroundImage="/images/Background-pictures/Running-person.jpg" onView={() => navigate('/admin/scoreboard')} />
          </div>
          <h5 className="section-title">Overzicht</h5>
          <div className="cards-grid">
            <PlainPlayCard to="/admin/games" Icon={<Gamepad2 className="Icon" />} Color="Blue" Name="Spelvarianten" Subtext="5 varianten" />
            <PlainPlayCard to="/admin/management-users" Icon={<Users className="Icon" />} Color="Green" Name="Beheer" Subtext={`${braceletsCount} geconnecteerd`} />
            <PlainPlayCard
              to="/admin/scoreboard"
              Icon={<BarChart2 className="Icon" />}
              Color="Orange"
              Name="Scorebord"
              Subtext={
                isLiveRun ? (
                  <>
                    <div className="subtext-live">Live update</div>
                  </>
                ) : (
                  'Geen live spel'
                )
              }
            />
            <PlainPlayCard to="/admin/checkpoints" Icon={<MapPin className="Icon" />} Color="Yellow" Name="Checkpoints" Subtext={`${checkpointsCount} gekoppeld`} />
          </div>
        </div>
      </div>
      <BasicNav />
    </div>
  );
}
