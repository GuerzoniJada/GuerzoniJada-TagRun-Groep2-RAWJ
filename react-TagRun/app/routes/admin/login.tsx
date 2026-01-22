import type { Route } from '../+types/admin/login';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import '../../styles/admin-login.css';
import InputField from '../../components/Fields/InputFields/InputField';
import BasicButton from '../../components/Buttons/BasicButton/BasicButton';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Admin Login - TagRun' }, { name: 'description', content: 'Admin wachtwoord invoer' }];
}

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Simple front-end check for now — change to real auth later
  const ADMIN_PASSWORD = 'admin123';

  const handleSubmit = () => {
    if (password === ADMIN_PASSWORD) {
      navigate('/admin/view');
    } else {
      setError(true);
      setErrorMessage('Wachtwoord verkeerd');
    }
  };

  return (
    <div className="home-page">
      <div className="login-container">
        <div className="logo-container">
          <img src="/images/logo.svg" alt="TagRun Logo" className="logo" />
        </div>

        <h4 className="login-title">Admin login</h4>

        <div className="login-form">
          <InputField
            label="Wachtwoord"
            type="password"
            placeholder="Voer admin-wachtwoord in"
            value={password}
            onChange={(e) => { setPassword(e.target.value); if (error) setError(false); }}
            error={error}
            errorMessage={errorMessage}
          />
        </div>

        <BasicButton Text={'Ga verder'} onClick={handleSubmit} disabled={false} className={password ? 'filled' : 'light'} />

        <div className="logo-howest-container">
          <img src="/images/howest-hogeschool-logo-poweredby 2.svg" alt="Howest" className="logo" />
        </div>
      </div>
    </div>
  );
}