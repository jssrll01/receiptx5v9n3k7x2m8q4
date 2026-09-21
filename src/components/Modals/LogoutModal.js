import React, { useEffect, useRef, useState } from 'react';
import { X, LogOut, AlertTriangle, Trash2 } from 'lucide-react';

export default function LogoutModal({ onClose, onConfirm }) {
  const [clearData, setClearData] = useState(false);
  const modalRef = useRef(null);
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    cancelBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        onConfirm({ clearDraftData: clearData });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [clearData, onClose, onConfirm]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal logout-modal"
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
      >
        <button
          className="logout-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="logout-icon">
          <LogOut size={28} />
        </div>

        <h2 id="logout-title" className="logout-title">
          Log out of ReceiptX?
        </h2>

        <label className="logout-checkbox">
          <input
            type="checkbox"
            checked={clearData}
            onChange={(e) => setClearData(e.target.checked)}
          />
          <Trash2 size={14} />
          <span>
            Also delete saved draft
            <em> (business info, current items, notes)</em>
          </span>
        </label>

        {clearData && (
          <div className="logout-warning">
            <AlertTriangle size={14} />
            <span>Your current draft will be permanently removed.</span>
          </div>
        )}

        <div className="logout-actions">
          <button
            className="btn-ghost"
            onClick={onClose}
            ref={cancelBtnRef}
          >
            Cancel
          </button>
          <button
            className="btn-danger"
            onClick={() => onConfirm({ clearDraftData: clearData })}
          >
            <LogOut size={15} />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}
