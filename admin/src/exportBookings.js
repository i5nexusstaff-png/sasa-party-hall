import { run, supabase } from './supabase';
import { badgeOf } from './bookingStatus';
import { count } from '../../src/lib/billing';
import { rupees, slotName, today } from '../../src/lib/booking';

const PAGE = 1000; // the database returns at most this many rows at a time

async function allBookings() {
  const rows = [];
  for (;;) {
    const page = await run(
      supabase.from('bookings').select('*').neq('status', 'blocked')
        .order('event_date', { ascending: false }).order('id')
        .range(rows.length, rows.length + PAGE - 1)
    );
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

// Excel has no time zones: the file holds the date and time as read on a clock in India
const IST = 5.5 * 60 * 60 * 1000;
const day = (date) => new Date(`${date}T00:00:00Z`);
const moment = (at) => (at ? new Date(new Date(at).getTime() + IST) : null);

const charge = (l) =>
  l.unit ? `${l.name}: ${count(l.qty, l.unit)} × ${rupees(l.rate)} = ${rupees(l.amount)}` : `${l.name}: ${rupees(l.amount)}`;

const DATE = { type: Date, format: 'dd mmm yyyy', align: 'left' };
const TIME = { type: Date, format: 'dd mmm yyyy h:mm AM/PM', align: 'left' };
const NUMBER = { type: Number };
// 1,25,000 rather than 125,000
const MONEY = { type: Number, format: '[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0' };
const TEXT = { type: String, format: '@' }; // keeps + and 0 at the start of phone numbers
const LONG = { ...TEXT, wrap: true };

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

const line = { borderStyle: 'thin', borderColor: '#E5D5B5' };
const heading = { fontWeight: 'bold', textColor: '#FFF8EA', backgroundColor: '#7B0D17', alignVertical: 'center', height: 26 };

const columns = fields.map(([header, width, look, value]) => ({
  width,
  header: { value: header, ...heading },
  cell: (b) => ({ value: value(b) || (value(b) === 0 ? 0 : undefined), alignVertical: 'top', ...line, ...look }),
}));

/** Saves every booking, whatever its status, as an Excel file on this computer. Closed dates are left out. */
export async function exportBookings() {
  const rows = await allBookings();
  if (!rows.length) throw new Error('There are no bookings to download yet.');
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  await writeExcelFile(rows, {
    columns,
    sheet: 'Bookings',
    orientation: 'landscape',
    stickyRowsCount: 1,
    autoFilter: true,
  }).toFile(`SASA-bookings-${today()}.xlsx`);
}
