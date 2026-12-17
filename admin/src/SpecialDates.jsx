import { useState } from 'react';
import { FaStar } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { Empty, ErrorNote, Label, Loading, Title } from './ui';
import MonthCalendar, { specialLook } from '../../src/components/booking/MonthCalendar';
import { SLOTS, addMonths, longDate, monthName, monthOf, today } from '../../src/lib/booking';

function SpecialRates({ rates, onSaved }) {
  const { busy, error, act } = useAction();
  const [done, setDone] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ok = await act(() =>
      Promise.all(SLOTS.map(({ id }) =>
        run(supabase.from('slot_rates').update({ special_price: f.get(id) === '' ? null : Number(f.get(id)) }).eq('slot', id))
      ))
    );
    setDone(ok);
    if (ok) onSaved();
  };
  return (
    <form onSubmit={save} onChange={() => setDone(false)} className="card">
      <h2 className="text-2xl">Special date rate</h2>
      <p className="mt-1 text-sm text-dark/80">Charged on every special date. Leave empty to show “Contact us for price”.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {SLOTS.map(({ id, name }) => (
          <Label key={id} text={`${name} (₹)`}>
            <input className="field" type="number" min="0" inputMode="numeric" name={id} defaultValue={rates.find((r) => r.slot === id)?.special_price ?? ''} />
          </Label>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <ErrorNote>{error}</ErrorNote>
        <div className="flex items-center gap-4">
          <button type="submit" disabled={busy} className="b-main">{busy ? 'Saving…' : 'Save rate'}</button>
          {done && <span role="status" className="text-sm font-medium text-green-800">Saved. The website is updated.</span>}
        </div>
      </div>
    </form>
  );
}

export default function SpecialDates() {
  const now = today();
  const [month, setMonth] = useState(null);
  const [name, setName] = useState('Muhurtham Day');
  const action = useAction();
  const { data, error, reload } = useLoad(async () => {
    const [dates, rates] = await Promise.all([
      run(supabase.from('special_dates').select('*').gte('event_date', now).order('event_date')),
      run(supabase.from('slot_rates').select('*')),
    ]);
    return { dates, rates };
  }, []);

  const find = (d) => data.dates.find((s) => s.event_date === d);
  const toggle = async (d) => {
    if (action.busy) return;
    await action.act(() =>
      find(d)
        ? run(supabase.from('special_dates').delete().eq('event_date', d))
        : run(supabase.from('special_dates').insert({ event_date: d, name: name.trim() || 'Special Date' }))
    );
    reload();
  };

  if (!data) {
    return (
      <>
        <Title>Special Dates</Title>
        {error ? <ErrorNote>{error}</ErrorNote> : <Loading />}
      </>
    );
  }

  // Open on the first month that has a special date
  const shown = month ?? monthOf(data.dates[0]?.event_date ?? now);
  const inMonth = data.dates.filter((s) => monthOf(s.event_date) === shown);

  const day = (d) => {
    if (d < now) return { disabled: true, label: longDate(d), className: 'border-transparent text-dark/40' };
    const s = find(d);
    return {
      label: `${longDate(d)}${s ? `, ${s.name}` : ''}`,
      pressed: Boolean(s),
      special: Boolean(s),
      className: s ? specialLook : 'border-dark/15 bg-white hover:border-maroon',
    };
  };

  return (
    <>
      <Title note="Muhurtham days and festivals. They are gold in the calendar and have their own rate.">Special Dates</Title>
      <div className="mb-4"><ErrorNote>{action.error || error}</ErrorNote></div>
      <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="card !p-3 sm:!p-6">
          <p className="mb-4 text-center">Tap a date to mark it as special. Tap it again to remove it.</p>
          <MonthCalendar month={shown} onMonth={setMonth} min={monthOf(now)} max={addMonths(monthOf(now), 17)} onSelect={toggle} day={day} />
        </div>
        <div className="space-y-6">
          <SpecialRates rates={data.rates} onSaved={reload} />
          <div className="card">
            <h2 className="text-2xl">{monthName(shown)}</h2>
            <p className="mb-4 mt-1 text-sm text-dark/80">{inMonth.length} this month, {data.dates.length} coming up in total</p>
            <Label text="Name for new dates, shown to customers">
              <input className="field" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
            </Label>
            <div className="mt-4">
              {inMonth.length === 0 ? (
                <Empty>No special dates this month.</Empty>
              ) : (
                <ul className="divide-y divide-gold/40">
                  {inMonth.map((s) => (
                    <li key={s.event_date} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0">
                        <span className="block font-medium">{longDate(s.event_date)}</span>
                        <span className="flex items-center gap-1.5 text-sm text-maroon"><FaStar size={10} /> {s.name}</span>
                      </span>
                      <button type="button" disabled={action.busy} onClick={() => toggle(s.event_date)} className="b-danger shrink-0">Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
