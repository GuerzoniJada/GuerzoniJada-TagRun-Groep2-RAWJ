import type { Route } from '../+types/admin/login';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import '../../styles/admin-login.css';
import InputField from '../../components/Fields/InputFields/InputField';
import BasicButton from '../../components/Buttons/BasicButton/BasicButton';
import { useAuth } from '../../contexts/AuthContext';

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Admin Login - TagRun' }, { name: 'description', content: 'Admin wachtwoord invoer' }];
}

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { refresh } = useAuth();

  const handleLogin = async () => {
    if (!password) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch('http://172.30.248.104:8000/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        // Refresh auth state voor admin check
        await refresh();
        navigate('/admin/view');
      } else {
        setError('Wachtwoord is onjuist');
      }
    } catch (e: any) {
      setError('Fout bij inloggen: ' + (e.message || e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      <div className="login-container">
        <div className="logo-container">
          <img src="/images/logo.svg" alt="TagRun Logo" className="logo" />
        </div>

        <h4 className="login-title">Admin login</h4>

        {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

        <div className="login-form">
          <InputField label="Wachtwoord" type="password" placeholder="Voer admin-wachtwoord in" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        <BasicButton Text={loading ? 'Bezig...' : 'Ga verder'} onClick={handleLogin} disabled={loading || !password} className={password ? 'filled' : 'light'} />

        <div className="logo-howest-container">
          <img src="/images/howest-hogeschool-logo-poweredby 2.svg" alt="Howest" className="logo" />
        </div>
      </div>
    </div>
  );
}
