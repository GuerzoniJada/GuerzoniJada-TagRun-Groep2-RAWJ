import type { Route } from "./+types/login";
import { useState } from "react";
import { Link } from "react-router";
import "../styles/login.css";
import InputField from "../components/Fields/InputFields/InputField";
import BasicButton from "../components/Buttons/BasicButton/BasicButton";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "TagRun - Login" },
    { name: "description", content: "Geef je naam in om te spelen" },
  ];
}

export default function Home() {
  const [naam, setNaam] = useState("");
  const [email, setEmail] = useState("");

  const isEmailValid = email.includes("@") && email.includes(".");
  const isFormValid = naam.trim() !== "" && email.trim() !== "" && isEmailValid;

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

        {/* Speel Button */}
        {isFormValid ? (
          <Link to="/scoreboard" style={{ textDecoration: 'none' }}>
            <BasicButton Text="Speel" />
          </Link>
        ) : (
          <BasicButton Text="Speel" disabled={true} />
        )}
        <div className="logo-howest-container">
          <img src="/images/howest-hogeschool-logo-poweredby 2.svg" alt="TagRun Logo" className="logo" />
      </div>
      </div>
    </div>
  );
}
