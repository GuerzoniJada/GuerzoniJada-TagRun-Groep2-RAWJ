import './LiveMatch.css';
import SmallButton from '~/components/Buttons/SmallButton/SmallButton';

const LiveMatch = ({ text, subtext }: { text: String; subtext: String }) => {
  return (
    <div className="live-match-container">
      <div className="header-container">
        <div className="Indication-point"></div>
        <div className='text-container'>
          <h5>{text}</h5>
          <p className="subtext-livematch">{subtext}</p>
        </div>
      </div>
      <SmallButton Text="Bekijken" />
    </div>
  );
};

export default LiveMatch;
