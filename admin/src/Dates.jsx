import { useState } from 'react';
import { FaMoon, FaStar, FaSun } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { ErrorNote, Label, Loading, Title } from './ui';
import Billing from './Billing';
import OfferForm from './OfferForm';
import { Tabs } from './controls';
import Price from '../../src/components/booking/Price';
import MonthCalendar, { specialLook } from '../../src/components/booking/MonthCalendar';
import { SLOTS, addMonths, longDate, monthEnd, monthName, monthOf, rupees, slotName, today } from '../../src/lib/booking';

const holds = (b, slot) => b.slot === slot || b.slot === 'full' || slot === 'full';
const isWeekend = (date) => [0, 6].includes(new Date(`${date}T12:00:00`).getDay());

/** One slot on the chosen date: who has it, its price, open or close it. */
function SlotRow({ date, slot, holders, own: ownPrice, usual, special, deal, onChanged }) {
  const { busy, error, act } = useAction();
  const [price, setPrice] = useState(ownPrice ?? '');
  const booked = holders.filter((b) => b.status === 'confirmed');
  const closed = holders.filter((b) => b.status === 'blocked');
  const own = closed.find((b) => b.slot === slot);

  const save = async (fn) => {
    await act(fn);
    onChanged();
  };
  const savePrice = (e) => {
    e.preventDefault();
    save(() =>
      price === ''
        ? run(supabase.from('date_rates').delete().eq('event_date', date).eq('slot', slot))
        : run(supabase.from('date_rates').upsert({ event_date: date, slot, price: Number(price) }))
    );
  };

  let state = <span className="font-semibold text-green-800">Open</span>;
  if (booked.length) state = <span className="font-semibold text-maroon">Booked: {booked.map((b) => `${b.name || 'Customer'} (${slotName(b.slot)})`).join(', ')}</span>;
  else if (closed.length) state = <span className="font-semibold text-red-800">Closed{own ? '' : ` (${closed.map((b) => slotName(b.slot)).join(', ')})`}</span>;

  return (
    <li className="border-t border-gold/40 py-4 first:border-0 first:pt-0">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-baseline gap-x-3 text-lg">
            {slotName(slot)}
            <span className="font-body text-xl font-semibold text-maroon">{(ownPrice ?? usual) != null ? <Price price={deal?.price ?? ownPrice ?? usual} original={deal?.original} /> : 'No price'}</span>
            <span className={`font-body text-xs font-semibold ${special && ownPrice == null ? 'rounded-full bg-gold-light px-2 py-0.5 text-maroon-deep' : 'text-dark/70'}`}>
              {ownPrice != null ? 'Own price' : special ? 'Special rate' : 'Usual rate'}
            </span>
            {deal?.original != null && <span className="rounded-full bg-maroon px-2 py-0.5 font-body text-xs font-semibold text-gold-light">{deal.offer}% off</span>}
          </h3>
          <p className="break-words text-sm">{state}</p>
        </div>
        {own && (
          <button type="button" disabled={busy} className="b-line shrink-0" onClick={() => save(() => run(supabase.from('bookings').delete().eq('id', own.id)))}>
            Open again
          </button>
        )}
        {!holders.length && (
          <button type="button" disabled={busy} className="b-danger shrink-0" onClick={() => save(() => run(supabase.from('bookings').insert({ event_date: date, slot, status: 'blocked' })))}>
            Close slot
          </button>
        )}
      </div>
      <form onSubmit={savePrice} className="mt-3 flex items-end gap-2">
        <div className="flex-1">
          <Label text="Change price for this date only (₹)">
            <input
              className="field" type="number" min="0" inputMode="numeric" value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder={usual != null ? `${special ? 'Special' : 'Usual'} ${rupees(usual)}` : 'No price set'}
            />
          </Label>
        </div>
        <button type="submit" disabled={busy || String(ownPrice ?? '') === String(price)} className="b-main">Save</button>
      </form>
      <div className="mt-2"><ErrorNote>{error}</ErrorNote></div>
    </li>
  );
}

