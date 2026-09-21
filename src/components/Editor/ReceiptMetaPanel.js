import React from 'react';
import CustomDropdown from './CustomDropdown';
import {
  PAYMENT_METHODS,
  DELIVERY_METHODS,
  STATUS_OPTIONS,
  CURRENCIES
} from '../../constants/options';

export default function ReceiptMetaPanel({ value, onChange }) {
  const set = (k) => (e) =>
    onChange({ ...value, [k]: e.target ? e.target.value : e });

  return (
    <section className="panel">
      <h2>Receipt Details</h2>
      <div className="row">
        <input
          value={value.receiptNo}
          onChange={set('receiptNo')}
          placeholder="Receipt No."
        />
        <input type="date" value={value.date} onChange={set('date')} />
      </div>

      <label className="field-label">Currency</label>
      <CustomDropdown
        value={value.currency}
        options={CURRENCIES.map((c) => ({
          value: c.code,
          label: `${c.symbol} ${c.code} — ${c.label}`
        }))}
        onChange={(v) => onChange({ ...value, currency: v })}
      />

      <label className="field-label">Mode of Payment</label>
      <CustomDropdown
        value={value.paymentMethod}
        options={PAYMENT_METHODS}
        onChange={(v) => onChange({ ...value, paymentMethod: v })}
        placeholder="Select payment method"
      />

      <label className="field-label">Delivery Method</label>
      <CustomDropdown
        value={value.deliveryMethod}
        options={DELIVERY_METHODS}
        onChange={(v) => onChange({ ...value, deliveryMethod: v })}
        placeholder="Select delivery method"
      />

      <label className="field-label">Status</label>
      <CustomDropdown
        value={value.status}
        options={STATUS_OPTIONS}
        onChange={(v) => onChange({ ...value, status: v })}
        placeholder="None"
      />
    </section>
  );
}
