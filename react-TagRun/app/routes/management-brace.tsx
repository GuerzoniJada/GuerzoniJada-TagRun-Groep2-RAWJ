import type { Route } from "./+types/management-brace";
import "../styles/management-brace.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import NavLine from '~/components/navbars/navLine/navLine';
import ResetButton from '~/components/Buttons/ResetButton/ResetButton';
import BandCard from "~/components/Card/BandCard/BandCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Management Brace - TagRun" },
    { name: "description", content: "Admin Management Brace" },
  ];
}

export default function ManagementBrace() {
  return (
    <div>
      <div className="scroll-container">
      <h3 className="title-page">Beheer</h3>
      <NavLine />
      <div className="rest-title-bar">
        <h5 className="Mid-Title">Spelers beheren</h5>
        <ResetButton />
      </div>
      <div className="bands-container">
        <BandCard BandjeID="1" User="Jordy B" />
        <BandCard BandjeID="2" User="Tim V" />
        <BandCard BandjeID="3" User="Emma W" />
        <BandCard BandjeID="4" User="Sophie B" />
        <BandCard BandjeID="5" User="Jan K" />
        <BandCard BandjeID="6" User="Noah S" />
        <BandCard BandjeID="7" User="Jude E" />
        <BandCard BandjeID="8" User="Harry B" />
      </div>
      </div>
      <BasicNav />
    </div>
  );
}
