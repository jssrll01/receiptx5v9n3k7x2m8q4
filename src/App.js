import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import Toast from './components/Toast';
import AuthGate, { SESSION_KEY } from './components/AuthGate';
import LogoutModal from './components/Modals/LogoutModal';
import BusinessPanel from './components/Editor/BusinessPanel';
import CustomerPanel from './components/Editor/CustomerPanel';
import ReceiptMetaPanel from './components/Editor/ReceiptMetaPanel';
import ItemsPanel from './components/Editor/ItemsPanel';
import TaxNotesPanel from './components/Editor/TaxNotesPanel';
import ReceiptPreview from './components/Preview/ReceiptPreview';
import ThermalPreview from './components/Preview/ThermalPreview';
import ExportModal from './components/Modals/ExportModal';
import useToast from './hooks/useToast';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import usePWAInstall from './hooks/usePWAInstall';
import { loadDraft, saveDraft, clearDraft } from './utils/storage';
import {
  exportPDF,
  exportThermalPDF,
  exportSpreadsheet,
  exportImage
} from './utils/exporters';
import { getCurrency } from './utils/currency';
import './App.css';

const todayISO = () => new Date().toISOString().split('T')[0];

const initialState = () => ({
  business: { name: '', address: '', phone: '', email: '', logo: '' },
  customer: { name: '', email: '', address: '' },
  meta: {
    receiptNo: 'RCP-1001',
    date: todayISO(),
    currency: 'PHP',
    paymentMethod: 'Cash',
    deliveryMethod: 'Walk In',
    status: ''
  },
  items: [{ id: Date.now(), description: '', qty: 1, price: 0 }],
  taxRate: 0,
  discount: { type: 'percent', value: 0 },
  notes: ''
});

/* ---------- Root: Auth Gate ---------- */
export default function Root() {
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  if (!authed && false) {
    return <AuthGate onSuccess={() => setAuthed(true)} />;
  }

  return <ReceiptApp onLogout={() => setAuthed(false)} />;
}

