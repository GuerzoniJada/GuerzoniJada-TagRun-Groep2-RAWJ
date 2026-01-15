import type { Route } from "./+types/profile";
import { Link } from "react-router";
import "../styles/profile.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Profile - TagRun" },
    { name: "description", content: "TagRun Profile" },
  ];
}

export default function Profile() {
  return (
    <div style={{ padding: "2rem" }}>
      <h1>Profile</h1>
      <p>Welkom op je profiel pagina!</p>
      
    </div>
  );
}
