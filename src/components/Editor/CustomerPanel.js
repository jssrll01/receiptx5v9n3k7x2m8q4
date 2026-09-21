import React from 'react';

export default function CustomerPanel({ value, onChange }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  return (
    <section className="panel">
      <h2>Customer Information</h2>
      <input value={value.name} onChange={set('name')} placeholder="Customer Name" />
      <input value={value.email} onChange={set('email')} placeholder="Email" />
      <input value={value.address} onChange={set('address')} placeholder="Address" />
    </section>
  );
}
