import React from 'react';

const LABELS = {
  paid: 'PAID',
  unpaid: 'UNPAID',
  pending: 'PENDING',
  overdue: 'OVERDUE'
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  return (
    <div className={`status-badge status-${status}`}>
      {LABELS[status]}
    </div>
  );
}
