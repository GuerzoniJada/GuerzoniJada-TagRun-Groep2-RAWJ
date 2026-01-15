import "./scoreboard.css";

const scoreboardCard = ({ name, time, rank, avatar }: { name: string, time: string, rank: number, avatar: React.ReactNode }) => (
    <div className="scoreboard-card">
        <div className="avatar-container">
            <div className="avatar-wrapper">{avatar}</div>
            <div className="rank-badge">#{rank}</div>
        </div>
        <div className="player-name">{name}</div>
        <div className="player-time">{time}</div>
    </div>
);

export default scoreboardCard;
