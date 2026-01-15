import type { Route } from "./+types/adminscoreboard";
import "../styles/adminscoreboard.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin Scoreboard - TagRun" },
    { name: "description", content: "Admin Scoreboard" },
  ];
}

export default function AdminScoreboard() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Admin Scoreboard</h1>
        <p>Welkom op de admin scoreboard pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
