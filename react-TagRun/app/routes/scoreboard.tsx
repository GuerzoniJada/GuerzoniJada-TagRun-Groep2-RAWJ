import type { Route } from "./+types/scoreboard";
import { Link } from "react-router";
import "../styles/scoreboard.css";

import LiverunCard from "~/components/Card/LiverunCard/liverun";
import avatar1 from "../images/avatars/avatar1-EmmaW.jpg";
import ScoreboardCard from "~/components/Card/Scoreboardcard/scoreboard";   

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Scoreboard - TagRun" },
    { name: "description", content: "TagRun Scoreboard" },
  ];
}

export default function Scoreboard() {
  return (
    <div className="scoreboard-container">
      <LiverunCard name="Emma W." time="12:34.000" checkpoints="4/5 checkpoints" avatar={<img src={avatar1} alt="Emma W."  className="Avatar"/>} />
      <ScoreboardCard name="Emma W." time="12:34.000" rank={1} avatar={<img src={avatar1} alt="Emma W."  className="Avatar"/>} />
    </div>
  );
}
