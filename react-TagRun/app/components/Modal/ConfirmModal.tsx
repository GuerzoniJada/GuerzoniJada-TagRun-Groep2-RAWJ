import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

type Props = {
  open: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmModal({ open, title = 'Bevestigen', message = '', confirmText = 'Bevestig', cancelText = 'Annuleren', onConfirm, onCancel }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onCancel();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="save-modal" role="dialog" aria-modal="true" onClick={onCancel}>
      <div className="save-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="save-modal-icon">
          <AlertTriangle size={28} />
        </div>
        <h4>{title}</h4>
        <p>{message}</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
          <button
            className="save-modal-close"
            onClick={onCancel}
            style={{ backgroundColor: '#ccc', border: 'none', color: '#333', padding: '0.5rem 1rem', borderRadius: 8, outline: 'none' }}
          >
            {cancelText}
          </button>
          <button
            className="save-modal-close"
            onClick={onConfirm}
            style={{ backgroundColor: 'var(--error-color)', border: 'none', color: '#fff', padding: '0.5rem 1rem', borderRadius: 8, outline: 'none' }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
