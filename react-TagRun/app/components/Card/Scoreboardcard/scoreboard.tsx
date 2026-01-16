import "./scoreboard.css";

const scoreboardCard = ({ name, time, rank, avatar }: { name: string, time: string, rank: number, avatar: React.ReactNode }) => {
  const getBadgeClass = () => {
    switch(rank) {
      case 1:
        return "rank-badge badge-gold";
      case 2:
        return "rank-badge badge-silver";
      case 3:
        return "rank-badge badge-bronze";
      default:
        return "rank-badge";
    }
  };

  const getAvatarBorderColor = () => {
    switch(rank) {
      case 1:
        return "#FFD700";
      case 2:
        return "#C0C0C0";
      case 3:
        return "#CD7F32";
      default:
        return "#EAB307";
    }
  };

  return (
    <div className="scoreboard-card">
        <div className="avatar-container">
            <div className="avatar-wrapper" style={{ borderColor: getAvatarBorderColor() }}>{avatar}</div>
            <div className={getBadgeClass()}>#{rank}</div>
        </div>
        <div className="player-name">{name}</div>
        <div className="player-time">{time}</div>
    </div>
  );
};

export default scoreboardCard;
