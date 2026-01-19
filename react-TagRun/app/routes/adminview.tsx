import type { Route } from "./+types/adminview";
import "../styles/adminview.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import BraceletsStatus from "../components/Card/BraceletsStatus/BraceletsStatus";
import LiveGameCard from "../components/Card/LiveGameCard/LiveGameCard";
import { Gamepad, Users, BarChart2, MapPin, Gamepad2 } from 'lucide-react';
import PlainPlayCard from "~/components/Card/PlainPlayCard/PlainPlayCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin View - TagRun" },
    { name: "description", content: "Admin View" },
  ];
}

export default function AdminView() {
  return (
    <div>
      <div className="adminview-container">
        <h3 className="adminview-title">Overzicht</h3>
        <div style={{ marginTop: '1.25rem' }} className="bracelets-status-card">
          <BraceletsStatus 
            count={7}
            lastUpdate="2m geleden"
            onManage={() => {}}
            image="/images/Background-pictures/3d-rendering-hand-holding-bracelet.jpg"
          />
        </div>
        <h5 className="section-title">Live Spel</h5>
        <div className="live-game-section">
          <LiveGameCard 
            teamScore="Blauw 14 - Rood 12"
            time="04:30"
            backgroundImage="/images/Background-pictures/Running-person.jpg"
            onView={() => {}}
          />
        </div>
        <h5 className="section-title">Overzicht</h5>
        <div className="cards-grid">
          <PlainPlayCard to="/admin/games" Icon={<Gamepad2 className="Icon" />} Color="Blue" Name="Spelvarianten" Subtext="6 varianten" />
          <PlainPlayCard to="/admin/management-users" Icon={<Users className="Icon" />} Color="Green" Name="Beheer" Subtext="8 geconnecteerd" />
          <PlainPlayCard to="/admin/scoreboard" Icon={<BarChart2 className="Icon" />} Color="Orange" Name="Scorebord" Subtext="Sessie bezig" />
          <PlainPlayCard to="/admin/checkpoints" Icon={<MapPin className="Icon" />} Color="Yellow" Name="Checkpoints" Subtext="3 gekoppeld" />
        </div>
      <BasicNav />
    </div>
    </div>
  );
}
