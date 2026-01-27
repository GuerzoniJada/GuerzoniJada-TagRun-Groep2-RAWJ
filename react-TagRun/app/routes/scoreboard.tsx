import type { Route } from './+types/scoreboard';
import { Link, useNavigate } from 'react-router';
import { useState, useEffect, useCallback, useRef } from 'react';
import '../styles/scoreboard.css';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

import UserHeaderBar from '~/components/header/UserHeaderBar/UserHeaderBar';
import '../components/header/UserHeaderBar/UserHeaderBar.css';
import LiveIndicationCard from '~/components/Card/LiveIndicationCard/LiveIndicationCard';
import '../components/Card/LiveIndicationCard/LiveIndicationCard.css';
import LiverunCard from '~/components/Card/LiverunCard/liverun';
import '../components/Card/LiverunCard/liverun.css';
import ScoreboardCard from '~/components/Card/Scoreboardcard/scoreboard';
import '../components/Card/Scoreboardcard/scoreboard.css';
import RankingCard from '~/components/Card/RankingCard/rankingcard';
import '../components/Card/RankingCard/rankigcard.css';
import { useSocket } from '~/hooks/useSocket';
import { getCurrentSessionRuns, getAllUsers } from '~/services/api';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Scoreboard - TagRun' }, { name: 'description', content: 'TagRun Scoreboard' }];
}

// TypeScript types voor de data
interface Player {
  name: string;
  time: string;
  rank?: number;
  avatar: string;
  checkpoints?: string;
  trend?: 'up' | 'down' | 'neutral';
}

interface LiveRunner {
  name: string;
  time: string;
  checkpoints: string;
  avatar: string;
}

