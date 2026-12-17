import { FaCheck, FaMoon, FaPhoneAlt, FaStar, FaSun, FaWhatsapp } from 'react-icons/fa';
import { Badge } from './ui';
import { badgeOf } from './bookingStatus';
import { helloLink, invoiceLink } from './whatsapp';
import BillTable from '../../src/components/booking/BillTable';
import { dateLeaf, rupees, slotName, today } from '../../src/lib/booking';

const slotIcon = { morning: FaSun, night: FaMoon, full: FaStar };

const shortTime = (at) =>
  new Date(at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** The date as a calendar leaf, with the slot under it. */
function Leaf({ date, slot }) {
  const { weekday, day, month } = dateLeaf(date);
  const Icon = slotIcon[slot];
  return (
    <div className="flex shrink-0 items-center gap-4 rounded-xl bg-maroon-gradient px-5 py-3 text-cream sm:w-32 sm:flex-col sm:self-start sm:justify-center sm:gap-0 sm:px-3 sm:py-5 sm:text-center">
      <p className="font-heading text-4xl font-bold leading-none sm:order-2 sm:my-1">{day}</p>
      <p className="text-sm sm:contents">
        <span className="block sm:order-1">{weekday}</span>
        <span className="block sm:order-3">{month}</span>
      </p>
      <p className="ml-auto flex items-center gap-1.5 rounded-full bg-gold-light px-3 py-1 text-xs font-bold text-maroon-deep sm:order-4 sm:ml-0 sm:mt-3">
        <Icon aria-hidden="true" size={11} /> {slotName(slot)}
      </p>
    </div>
  );
}

const Fact = ({ name, children }) => (
  <div className="min-w-0">
    <dt className="text-sm text-dark/70">{name}</dt>
    <dd className="break-words font-medium">{children}</dd>
  </div>
);

/**
 * One booking. `taken`: the booking that already holds this slot, if any.
 * `others`: how many more requests ask for the same slot.
 */
export default function BookingCard({ b, taken, others, busy, onStatus, onInvoice }) {
  // Website requests (they carry a bill) had their invoice opened when Confirm was pressed.
  // Bookings typed in by the admin start without one.
  const invoiced = Boolean(b.bill || b.invoice_sent_at);
  const [label, tone] = badgeOf(b);
  const total = b.bill?.total ?? b.price;
  const ahead = b.event_date >= today();
  const asked = b.status === 'pending' && ahead;

  return (
    <li className="card flex flex-col gap-5 !p-4 sm:flex-row sm:!p-5">
      <Leaf date={b.event_date} slot={b.slot} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <h2 className="min-w-0 break-words text-xl">{b.name || 'No name'}</h2>
          <Badge tone={tone}>{label}</Badge>
        </div>
        {taken && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
            This slot is already {taken.status === 'blocked' ? 'closed by you' : `booked by ${taken.name || 'another customer'}`}, so it cannot be confirmed.
          </p>
        )}
        {!taken && others > 0 && (
          <p className="mt-2 rounded-lg bg-gold-light/50 px-3 py-2 text-sm font-medium">
            {others === 1 ? 'Another request asks' : `${others} other requests ask`} for this slot. Only one can be confirmed.
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 lg:grid-cols-4">
          <Fact name="Event">{b.event_type || 'Not given'}</Fact>
          <Fact name="Guests">{b.guests ?? 'Not given'}</Fact>
          <Fact name={b.bill ? 'Total with GST' : 'Price'}>
            <span className="text-lg font-semibold tabular-nums text-maroon">{total != null ? rupees(total) : 'Not set'}</span>
          </Fact>
          <Fact name="Phone">{b.phone || 'Not given'}</Fact>
          {b.email && <div className="col-span-full"><Fact name="Email">{b.email}</Fact></div>}
        </dl>
        {b.message && (
          <div className="mt-3 rounded-lg bg-[#FBF6EC] px-3 py-2">
            <p className="text-sm text-dark/70">Message</p>
            <p className="whitespace-pre-line break-words">{b.message}</p>
          </div>
        )}
        {b.bill && (
          <details className="mt-2 max-w-md">
            <summary className="flex min-h-[2.75rem] w-fit cursor-pointer items-center font-semibold text-maroon underline">See bill</summary>
            <div className="rounded-lg bg-[#FBF6EC] px-4 py-3"><BillTable bill={b.bill} slot={slotName(b.slot)} /></div>
          </details>
        )}

        {/* Same order on every booking: the main one, then contact, and last the one that ends it */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gold/40 pt-4 empty:hidden">
          {asked && (
            <button type="button" disabled={busy || Boolean(taken)} onClick={() => onStatus(b, 'confirmed')} className="b-main max-sm:w-full">
              <FaCheck /> Confirm
            </button>
          )}
          {b.status === 'confirmed' && b.phone && (
            <a
              href={invoiceLink(b)}
              target="_blank"
              rel="noreferrer"
              onClick={() => onInvoice(b)}
              className={`${invoiced || !ahead ? 'b-line' : 'b-main'} max-sm:w-full`}
            >
              <FaWhatsapp /> {invoiced ? 'Send again' : 'Send invoice'}
            </a>
          )}
          {b.phone && (
            <>
              <a href={helloLink(b)} target="_blank" rel="noreferrer" className="b-line max-sm:flex-1"><FaWhatsapp /> WhatsApp</a>
              <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`} className="b-line max-sm:flex-1"><FaPhoneAlt /> Call</a>
            </>
          )}
          {asked && (
            <button type="button" disabled={busy} onClick={() => onStatus(b, 'declined')} className="b-danger max-sm:w-full sm:ml-auto">Decline</button>
          )}
          {b.status === 'confirmed' && ahead && (
            <button type="button" disabled={busy} onClick={() => onStatus(b, 'cancelled')} className="b-danger max-sm:w-full sm:ml-auto">Cancel booking</button>
          )}
        </div>
        {b.status === 'confirmed' && b.invoice_sent_at && (
          <p className="mt-2 text-sm text-green-800">Invoice opened in WhatsApp: {shortTime(b.invoice_sent_at)}</p>
        )}
      </div>
    </li>
  );
}
