import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { formatCurrency } from './currency';

/* ---------- PDF (A4 text-based) ---------- */
export const exportPDF = ({ data, filename }) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const { business, customer, meta, items, taxRate, discount, notes, currency } = data;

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
  const fmt = (n) => formatCurrency(n, currency);

  doc.setFontSize(22);
  doc.setTextColor(37, 99, 235);
  doc.text('RECEIPT', 200, 20, { align: 'right' });

  doc.setFontSize(11);
  doc.setTextColor(30);
  doc.text(business.name || 'Business Name', 14, 20);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(business.address || '', 14, 26);
  doc.text(`${business.phone || ''}  ${business.email || ''}`, 14, 31);

  doc.setTextColor(30);
  doc.setFontSize(10);
  doc.text(`Receipt #: ${meta.receiptNo}`, 200, 30, { align: 'right' });
  doc.text(`Date: ${meta.date}`, 200, 36, { align: 'right' });
  doc.text(`Payment: ${meta.paymentMethod}`, 200, 42, { align: 'right' });
  doc.text(`Delivery: ${meta.deliveryMethod}`, 200, 48, { align: 'right' });

  doc.setDrawColor(220);
  doc.line(14, 55, 200, 55);

  doc.setFontSize(10);
  doc.setTextColor(30);
  doc.text('BILL TO', 14, 63);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(customer.name || '', 14, 69);
  doc.text(customer.email || '', 14, 74);
  doc.text(customer.address || '', 14, 79);

  autoTable(doc, {
    startY: 90,
    head: [['Description', 'Qty', 'Price', 'Amount']],
    body: items.map((i) => [
      i.description || '-',
      i.qty,
      fmt(i.price),
      fmt((Number(i.qty) || 0) * (Number(i.price) || 0))
    ]),
    headStyles: { fillColor: [37, 99, 235], textColor: 255 },
    styles: { fontSize: 9 },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' }
    }
  });

  let y = doc.lastAutoTable.finalY + 10;
  const lines = [
    ['Subtotal', fmt(subtotal)],
    ...(discountAmt > 0 ? [['Discount', `-${fmt(discountAmt)}`]] : []),
    ...(tax > 0 ? [[`Tax (${taxRate}%)`, fmt(tax)]] : []),
    ['TOTAL', fmt(total)]
  ];

  lines.forEach(([label, value], idx) => {
    const isTotal = idx === lines.length - 1;
    doc.setFontSize(isTotal ? 12 : 10);
    doc.setTextColor(isTotal ? 30 : 100);
    doc.setFont(undefined, isTotal ? 'bold' : 'normal');
    doc.text(label, 160, y);
    doc.text(value, 200, y, { align: 'right' });
    y += isTotal ? 8 : 6;
  });

  if (meta.status) {
    y += 4;
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(37, 99, 235);
    doc.text(`STATUS: ${meta.status.toUpperCase()}`, 14, y);
  }

  if (notes) {
    y += 10;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text('NOTES', 14, y);
    doc.text(doc.splitTextToSize(notes, 180), 14, y + 5);
  }

  doc.save(`${filename}.pdf`);
};

/* ---------- Excel / CSV / Sheets ---------- */
export const exportSpreadsheet = ({ data, filename, type = 'xlsx' }) => {
  const { business, customer, meta, items, taxRate, discount, notes, currency } = data;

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

  const rows = [
    ['ReceiptX Export'],
    [],
    ['Business', business.name],
    ['Address', business.address],
    ['Phone', business.phone],
    ['Email', business.email],
    [],
    ['Receipt #', meta.receiptNo],
    ['Date', meta.date],
    ['Payment Method', meta.paymentMethod],
    ['Delivery Method', meta.deliveryMethod],
    ['Status', meta.status || 'None'],
    [],
    ['BILL TO'],
    ['Name', customer.name],
    ['Email', customer.email],
    ['Address', customer.address],
    [],
    ['Description', 'Qty', 'Price', 'Amount'],
    ...items.map((i) => [
      i.description,
      Number(i.qty) || 0,
      Number(i.price) || 0,
      (Number(i.qty) || 0) * (Number(i.price) || 0)
    ]),
    [],
    ['Subtotal', subtotal],
    ['Discount', discountAmt],
    [`Tax (${taxRate}%)`, tax],
    ['TOTAL', total],
    ['Currency', currency],
    [],
    ['Notes', notes]
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Receipt');

  if (type === 'csv') {
    XLSX.writeFile(wb, `${filename}.csv`, { bookType: 'csv' });
  } else {
    XLSX.writeFile(wb, `${filename}.xlsx`);
  }
};

/* ---------- Image (PNG) ---------- */
export const exportImage = async ({ element, filename }) => {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff'
  });
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

/* ---------- Thermal PDF (80mm) ---------- */
export const exportThermalPDF = ({ data, filename }) => {
  const { business, meta, items, taxRate, discount, notes, currency } = data;
  const doc = new jsPDF({ unit: 'mm', format: [80, 297] });
  const fmt = (n) => formatCurrency(n, currency);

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

  let y = 10;
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text(business.name || 'Business', 40, y, { align: 'center' });
  y += 6;
  doc.setFontSize(8);
  doc.setFont(undefined, 'normal');
  doc.text(business.address || '', 40, y, { align: 'center', maxWidth: 70 });
  y += 5;
  doc.text(business.phone || '', 40, y, { align: 'center' });
  y += 6;
  doc.text('--------------------------------', 40, y, { align: 'center' });
  y += 5;
  doc.text(`Receipt: ${meta.receiptNo}`, 5, y);
  y += 4;
  doc.text(`Date: ${meta.date}`, 5, y);
  y += 4;
  doc.text(`Payment: ${meta.paymentMethod}`, 5, y);
  y += 4;
  doc.text(`Delivery: ${meta.deliveryMethod}`, 5, y);
  y += 4;
  doc.text('--------------------------------', 40, y, { align: 'center' });
  y += 5;

  items.forEach((i) => {
    doc.text(i.description || '-', 5, y);
    y += 4;
    doc.text(`  ${i.qty} x ${fmt(i.price)}`, 5, y);
    doc.text(fmt((Number(i.qty) || 0) * (Number(i.price) || 0)), 75, y, {
      align: 'right'
    });
    y += 4;
  });

  doc.text('--------------------------------', 40, y, { align: 'center' });
  y += 5;
  doc.text('Subtotal', 5, y);
  doc.text(fmt(subtotal), 75, y, { align: 'right' });
  y += 4;
  if (discountAmt > 0) {
    doc.text('Discount', 5, y);
    doc.text(`-${fmt(discountAmt)}`, 75, y, { align: 'right' });
    y += 4;
  }
  if (tax > 0) {
    doc.text(`Tax (${taxRate}%)`, 5, y);
    doc.text(fmt(tax), 75, y, { align: 'right' });
    y += 4;
  }
  doc.setFont(undefined, 'bold');
  doc.text('TOTAL', 5, y);
  doc.text(fmt(total), 75, y, { align: 'right' });
  y += 6;

  if (meta.status) {
    doc.setFont(undefined, 'normal');
    doc.text(`STATUS: ${meta.status.toUpperCase()}`, 40, y, { align: 'center' });
    y += 5;
  }

  if (notes) {
    doc.setFontSize(7);
    doc.text('Notes:', 5, y);
    y += 4;
    doc.text(doc.splitTextToSize(notes, 70), 5, y);
  }

  doc.save(`${filename}-thermal.pdf`);
};
