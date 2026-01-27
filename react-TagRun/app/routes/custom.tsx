import type { Route } from "./+types/custom";
import "../styles/custom.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import "../components/navbars/navbar/BasicNav.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Custom - TagRun" },
    { name: "description", content: "Admin Custom" },
  ];
}

export default function Custom() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Custom</h1>
        <p>Welkom op de custom pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
