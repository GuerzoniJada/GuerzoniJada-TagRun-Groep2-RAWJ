import type { Route } from "./+types/scoreboard";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import "../styles/scoreboard.css";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

import LiverunCard from "~/components/Card/LiverunCard/liverun";
import ScoreboardCard from "~/components/Card/Scoreboardcard/scoreboard";  
import RankingCard from "~/components/Card/RankingCard/rankingcard";


export function meta({}: Route.MetaArgs) {
  return [
    { title: "Scoreboard - TagRun" },
    { name: "description", content: "TagRun Scoreboard" },
  ];
}

export default function Scoreboard() {
  const [activeTab, setActiveTab] = useState("sessie");
  const [animationDirection, setAnimationDirection] = useState("left");
  const tabOrder = ["sessie", "allertijden", "teams"];

  useEffect(() => {
    const currentIndex = tabOrder.indexOf(activeTab);
    const previousTab = activeTab;
    
    return () => {
      const newIndex = tabOrder.indexOf(activeTab);
      if (newIndex > currentIndex) {
        setAnimationDirection("left");
      } else {
        setAnimationDirection("right");
      }
    };
  }, [activeTab]);

  console.log("Current activeTab:", activeTab);

  const handleTabClick = (tab: string) => {
    const currentIndex = tabOrder.indexOf(activeTab);
    const newIndex = tabOrder.indexOf(tab);
    
    if (newIndex > currentIndex) {
      setAnimationDirection("left");
    } else {
      setAnimationDirection("right");
    }
    
    setActiveTab(tab);
  };

  return (
    <div className="scoreboard-container">
      <LiverunCard 
        name="Jan K." 
        time="05:34.023" 
        checkpoints="4/5 checkpoints" 
        avatar={<img src="../images/avatars/avatar7-JordyB.jpg" alt="Jan K." className="Avatar"/>} 
      />
      
      <div className="scoreboard-content">
        <div className="tabs-header">
          <h3 className="section-title">Ranglijst</h3>
          <div className="tabs">
            <button 
              className={activeTab === "sessie" ? "tab active" : "tab"}
              onClick={() => handleTabClick("sessie")}
            >
              Sessie
            </button>
            <button 
              className={activeTab === "allertijden" ? "tab active" : "tab"}
              onClick={() => handleTabClick("allertijden")}
            >
              Allertijden
            </button>
            <button 
              className={activeTab === "teams" ? "tab active" : "tab"}
              onClick={() => handleTabClick("teams")}
            >
              Teams
            </button>
          </div>
        </div>

        {activeTab === "sessie" && (
          <>
            <div className="top-three-ranks" style={{ animation: animationDirection === "left" ? "slideIn 0.4s ease-out" : "slideInRight 0.4s ease-out" }}>
              <ScoreboardCard 
                name="John Doe" 
                time="12:45.032" 
                rank={1} 
                avatar={<img src="../images/avatars/avatar5-JohnDoe.jpg" alt="John Doe" className="Avatar"/>} 
              />
              <ScoreboardCard 
                name="Sarah V." 
                time="12:48.110" 
                rank={2} 
                avatar={<img src="../images/avatars/avatar9-JudeE.jpg" alt="Sarah V." className="Avatar"/>} 
              />
              <ScoreboardCard 
                name="Mike T." 
                time="13:01.442" 
                rank={3} 
                avatar={<img src="../images/avatars/avatar7-JordyB.jpg" alt="Mike T." className="Avatar"/>} 
              />
            </div>

            <div className="other-ranks" style={{ animation: animationDirection === "left" ? "slideIn 0.4s ease-out" : "slideInRight 0.4s ease-out" }}>
              <h4 className="other-ranks-title">Overige ranks</h4>
              <div className="ranking-cards-container">
                <RankingCard 
                  name="Emma W." 
                  time="13:10.005" 
                  rank={4} 
                  icon={<TrendingUp />} 
                  avatar={<img src="../images/avatars/avatar1-EmmaW.jpg" alt="Emma W." className="Avatar"/>} 
                />
                <RankingCard 
                  name="Lucas B." 
                  time="13:15.220" 
                  rank={5} 
                  icon={<Minus className="trend-neutral" />} 
                  avatar={<img src="../images/avatars/avatar9-JudeE.jpg" alt="Lucas B." className="Avatar"/>} 
                />
                <RankingCard 
                  name="Noah S." 
                  time="--:--.---" 
                  rank={6} 
                  icon={<TrendingDown className="trend-down" />} 
                  avatar={<img src="../images/avatars/avatar3-NoahS.jpg" alt="Noah S." className="Avatar"/>} 
                />
              </div>
            </div>
          </>
        )}

        {activeTab === "allertijden" && (
          <>
            <div className="top-three-ranks" style={{ animation: animationDirection === "left" ? "slideIn 0.4s ease-out" : "slideInRight 0.4s ease-out" }}>
              <ScoreboardCard 
                name="John Doe" 
                time="12:45.032" 
                rank={1} 
                avatar={<img src="../images/avatars/avatar5-JohnDoe.jpg" alt="John Doe" className="Avatar"/>} 
              />
              <ScoreboardCard 
                name="Sarah V." 
                time="12:48.110" 
                rank={2} 
                avatar={<img src="../images/avatars/avatar9-JudeE.jpg" alt="Sarah V." className="Avatar"/>} 
              />
              <ScoreboardCard 
                name="Mike T." 
                time="13:01.442" 
                rank={3} 
                avatar={<img src="../images/avatars/avatar7-JordyB.jpg" alt="Mike T." className="Avatar"/>} 
              />
            </div>

            <div className="other-ranks" style={{ animation: animationDirection === "left" ? "slideIn 0.4s ease-out" : "slideInRight 0.4s ease-out" }}>
              <h4 className="other-ranks-title">Overige ranks</h4>
              <div className="ranking-cards-container">
                <RankingCard 
                  name="Emma W." 
                  time="13:10.005" 
                  rank={4} 
                  icon={<TrendingUp />} 
                  avatar={<img src="../images/avatars/avatar1-EmmaW.jpg" alt="Emma W." className="Avatar"/>} 
                />
                <RankingCard 
                  name="Lucas B." 
                  time="13:15.220" 
                  rank={5} 
                  icon={<Minus className="trend-neutral" />} 
                  avatar={<img src="../images/avatars/avatar9-JudeE.jpg" alt="Lucas B." className="Avatar"/>} 
                />
                <RankingCard 
                  name="Noah S." 
                  time="--:--.---" 
                  rank={6} 
                  icon={<TrendingDown className="trend-down" />} 
                  avatar={<img src="../images/avatars/avatar3-NoahS.jpg" alt="Noah S." className="Avatar"/>} 
                />
              </div>
            </div>
          </>
        )}

        {activeTab === "teams" && (
          <div className="teams-content" style={{ animation: animationDirection === "left" ? "slideIn 0.4s ease-out" : "slideInRight 0.4s ease-out" }}>
            <p>Teams content komt hier</p>
          </div>
        )}
      </div>
    </div>
  );
}
