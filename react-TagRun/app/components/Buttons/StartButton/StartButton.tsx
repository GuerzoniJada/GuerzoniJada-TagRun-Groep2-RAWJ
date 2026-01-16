import "./StartButton.css";
import { Play } from "lucide-react";


const StartButton = () => {
    return (
      <div className="start-button-container">
        <Play className="icon-button" />
        <h3 className="text-button">Start</h3>
      </div>
    );
}   
export default StartButton;