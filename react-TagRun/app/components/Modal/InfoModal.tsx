import { useEffect } from 'react';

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
              <div className="modal-icon-inner" aria-hidden="true">i</div>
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
