import type { Route } from './+types/games';
import '../styles/games.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import LiveMatch from '~/components/Card/LiveMatch/LiveMatch';
import PlayCard from '~/components/Card/PlayCard/PlayCard';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import StartButton from '~/components/Buttons/StartButton/StartButton';
import { Users, Footprints, Dice5, MapPin, Timer, CirclePlus } from 'lucide-react';
import useSocket from '~/hooks/useSocket';
import { useRef } from 'react';

function CustomSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current) return;
      if (!(e.target instanceof Node)) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  return (
    <div className="custom-select" ref={ref}>
      <button type="button" className={`custom-select-trigger ${open ? 'open' : ''}`} onClick={() => setOpen((v) => !v)}>
        <span className="custom-select-value">{value}</span>
      </button>
      {open && (
        <ul className="custom-select-list" role="listbox">
          {options.map((opt, i) => (
            <li
              key={i}
              role="option"
              className={`custom-select-item ${opt === value ? 'selected' : ''}`}
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
            >
              {opt}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Games - TagRun' }, { name: 'description', content: 'Admin Games' }];
}

export default function Games() {
  const [parkourType, setParkourType] = useState('');
  const [parkourNames, setParkourNames] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const navigate = useNavigate();

  const { socket, isConnected } = useSocket();
  const [isMatchLive, setIsMatchLive] = useState(false);
  const [matchMode, setMatchMode] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!socket) return;
    const handleLiveMatchUpdate = (data: any) => {
      console.log('[Games] live_match_update:', data);
      setIsMatchLive(!!data?.isLive);
      setMatchMode(data?.mode || data?.name || '');
      setTimeLeft(data?.timeLeft || data?.remaining || '');
    };
    socket.on('live_match_update', handleLiveMatchUpdate);
    return () => {
      socket.off('live_match_update', handleLiveMatchUpdate);
    };
  }, [socket]);

  useEffect(() => {
    if (isConnected && socket) {
      console.log('[Games] requesting live match status');
      socket.emit('request_live_match');
    }
  }, [isConnected, socket]);

  useEffect(() => {
    const fetchParcourNames = async () => {
      try {
        const response = await fetch('http://172.30.248.104:8000/parcours_names');
        const data = await response.json();
        const names: string[] = data.parcour_names.map((p: { name: string }) => p.name);
        setParkourNames(names);
        if (names.length > 0 && !parkourType) {
          setParkourType(names[0]);
        }
      } catch (error) {
        console.error('Error fetching parcour names:', error);
      }
    };
    fetchParcourNames();
  }, [parkourType]);
  return (
    <div>
      <div className="scroll-container-games">
        <h3 className="big-text-header">Spelvormen</h3>
        <LiveMatch text={matchMode} subtext={timeLeft} isActive={isMatchLive} onViewClick={() => navigate('/admin/scoreboard')} />
        <section className="field">
          <h5 className="mid-text">Kies een parkour</h5>
          <CustomSelect value={parkourType || 'Laden...'} onChange={(v) => setParkourType(v)} options={parkourNames.length > 0 ? parkourNames : ['Laden...']} />
        </section>

        <h5 className="mid-text">Kies een speltype</h5>
        <div className="body-container">
          <div className="Play-cards-div">
            <div className="PlayCard1">
              <PlayCard Icon={<Users />} Color={'BlueRed'} Name="Team vs Team" Subtext="2 teams strijden tegen elkaar" isActive={selected === 'Team vs Team'} onSelect={() => setSelected('Team vs Team')} onEdit={() => navigate('/admin/team-vs-team')} />
            </div>
            <div className="PlayCard2">
              <PlayCard Icon={<Footprints />} Color={'Orange'} Name="Reverse Run" Subtext="Loop een parkour omgekeerd " isActive={selected === 'Reverse Run'} onSelect={() => setSelected('Reverse Run')} />
            </div>
            <div className="PlayCard3">
              <PlayCard Icon={<Dice5 />} Color={'Purple'} Name="Randomizer" Subtext="Een parkour in een willekeurige volgorde" isActive={selected === 'Randomizer'} onSelect={() => setSelected('Randomizer')} />
            </div>
            <div className="PlayCard4">
              <PlayCard Icon={<MapPin />} Color={'Yellow'} Name="Checkpoint Hunt" Subtext="Vind alle checkpoints in het terrein" isActive={selected === 'Checkpoint Hunt'} onSelect={() => setSelected('Checkpoint Hunt')} />
            </div>
            <div className="PlayCard5">
              <PlayCard Icon={<Timer />} Color={'Pink'} Name="Time Trial" Subtext="Verbeter je persoonlijke record" isActive={selected === 'Time Trial'} onSelect={() => setSelected('Time Trial')} />
            </div>
            <div className="PlayCard6">
              <PlayCard Icon={<CirclePlus />} Color={'Grey'} Name="Custom parkour" Subtext="Pas de volgorde aan en kies je eigen naam." isActive={selected === 'Custom parkour'} onSelect={() => setSelected('Custom parkour')} onEdit={() => navigate('/admin/custom-edit')} />
            </div>
          </div>
        </div>
      </div>
      <div className="StartButton">
        <StartButton disabled={selected === 'Custom parkour'} />
      </div>
      <BasicNav />
    </div>
  );
}
