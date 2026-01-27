import type { Route } from './+types/404';
import { useNavigate } from 'react-router';
import '../styles/404.css';
import BasicButton from '../components/Buttons/BasicButton/BasicButton';

export function meta({}: Route.MetaArgs) {
  return [{ title: '404 - Pagina niet gevonden' }, { name: 'description', content: 'Deze pagina bestaat niet' }];
}

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="not-found-container">
        <div className="not-found-content">
          <h1 className="not-found-title">404</h1>
          <h2 className="not-found-subtitle">Pagina niet gevonden</h2>
          <p className="not-found-description">Het spijt ons, maar de pagina die je zoekt bestaat niet of is verplaatst.</p>
          <BasicButton Text="Ga terug naar home" onClick={() => navigate('/login')} className="filled" />
          <div className="not-found-image">
            <img src="/images/logo.svg" alt="TagRun Logo" />
          </div>
        </div>
      </div>
    </div>
  );
}
