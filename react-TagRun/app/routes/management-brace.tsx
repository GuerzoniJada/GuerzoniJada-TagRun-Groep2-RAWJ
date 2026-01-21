import type { Route } from './+types/management-brace';
import '../styles/management-brace.css';
import BasicNav from '../components/navbars/navbar/BasicNav';
import NavLine from '~/components/navbars/navLine/navLine';
import BandCard from '~/components/Card/BandCard/BandCard';
import { useEffect, useState } from 'react';
import ConfirmModal from '~/components/Modal/ConfirmModal';
import SuccessModal from '~/components/Modal/SuccessModal';
import { getAllBracelets, deleteBracelet, resetAllBracelets as resetAllBraceletsAPI } from '~/services/api';

type Bracelet = { bracelet_id: string; name: string };

export function meta({}: Route.MetaArgs) {
  return [{ title: 'Management Brace - TagRun' }, { name: 'description', content: 'Admin Management Brace' }];
}

export default function ManagementBrace() {
  const [bracelets, setBracelets] = useState<Bracelet[]>([]);
  const [notification, setNotification] = useState<{ id: string; name: string } | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{ id: string; name: string } | null>(null);
  const [showSuccess, setShowSuccess] = useState<{ title?: string; message?: string } | null>(null);

  // Haal alle bracelets op bij het laden van de pagina
  useEffect(() => {
    loadBracelets();
  }, []);

  const loadBracelets = async () => {
    try {
      const data = await getAllBracelets();
      setBracelets(data);
    } catch (error) {
      console.error('Fout bij ophalen bracelets:', error);
    }
  };

  const removeBracelet = async (id: string, name: string) => {
    try {
      await deleteBracelet(id);
      setNotification({ id, name });
      // Verwijder de bracelet uit de lijst
      setBracelets(bracelets.filter((b) => b.bracelet_id !== id));
      
      // Verberg notificatie na 3 seconden
      setTimeout(() => {
        setNotification(null);
      }, 3000);
    } catch (error) {
      console.error('Fout bij verwijderen bracelet:', error);
      alert('Er is een fout opgetreden bij het verwijderen van het bandje.');
    }
  };

  const resetAllBracelets = async () => {
    try {
      await resetAllBraceletsAPI();
      setShowSuccess({
        title: 'Alle bandjes gereset',
        message: 'Alle bandjes zijn succesvol losgekoppeld van gebruikers.',
      });
      // Herlaad de bracelets
      await loadBracelets();
    } catch (error) {
      console.error('Fout bij resetten bracelets:', error);
      alert('Er is een fout opgetreden bij het resetten van de bandjes.');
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
