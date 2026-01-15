import type { Route } from "./+types/management-brace";
import "../styles/management-brace.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Management Brace - TagRun" },
    { name: "description", content: "Admin Management Brace" },
  ];
}

export default function ManagementBrace() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Management Brace</h1>
        <p>Welkom op de management brace pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
