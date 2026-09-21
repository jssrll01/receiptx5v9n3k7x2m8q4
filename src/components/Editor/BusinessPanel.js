import React from 'react';

export default function BusinessPanel({ value, onChange }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });

  const onLogo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => onChange({ ...value, logo: reader.result });
    reader.readAsDataURL(file);
  };

  return (
    <section className="panel">
      <h2>Business Information</h2>
      <div className="logo-upload">
        {value.logo && <img src={value.logo} alt="logo" className="logo-preview" />}
        <input type="file" accept="image/*" onChange={onLogo} />
      </div>
      <input value={value.name} onChange={set('name')} placeholder="Business Name" />
      <input value={value.address} onChange={set('address')} placeholder="Address" />
      <input value={value.phone} onChange={set('phone')} placeholder="Phone" />
      <input value={value.email} onChange={set('email')} placeholder="Email" />
    </section>
  );
}
