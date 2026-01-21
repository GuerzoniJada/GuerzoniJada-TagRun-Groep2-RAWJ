import type { Route } from './+types/management-brace';
import '../styles/management-brace.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import NavLine from '~/components/navbars/navLine/navLine';
import BandCard from '~/components/Card/BandCard/BandCard';
import { useEffect, useState } from 'react';
import ConfirmModal from '~/components/Modal/ConfirmModal';
import SuccessModal from '~/components/Modal/SuccessModal';

type Bracelet = { bracelet_id: string; name: string };

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Management Brace - TagRun' }, { name: 'description', content: 'Admin Management Brace' }];
}

export default function ManagementBrace() {
  const [bracelets, setBracelets] = useState<Bracelet[]>([]);
  const [notification, setNotification] = useState<{ id: string; name: string } | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ id: string; name: string } | null>(null);
  const [showSuccess, setShowSuccess] = useState<{ title?: string; message?: string } | null>(null);

  useEffect(() => {
    const fetchBracelets = async () => {
      try {
        const response = await fetch('http://172.30.248.104:8000/bracelets');
        const data = await response.json();
        setBracelets(data.bracelets);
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
      // Try call to backend PUT /bracelets/{id}
      // eslint-disable-next-line no-console
      console.log('removeBracelet: trying PUT /bracelets/{id}', id);
      let response = await fetch(`http://172.30.248.104:8000/bracelets/${id}`, { method: 'PUT' });
      // eslint-disable-next-line no-console
      console.log('removeBracelet response status', response.status);
      let text = await response.text();
      // eslint-disable-next-line no-console
      console.log('removeBracelet response body', text);

      // If server rejects method (405) try alternate endpoint PUT /bracelets with JSON body
      if (response.status === 405) {
        // eslint-disable-next-line no-console
        console.log('removeBracelet: fallback to PUT /bracelets with JSON body');
        response = await fetch('http://172.30.248.104:8000/bracelets', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bracelet_id: id }),
        });
        // eslint-disable-next-line no-console
        console.log('removeBracelet fallback status', response.status);
        text = await response.text();
        // eslint-disable-next-line no-console
        console.log('removeBracelet fallback body', text);
      }

      if (response.ok) {
        setBracelets((prev) => prev.filter((bracelet) => bracelet.bracelet_id !== id));
        setShowSuccess({ title: 'Verwijderd', message: `Bandje ${id} succesvol verwijderd` });
      } else {
        console.error('Failed to remove bracelet from database', response.status, text);
      }
    } catch (error) {
      console.error('Error removing bracelet:', error);
    }
  };

  const resetAllBracelets = async () => {
    try {
      const response = await fetch('http://172.30.248.104:8000/bracelets_reset', {
        method: 'PUT',
      });

      if (response.ok) {
        setBracelets([]);
        setShowSuccess({ title: 'Reset', message: 'Alle bandjes succesvol gereset' });
      } else {
        console.error('Failed to reset all bracelets');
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
          <h5 className="Mid-Title">Spelers beheren</h5>
          <button className="Reset-Button" onClick={resetAllBracelets}>
            Reset alles
          </button>
        </div>
        <div className="bands-container">
          {bracelets.map((bracelet) => (
            <BandCard
              key={bracelet.bracelet_id}
              BandjeID={bracelet.bracelet_id}
              User={bracelet.name}
              onDelete={() => {
                // debug log to ensure handler runs
                // eslint-disable-next-line no-console
                console.log('management-brace onDelete handler', bracelet.bracelet_id);
                setConfirmTarget({ id: bracelet.bracelet_id, name: bracelet.name });
              }}
            />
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

      <ConfirmModal
        open={!!confirmTarget}
        title="Bandje verwijderen?"
        message={confirmTarget ? `Weet je zeker dat je bandje ${confirmTarget.id} wilt verwijderen?` : ''}
        confirmText="Verwijder"
        cancelText="Annuleren"
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (!confirmTarget) return;
          const { id, name } = confirmTarget;
          setConfirmTarget(null);
          removeBracelet(id, name);
        }}
      />

      {showSuccess && (
        <SuccessModal
          open={!!showSuccess}
          title={showSuccess.title}
          message={showSuccess.message}
          onClose={() => setShowSuccess(null)}
        />
      )}
    </div>
  );
}
