import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  Save,
  Printer,
  FileDown,
  FilePlus,
  Download,
  Receipt,
  CheckCircle,
  Info,
  Smartphone,
  LogOut
} from 'lucide-react';

export default function BurgerMenu({
  onSave,
  onPrint,
  onExport,
  onNew,
  onInstall,
  onLogout,
  canInstall,
  installed
}) {
  const [open, setOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setShowHelp(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const item = (Icon, label, action, extraClass = '') => (
    <button
      className={`burger-item ${extraClass}`}
      onClick={() => {
        setOpen(false);
        action?.();
      }}
    >
      <Icon size={16} /> <span>{label}</span>
    </button>
  );

  const handleInstallClick = () => {
    if (canInstall) {
      onInstall?.();
    } else {
      setShowHelp((s) => !s);
    }
  };

  return (
    <div className="burger" ref={ref}>
      <button className="burger-btn" onClick={() => setOpen((o) => !o)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {open && (
        <div className="burger-menu">
          {item(Save, 'Save Draft', onSave)}
          {item(Printer, 'Print', onPrint)}
          {item(FileDown, 'Export', onExport)}
          {item(FilePlus, 'New Receipt', onNew)}

          <div className="burger-divider" />

          {installed ? (
            <div className="burger-item burger-installed" aria-disabled>
              <CheckCircle size={16} />
              <span>App Installed</span>
            </div>
          ) : (
            <>
              <button
                className={`burger-item ${canInstall ? 'burger-install-ready' : 'burger-hint'}`}
                onClick={handleInstallClick}
              >
                {canInstall ? <Receipt size={16} /> : <Smartphone size={16} />}
                <span>Install ReceiptX</span>
                {!canInstall && (
                  <Info size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />
                )}
              </button>

              {showHelp && !canInstall && (
                <div className="burger-help">
                  <strong>How to install ReceiptX:</strong>
                  <br />
                  <br />
                  <strong>Android (Chrome):</strong>
                  <br />
                  • Tap the ⋮ menu → <em>Install app</em>
                  <br />
                  • Or <em>Add to Home screen</em>
                  <br />
                  <br />
                  <strong>Desktop (Chrome / Edge):</strong>
                  <br />
                  • Click the ⊕ icon in the address bar
                  <br />
                  • Or ⋮ menu → <em>Install ReceiptX</em>
                  <br />
                  <br />
                  <strong>iOS (Safari):</strong>
                  <br />
                  • Tap Share → <em>Add to Home Screen</em>
                </div>
              )}
            </>
          )}

          <div className="burger-divider" />

          {item(LogOut, 'Logout', onLogout, 'burger-logout')}
        </div>
      )}
    </div>
  );
}
