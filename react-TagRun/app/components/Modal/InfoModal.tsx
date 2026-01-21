import { useEffect } from 'react';
import { Info } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function InfoModal({ open, onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-scroll">
          <div className="modal-header">
            <div className="modal-icon-outer">
              <div className="modal-icon-inner" aria-hidden="true">
                <Info size={18} />
              </div>
            </div>
            <h3>Probleemoplossing</h3>
            <p className="modal-status">NIET VERBONDEN</p>
          </div>

          <div className="modal-body">
            <div className="option-list">
              <div className="option-item">
                <div className="option-header">
                  <span className="option-number">1</span>
                  <h4>Optie 1: Herstart checkpoint</h4>
                </div>
                <div className="option-content">
                  <div className="step">
                    <h5>Stap 1</h5>
                    <p>Bij de niet verbonden checkpoint, gebruik de schakelaar om de checkpoint uit te zetten.</p>
                  </div>
                  <div className="step">
                    <h5>Stap 2</h5>
                    <p>Wacht 10 seconden.</p>
                  </div>
                  <div className="step">
                    <h5>Stap 3</h5>
                    <p>Zet de checkpoint terug aan met de schakelaar.</p>
                  </div>
                </div>
              </div>

              <div className="option-item">
                <div className="option-header">
                  <span className="option-number">2</span>
                  <h4>Optie 2: Resetten van de checkpoint</h4>
                </div>
                <div className="option-content">
                  <div className="step">
                    <h5>Stap 1</h5>
                    <p>Bij een niet verbonden checkpoint, open de behuizing zodat je aan de computer kan.</p>
                  </div>
                  <div className="step">
                    <h5>Stap 2</h5>
                    <p>Hou de boot knop in.</p>
                  </div>
                  <div className="step">
                    <h5>Stap 3</h5>
                    <p>Druk op de reset knop.</p>
                  </div>
                  <div className="step">
                    <h5>Stap 4</h5>
                    <p>Laat de boot knop los. Nu heb je de computer gereset naar zijn standaard instellingen.</p>
                  </div>
                  <div className="step">
                    <h5>Stap 5</h5>
                    <p>Via een gsm of computer zoek bij wifi netwerken "ESP32-Tagrun-Setup" je kan hiermee verbinding maken met het wachtwoord "MCT12345"</p>
                  </div>
                  <div className="step">
                    <h5>Stap 6</h5>
                    <p>Als u verbinding hebt met het netwerk moet u klikken op "actie vereist"</p>
                  </div>
                  <div className="step">
                    <h5>Stap 7</h5>
                    <p>U komt op een website voor het wifi van de computer aan te passen, zoek het netwerk waarmee de andere computers zijn verbonden. Vergeet niet de naam van de computer aan te passen naar Tagrun-ESP-[nummer van checkpoint die onderaan de checkpoint staat]</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-close" onClick={onClose}>Sluiten</button>
        </div>
      </div>
    </div>
  );
}
