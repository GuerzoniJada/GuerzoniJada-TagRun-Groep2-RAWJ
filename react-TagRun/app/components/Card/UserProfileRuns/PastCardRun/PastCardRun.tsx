import './PastCardRun.css';
import { ChevronRight } from 'lucide-react';
import React, { useState } from 'react';
import {Timer} from "lucide-react";
import "../PersonalCardRun/PersonalCardRun.css"

interface PastRunCardProps {
  Date: string;
  Time: string;
  ChecpointAmount: number;
  bestClassName?: string;
  Text?: string;
  TotalTime?: string;
  TimeChechpoint1?: string;
  TimeChechpoint2?: string;
  TimeChechpoint3?: string;
  TimeChechpoint4?: string;
  TimeChechpoint5?: string;
}

const PastRunCard = ({ Date, Time, ChecpointAmount, bestClassName, Text, TotalTime, TimeChechpoint1, TimeChechpoint2, TimeChechpoint3, TimeChechpoint4, TimeChechpoint5 }: PastRunCardProps) => {
  const [expanded, setExpanded] = useState(false);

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
          <div className="Card-header">
            <h5>{Date}</h5>
            {bestClassName && (
              <div className={`Best-Badge ${bestClassName}`}>
                <h6 className="Best-Badge-Tekst">Beste</h6>
              </div>
            )}
          </div>
          <div className="card-subtext-container">
            <h6 className="card-subtext">{Time}</h6>
            <div className="BreakPoint"></div>
            <h6 className="card-subtext">{ChecpointAmount} Checkpoints</h6>
          </div>
        </div>
        <ChevronRight className={`arrow-right${expanded ? ' rotated' : ''}`} />
      </div>

      {expanded && (
        <div className="past-run-details">
          <div className="personal-card-container past-personal-style">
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
                <div className="Checkpoint-one">
                  <div className="Checkpoint-inner">
                    <Timer className="Checkpoint-icon" />
                    <h5 className="checkpoint-numbers">CP1</h5>
                    <h5 className="checkpoint-numbers">&#8594; </h5>
                    <h5 className="checkpoint-numbers">CP2:</h5>
                    <h5 className="checkpoint-time">{TimeChechpoint1}</h5>
                  </div>
                  <div className="vertical-line" />
                </div>
                <div className="Checkpoint-one">
                  <div className="Checkpoint-inner">
                    <Timer className="Checkpoint-icon" />
                    <h5 className="checkpoint-numbers">CP2</h5>
                    <h5 className="checkpoint-numbers">&#8594; </h5>
                    <h5 className="checkpoint-numbers">CP3:</h5>
                    <h5 className="checkpoint-time">{TimeChechpoint2}</h5>
                  </div>
                  <div className="vertical-line" />
                </div>
                <div className="Checkpoint-one">
                  <div className="Checkpoint-inner">
                    <Timer className="Checkpoint-icon" />
                    <h5 className="checkpoint-numbers">CP3</h5>
                    <h5 className="checkpoint-numbers">&#8594; </h5>
                    <h5 className="checkpoint-numbers">CP4:</h5>
                    <h5 className="checkpoint-time">{TimeChechpoint3}</h5>
                  </div>
                  <div className="vertical-line" />
                </div>
                <div className="Checkpoint-one">
                  <div className="Checkpoint-inner">
                    <Timer className="Checkpoint-icon" />
                    <h5 className="checkpoint-numbers">CP4</h5>
                    <h5 className="checkpoint-numbers">&#8594; </h5>
                    <h5 className="checkpoint-numbers">CP5:</h5>
                    <h5 className="checkpoint-time">{TimeChechpoint4}</h5>
                  </div>
                  <div className="vertical-line" />
                </div>
                <div className="Checkpoint-one">
                  <div className="Checkpoint-inner">
                    <Timer className="Checkpoint-icon" />
                    <h5 className="checkpoint-numbers">CP5</h5>
                    <h5 className="checkpoint-numbers">&#8594; </h5>
                    <h5 className="checkpoint-numbers">Stop:</h5>
                    <h5 className="checkpoint-time">{TimeChechpoint5}</h5>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PastRunCard;