function UsualRates({ rates, onSaved }) {
  const { busy, error, act } = useAction();
  const [done, setDone] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const number = (k) => (f.get(k) === '' ? null : Number(f.get(k)));
    const rows = SLOTS.map(({ id }) => ({
      slot: id, timing: f.get(`${id}-timing`).trim(), weekday_price: number(`${id}-weekday`), weekend_price: number(`${id}-weekend`),
      special_price: number(`${id}-special`),
    }));
    const ok = await act(() => run(supabase.from('slot_rates').upsert(rows)));
    setDone(ok);
    if (ok) onSaved();
  };
  return (
    <form onSubmit={save} onChange={() => setDone(false)} className="card">
      <h2 className="text-2xl">Rates</h2>
      <p className="mt-1 text-dark/80">Special dates (gold in the calendar) use the gold rate. All other dates use the normal rates. Leave a price empty to show “Contact us for price”.</p>
      <div className="mt-5 space-y-5">
        {SLOTS.map(({ id, name }) => {
          const r = rates.find((x) => x.slot === id) ?? {};
          return (
            <fieldset key={id} className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <legend className="mb-2 font-heading text-lg font-bold">{name}</legend>
              <Label text="Timing shown to customers"><input className="field" name={`${id}-timing`} defaultValue={r.timing} maxLength={60} placeholder="Example: 8 AM to 2 PM" /></Label>
              <Label text="Monday to Friday (₹)"><input className="field" type="number" min="0" name={`${id}-weekday`} defaultValue={r.weekday_price ?? ''} /></Label>
              <Label text="Saturday and Sunday (₹)"><input className="field" type="number" min="0" name={`${id}-weekend`} defaultValue={r.weekend_price ?? ''} /></Label>
              <Label text={<span className="flex items-center gap-1.5 font-semibold text-maroon"><FaStar size={11} /> Special dates (₹)</span>}>
                <input className="field !border-2 !border-gold !bg-gold-light/40 font-semibold" type="number" min="0" name={`${id}-special`} defaultValue={r.special_price ?? ''} />
              </Label>
            </fieldset>
          );
        })}
      </div>
      <div className="mt-6 space-y-3">
        <ErrorNote>{error}</ErrorNote>
        <div className="flex items-center gap-4">
          <button type="submit" disabled={busy} className="b-main">{busy ? 'Saving…' : 'Save rates'}</button>
          {done && <span role="status" className="text-sm font-medium text-green-800">Saved. The website is updated.</span>}
        </div>
      </div>
    </form>
  );
}