export default function Scoreboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('allertijden');
  const [animationDirection, setAnimationDirection] = useState('left');
  const tabOrder = ['sessie', 'allertijden', 'teams'];

  // State voor live data
  const [sessieRankings, setSessieRankings] = useState<Player[]>([]);
  const [allertijdenRankings, setAllertijdenRankings] = useState<Player[]>([]);
  const [teamsRankings, setTeamsRankings] = useState<Player[]>([]);
  const [liveRunner, setLiveRunner] = useState<LiveRunner | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: number; name: string; avatar?: string } | null>(null);
  const [startVersion, setStartVersion] = useState(0);
  const startTimeRef = useRef<{ raw: string; parsed: number } | null>(null);
  const usersMapRef = useRef<Map<number, any>>(new Map());
  const lastUsersFetchRef = useRef<number>(0);
  const sessieTrendsRef = useRef<Map<string, 'up' | 'down' | 'neutral'>>(new Map());
  const allertijdenTrendsRef = useRef<Map<string, 'up' | 'down' | 'neutral'>>(new Map());
  const teamsTrendsRef = useRef<Map<string, 'up' | 'down' | 'neutral'>>(new Map());

  // Mapping van type_run_id naar type_run_name (zoals in games.tsx)
  const getTypeRunName = (typeRunId: number | null | undefined): string => {
    if (!typeRunId) return '';
    const mapping: { [key: number]: string } = {
      1: 'Team vs Team',
      2: 'Reverse Run',
      3: 'Randomizer',
      4: 'Checkpoint Hunt',
      5: 'Time Trial',
    };
    return mapping[typeRunId] || '';
  };

  const parseStartToEpochMs = (value: any): number | null => {
    if (value === undefined || value === null) return null;

    // Numeriek of numerieke string (epoch seconden/ms)
    if (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value.trim()))) {
      const numeric = typeof value === 'number' ? value : Number(value.trim());
      if (numeric > 1e12) return numeric; // ms sinds epoch
      if (numeric > 1e9) return numeric * 1000; // s sinds epoch
      return numeric * 1000; // kleine waarde: ook als seconden interpreteren
    }

    // Probeer een volledige datum te parsen (ISO of "YYYY-MM-DD HH:MM:SS")
    const parsedDate = Date.parse(value);
    if (!Number.isNaN(parsedDate)) return parsedDate;

    const timeStr = value.toString();
    const parts = timeStr.split(':');

    // Tijd-van-de-dag notatie (HH:MM:SS.mmm of MM:SS.mmm)
    if (parts.length >= 2) {
      const hours = parts.length === 3 ? parseInt(parts[0], 10) || 0 : 0;
      const minutes = parseInt(parts[parts.length === 3 ? 1 : 0], 10) || 0;
      const secParts = parts[parts.length - 1].split('.');
      const seconds = parseInt(secParts[0], 10) || 0;
      const milliseconds = parseInt(secParts[1] ?? '0', 10) || 0;

      const now = new Date();
      const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, seconds, milliseconds);
      let epochMs = startDate.getTime();

      // Als de tijd in de toekomst ligt (bv. net na middernacht), schuif één dag terug
      if (epochMs - Date.now() > 5 * 60 * 1000) {
        epochMs -= 24 * 3600000;
      }

      return epochMs;
    }

    return null;
  };

  const formatElapsed = (elapsed: number) => {
    const totalSeconds = Math.floor(elapsed / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = elapsed % 1000;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  };

  const loadUsers = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && usersMapRef.current.size > 0 && now - lastUsersFetchRef.current < 10000) {
      return Array.from(usersMapRef.current.values());
    }
    const users = await getAllUsers();
    usersMapRef.current.clear();
    users.forEach((u: any) => {
      const id = u.id ?? u.userid ?? u.user_id;
      if (typeof id === 'number') usersMapRef.current.set(id, u);
    });
    lastUsersFetchRef.current = now;
    return users;
  }, []);

  const refreshCurrentUser = useCallback(
    async (storedId: number) => {
      if (!storedId && storedId !== 0) return;
      try {
        const users = await loadUsers(true);
        const match = users.find((u: any) => (u.id ?? u.userid ?? u.user_id) === storedId);
        if (match) {
          const updated = {
            id: storedId,
            name: match.name || match.username || `User ${storedId}`,
            avatar: match.avatar_path || match.avatar || match.image || '',
          };
          setCurrentUser(updated);
          localStorage.setItem('tagrunUser', JSON.stringify(updated));
        }
      } catch (e) {
        console.warn('Kon actuele user niet verversen:', e);
      }
    },
    [loadUsers],
  );

  // Socket.IO connectie - alleen 1 keer aanroepen!
  const { isConnected, emit, socket } = useSocket();

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const updateStartTimeRef = (raw: any, parsedMs: number | null) => {
      if (parsedMs === null) {
        if (startTimeRef.current) {
          startTimeRef.current = null;
          setStartVersion((v) => v + 1);
        }
        return;
      }

      const rawStr = raw?.toString?.() ?? '';
      const changed = !startTimeRef.current || startTimeRef.current.raw !== rawStr || startTimeRef.current.parsed !== parsedMs;
      if (changed) {
        startTimeRef.current = { raw: rawStr, parsed: parsedMs };
        setStartVersion((v) => v + 1);
      }
    };

    const normalizeRunner = (raw: any): LiveRunner | null => {
      if (!raw) return null;
      const name = raw.name || raw.username || 'Onbekend';

      // Bereken tijd vanaf starttime tot nu (gebruik cached starttime voor vloeiende timer)
      let time = '-';
      if (raw.starttime !== undefined && raw.starttime !== null) {
        const parsedStart = parseStartToEpochMs(raw.starttime);

        if (parsedStart !== null) {
          updateStartTimeRef(raw.starttime, parsedStart);

          let elapsed = Date.now() - parsedStart;
          if (elapsed < 0) elapsed += 24 * 3600000;

          time = formatElapsed(elapsed);
        } else {
          updateStartTimeRef(null, null);
          time = raw.starttime?.toString?.() || '';
        }
      } else {
        time = raw.time || raw.totalTime || raw.duration || '-';
        // Reset startTimeRef als de run stopt
        if (!raw.starttime) {
          updateStartTimeRef(null, null);
        }
      }

      const done = raw.ch_done ?? raw.checkpoints_done ?? raw.completed ?? raw.checkpoints ?? 0;
      const total = raw.ch_total ?? raw.checkpoints_total ?? raw.total_checkpoints ?? raw.total ?? 5;
      const checkpoints = `${done}/${total}`;
      const avatar = raw.avatar || raw.image;
      return { name, time, checkpoints, avatar };
    };

    const handleLiveRunnerUpdate = (data: any) => {
      console.log('Live runner update ontvangen:', data);
      const runner = normalizeRunner(data?.runner || data?.liveRunner || data?.live_runner || data);
      if (runner) setLiveRunner(runner);
      setIsLive(data?.isLive !== undefined ? data.isLive : !!runner);
    };

    const handleSessieUpdate = (data: any) => {
      console.log('Sessie ranking update ontvangen:', data);
      setSessieRankings((prev) => computeTrends(prev, data.rankings, sessieTrendsRef));
    };

    const handleAllertijdenUpdate = (data: any) => {
      console.log('Allertijden ranking update ontvangen:', data);
      setAllertijdenRankings((prev) => computeTrends(prev, data.rankings, allertijdenTrendsRef));
    };

    const handleTeamsUpdate = (data: any) => {
      console.log('Teams ranking update ontvangen:', data);
      setTeamsRankings((prev) => computeTrends(prev, data.rankings, teamsTrendsRef));
    };

    const handleScoreboardData = (data: any) => {
      console.log('Scoreboard data ontvangen:', data);

      // Update live runner
      const runner = normalizeRunner(data?.liveRunner || data?.runner || data?.live_runner);
      if (runner) {
        setLiveRunner(runner);
        setIsLive(data?.isLive !== undefined ? data.isLive : true);
      }

      // Update rankings - NIET sessie (die komt via API)
      if (data.allertijdenRanking) {
        setAllertijdenRankings((prev) => computeTrends(prev, data.allertijdenRanking, allertijdenTrendsRef));
      }
      if (data.teamsRanking) {
        setTeamsRankings((prev) => computeTrends(prev, data.teamsRanking, teamsTrendsRef));
      }
    };

    // Registreer alle event listeners (NIET sessie - die komt via API)
    socket.on('live_runner_update', handleLiveRunnerUpdate);
    socket.on('allertijden_ranking_update', handleAllertijdenUpdate);
    socket.on('teams_ranking_update', handleTeamsUpdate);
    socket.on('scoreboard_data', handleScoreboardData);

    // Cleanup functie
    return () => {
      socket.off('live_runner_update', handleLiveRunnerUpdate);
      socket.off('allertijden_ranking_update', handleAllertijdenUpdate);
      socket.off('teams_ranking_update', handleTeamsUpdate);
      socket.off('scoreboard_data', handleScoreboardData);
    };
  }, [socket]);

  // Helper: compute trend (up/down/neutral) by comparing previous and new rankings
  const computeTrends = (previous: Player[] | undefined, current: Player[], trendsRef: React.MutableRefObject<Map<string, 'up' | 'down' | 'neutral'>>): Player[] => {
    if (!previous || previous.length === 0) {
      trendsRef.current.clear();
      return current.map((p) => {
        trendsRef.current.set(p.name, 'neutral');
        return { ...p, trend: 'neutral' as const };
      });
    }

    // Prefer a stable identifier if available (id or userid), otherwise fall back to name
    const keyOf = (p: any) => p.id ?? p.userid ?? p.user_id ?? p.name ?? '';

    const prevIndexMap = new Map<string, number>();
    previous.forEach((p, idx) => {
      const key = keyOf(p);
      if (key) prevIndexMap.set(String(key), idx);
    });

    const newTrendsMap = new Map<string, 'up' | 'down' | 'neutral'>();
    const result = current.map((p, idx) => {
      const key = String(keyOf(p));
      const prevIdx = prevIndexMap.get(key);

      // Geen vorige data = neutral
      if (prevIdx === undefined) {
        newTrendsMap.set(key, 'neutral');
        return { ...p, trend: 'neutral' as const };
      }

      const prevRank = prevIdx + 1;
      const newRank = idx + 1;

      // Rang veranderd niet = reset naar neutral
      if (prevRank === newRank) {
        newTrendsMap.set(key, 'neutral');
        return { ...p, trend: 'neutral' as const };
      }

      // Rang verbeterd (hoger in ranking = lager getal) = up
      const newTrend = newRank < prevRank ? ('up' as const) : ('down' as const);
      newTrendsMap.set(key, newTrend);
      return { ...p, trend: newTrend };
    });

    trendsRef.current = newTrendsMap;
    return result;
  };

  // Request initial data wanneer de socket verbindt en polling interval
  useEffect(() => {
    console.log('useEffect triggered - isConnected:', isConnected);
    if (isConnected && socket) {
      console.log('Socket verbonden, requesting initial data...');
      socket.emit('request_scoreboard_data');

      // Zet interval om elke 2 seconde data op te vragen (niet elke seconde)
      const interval = setInterval(() => {
        console.log('Polling scoreboard data...');
        socket.emit('request_scoreboard_data');
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isConnected, socket]);

  // Fetch sessie runs van de API
  useEffect(() => {
    const fetchSessionRuns = async () => {
      try {
        const runs = await getCurrentSessionRuns();
        if (runs && runs.length > 0) {
          // Laad users (met korte TTL) voor naam en avatar lookup
          try {
            await loadUsers();
          } catch (e) {
            console.warn('Kon gebruikers niet laden voor sessie namen/avatars:', e);
          }
          // Log de eerste run om de structuur te zien
          console.log('Raw API run data (eerste item):', runs[0]);
          console.log('Alle velden:', Object.keys(runs[0]));

          // Haal geselecteerde game mode op uit localStorage
          const selectedGameType = localStorage.getItem('selectedGameType');
          console.log('[Scoreboard] Geselecteerde game type:', selectedGameType);

          // Transformeer en sorteer alleen voltooide runs (stoptime != null)
          let completedRuns = runs.filter((run: any) => run.starttime != null && run.stoptime != null);

          // Debug: log alle type_run_id waarden en hun mapping
          console.log(
            '[Scoreboard] Alle runs met type_run_id:',
            completedRuns.map((r: any) => ({ id: r.type_run_id, name: getTypeRunName(r.type_run_id) })),
          );

          // Filter op game type als er een geselecteerd is (niet voor Team vs Team en Custom)
          if (selectedGameType && selectedGameType !== 'Team vs Team' && selectedGameType !== 'Custom parkour') {
            console.log(`[Scoreboard] Filteren op: "${selectedGameType}"`);
            completedRuns = completedRuns.filter((run: any) => {
              const runTypeName = getTypeRunName(run.type_run_id);
              console.log(`[Scoreboard] Vergelijken: "${runTypeName}" === "${selectedGameType}" = ${runTypeName === selectedGameType}`);
              return runTypeName === selectedGameType;
            });
            console.log(`[Scoreboard] Gefilterd op ${selectedGameType}, ${completedRuns.length} runs gevonden`);
          } else {
            console.log('[Scoreboard] Geen filtering toegepast, selectedGameType:', selectedGameType);
          }

          const players: Player[] = completedRuns
            .map((run: any) => {
              const user = usersMapRef.current.get(run.userid);
              const name = user?.name || user?.username || user?.user_name || run.user_name || run.username || run.name || (run.userid != null ? `User ${run.userid}` : 'Onbekend');

              const start = Number(run.starttime);
              const stop = Number(run.stoptime);
              const durationMs = (stop - start) * 1000;
              const totalSeconds = Math.floor(durationMs / 1000);
              const minutes = Math.floor(totalSeconds / 60);
              const seconds = totalSeconds % 60;
              const ms = Math.floor(durationMs % 1000);
              const time = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;

              const done = run.checkpoints_done ?? run.completed ?? run.ch_done ?? 0;
              const total = run.checkpoints_total ?? run.total ?? run.ch_total ?? 5;
              const checkpoints = `${done}/${total}`;
              const avatar = user?.avatar_path || user?.avatar || user?.image || run.avatar || run.avatar_path || run.image || '';

              return { name, time, checkpoints, avatar, trend: 'neutral' as const };
            })
            .sort((a: any, b: any) => {
              const toMs = (t: string) => {
                const [minSec, msPart] = t.split('.');
                const [m, s] = minSec.split(':').map((v) => parseInt(v, 10));
                const ms = parseInt(msPart || '0', 10);
                return (m || 0) * 60000 + (s || 0) * 1000 + (ms || 0);
              };
              return toMs(a.time) - toMs(b.time);
            });

          setSessieRankings((prev) => computeTrends(prev, players, sessieTrendsRef));
          console.log('Sessie runs updated:', players);
        } else {
          // Leeg de rankings als er geen runs (meer) zijn
          setSessieRankings([]);
          console.log('Geen sessie runs - rankings geleegd');
        }
      } catch (error) {
        console.error('Fout bij ophalen sessie runs:', error);
      }
    };

    fetchSessionRuns();
    // Poll elke 3 seconde
    const interval = setInterval(fetchSessionRuns, 3000);

    return () => clearInterval(interval);
  }, [loadUsers]);

  // Timer effect: update live runner tijd elke 100ms voor vloeiende animatie
  useEffect(() => {
    if (!isLive || !liveRunner || !startTimeRef.current?.parsed) return;

    let rafId: number;

    const updateTimer = () => {
      const parsed = startTimeRef.current?.parsed;
      if (!parsed) return;

      let elapsed = Date.now() - parsed;
      if (elapsed < 0) elapsed += 24 * 3600000;

      const newTime = formatElapsed(elapsed);

      setLiveRunner((prev) => {
        if (!prev) return prev;
        return { ...prev, time: newTime };
      });

      rafId = requestAnimationFrame(updateTimer);
    };

    rafId = requestAnimationFrame(updateTimer);
    return () => cancelAnimationFrame(rafId);
  }, [isLive, startVersion, liveRunner?.name]);

  useEffect(() => {
    const currentIndex = tabOrder.indexOf(activeTab);
    const previousTab = activeTab;

    return () => {
      const newIndex = tabOrder.indexOf(activeTab);
      if (newIndex > currentIndex) {
        setAnimationDirection('left');
      } else {
        setAnimationDirection('right');
      }
    };
  }, [activeTab]);

  // console.log('Current activeTab:', activeTab);
  // console.log('Socket connected:', isConnected);

  const handleTabClick = (tab: string) => {
    const currentIndex = tabOrder.indexOf(activeTab);
    const newIndex = tabOrder.indexOf(tab);

    if (newIndex > currentIndex) {
      setAnimationDirection('left');
    } else {
      setAnimationDirection('right');
    }

    setActiveTab(tab);
  };

  // Helper functie: Render top 3 rankings
  const renderTopThree = (rankings: Player[]) => {
    const topThree = rankings.slice(0, 3);

    if (topThree.length === 0) {
      return (
        <div className="top-three-ranks" style={{ animation: animationDirection === 'left' ? 'slideIn 0.4s ease-out' : 'slideInRight 0.4s ease-out' }}>
          <p>Nog geen data beschikbaar...</p>
        </div>
      );
    }

    // Vul aan met placeholders tot we 3 items hebben
    const filledTopThree = [...topThree];
    while (filledTopThree.length < 3) {
      filledTopThree.push({
        name: '',
        time: '',
        avatar: '',
        checkpoints: '',
      });
    }

    return (
      <div className="top-three-ranks" style={{ animation: animationDirection === 'left' ? 'slideIn 0.4s ease-out' : 'slideInRight 0.4s ease-out' }}>
        {filledTopThree.map((player, index) => {
          // Als de speler leeg is (placeholder), render een lege card met de placeholder class
          if (!player.name) {
            return <div key={`placeholder-${index}`} className="scoreboard-card placeholder" />;
          }
          return <ScoreboardCard key={`${player.name}-${index}`} name={player.name} time={player.time} rank={index + 1} isCurrent={!!(currentUser && player.name && currentUser.name && player.name.toLowerCase() === currentUser.name.toLowerCase())} avatar={player.avatar ? <img src={player.avatar} alt={player.name} className="Avatar" /> : <div className="Avatar" />} />;
        })}
      </div>
    );
  };

  // Helper functie: Render overige ranks (4+)
  const renderOtherRanks = (rankings: Player[]) => {
    const otherRanks = rankings.slice(3);

    if (otherRanks.length === 0) {
      return null;
    }

    // Helper functie voor trend icon
    const getTrendIcon = (trend?: string) => {
      if (trend === 'up') return <TrendingUp className="trend-up" />;
      if (trend === 'down') return <TrendingDown className="trend-down" />;
      return <Minus className="trend-neutral" />;
    };

    return (
      <div className="other-ranks" style={{ animation: animationDirection === 'left' ? 'slideIn 0.4s ease-out' : 'slideInRight 0.4s ease-out' }}>
        <h4 className="other-ranks-title">Overige ranks</h4>
        <div className="ranking-cards-container">
          {otherRanks.map((player, index) => (
            <RankingCard key={`${player.name}-${index + 4}`} name={player.name} time={player.time} rank={index + 4} isCurrent={!!(currentUser && player.name && currentUser.name && player.name.toLowerCase() === currentUser.name.toLowerCase())} trend={player.trend} icon={getTrendIcon(player.trend)} avatar={player.avatar ? <img src={player.avatar} alt={player.name} className="Avatar" /> : <div className="Avatar" />} />
          ))}
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('tagrunUser');
    if (!raw) {
      navigate('/');
      return;
    }
    try {
      const user = JSON.parse(raw);
      console.log('[Scoreboard] Ingelogde user ID:', user.id);
      setCurrentUser(user);
      if (user?.id !== undefined) {
        refreshCurrentUser(user.id);
      }
    } catch {
      navigate('/');
    }
  }, [navigate, refreshCurrentUser]);

  const headerAvatar = currentUser?.avatar;

  return (
    <div className="scoreboard-wrapper">
      <div className="scoreboard-header-fixed">
        <UserHeaderBar text="Scorebord" onBackClick={() => navigate('/')} onAvatarClick={() => navigate('/profile')} avatar={headerAvatar ? <img src={headerAvatar} alt="User" className="Avatar" /> : <div className="Avatar" />} />
      </div>
      <div className="scoreboard-scroll">
        <div className="live-section">
          <div className="live-section-header">
            <h3 className="section-title">Aan het spelen</h3>
            <LiveIndicationCard isLive={isLive} />
          </div>
          {isLive && liveRunner ? (
            <LiverunCard name={liveRunner.name} time={liveRunner.time} checkpoints={liveRunner.checkpoints} avatar={liveRunner.avatar ? <img src={liveRunner.avatar} alt={liveRunner.name} className="Avatar" /> : <div className="Avatar" />} />
          ) : (
            <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
              Er is niemand aan het spelen
              {!isConnected && ' (Verbinding maken...)'}
            </p>
          )}
        </div>

        <div className="scoreboard-content">
          <div className="tabs-header">
            <h3 className="section-title">Ranglijst</h3>
            <div className="tabs">
              <button className={activeTab === 'sessie' ? 'tab active' : 'tab'} onClick={() => handleTabClick('sessie')}>
                Sessie
              </button>
              <button className={activeTab === 'allertijden' ? 'tab active' : 'tab'} onClick={() => handleTabClick('allertijden')}>
                Allertijden
              </button>
              <button className={activeTab === 'teams' ? 'tab active' : 'tab'} onClick={() => handleTabClick('teams')}>
                Teams
              </button>
            </div>
          </div>

          {activeTab === 'sessie' && (
            <>
              {renderTopThree(sessieRankings)}
              {renderOtherRanks(sessieRankings)}
            </>
          )}

          {activeTab === 'allertijden' && (
            <>
              {renderTopThree(allertijdenRankings)}
              {renderOtherRanks(allertijdenRankings)}
            </>
          )}

          {activeTab === 'teams' && (
            <div className="teams-content" style={{ animation: animationDirection === 'left' ? 'slideIn 0.4s ease-out' : 'slideInRight 0.4s ease-out' }}>
              {teamsRankings.length > 0 ? (
                <>
                  {renderTopThree(teamsRankings)}
                  {renderOtherRanks(teamsRankings)}
                </>
              ) : (
                <p>Geen Teamspel bezig</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
