import React from 'react';
import CustomDropdown from './CustomDropdown';
import { TAX_PRESETS } from '../../constants/options';

export default function TaxNotesPanel({
  taxRate,
  setTaxRate,
  discount,
  setDiscount,
  notes,
  setNotes
}) {
  return (
    <section className="panel">
      <h2>Tax, Discount & Notes</h2>

      <label className="field-label">Tax Rate</label>
      <div className="input-with-suffix">
        <input
          type="number"
          min="0"
          step="0.01"
          value={taxRate}
          onChange={(e) => setTaxRate(e.target.value)}
          placeholder="0"
        />
        <span>%</span>
      </div>
      <div className="chip-row">
        {TAX_PRESETS.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${Number(taxRate) === t ? 'active' : ''}`}
            onClick={() => setTaxRate(t)}
          >
            {t}%
          </button>
        ))}
      </div>

      <label className="field-label">Discount</label>
      <div className="row">
        <input
          type="number"
          min="0"
          step="0.01"
          value={discount.value}
          onChange={(e) => setDiscount({ ...discount, value: e.target.value })}
          placeholder="0"
        />
        <CustomDropdown
          value={discount.type}
          options={[
            { value: 'percent', label: '% Percent' },
            { value: 'fixed', label: 'Fixed Amount' }
          ]}
          onChange={(v) => setDiscount({ ...discount, type: v })}
        />
      </div>

      <label className="field-label">Notes</label>
      <textarea
        rows="2"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional notes..."
      />
    </section>
  );
}
