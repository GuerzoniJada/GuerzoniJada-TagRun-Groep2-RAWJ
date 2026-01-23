import type { Route } from './+types/adminscoreboard';
import '../styles/adminscoreboard.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import { Link, useNavigate } from 'react-router';
import { useState, useEffect, useCallback, useRef } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

import UserHeaderBar from '~/components/header/UserHeaderBar/UserHeaderBar';
import LiveIndicationCard from '~/components/Card/LiveIndicationCard/LiveIndicationCard';
import LiverunCard from '~/components/Card/LiverunCard/liverun';
import ScoreboardCard from '~/components/Card/Scoreboardcard/scoreboard';
import RankingCard from '~/components/Card/RankingCard/rankingcard';
import useSocket from '~/hooks/useSocket';
import { getCurrentSessionRuns } from '~/services/api';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Admin Scoreboard - TagRun' }, { name: 'description', content: 'Admin Scoreboard' }];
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

export default function AdminScoreboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('sessie');
  const [animationDirection, setAnimationDirection] = useState('left');
  const tabOrder = ['sessie', 'allertijden', 'teams'];

  // State voor live data
  const [sessieRankings, setSessieRankings] = useState<Player[]>([]);
  const [allertijdenRankings, setAllertijdenRankings] = useState<Player[]>([]);
  const [teamsRankings, setTeamsRankings] = useState<Player[]>([]);
  const [liveRunner, setLiveRunner] = useState<LiveRunner | null>(null);
  const [isLive, setIsLive] = useState(false);
  const startTimeRef = useRef<{ raw: string; parsed: number } | null>(null);

  // Socket.IO connectie - alleen 1 keer aanroepen!
  const { isConnected, emit, socket } = useSocket();

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const normalizeRunner = (raw: any): LiveRunner | null => {
      if (!raw) return null;
      const name = raw.name || raw.username || 'Onbekend';

      // Bereken tijd vanaf starttime tot nu (gebruik cachedstarttime voor vloeiende timer)
      let time = '-';
      if (raw.starttime !== undefined && raw.starttime !== null) {
        // Sla starttime op ALLEEN als het nog niet ingesteld is (eerste keer)
        if (!startTimeRef.current && typeof raw.starttime === 'string') {
          // Parse "MM:SS.mmm" formaat en sla op - maar ALLEEN de eerste keer
          const timeStr = raw.starttime.toString();
          const parts = timeStr.split(':');
          if (parts.length >= 2) {
            const startMinutes = parseInt(parts[0], 10) || 0;
            const secParts = parts[1].split('.');
            const startSeconds = parseInt(secParts[0], 10) || 0;
            const startMs = parseInt(secParts[1], 10) || 0;
            const startTimeMs = startMinutes * 60000 + startSeconds * 1000 + startMs;
            startTimeRef.current = { raw: timeStr, parsed: startTimeMs };
          }
        }

        // Gebruik cached starttime voor berekening (laat socket starttime niet meer overwrite)
        if (startTimeRef.current) {
          const now = new Date();
          const currentTimeMs = now.getHours() * 3600000 + now.getMinutes() * 60000 + now.getSeconds() * 1000 + now.getMilliseconds();
          let elapsed = currentTimeMs - startTimeRef.current.parsed;

          if (elapsed < 0) {
            elapsed += 24 * 3600000;
          }

          const totalSeconds = Math.floor(elapsed / 1000);
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;
          const ms = elapsed % 1000;
          time = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
        } else if (typeof raw.starttime === 'number') {
          // Fallback voor Unix timestamp
          const elapsed = Date.now() - raw.starttime;
          const totalSeconds = Math.floor(elapsed / 1000);
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;
          const ms = elapsed % 1000;
          time = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
        } else {
          time = raw.starttime.toString();
        }
      } else {
        time = raw.time || raw.totalTime || raw.duration || '-';
        // Reset startTimeRef als de run stopt
        if (!raw.starttime) startTimeRef.current = null;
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
      setSessieRankings((prev) => computeTrends(prev, data.rankings));
    };

    const handleAllertijdenUpdate = (data: any) => {
      console.log('Allertijden ranking update ontvangen:', data);
      setAllertijdenRankings((prev) => computeTrends(prev, data.rankings));
    };

    const handleTeamsUpdate = (data: any) => {
      console.log('Teams ranking update ontvangen:', data);
      setTeamsRankings((prev) => computeTrends(prev, data.rankings));
    };

    const handleScoreboardData = (data: any) => {
      console.log('Scoreboard data ontvangen:', data);

      // Update live runner
      const runner = normalizeRunner(data?.liveRunner || data?.runner || data?.live_runner);
      if (runner) {
        setLiveRunner(runner);
        setIsLive(data?.isLive !== undefined ? data.isLive : true);
      }

      // Update rankings
      if (data.sessieRanking) {
        setSessieRankings((prev) => computeTrends(prev, data.sessieRanking));
      }
      if (data.allertijdenRanking) {
        setAllertijdenRankings((prev) => computeTrends(prev, data.allertijdenRanking));
      }
      if (data.teamsRanking) {
        setTeamsRankings((prev) => computeTrends(prev, data.teamsRanking));
      }
    };

    // Registreer alle event listeners
    socket.on('live_runner_update', handleLiveRunnerUpdate);
    socket.on('sessie_ranking_update', handleSessieUpdate);
    socket.on('allertijden_ranking_update', handleAllertijdenUpdate);
    socket.on('teams_ranking_update', handleTeamsUpdate);
    socket.on('scoreboard_data', handleScoreboardData);

    // Cleanup functie
    return () => {
      socket.off('live_runner_update', handleLiveRunnerUpdate);
      socket.off('sessie_ranking_update', handleSessieUpdate);
      socket.off('allertijden_ranking_update', handleAllertijdenUpdate);
      socket.off('teams_ranking_update', handleTeamsUpdate);
      socket.off('scoreboard_data', handleScoreboardData);
    };
  }, [socket]);

  // Helper: compute trend (up/down/neutral) by comparing previous and new rankings
  const computeTrends = (previous: Player[] | undefined, current: Player[]): Player[] => {
    if (!previous || previous.length === 0) {
      // No previous data -> neutral for all
      return current.map((p) => ({ ...p, trend: 'neutral' }));
    }

    // Build map from player identifier (name) to previous rank index (0-based)
    const prevIndexMap = new Map<string, number>();
    previous.forEach((p, idx) => {
      if (p.name) prevIndexMap.set(p.name, idx);
    });

    return current.map((p, idx) => {
      const prevIdx = prevIndexMap.get(p.name ?? '');
      if (prevIdx === undefined) {
        return { ...p, trend: 'neutral' };
      }
      const prevRank = prevIdx + 1;
      const newRank = idx + 1;
      if (newRank < prevRank) return { ...p, trend: 'up' }; // moved up in ranking (better)
      if (newRank > prevRank) return { ...p, trend: 'down' }; // moved down (worse)
      return { ...p, trend: 'neutral' };
    });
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
          // Transform de API data naar Player format
          const players: Player[] = runs.map((run: any) => {
            const name = run.user_name || run.name || 'Onbekend';
            const time = run.duration || run.time || '-';
            const done = run.checkpoints_done ?? run.ch_done ?? 0;
            const total = run.checkpoints_total ?? run.ch_total ?? 5;
            const checkpoints = `${done}/${total}`;
            const avatar = run.avatar || run.image || '';
            return { name, time, checkpoints, avatar };
          });

          // Sort op tijd (snelste eerst)
          const sortedPlayers = players.sort((a, b) => {
            const timeA = parseFloat(a.time.replace(/:/g, '.'));
            const timeB = parseFloat(b.time.replace(/:/g, '.'));
            return timeA - timeB;
          });

          setSessieRankings((prev) => computeTrends(prev, sortedPlayers));
          console.log('Sessie runs updated:', sortedPlayers);
        }
      } catch (error) {
        console.error('Fout bij ophalen sessie runs:', error);
      }
    };

    fetchSessionRuns();
    // Poll elke 3 seconde
    const interval = setInterval(fetchSessionRuns, 3000);

    return () => clearInterval(interval);
  }, []);

  // Timer effect: update live runner tijd elke 100ms voor vloeiende animatie
  useEffect(() => {
    if (!isLive || !liveRunner || !startTimeRef.current) return;

    const timer = setInterval(() => {
      setLiveRunner((prev) => {
        if (!prev || !startTimeRef.current) return prev;

        const now = new Date();
        const currentTimeMs = now.getHours() * 3600000 + now.getMinutes() * 60000 + now.getSeconds() * 1000 + now.getMilliseconds();
        let elapsed = currentTimeMs - startTimeRef.current!.parsed;

        if (elapsed < 0) {
          elapsed += 24 * 3600000;
        }

        const totalSeconds = Math.floor(elapsed / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const ms = elapsed % 1000;
        const newTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;

        return { ...prev, time: newTime };
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isLive, startTimeRef]);

  // Reset scroll position when component mounts
  useEffect(() => {
    const scrollElement = document.querySelector('.adminscoreboard-scroll');
    if (scrollElement) {
      scrollElement.scrollTop = 0;
    }
  }, []);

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

    return (
      <div className="top-three-ranks" style={{ animation: animationDirection === 'left' ? 'slideIn 0.4s ease-out' : 'slideInRight 0.4s ease-out' }}>
        {topThree.map((player, index) => (
          <ScoreboardCard key={`${player.name}-${index}`} name={player.name} time={player.time} rank={index + 1} avatar={<img src={player.avatar} alt={player.name} className="Avatar" />} />
        ))}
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
      if (trend === 'up') return <TrendingUp />;
      if (trend === 'down') return <TrendingDown className="trend-down" />;
      return <Minus className="trend-neutral" />;
    };

    return (
      <div className="other-ranks" style={{ animation: animationDirection === 'left' ? 'slideIn 0.4s ease-out' : 'slideInRight 0.4s ease-out' }}>
        <h4 className="other-ranks-title">Overige ranks</h4>
        <div className="ranking-cards-container">
          {otherRanks.map((player, index) => (
            <RankingCard key={`${player.name}-${index + 4}`} name={player.name} time={player.time} rank={index + 4} icon={getTrendIcon(player.trend)} avatar={<img src={player.avatar} alt={player.name} className="Avatar" />} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="adminscoreboard-wrapper">
      <div className="adminscoreboard-scroll">
        <h3 className="Title-page">Scorebord</h3>

        <div className="live-section">
          <div className="live-section-header">
            <h5 className="section-title">Aan het spelen</h5>
            <LiveIndicationCard isLive={isLive} />
          </div>
          {isLive && liveRunner ? (
            <LiverunCard name={liveRunner.name} time={liveRunner.time} checkpoints={liveRunner.checkpoints} avatar={<img src={liveRunner.avatar} alt={liveRunner.name} className="Avatar" />} />
          ) : (
            <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
              Niemand aan het spelen
              {!isConnected && ' (Verbinding maken...)'}
            </p>
          )}
        </div>

        <div className="scoreboard-content">
          <div className="tabs-header">
            <h5 className="section-title">Ranglijst</h5>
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
      <BasicNav />
    </div>
  );
}
