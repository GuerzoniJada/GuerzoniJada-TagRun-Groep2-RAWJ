import type { Route } from "./+types/management-users";
import "../styles/management-users.css";
import BasicNav from "../components/navbars/navbar/BasicNav";
import NavLine from "~/components/navbars/navLine/navLine";
import ResetButton from "~/components/Buttons/ResetButton/ResetButton";
import BaseCard from "~/components/Card/UserCard/UserCard";
import { useEffect, useState } from "react";

type ActiveUser = {
  userid: number;
  email: string;
  sign_up_date: string;
  bracelet_id: string;
  name: string;
  avatar_path: string;
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Management Users - TagRun" },
    { name: "description", content: "Admin Management Users" },
  ];
}

export default function ManagementUsers() {
  const [users, setUsers] = useState<ActiveUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        // Via Vite dev proxy to avoid CORS during local dev
        const res = await fetch("/api/active_users");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setUsers(json.active_users || []);
      } catch (e: any) {
        setError(e.message || "Failed to fetch users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div>
      <div className="Scroll-container">
        <h3 className="title-page">Beheer</h3>
        <NavLine />
        <div className="rest-title-bar">
          <h5 className="Mid-Title">Spelers beheren</h5>
          <ResetButton />
        </div>
        <div className="users-container">
          {loading && <p>Loading users…</p>}
          {error && <p className="error">{error}</p>}
          {!loading && !error && users.length === 0 && <p>Geen actieve gebruikers gevonden.</p>}
          {!loading && !error && users.map((u) => (
            <BaseCard
              key={u.userid}
              Name={u.name}
              Band={String(u.bracelet_id)}
              IconAvatar={<img src={u.avatar_path} alt={u.name} className="Avatar" />}
            />
          ))}
        </div>
      </div>
      <BasicNav />
    </div>
  );
}
