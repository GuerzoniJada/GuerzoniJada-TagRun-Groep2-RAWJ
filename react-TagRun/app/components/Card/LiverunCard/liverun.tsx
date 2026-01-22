import './liverun.css';

const LiverunCard = ({ name, time, checkpoints, avatar }: { name: String; time: String; checkpoints: String; avatar: React.ReactNode }) => {
  // Parse checkpoints string (e.g., "4/5" -> 4 done, 5 total)
  const parts = checkpoints.toString().split('/');
  const currentCheckpoint = parseInt(parts[0], 10) || 0;
  const totalCheckpoints = parseInt(parts[1], 10) || 5;

  return (
    <div className="liverun-card">
      <div className="liverun-header">
        <div className="runprofile">
          <div className="runnerimg">{avatar}</div>
          <div className="runnerinfo">
            <div className="runname">
              <h5>{name}</h5>
            </div>
            <div className="checkpoints">
              <p>{checkpoints} Checkpoints</p>
            </div>
          </div>
        </div>
        <div className="runtime">
          <h4>{time}</h4>
        </div>
      </div>
      <div className="progress-bars">
        {Array.from({ length: totalCheckpoints }).map((_, index) => (
          <div key={index} className={`progress-bar ${index < currentCheckpoint ? 'filled' : ''}`}></div>
        ))}
      </div>
    </div>
  );
};

export default LiverunCard;
