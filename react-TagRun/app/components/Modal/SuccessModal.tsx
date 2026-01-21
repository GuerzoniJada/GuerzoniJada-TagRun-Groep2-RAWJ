import React, { useEffect } from 'react';
import { Check } from 'lucide-react';

type Props = {
  open: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
};

export default function SuccessModal({ open, title = 'Succes', message = '', onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="save-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="save-modal-content" onClick={(e) => e.stopPropagation()}>
        <div
          className="save-modal-icon"
          style={{ background: '#e6fbef', border: '2px solid #cdeed8', color: '#1e7a3a' }}
        >
          <Check size={28} />
        </div>
        <h4>{title}</h4>
        <p>{message}</p>
        <button
          className="save-modal-close"
          onClick={onClose}
          style={{ marginTop: 16 }}
        >
          Sluiten
        </button>
      </div>
    </div>
  );
}
