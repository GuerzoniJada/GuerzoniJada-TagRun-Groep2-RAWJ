import './LiveMatch.css';
import SmallButton from '~/components/Buttons/SmallButton/SmallButton';

const LiveMatch = ({ text, subtext }: { text: String; subtext: String }) => {
  return (
    <div className="live-match-container">
      <div className="header-container">
        <div className="Indication-point"></div>
        <div className="text-container">
          <h5>Live Spel</h5>
          <p className="subtext-livematch">
            {text} - {subtext} over
          </p>
        </div>
      </div>
      <SmallButton Text="Bekijken" />
    </div>
  );
};

export default LiveMatch;