export default function Dates() {
  const now = today();
  const [month, setMonth] = useState(monthOf(now));
  const [date, setDate] = useState(now);
  const [part, setPart] = useState('calendar');
  const { data, error, reload } = useLoad(async () => {
    const from = `${month}-01`;
    const to = monthEnd(month);
    const [bookings, prices, special, rates, upcoming, settings, deals] = await Promise.all([
      run(supabase.from('bookings').select('id,event_date,slot,status,name').in('status', ['confirmed', 'blocked']).gte('event_date', from).lte('event_date', to)),
      run(supabase.from('date_rates').select('*').gte('event_date', from).lte('event_date', to)),
      run(supabase.from('special_dates').select('*').gte('event_date', from).lte('event_date', to)),
      run(supabase.from('slot_rates').select('*')),
      run(supabase.from('special_dates').select('*').gt('event_date', to).order('event_date').limit(1)),
      run(supabase.from('site_settings').select('*').single()),
      run(supabase.rpc('get_availability', { from_date: from, to_date: to })), // final prices, as customers see them
    ]);
    return { month, bookings, prices, special, rates, next: upcoming[0], settings, deals };
  }, [month]);
  const ready = data?.month === month;
  const marked = ready && data.special.find((s) => s.event_date === date);

  const day = (d) => {
    if (d < now) return { disabled: true, label: longDate(d), className: 'border-transparent text-dark/40' };
    const list = ready ? data.bookings.filter((b) => b.event_date === d) : [];
    const mark = (slot, Icon) => {
      const b = list.find((x) => holds(x, slot));
      const color = !b ? 'text-green-800' : b.status === 'confirmed' ? 'text-maroon' : 'text-dark/30';
      return { el: <Icon className={date === d ? 'text-gold-light' : color} />, word: !b ? 'open' : b.status === 'confirmed' ? 'booked' : 'closed' };
    };
    const m = mark('morning', FaSun);
    const n = mark('night', FaMoon);
    const special = ready && data.special.find((s) => s.event_date === d);
    const priced = ready && data.prices.some((s) => s.event_date === d);
    return {
      label: `${longDate(d)}, morning ${m.word}, night ${n.word}${special ? `, ${special.name}` : ''}${priced ? ', own price' : ''}`,
      special: Boolean(special),
      className: `${special ? specialLook : 'border-dark/15 bg-white hover:border-maroon'} ${priced ? '!border-2 !border-dashed !border-maroon' : ''}`,
      content: ready && <span className="mt-1.5 flex gap-1.5 text-xs sm:text-sm">{m.el}{n.el}</span>,
    };
  };

  return (
    <>
      <Title note="Open or close dates, and set what customers pay.">Dates and Rates</Title>
      <Tabs
        label="Parts of Dates and Rates"
        value={part}
        onChange={setPart}
        tabs={[
          { id: 'calendar', name: 'Calendar' },
          { id: 'rates', name: 'Rates' },
          { id: 'offer', name: 'Booking offer', short: 'Offer', count: data?.settings.offer_percent && `${data.settings.offer_percent}%` },
          { id: 'billing', name: 'Billing' },
        ]}
      />
      <div className="mb-4"><ErrorNote>{error}</ErrorNote></div>
      {part !== 'calendar' && !data && !error && <Loading />}
      <div className={`items-start gap-6 xl:grid-cols-[1.3fr_1fr] ${part === 'calendar' ? 'grid' : 'hidden'}`}>
        <div className="card !p-3 sm:!p-6">
          {ready && (data.special.length > 0 || data.next) && (
            <p className={`mb-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-xl border px-4 py-2.5 text-center font-semibold ${specialLook}`}>
              <FaStar aria-hidden="true" size={13} />
              {data.special.length > 0 ? (
                `${data.special.length} special ${data.special.length === 1 ? 'date' : 'dates'} in ${monthName(month)}`
              ) : (
                <>
                  Next special date: {longDate(data.next.event_date)}
                  <button type="button" className="b-main" onClick={() => { setMonth(monthOf(data.next.event_date)); setDate(data.next.event_date); }}>Show</button>
                </>
              )}
            </p>
          )}
          <MonthCalendar
            month={month}
            onMonth={(m) => { setMonth(m); setDate(null); }}
            min={monthOf(now)}
            max={addMonths(monthOf(now), 17)}
            selected={date}
            onSelect={setDate}
            day={day}
          />
          <p className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            <span className="flex items-center gap-2"><FaSun className="text-green-700" /> Open</span>
            <span className="flex items-center gap-2"><FaSun className="text-maroon" /> Booked</span>
            <span className="flex items-center gap-2"><FaSun className="text-dark/30" /> Closed</span>
            <span className="flex items-center gap-2"><span className={`grid h-5 w-5 place-items-center rounded border ${specialLook}`}><FaStar size={9} /></span> Special date</span>
            <span className="flex items-center gap-2"><span className="h-5 w-5 rounded border-2 border-dashed border-maroon" /> Own price</span>
          </p>
        </div>

        <div className="card">
          {!ready && !error && <Loading />}
          {!date && ready && <p className="py-8 text-center">Choose a date to change its price or close a slot.</p>}
          {date && ready && (
            <>
              <div className={`mb-5 ${marked ? `rounded-xl border px-4 py-3 ${specialLook}` : ''}`}>
                <h2 className="text-2xl">{longDate(date)}</h2>
                {marked && <p className="mt-1 flex items-center gap-2 font-semibold"><FaStar size={13} /> {marked.name}</p>}
              </div>
              <ul>
                {SLOTS.map(({ id }) => {
                  const own = data.prices.find((s) => s.event_date === date && s.slot === id)?.price;
                  const rate = data.rates.find((r) => r.slot === id);
                  return (
                    <SlotRow
                      key={`${date}-${id}-${own ?? ''}`}
                      date={date}
                      slot={id}
                      holders={data.bookings.filter((b) => b.event_date === date && holds(b, id))}
                      own={own}
                      usual={marked ? rate?.special_price : isWeekend(date) ? rate?.weekend_price : rate?.weekday_price}
                      special={Boolean(marked)}
                      deal={data.deals.find((x) => x.day === date && x.slot === id)}
                      onChanged={reload}
                    />
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
      {part === 'rates' && data && <UsualRates rates={data.rates} onSaved={reload} />}
      {part === 'offer' && data && <OfferForm settings={data.settings} rates={data.rates} onSaved={reload} />}
      {part === 'billing' && data && <Billing rates={data.rates} />}
    </>
  );
}
