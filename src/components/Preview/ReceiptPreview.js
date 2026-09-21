import React, { forwardRef } from 'react';
import StatusBadge from './StatusBadge';
import { formatCurrency } from '../../utils/currency';

const ReceiptPreview = forwardRef(function ReceiptPreview(
  { business, customer, meta, items, taxRate, discount, notes },
  ref
) {
  const fmt = (n) => formatCurrency(n, meta.currency);

  const subtotal = items.reduce(
    (s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0),
    0
  );
  const discountAmt =
    discount.type === 'percent'
      ? subtotal * ((Number(discount.value) || 0) / 100)
      : Number(discount.value) || 0;
  const taxable = subtotal - discountAmt;
  const tax = taxable * ((Number(taxRate) || 0) / 100);
  const total = taxable + tax;

  return (
    <div className="receipt" ref={ref}>
      <StatusBadge status={meta.status} />

      <div className="receipt-head">
        <div className="receipt-brand">
          {business.logo ? (
            <img src={business.logo} alt="logo" className="receipt-logo" />
          ) : (
            <div className="receipt-logo placeholder">RX</div>
          )}
          <div>
            <h2>{business.name || 'Business Name'}</h2>
            <p>{business.address}</p>
            <p>
              {business.phone}
              {business.phone && business.email ? ' • ' : ''}
              {business.email}
            </p>
          </div>
        </div>
        <div className="receipt-title">
          <h1>RECEIPT</h1>
          <p>
            <strong>#{meta.receiptNo}</strong>
          </p>
          <p>Date: {meta.date}</p>
        </div>
      </div>

      <div className="receipt-meta">
        <div>
          <h4>BILL TO</h4>
          <p>
            <strong>{customer.name || '—'}</strong>
          </p>
          <p>{customer.email}</p>
          <p>{customer.address}</p>
        </div>
        <div>
          <h4>PAYMENT METHOD</h4>
          <p>{meta.paymentMethod || '—'}</p>
          <h4 style={{ marginTop: 10 }}>DELIVERY METHOD</h4>
          <p>{meta.deliveryMethod || '—'}</p>
        </div>
      </div>

      <table className="receipt-table">
        <thead>
          <tr>
            <th>Description</th>
            <th className="right">Qty</th>
            <th className="right">Price</th>
            <th className="right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.description || '—'}</td>
              <td className="right">{item.qty}</td>
              <td className="right">{fmt(Number(item.price) || 0)}</td>
              <td className="right">
                {fmt((Number(item.qty) || 0) * (Number(item.price) || 0))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-totals">
        <div className="totals-box">
          <div className="total-row">
            <span>Subtotal</span>
            <span>{fmt(subtotal)}</span>
          </div>
          {discountAmt > 0 && (
            <div className="total-row">
              <span>
                Discount
                {discount.type === 'percent' ? ` (${discount.value}%)` : ''}
              </span>
              <span>-{fmt(discountAmt)}</span>
            </div>
          )}
          {tax > 0 && (
            <div className="total-row">
              <span>Tax ({taxRate}%)</span>
              <span>{fmt(tax)}</span>
            </div>
          )}
          <div className="total-row grand">
            <span>TOTAL</span>
            <span>{fmt(total)}</span>
          </div>
        </div>
      </div>

      {notes && (
        <div className="receipt-notes">
          <h4>NOTES</h4>
          <p>{notes}</p>
        </div>
      )}
    </div>
  );
});

export default ReceiptPreview;
