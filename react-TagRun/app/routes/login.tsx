import type { Route } from "./+types/login";
import { useState } from "react";
import { useNavigate } from "react-router";
import "../styles/login.css";
import InputField from "../components/Fields/InputFields/InputField";
import BasicButton from "../components/Buttons/BasicButton/BasicButton";
import { createUser } from "../services/api";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "TagRun - Login" },
    { name: "description", content: "Geef je naam in om te spelen" },
  ];
}

export default function Home() {
  const navigate = useNavigate();
  
  const [naam, setNaam] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEmailValid = email.includes("@") && email.includes(".");
  const isFormValid = naam.trim() !== "" && email.trim() !== "" && isEmailValid;

  // Functie die wordt aangeroepen wanneer op "Speel" wordt geklikt
  const handleSubmit = async () => {
    if (!isFormValid) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log('[Login] User aanmaken:', { naam, email });
      
      // Roep de API aan om user aan te maken
      const userId = await createUser(naam, email);
      
      console.log('[Login] User succesvol aangemaakt met ID:', userId);
      
      // Navigeer naar scoreboard na success
      navigate('/scoreboard');
      
    } catch (err) {
      console.error('[Login] Fout bij aanmaken user:', err);
      setError('Kon geen verbinding maken met de server. Probeer het later opnieuw.');
      setIsLoading(false);
    }
  };

  return (
    <div className="home-page">
      <div className="login-container">
        {/* Logo */}
        <div className="logo-container">
          <img src="/images/logo.svg" alt="TagRun Logo" className="logo" />
        </div>

        {/* Titel */}
        <h4 className="login-title">Geef je naam in om te spelen</h4>

        {/* Input Fields */}
        <div className="login-form">
          <InputField
            label="Naam"
            placeholder="Emma W."
            value={naam}
            onChange={(e) => setNaam(e.target.value)}
          />
          <InputField
            label="Email"
            type="email"
            placeholder="Emma.walter@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={email.length > 0 && !isEmailValid}
            errorMessage="Geef een geldig email in"
          />
        </div>

        {/* Error melding */}
        {error && (
          <p style={{ color: '#dc3545', textAlign: 'center', marginBottom: '1rem' }}>
            {error}
          </p>
        )}

        {/* Speel Button */}
        <BasicButton 
          Text={isLoading ? "Laden..." : "Speel"} 
          onClick={handleSubmit}
          disabled={!isFormValid || isLoading}
        />
        
        <div className="logo-howest-container">
          <img src="/images/howest-hogeschool-logo-poweredby 2.svg" alt="TagRun Logo" className="logo" />
        </div>
      </div>
    </div>
  );
}
