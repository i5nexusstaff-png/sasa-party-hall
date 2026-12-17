import { rupees } from '../../lib/booking';
import { count } from '../../lib/billing';

function Row({ label, detail, children, className = '' }) {
  return (
    <tr className={className}>
      <th scope="row" className="py-2.5 pr-4 text-left font-medium">
        {label}
        {detail && <span className="block text-sm font-normal opacity-80">{detail}</span>}
      </th>
      <td className="whitespace-nowrap py-2.5 text-right align-top tabular-nums">{children}</td>
    </tr>
  );
}

/** The lines of a bill made by makeBill() or saved with a booking. `slot` is "Morning", "Night" or "Full Day". */
export default function BillTable({ bill, slot }) {
  const offer = bill.original != null && bill.original > bill.hall;
  return (
    <>
      <table className="w-full">
        <thead className="sr-only"><tr><th scope="col">Item</th><th scope="col">Amount</th></tr></thead>
        <tbody className="divide-y divide-gold/40">
          <Row label="Hall rent" detail={slot}>{bill.hall == null ? 'Contact us' : rupees(offer ? bill.original : bill.hall)}</Row>
          {offer && (
            <Row label={`Offer, ${bill.offer}% off`} className="font-semibold text-green-800 dark:text-green-300">
              −{rupees(bill.original - bill.hall)}
            </Row>
          )}
          {bill.lines.map((l) => (
            <Row key={l.name} label={l.name} detail={l.unit && `${count(l.qty, l.unit)} × ${rupees(l.rate)}`}>{rupees(l.amount)}</Row>
          ))}
        </tbody>
        {bill.total != null && (
          <tbody className="border-t-2 border-gold">
            {bill.gst_percent > 0 && (
              <>
                <Row label="Subtotal">{rupees(bill.subtotal)}</Row>
                <Row label={`GST ${bill.gst_percent}%`}>{rupees(bill.gst)}</Row>
              </>
            )}
            <Row label="Total" className="border-t border-gold/40 text-xl font-bold text-maroon dark:text-gold-light [&>th]:font-bold">{rupees(bill.total)}</Row>
          </tbody>
        )}
      </table>
      {bill.total == null && <p className="border-t-2 border-gold py-3 font-medium">We will tell you the hall rent and the total when we call you.</p>}
      {bill.usage.length > 0 && (
        <div className="mt-3 rounded-xl border border-gold/60 bg-gold-light/25 px-4 py-3 text-sm dark:bg-white/5">
          <p className="font-semibold">Added after your event, not in the total</p>
          {bill.usage.map((u) => (
            <p key={u.name}>{u.name}: {rupees(u.rate)} per {u.unit} used{bill.gst_percent > 0 && `, plus ${bill.gst_percent}% GST`}</p>
          ))}
        </div>
      )}
    </>
  );
}
