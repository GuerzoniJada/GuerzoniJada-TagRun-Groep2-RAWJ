import './LiveMatch.css';
import SmallButton from '~/components/Buttons/SmallButton/SmallButton';

type LiveMatchProps = {
  text?: string;
  subtext?: string;
  isActive?: boolean;
  onViewClick?: () => void;
};

const LiveMatch = ({ text, subtext, isActive = false, onViewClick }: LiveMatchProps) => {
  const label = isActive ? `${text ?? ''} - ${subtext ?? ''} over` : 'Geen match bezig';
  return (
    <div className="live-match-container">
      <div className="header-container">
        <div className="Indication-point"></div>
        <div className="text-container">
          <h5>Live Spel</h5>
          <p className="subtext-livematch">{label}</p>
        </div>
      </div>
      <button onClick={onViewClick} >
        <SmallButton Text="Bekijken" />
      </button>
    </div>
  );
};

export default LiveMatch;
