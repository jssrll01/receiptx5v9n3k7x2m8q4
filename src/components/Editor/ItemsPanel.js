import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function ItemsPanel({ items, onChange, currencySymbol }) {
  const add = () =>
    onChange([...items, { id: Date.now(), description: '', qty: 1, price: 0 }]);

  const remove = (id) =>
    items.length > 1 && onChange(items.filter((i) => i.id !== id));

  const update = (id, field, value) =>
    onChange(items.map((i) => (i.id === id ? { ...i, [field]: value } : i)));

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Items</h2>
        <button className="btn-ghost" onClick={add}>
          <Plus size={16} /> Add
        </button>
      </div>
      {items.map((item) => (
        <div className="item-row" key={item.id}>
          <input
            value={item.description}
            onChange={(e) => update(item.id, 'description', e.target.value)}
            placeholder="Description"
          />
          <input
            type="number"
            min="1"
            value={item.qty}
            onChange={(e) => update(item.id, 'qty', e.target.value)}
            placeholder="Qty"
          />
          <div className="input-with-prefix">
            <span>{currencySymbol}</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={item.price}
              onChange={(e) => update(item.id, 'price', e.target.value)}
              placeholder="0.00"
            />
          </div>
          <button className="btn-icon danger" onClick={() => remove(item.id)}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </section>
  );
}
