import type { Route } from "./+types/team-vs-team";
import "../../styles/team-vs-team.css";
import { ChevronLeft , Shuffle, Plus, Users, Minus } from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";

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
  const [teamBlue, setTeamBlue] = useState<Player[]>([
    { id: 1, name: "cas", avatar: "/images/avatars/avatar6-TimV.jpg" },
    { id: 2, name: "Sophie", avatar: "/images/avatars/avatar4-SophieB.jpg" },
    { id: 3, name: "Triple R.", avatar: "/images/avatars/avatar8-HarryB.jpg" },
  ]);
  const [teamRed, setTeamRed] = useState<Player[]>([
    { id: 4, name: "Emma W.", avatar: "/images/avatars/avatar1-EmmaW.jpg" },
    { id: 5, name: "Lucas", avatar: "/images/avatars/avatar3-NoahS.jpg" },
    { id: 6, name: "Sophie", avatar: "/images/avatars/avatar4-SophieB.jpg" },
    { id: 7, name: "Triple", avatar: "/images/avatars/avatar8-HarryB.jpg" },
  ]);
  const [timeMinutes, setTimeMinutes] = useState(4);
  const [timeSeconds, setTimeSeconds] = useState(30);

  const handleShuffle = () => {
    // Combine players from both teams
    const all = [...teamBlue, ...teamRed];

    // Fisher-Yates shuffle
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = all[i];
      all[i] = all[j];
      all[j] = tmp;
    }

    // Keep original team sizes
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

  // Mock: players currently in the session (show their avatars)
  const sessionPlayers: Player[] = [
    { id: 1, name: 'cas', avatar: '/images/avatars/avatar6-TimV.jpg' },
    { id: 2, name: 'Sophie', avatar: '/images/avatars/avatar4-SophieB.jpg' },
    { id: 3, name: 'Triple R.', avatar: '/images/avatars/avatar8-HarryB.jpg' },
    { id: 4, name: 'Emma W.', avatar: '/images/avatars/avatar1-EmmaW.jpg' },
    { id: 5, name: 'Lucas', avatar: '/images/avatars/avatar3-NoahS.jpg' },
    { id: 6, name: 'John', avatar: '/images/avatars/avatar5-JohnDoe.jpg' },
    { id: 7, name: 'Jordy', avatar: '/images/avatars/avatar7-JordyB.jpg' },
    { id: 8, name: 'Jude', avatar: '/images/avatars/avatar9-JudeE(1).jpg' },
  ];

  const closeAddModal = () => {
    setAddModal({ open: false, team: null });
  };

  const addExistingPlayer = (player: Player) => {
    // prevent adding if already assigned
    const assigned = [...teamBlue, ...teamRed].some((p) => p.id === player.id);
    if (assigned) return;
    if (!addModal.team) return;

    if (addModal.team === 'blue') {
      if (teamBlue.length >= 5) return;
      setTeamBlue((prev) => [...prev, player]);
    } else {
      if (teamRed.length >= 5) return;
      setTeamRed((prev) => [...prev, player]);
    }
    closeAddModal();
  };

  const removePlayerFromTeam = (team: 'blue' | 'red', id: number) => {
    if (team === 'blue') setTeamBlue((prev) => prev.filter((p) => p.id !== id));
    else setTeamRed((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSave = () => {
    console.log("Save Team vs Team configuration");
    navigate(-1);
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
            <span className="team-count">
              {teamBlue.length}/5 <Users size={16} />
            </span>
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
            {teamBlue.length < 5 && (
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
            <span className="team-count">
              {teamRed.length}/5 <Users size={16} />
            </span>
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
            {teamRed.length < 5 && (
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
                  const teamFull = (addModal.team === 'blue' && teamBlue.length >= 5) || (addModal.team === 'red' && teamRed.length >= 5);
                  return (
                    <button key={p.id} type="button" className={`session-player ${assigned ? 'assigned' : ''}`} onClick={() => addExistingPlayer(p)} disabled={assigned || teamFull} title={assigned ? 'Al in een team' : teamFull ? 'Team is vol' : `Voeg ${p.name} toe`}>
                      <img src={p.avatar} alt={p.name} />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="modal-actions">
                <button className="save-button-tvt" style={{ background: '#cccccc', color: '#111' }} onClick={closeAddModal}>
                  Sluiten
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <div className="tvt-save-bar">
        <button className="save-button-tvt" onClick={handleSave}>
          <h4 className="save-button-text">Opslaan</h4>
        </button>
      </div>
    </div>
  );
}
