import { rupees } from './booking';

/** How a charge reaches the bill. Set per charge in the admin, under Dates & Rates > Billing. */
export const KINDS = [
  { id: 'fixed', name: 'On every booking' },
  { id: 'extra', name: 'Only if the customer adds it' },
  { id: 'each', name: 'Customer enters how many' },
  { id: 'usage', name: 'After the event, by use' },
];
/** Kinds with a price per chair, unit, plate … */
export const hasUnit = (kind) => kind === 'each' || kind === 'usage';

/**
 * The whole bill, worked out the same way as make_bill() in supabase/setup.sql,
 * which checks it again when the request is sent. `extras`: { itemId: howMany }.
 */
export function makeBill({ price, original = null, offer = null }, items, gst, extras = {}) {
  const qty = ({ id, kind }) => {
    if (kind === 'fixed') return 1;
    const n = extras[id] || 0;
    return kind === 'extra' ? Math.min(n, 1) : kind === 'each' ? n : 0;
  };
  const lines = items
    .filter((i) => qty(i) > 0)
    .map((i) => ({ name: i.name, unit: i.unit, qty: qty(i), rate: i.amount, amount: qty(i) * i.amount }));
  const usage = items.filter((i) => i.kind === 'usage').map((i) => ({ name: i.name, unit: i.unit, rate: i.amount }));

  // No hall price ("Contact us for price") means there is no total either
  const subtotal = price == null ? null : lines.reduce((sum, l) => sum + l.amount, price);
  const tax = subtotal == null ? null : Math.round((subtotal * gst) / 100);
  return { hall: price ?? null, original, offer, lines, usage, subtotal, gst_percent: gst, gst: tax, total: subtotal == null ? null : subtotal + tax };
}

export const count = (n, unit) => `${n.toLocaleString('en-IN')} ${unit}${n === 1 ? '' : 's'}`;

/** The bill as lines for a WhatsApp message. */
export const billText = (bill) => [
  bill.hall != null && `Hall rent: ${rupees(bill.hall)}${bill.offer ? ` (${bill.offer}% off)` : ''}`,
  ...bill.lines.map((l) => `${l.name}${l.unit ? ` (${count(l.qty, l.unit)})` : ''}: ${rupees(l.amount)}`),
  bill.gst > 0 && `GST ${bill.gst_percent}%: ${rupees(bill.gst)}`,
  bill.total != null && `*Total: ${rupees(bill.total)}*`,
  ...bill.usage.map((u) => `${u.name}: ${rupees(u.rate)} per ${u.unit}, added after the event`),
].filter(Boolean);
