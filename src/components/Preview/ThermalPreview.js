import React, { forwardRef } from 'react';
import StatusBadge from './StatusBadge';
import { formatCurrency } from '../../utils/currency';

const ThermalPreview = forwardRef(function ThermalPreview(
  { business, meta, items, taxRate, discount, notes },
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
    <div className="thermal-receipt" ref={ref}>
      <div className="thermal-head">
        <h2>{business.name || 'Business'}</h2>
        <p>{business.address}</p>
        <p>{business.phone}</p>
      </div>
      <div className="thermal-line" />
      <div className="thermal-meta">
        <div>
          <span>Receipt:</span>
          <span>{meta.receiptNo}</span>
        </div>
        <div>
          <span>Date:</span>
          <span>{meta.date}</span>
        </div>
        <div>
          <span>Payment:</span>
          <span>{meta.paymentMethod}</span>
        </div>
        <div>
          <span>Delivery:</span>
          <span>{meta.deliveryMethod}</span>
        </div>
      </div>
      <div className="thermal-line" />
      {items.map((i) => (
        <div key={i.id} className="thermal-item">
          <div>{i.description || '-'}</div>
          <div className="thermal-item-row">
            <span>
              {i.qty} x {fmt(i.price)}
            </span>
            <span>{fmt((Number(i.qty) || 0) * (Number(i.price) || 0))}</span>
          </div>
        </div>
      ))}
      <div className="thermal-line" />
      <div className="thermal-item-row">
        <span>Subtotal</span>
        <span>{fmt(subtotal)}</span>
      </div>
      {discountAmt > 0 && (
        <div className="thermal-item-row">
          <span>Discount</span>
          <span>-{fmt(discountAmt)}</span>
        </div>
      )}
      {tax > 0 && (
        <div className="thermal-item-row">
          <span>Tax ({taxRate}%)</span>
          <span>{fmt(tax)}</span>
        </div>
      )}
      <div className="thermal-item-row thermal-total">
        <span>TOTAL</span>
        <span>{fmt(total)}</span>
      </div>
      {meta.status && (
        <div style={{ textAlign: 'center', marginTop: 6 }}>
          <StatusBadge status={meta.status} />
        </div>
      )}
      {notes && (
        <>
          <div className="thermal-line" />
          <div className="thermal-notes">{notes}</div>
        </>
      )}
    </div>
  );
});

export default ThermalPreview;
