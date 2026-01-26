import type { Route } from './+types/team-vs-team';
import '../../styles/team-vs-team.css';
import { ChevronLeft, Shuffle, Plus, Users, Minus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useState, useEffect, useRef } from 'react';
import useSocket from '~/hooks/useSocket';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Team vs Team - TagRun' }, { name: 'description', content: 'Team vs Team setup' }];
}

interface Player {
  id: number;
  name: string;
  avatar: string;
  email: string;
}

export default function TeamVsTeam() {
  const navigate = useNavigate();
  const [teamBlue, setTeamBlue] = useState<Player[]>([]);
  const [teamRed, setTeamRed] = useState<Player[]>([]);
  const [sessionPlayers, setSessionPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeMinutes, setTimeMinutes] = useState(0);
  const [timeSeconds, setTimeSeconds] = useState(0);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showSavedModal, setShowSavedModal] = useState(false);

  // Socket timer state
  const { socket, isConnected } = useSocket();
  const startTimeRef = useRef<{ raw: string; parsed: number } | null>(null);
  const [isGameLive, setIsGameLive] = useState(false);

  const handleShuffle = () => {
    // If no players manually assigned yet, distribute sessionPlayers randomly
    if (teamBlue.length === 0 && teamRed.length === 0 && sessionPlayers.length > 0) {
      const all = [...sessionPlayers];
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = all[i];
        all[i] = all[j];
        all[j] = tmp;
      }
      const half = Math.ceil(all.length / 2);
      setTeamBlue(all.slice(0, half));
      setTeamRed(all.slice(half));
      return;
    }

    // Otherwise shuffle current team members while preserving sizes
    const all = [...teamBlue, ...teamRed];
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = all[i];
      all[i] = all[j];
      all[j] = tmp;
    }

    const blueSize = teamBlue.length;
    const redSize = teamRed.length;
    const newBlue = all.slice(0, blueSize);
    const newRed = all.slice(blueSize, blueSize + redSize);
    setTeamBlue(newBlue);
    setTeamRed(newRed);
  };

  const handleAddPlayer = (team: 'blue' | 'red') => {
    // Open add player modal for the given team
    setAddModal({ open: true, team });
  };

  // Add player modal state
  const [addModal, setAddModal] = useState<{ open: boolean; team: 'blue' | 'red' | null }>({ open: false, team: null });

  // Fetch active users and populate sessionPlayers + initial teams
  useEffect(() => {
    const fetchActive = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('http://172.30.248.104:8000/active_users');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const users = (json.active_users || []).map((u: any) => ({
          id: u.userid,
          name: u.name || `User ${u.userid}`,
          avatar: u.avatar_path,
          email: u.email || `user${u.userid}@example.com`,
        }));
        setSessionPlayers(users);

        // initialize teams if empty: split users evenly
        if (users.length > 0 && teamBlue.length === 0 && teamRed.length === 0) {
          const half = Math.ceil(users.length / 2);
          setTeamBlue(users.slice(0, half));
          setTeamRed(users.slice(half, half + (users.length - half)));
        }
      } catch (e: any) {
        setError(e.message || 'Fout bij ophalen actieve gebruikers');
      } finally {
        setLoading(false);
      }
    };
    fetchActive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Socket event listeners voor live game timer
  useEffect(() => {
    if (!socket) return;

    const applyLivePayload = (data: any, source: string) => {
      console.log(`[TeamVsTeam] ${source} data ontvangen:`, data);

      // Haal de game data uit - het kan genest zijn in een 'game' object
      const gameData = data?.game || data;
      console.log(`[TeamVsTeam] gameData:`, gameData);

      // Check of dit een team vs team run is
      const isTeamVsTeam = gameData?.type_run_name === 'Team vs Team' || gameData?.type_run_name === 'team vs team';

      // Bepaal live status ALLEEN als het team vs team is
      const isLive = isTeamVsTeam && (gameData?.isLive !== undefined ? !!gameData.isLive : !!(gameData?.starttime || gameData?.type_run_name));
      console.log(`[TeamVsTeam] isTeamVsTeam: ${isTeamVsTeam}, isLive: ${isLive}, starttime: ${gameData?.starttime}`);
      setIsGameLive(isLive);

      // Parse starttime ALLEEN eerste keer en ALLEEN als team vs team
      if (isLive && gameData?.starttime && !startTimeRef.current) {
        const timeStr = gameData.starttime.toString();
        console.log(`[TeamVsTeam] Parsing starttime: ${timeStr}`);
        const parts = timeStr.split(':');
        if (parts.length >= 3) {
          const hours = parseInt(parts[0], 10) || 0;
          const minutes = parseInt(parts[1], 10) || 0;
          const secParts = parts[2].split('.');
          const seconds = parseInt(secParts[0], 10) || 0;
          const milliseconds = parseInt(secParts[1], 10) || 0;

          // Zet om naar milliseconden voor berekening
          const startTimeMs = hours * 3600000 + minutes * 60000 + seconds * 1000 + milliseconds;
          startTimeRef.current = { raw: timeStr, parsed: startTimeMs };

          // Bereken direct de verstreken tijd
          const now = new Date();
          const currentTimeMs = now.getHours() * 3600000 + now.getMinutes() * 60000 + now.getSeconds() * 1000 + now.getMilliseconds();
          let elapsed = currentTimeMs - startTimeMs;
          if (elapsed < 0) elapsed += 24 * 3600000;
          const totalSeconds = Math.floor(elapsed / 1000);
          const mm = Math.floor(totalSeconds / 60);
          const ss = totalSeconds % 60;
          setTimeMinutes(mm);
          setTimeSeconds(ss);
        }
      }

      // Reset als de run stopt of niet team vs team is
      if (!isLive) {
        startTimeRef.current = null;
        setTimeMinutes(0);
        setTimeSeconds(0);
      }
    };

    const handleLiveGameUpdate = (data: any) => applyLivePayload(data, 'live_game');
    const handleLiveMatchUpdate = (data: any) => applyLivePayload(data, 'live_match_update');
    const handleGameEnded = (data: any) => {
      console.log('[TeamVsTeam] game_ended event ontvangen:', data);
      const ended = data?.game_ended ?? data?.ended ?? data === true;
      if (ended) {
        startTimeRef.current = null;
        setTimeMinutes(0);
        setTimeSeconds(0);
        setIsGameLive(false);
      }
    };

    // Registreer event listeners
    socket.on('live_game', handleLiveGameUpdate);
    socket.on('live_match_update', handleLiveMatchUpdate);
    socket.on('game_ended', handleGameEnded);

    // Cleanup functie
    return () => {
      socket.off('live_game', handleLiveGameUpdate);
      socket.off('live_match_update', handleLiveMatchUpdate);
      socket.off('game_ended', handleGameEnded);
    };
  }, [socket]);

  // Request initial data wanneer de socket verbindt
  useEffect(() => {
    console.log('[TeamVsTeam] useEffect triggered - isConnected:', isConnected);
    if (isConnected && socket) {
      console.log('[TeamVsTeam] Socket verbonden, requesting initial data...');
      socket.emit('request_live_game');
      socket.emit('request_live_match');

      // Zet interval om elke 1 seconde data op te vragen
      const interval = setInterval(() => {
        socket.emit('request_live_game');
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isConnected, socket]);

  // Timer effect: update elapsed time elke seconde
  useEffect(() => {
    if (!isGameLive || !startTimeRef.current) return;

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

      setTimeMinutes(minutes);
      setTimeSeconds(seconds);
    }, 1000);

    return () => clearInterval(timer);
  }, [isGameLive]);

  const closeAddModal = () => {
    setAddModal({ open: false, team: null });
  };

  const addExistingPlayer = (player: Player) => {
    // prevent adding if already assigned
    const assigned = [...teamBlue, ...teamRed].some((p) => p.id === player.id);
    if (assigned) return;
    if (!addModal.team) return;

    const maxPerTeam = sessionPlayers.length;

    if (addModal.team === 'blue') {
      if (teamBlue.length >= maxPerTeam) return;
      setTeamBlue((prev) => [...prev, player]);
    } else {
      if (teamRed.length >= maxPerTeam) return;
      setTeamRed((prev) => [...prev, player]);
    }
    closeAddModal();
  };

  const removePlayerFromTeam = (team: 'blue' | 'red', id: number) => {
    if (team === 'blue') setTeamBlue((prev) => prev.filter((p) => p.id !== id));
    else setTeamRed((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSave = async () => {
    setLoading(true);
    setSaveStatus(null);
    try {
      // Sla teams op in cookies
      const teamsData = {
        team_1: teamBlue,
        team_2: teamRed,
        run_type: 1,
        parcour_id: 1,
        timeMinutes,
        timeSeconds,
      };

      //  const teamsData = {
      //   runtype: 1, // Team vs Team
      //   team_1: [...teamBlue.map((p) => p.id)],
      //   team_2: [...teamRed.map((p) => p.id)],
      // };

      // Sla op in localStorage (cookies alternatief)
      localStorage.setItem('tvt_teams', JSON.stringify(teamsData));

      setSaveStatus('Teams opgeslagen ✓');
      setShowSavedModal(true);
      setTimeout(() => {
        setShowSavedModal(false);
        navigate(-1);
      }, 1200);
    } catch (e: any) {
      console.error('Save failed:', e);
      setSaveStatus(`Fout bij opslaan: ${e?.message || String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tvt-page">
      <header className="tvt-header">
        <button className="back" onClick={() => navigate(-1)} aria-label="Terug">
          <ChevronLeft className="icon-back" />
        </button>
        <h3>Team vs Team</h3>
      </header>

      <main className="tvt-content">
        <div className="shuffle-row">
          <button className="shuffle-button" onClick={handleShuffle} aria-label="Shuffle teams">
            <Shuffle size={18} />
            Shuffle
          </button>
        </div>

        {/* Team Blauw */}
        <div className="team-card blue">
          <div className="team-header">
            <h3 className="team-name">Team Blauw</h3>
            <span className="team-count">
              {teamBlue.length}/{sessionPlayers.length} <Users size={16} />
            </span>
          </div>

          <div className="team-players">
            {teamBlue.map((player) => (
              <div key={player.id} className="player-avatar">
                <img src={player.avatar} alt={player.name} />
                <button
                  type="button"
                  className="remove-player"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePlayerFromTeam('blue', player.id);
                  }}
                  aria-label={`Verwijder ${player.name}`}
                >
                  <Minus size={12} />
                </button>
                <span>{player.name}</span>
              </div>
            ))}
            {teamBlue.length < sessionPlayers.length && (
              <div className="add-player" onClick={() => handleAddPlayer('blue')}>
                <div className="add-player-circle">
                  <Plus size={24} strokeWidth={3} />
                </div>
                <span>Toevoegen</span>
              </div>
            )}
          </div>
        </div>

        {/* Timer */}
        <div className="timer-container">
          <div className="timer-display">
            <h1>
              {String(timeMinutes).padStart(2, '0')}:{String(timeSeconds).padStart(2, '0')}
            </h1>
          </div>
        </div>

        {/* Team Rood */}
        <div className="team-card red">
          <div className="team-header">
            <h3 className="team-name">Team Rood</h3>
            <span className="team-count">
              {teamRed.length}/{sessionPlayers.length} <Users size={16} />
            </span>
          </div>

          <div className="team-players">
            {teamRed.map((player) => (
              <div key={player.id} className="player-avatar">
                <img src={player.avatar} alt={player.name} />
                <button
                  type="button"
                  className="remove-player"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePlayerFromTeam('red', player.id);
                  }}
                  aria-label={`Verwijder ${player.name}`}
                >
                  <Minus size={12} />
                </button>
                <span>{player.name}</span>
              </div>
            ))}
            {teamRed.length < sessionPlayers.length && (
              <div className="add-player" onClick={() => handleAddPlayer('red')}>
                <div className="add-player-circle">
                  <Plus size={24} strokeWidth={3} />
                </div>
                <span>Toevoegen</span>
              </div>
            )}
          </div>
        </div>

        {/* Add player modal */}
        {addModal.open && (
          <div className="add-modal" role="dialog" aria-modal="true">
            <div className="add-modal-content">
              <h3>Speler toevoegen aan {addModal.team === 'blue' ? 'Team Blauw' : 'Team Rood'}</h3>
              <label className="modal-label">Session spelers</label>
              <div className="session-players">
                {sessionPlayers.map((p) => {
                  const assigned = [...teamBlue, ...teamRed].some((t) => t.id === p.id);
                  const maxPerTeam = sessionPlayers.length;
                  const teamFull = (addModal.team === 'blue' && teamBlue.length >= maxPerTeam) || (addModal.team === 'red' && teamRed.length >= maxPerTeam);
                  return (
                    <button key={p.id} type="button" className={`session-player ${assigned ? 'assigned' : ''}`} onClick={() => addExistingPlayer(p)} disabled={assigned || teamFull} title={assigned ? 'Al in een team' : teamFull ? 'Team is vol' : `Voeg ${p.name} toe`}>
                      <img src={p.avatar} alt={p.name} />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="modal-actions">
                <button className="save-button-tvt secondary" onClick={closeAddModal}>
                  Sluiten
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Success modal */}
        {showSavedModal && (
          <div
            className="save-modal"
            role="dialog"
            aria-modal="true"
            onClick={() => {
              setShowSavedModal(false);
              navigate(-1);
            }}
          >
            <div className="save-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="save-modal-icon">✓</div>
              <h4>Opgeslagen</h4>
              <p>Teams succesvol opgeslagen</p>
              <button
                className="save-modal-close"
                onClick={() => {
                  setShowSavedModal(false);
                  navigate(-1);
                }}
              >
                Sluiten
              </button>
            </div>
          </div>
        )}
      </main>

      <div className="tvt-save-bar">
        <div className="tvt-save-actions">
          <div className="tvt-spacer" />
          <button className="save-button-tvt" onClick={handleSave} disabled={loading}>
            <h4 className="save-button-text">{loading ? 'Bezig...' : 'Opslaan'}</h4>
          </button>
        </div>
        {saveStatus && <div className={saveStatus.startsWith('Fout') ? 'save-status error' : 'save-status ok'}>{saveStatus}</div>}
      </div>
    </div>
  );
}
