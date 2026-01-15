import type { Route } from "./+types/checkpoints";
import "../styles/checkpoints.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Checkpoints - TagRun" },
    { name: "description", content: "Admin Checkpoints" },
  ];
}

export default function Checkpoints() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Checkpoints</h1>
        <p>Welkom op de checkpoints pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
