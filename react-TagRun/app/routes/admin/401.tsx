import type { Route } from './+types/401';
import { useNavigate } from 'react-router';
import '../../styles/401.css';
import BasicButton from '../../components/Buttons/BasicButton/BasicButton';

export function meta({}: Route.MetaArgs) {
  return [{ title: '401 - Niet geautoriseerd' }, { name: 'description', content: 'Je bent niet geautoriseerd om deze pagina te bekijken' }];
}

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="unauthorized-page">
      <div className="unauthorized-container">
        <div className="unauthorized-content">
          <h1 className="unauthorized-title">401</h1>
          <h2 className="unauthorized-subtitle">Niet geautoriseerd</h2>
          <p className="unauthorized-description">Je bent niet geautoriseerd om deze pagina te bekijken. Log alstublieft in om door te gaan.</p>
          <BasicButton Text="Ga naar de admin login" onClick={() => navigate('/admin/login')} className="filled" />
          <div className="unauthorized-image">
            <img src="/images/logo.svg" alt="TagRun Logo" />
          </div>
        </div>
      </div>
    </div>
  );
}
