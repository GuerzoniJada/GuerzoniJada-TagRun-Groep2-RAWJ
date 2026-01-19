import type { Route } from "./+types/management-users-edit";
import "../../styles/management-users-edit.css";
import { ArrowLeft, Camera } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { useState } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Speler bewerken - TagRun" },
    { name: "description", content: "Edit User" },
  ];
}

export default function ManagementUsersEdit() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const userName = searchParams.get("name") || "";

  // Temporary user data - in de toekomst kan dit van een API komen
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState("Emma.walter@gmail.com");
  
  const handleSave = () => {
    // Hier komt later de save functionaliteit
    console.log("Saving user:", { name, email });
    navigate("/admin/management-users");
  };

  const handleDelete = () => {
    // Hier komt later de delete functionaliteit
    if (confirm("Weet je zeker dat je deze speler wilt verwijderen?")) {
      console.log("Deleting user:", name);
      navigate("/admin/management-users");
    }
  };

  return (
    <div className="edit-user-container">
      <div className="edit-user-header">
        <button onClick={() => navigate("/admin/management-users")} className="back-button">
          <ArrowLeft size={24} />
        </button>
        <h3 className="edit-user-title">Speler bewerken</h3>
      </div>

      <div className="edit-user-content">
        <div className="avatar-section">
          <div className="avatar-wrapper">
            <img 
              src="/images/avatars/avatar1-EmmaW.jpg" 
              alt="User Avatar" 
              className="edit-avatar"
            />
            <div className="avatar-edit-icon">
              <Camera size={16} />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-group">
            <label className="form-label">Naam</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
              />
              <button className="edit-icon-button" aria-label="Edit name">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                </svg>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="input-wrapper">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
              />
              <button className="edit-icon-button" aria-label="Edit email">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="button-section">
          <button onClick={handleDelete} className="delete-button">
            Verwijderen
          </button>
          <button onClick={handleSave} className="save-button">
            Opslaan
          </button>
        </div>
      </div>
    </div>
  );
}
