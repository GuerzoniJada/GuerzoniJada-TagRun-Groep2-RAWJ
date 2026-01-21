import type { Route } from "./+types/team-vs-team";
import "../../styles/team-vs-team.css";
import { ChevronLeft , Shuffle, Plus, Users, Minus, Check } from "lucide-react";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Team vs Team - TagRun" },
    { name: "description", content: "Team vs Team setup" },
  ];
}

interface Player {
  id: number;
  name: string;
  avatar: string;
}

export default function TeamVsTeam() {
  const navigate = useNavigate();
  const [teamBlue, setTeamBlue] = useState<Player[]>([]);
  const [teamRed, setTeamRed] = useState<Player[]>([]);
  const [sessionPlayers, setSessionPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeMinutes, setTimeMinutes] = useState(4);
  const [timeSeconds, setTimeSeconds] = useState(30);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [showSavedModal, setShowSavedModal] = useState(false);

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
        const res = await fetch("http://172.30.248.104:8000/active_users");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const users = (json.active_users || []).map((u: any) => ({
          id: u.userid,
          name: u.name || `User ${u.userid}`,
          avatar: u.avatar_path || "/images/avatars/avatar1-EmmaW.jpg",
        }));
        setSessionPlayers(users);

        // initialize teams if empty: split users evenly
        if (users.length > 0 && teamBlue.length === 0 && teamRed.length === 0) {
          const half = Math.ceil(users.length / 2);
          setTeamBlue(users.slice(0, half));
          setTeamRed(users.slice(half, half + (users.length - half)));
        }
      } catch (e: any) {
        setError(e.message || "Fout bij ophalen actieve gebruikers");
      } finally {
        setLoading(false);
      }
    };
    fetchActive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      // Build payload matching requested format: team names as bracketed string
      const team1Names = `[${teamBlue.map((p) => p.name).join(', ')}]`;
      const team2Names = `[${teamRed.map((p) => p.name).join(', ')}]`;
      const payload = {
        team_1: team1Names,
        team_2: team2Names,
        parcour_id: 1,
      };

      const res = await fetch('http://172.30.248.104:8000/game/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} - ${text}`);
      }

      setSaveStatus('Opgeslagen');
      setShowSavedModal(true);
      // show modal briefly then navigate back
      setTimeout(() => {
        setShowSavedModal(false);
        navigate(-1);
      }, 1200);
    } catch (e: any) {
      setSaveStatus(`Fout bij opslaan: ${e.message || e}`);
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
            <span className="team-count">{teamBlue.length}/{sessionPlayers.length} <Users size={16} /></span>
             <h3 className="team-name">Team Blauw</h3>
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
            <span className="team-count">{teamRed.length}/{sessionPlayers.length} <Users size={16} /></span>
            <h3 className="team-name">Team Rood</h3>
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
          <div className="save-modal" role="dialog" aria-modal="true" onClick={() => { setShowSavedModal(false); navigate(-1); }}>
            <div className="save-modal-content" onClick={(e) => e.stopPropagation()}>
              <div
                className="save-modal-icon"
                style={{ background: '#e6fbef', border: '2px solid #cdeed8', color: '#1e7a3a' }}
              >
                <Check size={28} />
              </div>
              <h4>Opgeslagen</h4>
              <p>Teams succesvol opgeslagen</p>
              <button className="save-modal-close" onClick={() => { setShowSavedModal(false); navigate(-1); }}>Sluiten</button>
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
