import "./rankigcard.css";

const RankingCard = ({ name, time, rank, icon, avatar }: { name: string, time: string, rank: number, icon: React.ReactNode, avatar: React.ReactNode }) => (
    <div className="ranking-card">
        <div className="rank-number">{rank}</div>
        <div className="avatar-circle">{avatar}</div>
        <div className="player-name">{name}</div>
        <div className="trend-icon">{icon}</div>
        <div className="player-time">{time}</div>
    </div>
);

export default RankingCard;