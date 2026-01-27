import UserHeaderBar from '~/components/header/UserHeaderBar/UserHeaderBar';
import '../components/header/UserHeaderBar/UserHeaderBar.css';
import PersonalCardRun from '~/components/Card/UserProfileRuns/PersonalCardRun/PersonalCardRun';
import '../components/Card/UserProfileRuns/PersonalCardRun/PersonalCardRun.css';
import PastRunCard from '~/components/Card/UserProfileRuns/PastCardRun/PastCardRun';
import '../components/Card/UserProfileRuns/PastCardRun/PastCardRun.css';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getAllUserRuns, getLogsByRunId, getBestRun, getAllUsers } from '../services/api';
import '../styles/profile.css';
import '../styles/management-users-edit.css';
import { Camera } from 'lucide-react';

export default function Profile() {
  const [runs, setRuns] = useState<any[]>([]);
  const [runLogs, setRunLogs] = useState<{ [runid: number]: any[] }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bestRun, setBestRun] = useState<any | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: number; name: string; email?: string; avatar?: string } | null>(null);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const navigate = useNavigate();

  async function refreshCurrentUser(userId: number) {
    if (!userId && userId !== 0) return;
    try {
      const users = await getAllUsers();
      const match = users.find((u: any) => (u.id ?? u.userid ?? u.user_id) === userId);
      if (match) {
        const updated = {
          id: userId,
          name: match.name || match.username || `User ${userId}`,
          email: match.email,
          avatar: match.avatar_path || match.avatar || match.image || '',
        };
        setCurrentUser(updated);
        localStorage.setItem('tagrunUser', JSON.stringify(updated));
      }
    } catch (e) {
      console.warn('[Profile] Kon actuele user niet verversen:', e);
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('tagrunUser');
    if (!raw) {
      navigate('/');
      return;
    }
    try {
      const user = JSON.parse(raw);
      console.log('[Profile] Ingelogde user ID:', user.id);
      setCurrentUser(user);
      refreshCurrentUser(user.id);
      fetchData(user.id);
    } catch {
      navigate('/');
    }
  }, [navigate]);

  async function fetchData(userId: number) {
    try {
      const [allRuns, best] = await Promise.all([getAllUserRuns(userId), getBestRun(userId)]);
      setRuns(allRuns);
      setBestRun(best);
      // Haal logs op voor elke run
      const logsPerRun: { [runid: number]: any[] } = {};
      for (const run of allRuns) {
        const logs = await getLogsByRunId(userId, run.runid);
        logsPerRun[run.runid] = logs.sort((a, b) => a.logid - b.logid);
      }
      setRunLogs(logsPerRun);
      setLoading(false);
    } catch (err: any) {
      console.error('[Profile] Fout bij ophalen runs:', err);
      // Als er geen runs zijn (422 of 404), toon gewoon lege staat
      // Anders toon error
      if (err.message && err.message.includes('422')) {
        setRuns([]);
        setRunLogs({});
        setLoading(false);
      } else {
        setError(err.message || 'Kon gegevens niet laden');
        setLoading(false);
      }
    }
  }

  // Helper: bereken tijden tussen checkpoints
  function berekenTijden(logs: any[]) {
    if (!logs || logs.length < 2) return ['-', '-', '-', '-', '-'];
    const tijden = [];
    for (let i = 1; i < logs.length; i++) {
      const t1 = new Date(logs[i - 1].logged_at);
      const t2 = new Date(logs[i].logged_at);
      const diff = t2.getTime() - t1.getTime();
      const min = Math.floor(diff / 60000);
      const sec = Math.floor((diff % 60000) / 1000);
      const ms = (diff % 1000).toString().padStart(3, '0');
      tijden.push(`${min}:${sec.toString().padStart(2, '0')}.${ms}`);
    }
    return tijden;
  }

  // Helper: totale tijd
  function berekenTotalTime(logs: any[]) {
    if (!logs || logs.length < 2) return '-';
    const tStart = new Date(logs[0].logged_at);
    const tEnd = new Date(logs[logs.length - 1].logged_at);
    const diff = tEnd.getTime() - tStart.getTime();
    const min = Math.floor(diff / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    const ms = (diff % 1000).toString().padStart(3, '0');
    return `${min}:${sec.toString().padStart(2, '0')}.${ms}`;
  }

  // Helper: totale tijd in milliseconden (voor vergelijking)
  function berekenTotalMs(logs: any[]) {
    if (!logs || logs.length < 2) return Infinity;
    const tStart = new Date(logs[0].logged_at).getTime();
    const tEnd = new Date(logs[logs.length - 1].logged_at).getTime();
    return tEnd - tStart;
  }

  // Helper: pak laatste log timestamp (ms) voor een run
  function laatsteTimestamp(logs: any[]) {
    if (!logs || logs.length === 0) return -Infinity;
    const last = logs[logs.length - 1].logged_at;
    const t = new Date(last).getTime();
    return Number.isNaN(t) ? -Infinity : t;
  }

  // Bepaal beste run op basis van kortste totale tijd uit de geladen logs
  const bestRunId = (() => {
    let bestId: number | null = null;
    let bestMs = Infinity;
    runs.forEach((run) => {
      const logs = runLogs[run.runid] || [];
      const duration = berekenTotalMs(logs);
      if (duration < bestMs) {
        bestMs = duration;
        bestId = Number(run.runid);
      }
    });
    return bestId;
  })();

  // Helper functie om correcte game naam te krijgen op basis van run data
  function getGameTypeName(run: any): string {
    // Gebruik de type_run_id van de run zelf, niet van de logs (backend bug in logs query)
    if (run && run.type_run_id && TYPE_RUN_NAMES[run.type_run_id]) {
      return TYPE_RUN_NAMES[run.type_run_id];
    }
    // Fallback naar run naam of lege string
    return run?.name || '';
  }

  // Sorteer runs op meest recente logtijd, fallback op runid
  const runsByRecency = [...runs].sort((a, b) => {
    const tA = laatsteTimestamp(runLogs[a.runid] || []);
    const tB = laatsteTimestamp(runLogs[b.runid] || []);
    if (tA === tB) return b.runid - a.runid;
    return tB - tA;
  });

  const latestRun = runsByRecency[0];
  const latestRunLogs = latestRun ? runLogs[latestRun.runid] || [] : [];
  const tijdenLaatste = berekenTijden(latestRunLogs);
  const totalTimeLaatste = berekenTotalTime(latestRunLogs);

  const avatarSrc = currentUser?.avatar;

  const availableAvatars = ['/images/avatars/avatar-1.jpg', '/images/avatars/avatar-2.jpg', '/images/avatars/avatar-3.jpg', '/images/avatars/avatar-4.jpg', '/images/avatars/avatar-5.jpg', '/images/avatars/avatar-6.jpg', '/images/avatars/avatar-7.jpg', '/images/avatars/avatar-8.jpg', '/images/avatars/avatar-9.jpg', '/images/avatars/avatar-10.jpg', '/images/avatars/avatar-11.jpg', '/images/avatars/avatar-12.jpg', '/images/avatars/avatar-13.jpg', '/images/avatars/avatar-14.jpg', '/images/avatars/avatar-15.jpg', '/images/avatars/avatar-16.jpg', '/images/avatars/avatar-17.jpg', '/images/avatars/avatar-18.jpg', '/images/avatars/avatar-19.jpg', '/images/avatars/avatar-20.jpg', '/images/avatars/avatar-21.jpg', '/images/avatars/avatar-22.jpg', '/images/avatars/avatar-23.jpg', '/images/avatars/avatar-24.jpg', '/images/avatars/avatar-25.jpg', '/images/avatars/avatar-26.jpg', '/images/avatars/avatar-27.jpg', '/images/avatars/avatar-28.jpg', '/images/avatars/avatar-29.jpg', '/images/avatars/avatar-30.jpg', '/images/avatars/avatar-31.jpg'];

  const openAvatarPicker = () => {
    if (!currentUser?.id && currentUser?.id !== 0) {
      alert('Geen gebruiker geselecteerd om avatar te wijzigen.');
      return;
    }
    setSelectedAvatar(currentUser?.avatar || null);
    setShowAvatarPicker(true);
  };

  const pickAvatar = (path: string) => {
    setSelectedAvatar(path);
  };

  const saveAvatar = async () => {
    if (!selectedAvatar || (!currentUser?.id && currentUser?.id !== 0)) return;
    try {
      const res = await fetch(`http://172.30.248.104:8000/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: currentUser.name, email: currentUser.email, avatar_path: selectedAvatar }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Update local state
      const updated = {
        ...currentUser,
        avatar: selectedAvatar,
      };
      setCurrentUser(updated);
      localStorage.setItem('tagrunUser', JSON.stringify(updated));
      setShowAvatarPicker(false);
      setSelectedAvatar(null);
    } catch (e: any) {
      alert('Fout bij updaten avatar: ' + (e.message || e));
    }
  };

  return (
    <div className="profile-container">
      <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
        <UserHeaderBar text="Profiel" avatar={<img src={avatarSrc} alt="Avatar" className="Avatar" onClick={openAvatarPicker} style={{ cursor: 'pointer' }} />} />
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>}
      {error && (
        <div
          style={{
            color: '#dc3545',
            textAlign: 'center',
            padding: '2rem',
            backgroundColor: '#f8d7da',
            borderRadius: '0.5rem',
            margin: '1rem',
            border: '1px solid #f5c6cb',
          }}
        >
          <p style={{ margin: 0, fontSize: '1rem', fontWeight: '500' }}>Oops! Kon gegevens niet laden</p>
          <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', opacity: 0.8 }}>{error}</p>
        </div>
      )}
      <div className="responsice-computer">
        <h5 className="Mid-Title">Laatste Prestatie</h5>
        {!loading && !error && runs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 2rem', color: '#666' }}>
            <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>Nog geen prestaties</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>Start je eerste run om een prestatie te zien</p>
          </div>
        ) : (
          <>
            {latestRun && latestRunLogs.length > 0 && (
              <div>
                <PersonalCardRun Text={latestRun.type_run_name ? `Laatste run - ${latestRun.type_run_name}` : `Laatste run - ${latestRunLogs[0].name || latestRun.name}`} TotalTime={totalTimeLaatste} Date={latestRunLogs[0].logged_at ? new Date(latestRunLogs[0].logged_at).toLocaleDateString('nl-BE') : '-'} TimeChechpoint1={tijdenLaatste[0]} TimeChechpoint2={tijdenLaatste[1]} TimeChechpoint3={tijdenLaatste[2]} TimeChechpoint4={tijdenLaatste[3]} TimeChechpoint5={tijdenLaatste[4]} TimeChechpoint6={tijdenLaatste[5]} ChecpointAmount={latestRunLogs.length} bestClassName={bestRunId !== null && Number(latestRun.runid) === bestRunId ? 'best' : undefined} />
              </div>
            )}

            <h5 className="Mid-Title">Vorige Prestatie</h5>
            {runsByRecency.slice(1).length > 0 ? (
              runsByRecency.slice(1).map((run) => {
                const logs = runLogs[run.runid] || [];
                const tijden = berekenTijden(logs);
                const totalTime = berekenTotalTime(logs);
                const isBest = bestRunId !== null && Number(run.runid) === bestRunId;
                return <PastRunCard key={run.runid} Date={logs[0]?.logged_at ? new Date(logs[0].logged_at).toLocaleDateString('nl-BE') : '-'} Time={totalTime} ChecpointAmount={logs.length} TypeRunName={run.type_run_name} Text={run.type_run_name ? `Run - ${run.type_run_name}` : `Run - ${logs[0]?.name || run.name}`} TotalTime={totalTime} TimeChechpoint1={tijden[0]} TimeChechpoint2={tijden[1]} TimeChechpoint3={tijden[2]} TimeChechpoint4={tijden[3]} TimeChechpoint5={tijden[4]} TimeChechpoint6={tijden[5]} bestClassName={isBest ? 'best' : undefined} />;
              })
            ) : (
              <p style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>Geen vorige prestaties</p>
            )}
          </>
        )}
      </div>

      {showAvatarPicker && (
        <div className="avatar-picker-modal" role="dialog" aria-modal="true">
          <div className="avatar-picker-card">
            <h4>Kies een avatar</h4>
            <div className="avatar-options">
              {availableAvatars.map((p) => (
                <button key={p} type="button" className={`avatar-option ${selectedAvatar === p ? 'selected' : ''}`} onClick={() => pickAvatar(p)}>
                  <img src={p} alt="avatar optie" />
                </button>
              ))}
            </div>
            <div className="avatar-picker-actions">
              <button
                className="confirm-cancel-button"
                onClick={() => {
                  setShowAvatarPicker(false);
                  setSelectedAvatar(null);
                }}
              >
                Annuleren
              </button>
              <button className="save-button-button" onClick={saveAvatar}>
                Opslaan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
