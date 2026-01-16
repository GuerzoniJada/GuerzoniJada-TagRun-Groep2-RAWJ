import type { Route } from "./+types/checkpoints";
import "../styles/checkpoints.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import CheckpointCard from "~/components/Card/CheckpointCard/CheckpointCard";
import { Info } from 'lucide-react';

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Checkpoints - TagRun" },
    { name: "description", content: "Admin Checkpoints" },
  ];
}

export default function Checkpoints() {
  return (
    <div>
      <div className="checkpoints-container">
        <div className="page-header">
          <h3 className="page-title">Checkpoints</h3>
          <button className="info-btn" aria-label="informatie">
            <Info />
          </button>
        </div>
        <div className="checkpoints-cards">
          <CheckpointCard title="Checkpoint 1" />
          <CheckpointCard title="Checkpoint 2" status="Niet verbonden" statusVariant="disconnected" />
          <CheckpointCard title="Checkpoint 3" status="Verbonden" statusVariant="connected" />
          <CheckpointCard title="Checkpoint 4" status="Niet verbonden" statusVariant="disconnected" />
          <CheckpointCard title="Checkpoint 5" status="Verbonden" statusVariant="connected" />
        </div>
      </div>
      <BasicNav />
    </div>
  );
}
