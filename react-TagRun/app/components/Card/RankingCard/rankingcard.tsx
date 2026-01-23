import "./rankigcard.css";

const RankingCard = ({ name, time, rank, icon, avatar, isCurrent, trend }: { name: string, time: string, rank: number, icon: React.ReactNode, avatar: React.ReactNode, isCurrent?: boolean, trend?: 'up' | 'down' | 'neutral' }) => {
    const trendClass = trend === 'down' ? 'move-down' : trend === 'up' ? 'move-up' : '';
    return (
        <div className={`ranking-card ${isCurrent ? 'current-player' : ''} ${trendClass}`}>
            <div className="rank-number">{rank}</div>
            <div className="avatar-circle">{avatar}</div>
            <div className="player-name">{name}</div>
            <div className="trend-icon">{icon}</div>
            <div className="player-time">{time}</div>
        </div>
    );
};

export default RankingCard;