/* ---------- The actual ReceiptX app ---------- */
function ReceiptApp({ onLogout }) {
  const [state, setState] = useState(() => loadDraft() || initialState());
  const [showExport, setShowExport] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [previewMode, setPreviewMode] = useState('a4');
  const previewRef = useRef();
  const thermalRef = useRef();

  const { toasts, push, dismiss } = useToast();
  const { canInstall, install, installed } = usePWAInstall();

  useEffect(() => {
    saveDraft(state);
  }, [state]);

  useKeyboardShortcuts({
    onSave: () => {
      saveDraft(state);
      push('Draft saved', 'success');
    },
    onPrint: () => window.print(),
    onExport: () => setShowExport(true),
    onNew: () => {
      if (window.confirm('Start a new receipt? Unsaved changes will be lost.')) {
        clearDraft();
        setState(initialState());
        push('New receipt started', 'info');
      }
    }
  });

  const setters = useMemo(
    () => ({
      setBusiness: (v) => setState((s) => ({ ...s, business: v })),
      setCustomer: (v) => setState((s) => ({ ...s, customer: v })),
      setMeta: (v) => setState((s) => ({ ...s, meta: v })),
      setItems: (v) => setState((s) => ({ ...s, items: v })),
      setTaxRate: (v) => setState((s) => ({ ...s, taxRate: v })),
      setDiscount: (v) => setState((s) => ({ ...s, discount: v })),
      setNotes: (v) => setState((s) => ({ ...s, notes: v }))
    }),
    []
  );

  const currencySymbol = getCurrency(state.meta.currency).symbol;
  const filename = `ReceiptX-${state.meta.receiptNo || 'receipt'}`;

  const handleExport = async ({ format }) => {
    try {
      if (format === 'pdf') {
        exportPDF({ data: state, filename });
      } else if (format === 'thermal') {
        exportThermalPDF({ data: state, filename });
      } else if (format === 'xlsx' || format === 'csv') {
        exportSpreadsheet({ data: state, filename, type: format });
      } else if (format === 'png') {
        const el =
          previewMode === 'thermal' ? thermalRef.current : previewRef.current;
        await exportImage({ element: el, filename });
      }
      push(`Exported as ${format.toUpperCase()}`, 'success');
    } catch (err) {
      console.error(err);
      push('Export failed', 'error');
    }
  };

  const handleInstall = async () => {
    const result = await install();
    if (result.ok) {
      push('Installing ReceiptX…', 'success');
    } else if (result.reason === 'dismissed') {
      push('Install cancelled', 'info');
    } else if (result.reason === 'no-prompt') {
      push('Install prompt not available yet. Try Chrome/Edge.', 'info');
    } else {
      push('Install unavailable', 'info');
    }
  };

  const handlePrint = () => {
    push('Opening print dialog...', 'info');
    window.print();
  };

  const handleSave = () => {
    saveDraft(state);
    push('Draft saved', 'success');
  };

  const handleNew = () => {
    if (window.confirm('Start a new receipt? Unsaved changes will be lost.')) {
      clearDraft();
      setState(initialState());
      push('New receipt started', 'info');
    }
  };

  const confirmLogout = ({ clearDraftData }) => {
    if (clearDraftData) clearDraft();
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {}
    setShowLogout(false);
    push('Logged out', 'success');
    onLogout?.();
  };

  return (
    <div className="app">
      <Header
        onSave={handleSave}
        onPrint={handlePrint}
        onExport={() => setShowExport(true)}
        onNew={handleNew}
        onInstall={handleInstall}
        onLogout={() => setShowLogout(true)}
        canInstall={canInstall}
        installed={installed}
      />

      <div className="mode-switch">
        <button
          className={previewMode === 'a4' ? 'active' : ''}
          onClick={() => setPreviewMode('a4')}
        >
          A4 Preview
        </button>
        <button
          className={previewMode === 'thermal' ? 'active' : ''}
          onClick={() => setPreviewMode('thermal')}
        >
          Thermal 80mm
        </button>
      </div>

      <div className="layout">
        <div className="editor">
          <BusinessPanel value={state.business} onChange={setters.setBusiness} />
          <CustomerPanel value={state.customer} onChange={setters.setCustomer} />
          <ReceiptMetaPanel value={state.meta} onChange={setters.setMeta} />
          <ItemsPanel
            items={state.items}
            onChange={setters.setItems}
            currencySymbol={currencySymbol}
          />
          <TaxNotesPanel
            taxRate={state.taxRate}
            setTaxRate={setters.setTaxRate}
            discount={state.discount}
            setDiscount={setters.setDiscount}
            notes={state.notes}
            setNotes={setters.setNotes}
          />
        </div>

        <div className="preview-wrap">
          <div className="preview-label">
            Live Preview — {previewMode === 'a4' ? 'A4' : '80mm Thermal'}
          </div>
          {previewMode === 'a4' ? (
            <ReceiptPreview
              ref={previewRef}
              business={state.business}
              customer={state.customer}
              meta={state.meta}
              items={state.items}
              taxRate={state.taxRate}
              discount={state.discount}
              notes={state.notes}
            />
          ) : (
            <div className="thermal-wrap">
              <ThermalPreview
                ref={thermalRef}
                business={state.business}
                meta={state.meta}
                items={state.items}
                taxRate={state.taxRate}
                discount={state.discount}
                notes={state.notes}
              />
            </div>
          )}
        </div>
      </div>

      {showExport && (
        <ExportModal
          onClose={() => setShowExport(false)}
          onExport={handleExport}
        />
      )}

      {showLogout && (
        <LogoutModal
          onClose={() => setShowLogout(false)}
          onConfirm={confirmLogout}
        />
      )}

      <Toast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
