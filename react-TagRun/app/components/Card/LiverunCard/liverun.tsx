import './liverun.css';

const LiverunCard = ({ name, time, checkpoints, avatar }: { name: String; time: String; checkpoints: String; avatar: React.ReactNode }) => {
  // Parse checkpoints string (e.g., "4/5" -> 4 done, 5 total)
  const parts = checkpoints.toString().split('/');
  const currentCheckpoint = parseInt(parts[0], 10) || 0;
  const totalCheckpoints = parseInt(parts[1], 10) || 5;

  // First "checkpoint" is the start button; exclude it from progress but keep the total count
  const adjustedCurrent = Math.min(Math.max(currentCheckpoint - 1, 0), totalCheckpoints);
  const checkpointsLabel = `${adjustedCurrent}/${totalCheckpoints}`;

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
              <p>{checkpointsLabel} Checkpoints</p>
            </div>
          </div>
        </div>
        <div className="runtime">
          <h4>{time}</h4>
        </div>
      </div>
      <div className="progress-bars">
        {Array.from({ length: totalCheckpoints || totalCheckpoints }).map((_, index) => (
          <div key={index} className={`progress-bar ${index < adjustedCurrent ? 'filled' : ''}`}></div>
        ))}
      </div>
    </div>
  );
};

export default LiverunCard;
