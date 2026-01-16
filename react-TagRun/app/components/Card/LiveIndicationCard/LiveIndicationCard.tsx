import "./LiveIndicationCard.css";
import { Radio } from "lucide-react";

const LiveIndicationCard = () => {
    return (
      <div className="live-container">
        <Radio className="live-icon" />
        <p className="live-text">Live</p>
      </div>
    );
}

export default LiveIndicationCard;