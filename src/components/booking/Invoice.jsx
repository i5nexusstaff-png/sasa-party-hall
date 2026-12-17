import { FaCheck } from 'react-icons/fa';
import BillTable from './BillTable';
import { hasUnit } from '../../lib/billing';
import { longDate, rupees, slotName } from '../../lib/booking';

const MAX = 9999;

/** Optional extras to choose, then the invoice they add up to. `locked` once the request is sent. */
export default function Invoice({ date, slot, bill, items, extras, onExtras, locked }) {
  const choices = items.filter((i) => i.kind === 'extra' || i.kind === 'each');
  const set = (id, n) => onExtras({ ...extras, [id]: n });

  return (
    <div className="space-y-6 text-dark dark:text-cream">
      {!locked && choices.length > 0 && (
        <fieldset className="rounded-3xl border border-gold/40 bg-white p-6 shadow-soft dark:bg-white/5 sm:p-8">
          <legend className="sr-only">Extras</legend>
          <h2 className="text-2xl font-bold">Add Extras</h2>
          <p className="mt-1 text-dark/75 dark:text-cream/75">Only if you need them.</p>
          <div className="mt-5 grid gap-3">
            {choices.map((i) => {
              const on = extras[i.id] > 0;
              return (
                <label
                  key={i.id}
                  className={`flex min-h-[4rem] cursor-pointer items-center gap-4 rounded-2xl border-2 px-4 py-3 transition-colors
                    focus-within:ring-2 focus-within:ring-gold ${on ? 'border-gold bg-gold-light/30 dark:bg-gold/15' : 'border-gold/30 hover:border-gold'}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-semibold">{i.name}</span>
                    <span className="text-sm">{rupees(i.amount)}{hasUnit(i.kind) && ` per ${i.unit}`}</span>
                  </span>
                  {i.kind === 'extra' ? (
                    <>
                      <input type="checkbox" className="sr-only" checked={on} onChange={(e) => set(i.id, e.target.checked ? 1 : 0)} />
                      <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 ${on ? 'border-maroon bg-maroon text-gold-light' : 'border-dark/40 dark:border-cream/50'}`}>
                        {on && <FaCheck size={13} />}
                      </span>
                    </>
                  ) : (
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={`${i.name}: how many ${i.unit}s`}
                      placeholder="0"
                      value={extras[i.id] || ''}
                      onChange={(e) => set(i.id, Math.min(MAX, Number(e.target.value.replace(/\D/g, ''))))}
                      className="h-11 w-24 shrink-0 rounded-xl border border-gold bg-white px-3 text-right font-semibold text-dark outline-none dark:bg-dark/40 dark:text-cream"
                    />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <section aria-label="Invoice" className="overflow-hidden rounded-3xl border-2 border-gold bg-white shadow-soft dark:bg-dark-soft">
        <div className="flex items-center justify-between gap-4 bg-maroon-deep px-6 py-5 text-cream sm:px-8">
          <div>
            <h2 className="text-2xl font-bold text-white">Invoice</h2>
            <p className="min-[360px]:whitespace-nowrap text-[0.8rem] text-gold-light sm:text-sm">Estimate for your booking</p>
          </div>
          <img src="/logo-mark.webp" width="400" height="109" alt="SASA Party Hall" className="h-7 w-auto sm:h-10" />
        </div>
        <div className="p-6 sm:p-8">
          <p className="mb-3 font-semibold text-maroon dark:text-gold">{longDate(date)}</p>
          <div aria-live="polite"><BillTable bill={bill} slot={slotName(slot)} /></div>
        </div>
      </section>
    </div>
  );
}
