import type { Route } from "./+types/management-users-edit";
import "../../styles/management-users-edit.css";
import { ArrowLeft, Camera } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { useState, useEffect } from "react";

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

  // user data (fetched)
  const [userid, setUserId] = useState<number | null>(null);
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<string>("/images/avatars/avatar1-EmmaW.jpg");
  const [braceletId, setBraceletId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!userName) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("http://172.30.248.104:8000/active_users");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const users = json.active_users || [];
        const decoded = decodeURIComponent(userName).toLowerCase();
        const found = users.find((u: any) => (u.name || "").toLowerCase() === decoded);
        if (found) {
          setUserId(found.userid);
          setName(found.name || decoded);
          setEmail(found.email || "");
          setAvatar(found.avatar_path );
          setBraceletId(found.bracelet_id || null);
        } else {
          setError("Gebruiker niet gevonden in actieve sessie.");
        }
      } catch (e: any) {
        setError(e.message || "Fout bij ophalen gebruiker");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userName]);
  
  const handleSave = () => {
    // Hier komt later de save functionaliteit
    console.log("Saving user:", { userid, name, email, avatar });
    // Example: PUT to backend /users/{userid}
    if (userid) {
      fetch(`http://172.30.248.104:8000/users/${userid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, avatar_path: avatar, bracelet_id: braceletId }),
      })
        .then(async (res) => {
          if (!res.ok) {
            const txt = await res.text();
            throw new Error(`HTTP ${res.status} ${txt}`);
          }
          // succes - navigeer terug
          navigate("/admin/management-users");
        })
        .catch((err) => {
          console.error('Fout bij opslaan gebruiker:', err);
          alert('Fout bij opslaan gebruiker: ' + (err.message || err));
        });
    } else {
      navigate("/admin/management-users");
    }
  };

  const [showConfirm, setShowConfirm] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleDelete = () => {
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    setShowConfirm(false);
    try {
      if (braceletId) {
        const res = await fetch(`http://172.30.248.104:8000/bracelets/${braceletId}`, { method: "PUT" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        console.warn("No bracelet id for user, skipping session removal");
      }

      // Toon success modal
      setShowSuccess(true);
      
      // Na 2 seconden navigeren naar gebruikerslijst
      setTimeout(() => {
        navigate("/admin/management-users");
      }, 2000);
      
    } catch (e: any) {
      alert("Fout bij het verwijderen uit sessie: " + (e.message || e));
    }
  };

  const availableAvatars = [
    '/images/avatars/avatar-1.jpg',
    '/images/avatars/avatar-2.jpg',
    '/images/avatars/avatar-3.jpg',
    '/images/avatars/avatar-4.jpg',
    '/images/avatars/avatar-5.jpg',
    '/images/avatars/avatar-6.jpg',
    '/images/avatars/avatar-7.jpg',
    '/images/avatars/avatar-8.jpg',
    '/images/avatars/avatar-9.jpg',
    '/images/avatars/avatar-10.jpg',
    '/images/avatars/avatar-11.jpg',
    '/images/avatars/avatar-12.jpg',
    '/images/avatars/avatar-13.jpg',
    '/images/avatars/avatar-14.jpg',
    '/images/avatars/avatar-15.jpg',
    '/images/avatars/avatar-16.jpg',
    '/images/avatars/avatar-17.jpg',
    '/images/avatars/avatar-18.jpg',
    '/images/avatars/avatar-19.jpg',
    '/images/avatars/avatar-20.jpg',
    '/images/avatars/avatar-21.jpg',
    '/images/avatars/avatar-22.jpg',
    '/images/avatars/avatar-23.jpg',
    '/images/avatars/avatar-24.jpg',
    '/images/avatars/avatar-25.jpg',
    '/images/avatars/avatar-26.jpg',
    '/images/avatars/avatar-27.jpg',
    '/images/avatars/avatar-28.jpg',
    '/images/avatars/avatar-29.jpg',
    '/images/avatars/avatar-30.jpg',
    '/images/avatars/avatar-31.jpg',
  ];

  const openAvatarPicker = () => {
    if (!userid) {
      alert('Geen gebruiker geselecteerd om avatar te wijzigen.');
      return;
    }
    setShowAvatarPicker(true);
  };

  const pickAvatar = async (path: string) => {
    if (!userid) return;
    try {
      // Update on server
      const res = await fetch(`http://172.30.248.104:8000/users/${userid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, avatar_path: path }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // update local state
      setAvatar(path);
      setShowAvatarPicker(false);
    } catch (e: any) {
      alert('Fout bij updaten avatar: ' + (e.message || e));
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
          <div className="avatar-wrapper-edit">
            {loading ? (
              <div className="edit-avatar loading" />
            ) : (
              <img
                src={avatar}
                alt="User Avatar"
                className="edit-avatar"
                onClick={openAvatarPicker}
                role="button"
                tabIndex={0}
                onKeyDown={(e: any) => {
                  if (e.key === "Enter" || e.key === " ") openAvatarPicker();
                }}
              />
            )}
            <button type="button" className="avatar-edit-icon" onClick={openAvatarPicker} aria-label="Wijzig avatar">
              <Camera size={16} />
            </button>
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

        {showConfirm && (
          <div className="confirm-modal" role="dialog" aria-modal="true">
            <div className="confirm-card">
              <h4>Speler uit actieve sessie verwijderen?</h4>
              <p>De speler wordt niet verwijderd uit de database, alleen uit de huidige actieve sessie. Weet je het zeker?</p>
              <div className="confirm-actions">
                <button className="confirm-cancel" onClick={() => setShowConfirm(false)}>Annuleren</button>
                <button className="confirm-ok" onClick={confirmDelete}>Verwijder</button>
              </div>
            </div>
          </div>
        )}
        {showAvatarPicker && (
          <div className="avatar-picker-modal" role="dialog" aria-modal="true">
            <div className="avatar-picker-card">
              <h4>Kies een avatar</h4>
              <div className="avatar-options">
                {availableAvatars.map((p) => (
                  <button key={p} type="button" className="avatar-option" onClick={() => pickAvatar(p)}>
                    <img src={p} alt="avatar optie" />
                  </button>
                ))}
              </div>
              <div className="avatar-picker-actions">
                <button className="confirm-cancel" onClick={() => setShowAvatarPicker(false)}>Annuleren</button>
              </div>
            </div>
          </div>
        )}
        {showSuccess && (
          <div className="toast-container" role="status" aria-live="polite">
            <div className="toast success-toast">
              <div className="toast-icon">✕</div>
              <div className="toast-text">
                <span className="toast-title">Speler verwijderd</span>
              </div>
              <button className="toast-close" aria-label="Sluiten" onClick={() => setShowSuccess(false)}>
                ✕
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}