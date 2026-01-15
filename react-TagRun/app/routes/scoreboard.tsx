import type { Route } from "./+types/scoreboard";
import { Link } from "react-router";
import "../styles/scoreboard.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Scoreboard - TagRun" },
    { name: "description", content: "TagRun Scoreboard" },
  ];
}

export default function Scoreboard() {
  return (
    <div style={{ padding: "2rem" }}>
      <h1>Scoreboard</h1>
      <p>Welkom op de scoreboard pagina!</p>
      
      </div>
  );
}
