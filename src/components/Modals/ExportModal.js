import React, { useState } from 'react';
import {
  X,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Printer
} from 'lucide-react';

const FORMATS = [
  { id: 'pdf', label: 'PDF (A4)', icon: FileText, desc: 'Standard document' },
  { id: 'thermal', label: 'Thermal 80mm', icon: Printer, desc: 'Receipt printer' },
  { id: 'xlsx', label: 'Excel (.xlsx)', icon: FileSpreadsheet, desc: 'Spreadsheet' },
  { id: 'csv', label: 'CSV / Sheets', icon: FileSpreadsheet, desc: 'Google Sheets ready' },
  { id: 'png', label: 'Image (PNG)', icon: ImageIcon, desc: 'Share as picture' }
];

export default function ExportModal({ onClose, onExport }) {
  const [format, setFormat] = useState('pdf');

  const submit = () => {
    onExport({ format });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Export Receipt</h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="format-grid">
            {FORMATS.map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.id}
                  className={`format-card ${format === f.id ? 'active' : ''}`}
                  onClick={() => setFormat(f.id)}
                >
                  <Icon size={22} />
                  <strong>{f.label}</strong>
                  <span>{f.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="modal-foot">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={submit}>
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
