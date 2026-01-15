import type { Route } from "./+types/adminview";
import "../styles/adminview.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Admin View - TagRun" },
    { name: "description", content: "Admin View" },
  ];
}

export default function AdminView() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Admin View</h1>
        <p>Welkom op de admin view pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
