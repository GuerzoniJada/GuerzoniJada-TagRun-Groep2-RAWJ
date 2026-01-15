import type { Route } from "./+types/games";
import "../styles/games.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Games - TagRun" },
    { name: "description", content: "Admin Games" },
  ];
}

export default function Games() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Games</h1>
        <p>Welkom op de games pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
