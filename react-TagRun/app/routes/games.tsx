import type { Route } from './+types/games';
import '../styles/games.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import LiveMatch from '~/components/Card/LiveMatch/LiveMatch';
import PlayCard from '~/components/Card/PlayCard/PlayCard';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import StartButton from '~/components/Buttons/StartButton/StartButton';
import { Users, Footprints, Dice5, MapPin, Timer, CirclePlus } from 'lucide-react';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Games - TagRun' }, { name: 'description', content: 'Admin Games' }];
}

export default function Games() {
  const [selected, setSelected] = useState<string | null>(null);
  const navigate = useNavigate();
  return (
    <div>
      <div className="scroll-container-games">
        <h3 className="big-text-header">Spelvormen</h3>
        <LiveMatch text={'Team vs Team'} subtext={'04:30'} />
        <h5 className="mid-text">Kies een speltype</h5>
        <div className="body-container">
          <div className="Play-cards-div">
            <div className="PlayCard1">
              <PlayCard
                Icon={<Users />}
                Color={'BlueRed'}
                Name="Team vs Team"
                Subtext="2 teams strijden tegen elkaar"
                isActive={selected === 'Team vs Team'}
                onSelect={() => setSelected('Team vs Team')}
                onEdit={() => navigate('/admin/team-vs-team')}
              />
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
              <PlayCard
                Icon={<CirclePlus />}
                Color={'Grey'}
                Name="Custom parkour"
                Subtext="Pas de volgorde aan en kies je eigen naam."
                isActive={selected === 'Custom parkour'}
                onSelect={() => setSelected('Custom parkour')}
                onEdit={() => navigate('/admin/custom-edit')}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="StartButton">
        <StartButton />
      </div>
      <BasicNav />
    </div>
  );
}
