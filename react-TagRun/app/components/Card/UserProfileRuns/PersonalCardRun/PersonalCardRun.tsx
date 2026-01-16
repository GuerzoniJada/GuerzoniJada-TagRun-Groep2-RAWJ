import LiveIndicationCard from "../../LiveIndicationCard/LiveIndicationCard";
import {Timer} from "lucide-react";
import "./PersonalCardRun.css"

const PersonalCardRun = ({ Text, TotalTime, Date, TimeChechpoint1, TimeChechpoint2, TimeChechpoint3, TimeChechpoint4, TimeChechpoint5 }: { Text: String; TotalTime: String; Date: String; TimeChechpoint1: string; TimeChechpoint2: string; TimeChechpoint3: string; TimeChechpoint4: string; TimeChechpoint5: string }) => {
  return (
    <div className="personal-card-container">
      <div className="card-header">
        <LiveIndicationCard />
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
  );
};   

export default PersonalCardRun;