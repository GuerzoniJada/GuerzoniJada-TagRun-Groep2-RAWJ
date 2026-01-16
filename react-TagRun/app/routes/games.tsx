import type { Route } from './+types/games';
import '../styles/games.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import LiveMatch from '~/components/Card/LiveMatch/LiveMatch';
import PlayCard from '~/components/Card/PlayCard/PlayCard';
import StartButton from '~/components/Buttons/StartButton/StartButton';
import { Users, Footprints, Dice5, MapPin, Timer, CirclePlus } from 'lucide-react';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Games - TagRun' }, { name: 'description', content: 'Admin Games' }];
}

export default function Games() {
  return (
    <div>
      <h3 className="big-text-header">Spelvormen</h3>
      <LiveMatch text={'Team vs Team'} subtext={'04:30'} />
      <h5 className="mid-text">Kies een speltype</h5>
      <div className='body-container'>
        <div className="Play-cards-div">
          <PlayCard Icon={<Users />} Color={'BlueRed'} Name="Team vs Team" Subtext="2 teams strijden tegen elkaar" />
          <PlayCard Icon={<Footprints />} Color={'Orange'} Name="Reverse Run" Subtext="Loop een parkour omgekeerd " />
          <PlayCard Icon={<Dice5 />} Color={'Purple'} Name="Custom Run" Subtext="Een parkour in een willekeurige volgorde" />
          <PlayCard Icon={<MapPin />} Color={'Yellow'} Name="Checkpoint Hunt" Subtext="Vind alle checkpoints" />
          <PlayCard Icon={<Timer />} Color={'Pink'} Name="Time Trial" Subtext="Verbeter je persoonlijke record" />
          <PlayCard Icon={<CirclePlus />} Color={'Grey'} Name="Maak je eigen parkour" Subtext="Pas de volgorde aan en kies je eigen naam." />
        </div>
        <StartButton />
      </div>
      <BasicNav />
    </div>
  );
}
