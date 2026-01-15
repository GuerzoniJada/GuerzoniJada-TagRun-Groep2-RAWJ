import "./liverun.css";

const LiverunCard = ({ name, time, checkpoints, avatar }: { name: String, time: String, checkpoints: String, avatar: React.ReactNode }) => (
  <div className="liverun-card">
    <div className="liverun-header">
      <div className="runprofile">
        <div className="runnerimg">{avatar}</div>
        <div className="runnerinfo">
          <div className="runname"><h5>{name}</h5></div>
          <div className="checkpoints"><p>{checkpoints}</p></div>
        </div>
      </div>
      <div className="runtime"><h4>{time}</h4></div>
    </div>
    <div className="progress-bars">
      <div className="progress-bar filled"></div>
      <div className="progress-bar filled"></div>
      <div className="progress-bar filled"></div>
      <div className="progress-bar filled"></div>
      <div className="progress-bar"></div>
    </div>
  </div>
);

export default LiverunCard; 