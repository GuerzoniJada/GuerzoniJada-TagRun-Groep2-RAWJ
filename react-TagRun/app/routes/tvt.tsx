import type { Route } from "./+types/tvt";
import "../styles/tvt.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "TvT - TagRun" },
    { name: "description", content: "Admin TvT" },
  ];
}

export default function TvT() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>TvT (Team vs Team)</h1>
        <p>Welkom op de TvT pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
