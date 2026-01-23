import './PastCardRun.css';
import { ChevronRight } from 'lucide-react';
import React, { useState } from 'react';
import { Timer } from 'lucide-react';
import '../PersonalCardRun/PersonalCardRun.css';

interface PastRunCardProps {
  Date: string;
  Time: string;
  ChecpointAmount: number;
  bestClassName?: string;
  Text?: string;
  TotalTime?: string;
  TypeRunName?: string;
  TimeChechpoint1?: string;
  TimeChechpoint2?: string;
  TimeChechpoint3?: string;
  TimeChechpoint4?: string;
  TimeChechpoint5?: string;
  TimeChechpoint6?: string;
}

const PastRunCard = ({ Date, Time, ChecpointAmount, bestClassName, Text, TotalTime, TypeRunName, TimeChechpoint1, TimeChechpoint2, TimeChechpoint3, TimeChechpoint4, TimeChechpoint5, TimeChechpoint6 }: PastRunCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const checkpointTimes = [TimeChechpoint1, TimeChechpoint2, TimeChechpoint3, TimeChechpoint4, TimeChechpoint5, TimeChechpoint6 || '-'];
  const checkpointsToShow = ChecpointAmount - 1; // aantal transities tussen checkpoints

  return (
    <div
      className={`past-run-card-container${expanded ? ' expanded' : ''}`}
      onClick={() => {
        console.log('Kaart geklikt, expanded:', !expanded);
        setExpanded((e) => !e);
      }}
      style={{ userSelect: 'none', cursor: 'pointer' }}
    >
      <div className="past-run-card-header">
        <div className="all-text">
          {!expanded && (
            <>
              <div className="Card-header">
                <h5>{Date}</h5>
                {bestClassName && (
                  <div className={`Best-Badge ${bestClassName}`}>
                    <h6 className="Best-Badge-Tekst">Beste</h6>
                  </div>
                )}
              </div>
              <div className="card-subtext-container">
                <h6 className="card-subtext">
                  {Time} - {TypeRunName}
                </h6>
                {/* <div className="BreakPoint"></div>
                <h6 className="card-subtext">{TypeRunName}</h6> */}
              </div>
            </>
          )}
        </div>
        {!expanded && <ChevronRight className={`arrow-right${expanded ? ' rotated' : ''}`} />}
      </div>

      {expanded && (
        <div className="past-run-details" style={{ position: 'relative' }}>
          <div className="personal-card-container past-personal-style">
            <div className="Card-info" style={{ position: 'relative' }}>
              <ChevronRight className={`arrow-right${expanded ? ' rotated' : ''}`} style={{ position: 'absolute', top: '50%', transform: expanded ? 'translateY(-50%) rotate(90deg)' : 'translateY(-50%)', right: '1rem', cursor: 'pointer' }} />
              <div className="card-info-text">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <h3 className="card-total-time">{TotalTime}</h3>
                  {bestClassName && (
                    <div className={`Best-Badge ${bestClassName}`}>
                      <h6 className="Best-Badge-Tekst">Beste</h6>
                    </div>
                  )}
                </div>
                <div className="card-info-details">
                  <p className="card-totaltime-text">{TypeRunName} -&nbsp; </p>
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
        </div>
      )}
    </div>
  );
};

export default PastRunCard;
