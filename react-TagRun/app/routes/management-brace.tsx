import type { Route } from './+types/management-brace';
import '../styles/management-brace.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import '../components/navbars/navbar/BasicNav.css';
import NavLine from '~/components/navbars/navLine/navLine';
import '../components/navbars/navLine/navLine.css';
import BandCard from '~/components/Card/BandCard/BandCard';
import '../components/Card/BandCard/BandCard.css';
import "../components/Buttons/ResetButton/ResetButton.css";
import { useEffect, useState } from 'react';

type Bracelet = { bracelet_id: string; name: string };

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Management Brace - TagRun' }, { name: 'description', content: 'Admin Management Brace' }];
}

export default function ManagementBrace() {
  const [bracelets, setBracelets] = useState<Bracelet[]>([]);
  const [notification, setNotification] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    const fetchBracelets = async () => {
      try {
        // Try direct backend first, then proxy fallback
        const urls = ['http://172.30.248.104:8000/bracelets', '/bracelets'];
        let payload: any = null;
        let lastErr: any = null;
        for (const url of urls) {
          try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            payload = await response.json();
            break;
          } catch (err) {
            lastErr = err;
          }
        }
        if (!payload) throw lastErr || new Error('Geen data');
        setBracelets(payload.bracelets || payload || []);
      } catch (error) {
        console.error('Error fetching bracelets:', error);
      }
    };

    fetchBracelets();
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const removeBracelet = async (id: string, name: string) => {
    try {
      // Try direct backend first, then proxy fallback
      const urls = [`http://172.30.248.104:8000/bracelets/${id}`, `/api/bracelets/${id}`];
      let success = false;
      let lastErr: any = null;
      
      for (const url of urls) {
        try {
          const response = await fetch(url, {
            method: 'PUT',
          });
          if (response.ok) {
            success = true;
            break;
          }
        } catch (err) {
          lastErr = err;
        }
      }

      if (success) {
        setBracelets((prev) => prev.filter((bracelet) => bracelet.bracelet_id !== id));
        setNotification({ id, name });
      } else {
        console.error('Failed to remove bracelet from database', lastErr);
      }
    } catch (error) {
      console.error('Error removing bracelet:', error);
    }
  };

  const resetAllBracelets = async () => {
    try {
      // Try direct backend first, then proxy fallback
      const urls = ['http://172.30.248.104:8000/bracelets_reset', '/api/bracelets_reset'];
      let success = false;
      let lastErr: any = null;
      
      for (const url of urls) {
        try {
          const response = await fetch(url, {
            method: 'PUT',
          });
          if (response.ok) {
            success = true;
            break;
          }
        } catch (err) {
          lastErr = err;
        }
      }

      if (success) {
        setBracelets([]);
        setNotification({ id: 'Alle', name: 'Alle gebruikers' });
      } else {
        console.error('Failed to reset all bracelets', lastErr);
      }
    } catch (error) {
      console.error('Error resetting all bracelets:', error);
    }
  };

  return (
    <div>
      <div className="Scroll-Container">
        <h3 className="title-page">Beheer</h3>
        <NavLine />
        <div className="rest-title-bar">
          <h5 className="Mid-Title">Bandjes beheren</h5>
          <button className="Reset-Button" onClick={resetAllBracelets}>
            Reset alles
          </button>
        </div>
        <div className="bands-container">
          {bracelets.map((bracelet) => (
            <BandCard key={bracelet.bracelet_id} BandjeID={bracelet.bracelet_id} User={bracelet.name} onDelete={() => removeBracelet(bracelet.bracelet_id, bracelet.name)} />
          ))}
        </div>
      </div>
      <BasicNav />

      {notification && (
        <div className="notification-banner">
          <strong>Bandje verwijderd</strong>
          <div className="notification-banner-content">
            <div>Bandje ID: {notification.id}</div>
            <div>Gebruiker: {notification.name}</div>
          </div>
        </div>
      )}
    </div>
  );
}
