import "./scoreboard.css";

const scoreboardCard = ({ name, time, rank, avatar, isCurrent }: { name: string, time: string, rank: number, avatar: React.ReactNode, isCurrent?: boolean }) => {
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

  const effectiveIsCurrent = !!isCurrent && rank > 3; // keep left-accent for ranks > 3
  const isCurrentClass = !!isCurrent ? 'is-current' : '';

  return (
    <div className={`scoreboard-card rank-${rank} ${isCurrentClass} ${effectiveIsCurrent ? 'current-player' : ''}`}>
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
