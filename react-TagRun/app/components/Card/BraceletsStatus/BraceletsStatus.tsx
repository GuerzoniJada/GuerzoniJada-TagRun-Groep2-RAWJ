import './BraceletsStatus.css';
import SmallButton from '~/components/Buttons/SmallButton/SmallButton';

interface BraceletsStatusProps {
  count: number;
  lastUpdate: string;
  onManage: () => void;
  image?: string;
}

const BraceletsStatus = ({ count, lastUpdate, onManage, image }: BraceletsStatusProps) => {
  return (
    <div className="bracelets-status-container">
      <div className="left-section">
        <div className="header-container">
          <div className="status-indication">
            <div className="Indication-point" aria-hidden="true"></div>
            <div className='text-container'>
              <h5>{count} Bandjes geconnecteerd</h5>
              <p className="subtext-bracelets">Laatste update: {lastUpdate}</p>
            </div>
          </div>
        </div>

        <SmallButton Text="Beheer" onClick={onManage} />
      </div>

      {image && (
        <div className="image-container">
          <img src={image} alt="Bandje" className="bracelet-image" />
        </div>
      )}
    </div>
  );
};

export default BraceletsStatus;