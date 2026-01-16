import { MapPin, Lightbulb } from 'lucide-react';
import './CheckpointCard.css';

type CheckpointCardProps = {
  title: string;
  status?: string;
  statusVariant?: 'connected' | 'disconnected' | 'warning';
  Icon?: React.ReactNode;
  actionIcon?: React.ReactNode;
  onAction?: () => void;
};

const CheckpointCard = ({
  title,
  status = 'Verbonden',
  statusVariant = 'connected',
  Icon,
  actionIcon,
  onAction,
}: CheckpointCardProps) => {
  const LeftIcon = Icon ?? <MapPin className="cp-icon" />;
  const RightIcon = actionIcon ?? <Lightbulb className="action-icon" />;

  return (
    <div className="checkpoint-card">
      <div className="checkpoint-content">
        <div className="icon-wrapper">{LeftIcon}</div>
        <div className="text-wrapper">
          <h5>{title}</h5>
        </div>
      </div>

      <div className="checkpoint-actions">
        <span className={`status-pill ${statusVariant}`}>{status}</span>
        <button className="action-btn" onClick={onAction} aria-label="actie">
          {RightIcon}
        </button>
      </div>
    </div>
  );
};

export default CheckpointCard;
