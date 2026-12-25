import { supabase } from './supabase';
import { badgeOf } from './bookingStatus';
import { DATE, LONG, MONEY, NUMBER, TEXT, TIME, allRows, day, moment, saveExcel } from './excel';
import { count } from '../../src/lib/billing';
import { rupees, slotName } from '../../src/lib/booking';

const charge = (l) =>
  l.unit ? `${l.name}: ${count(l.qty, l.unit)} × ${rupees(l.rate)} = ${rupees(l.amount)}` : `${l.name}: ${rupees(l.amount)}`;

const fields = [
  ['Reference', 13, TEXT, (b) => b.id.slice(0, 8).toUpperCase()],
  ['Status', 14, TEXT, (b) => badgeOf(b)[0]],
  ['Event date', 14, DATE, (b) => day(b.event_date)],
  ['Day', 12, TEXT, (b) => day(b.event_date).toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' })],
  ['Slot', 11, TEXT, (b) => slotName(b.slot)],
  ['Customer name', 24, TEXT, (b) => b.name],
  ['Phone', 17, TEXT, (b) => b.phone],
  ['Email', 28, TEXT, (b) => b.email],
  ['Event type', 20, TEXT, (b) => b.event_type],
  ['Guests', 10, NUMBER, (b) => b.guests],
  ['Message', 40, LONG, (b) => b.message],
  ['Usual hall rent (₹)', 21, MONEY, (b) => b.bill?.original ?? b.bill?.hall],
  ['Offer %', 11, NUMBER, (b) => b.bill?.offer],
  ['Hall rent (₹)', 16, MONEY, (b) => b.bill?.hall],
  ['Extras and charges', 42, LONG, (b) => b.bill?.lines.map(charge).join('\n')],
  ['Subtotal (₹)', 15, MONEY, (b) => b.bill?.subtotal],
  ['GST %', 10, NUMBER, (b) => b.bill?.gst_percent],
  ['GST (₹)', 12, MONEY, (b) => b.bill?.gst],
  ['Total (₹)', 14, MONEY, (b) => b.bill?.total ?? b.price],
  ['Added after the event', 34, LONG, (b) => b.bill?.usage.map((u) => `${u.name}: ${rupees(u.rate)} per ${u.unit}`).join('\n')],
  ['Booking received', 23, TIME, (b) => moment(b.created_at)],
  ['Invoice opened in WhatsApp', 29, TIME, (b) => moment(b.invoice_sent_at)],
];

/** Every booking, whatever its status. Closed dates are left out. */
export async function exportBookings() {
  const rows = await allRows(() =>
    supabase.from('bookings').select('*').neq('status', 'blocked').order('event_date', { ascending: false }).order('id')
  );
  if (!rows.length) throw new Error('There are no bookings to download yet.');
  await saveExcel(rows, fields, 'Bookings');
}
