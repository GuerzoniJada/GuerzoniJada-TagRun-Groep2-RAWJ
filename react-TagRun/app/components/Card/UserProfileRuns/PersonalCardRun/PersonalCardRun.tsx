import LiveIndicationCard from '../../LiveIndicationCard/LiveIndicationCard';
import { Timer } from 'lucide-react';
import './PersonalCardRun.css';

const PersonalCardRun = ({ Text, TotalTime, Date, TimeChechpoint1, TimeChechpoint2, TimeChechpoint3, TimeChechpoint4, TimeChechpoint5, TimeChechpoint6, ChecpointAmount }: { Text: String; TotalTime: String; Date: String; TimeChechpoint1: string; TimeChechpoint2: string; TimeChechpoint3: string; TimeChechpoint4: string; TimeChechpoint5: string; TimeChechpoint6?: string; ChecpointAmount?: number }) => {
  const checkpointTimes = [TimeChechpoint1, TimeChechpoint2, TimeChechpoint3, TimeChechpoint4, TimeChechpoint5, TimeChechpoint6 || '-'];
  const actualCheckpointCount = ChecpointAmount || 5;
  const checkpointsToShow = actualCheckpointCount - 1; // aantal transities tussen checkpoints
  return (
    <div className="personal-card-container">
      <div className="card-header">
        <h4 className="Header-run">{Text}</h4>
      </div>
      <div className="Card-info">
        <div className="card-info-text">
          <h3 className="card-total-time">{TotalTime}</h3>
          <div className="card-info-details">
            <p className="card-totaltime-text">Totale Tijd -&nbsp; </p>
            <p className="card-info-details-date"> {Date}</p>
          </div>
        </div>
      </div>
      <div className="Checkpoint-info">
        <p className="Checpoints-title">Checkpoints</p>
        <div className="Checkpoints-All">
          {Array.from({ length: checkpointsToShow }).map((_, index) => {
            const startLabel = index === 0 ? 'Start' : `CP${index}`;
            const endLabel = index === checkpointsToShow - 1 ? 'Stop' : `CP${index + 1}`;

            return (
              <div key={index} className="Checkpoint-one">
                <div className="Checkpoint-inner">
                  <Timer className="Checkpoint-icon" />
                  <h5 className="checkpoint-numbers">{startLabel}</h5>
                  <h5 className="checkpoint-numbers">&#8594; </h5>
                  <h5 className="checkpoint-numbers">{endLabel}:</h5>
                  <h5 className="checkpoint-time">{checkpointTimes[index]}</h5>
                </div>
                {index < checkpointsToShow - 1 && <div className="vertical-line" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PersonalCardRun;
