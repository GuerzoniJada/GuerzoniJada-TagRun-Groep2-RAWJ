import type { Route } from "./+types/management-users";
import "../styles/management-users.css";
import BasicNav from "../components/navbars/navbar/BasicNav";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Management Users - TagRun" },
    { name: "description", content: "Admin Management Users" },
  ];
}

export default function ManagementUsers() {
  return (
    <div>
      <div style={{ padding: "2rem", paddingBottom: "5rem" }}>
        <h1>Management Users</h1>
        <p>Welkom op de management users pagina!</p>
      </div>
      <BasicNav />
    </div>
  );
}
