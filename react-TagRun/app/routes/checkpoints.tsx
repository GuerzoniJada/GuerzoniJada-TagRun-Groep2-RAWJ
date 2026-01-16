import type { Route } from "./+types/checkpoints";
import "../styles/checkpoints.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import CheckpointCard from "~/components/Card/CheckpointCard/CheckpointCard";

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


      <CheckpointCard title="Checkpoint 1" />
      <CheckpointCard title="Checkpoint 2" status="Niet verbonden" statusVariant="disconnected" />
      <CheckpointCard title="Checkpoint 3" status="Verbonden" statusVariant="connected" />
      </div>
      <BasicNav />
    </div>
  );
}
