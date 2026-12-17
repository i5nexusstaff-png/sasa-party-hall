import { useState } from 'react';
import { FaTag } from 'react-icons/fa';
import { run, supabase, useAction } from './supabase';
import { ErrorNote, Label } from './ui';
import Price from '../../src/components/booking/Price';
import { SLOTS } from '../../src/lib/booking';

const off = (price, percent) => Math.round((price * (100 - percent)) / 100);

/** Percent off the slot prices, shown on the website as a crossed-out price and the offer price. */
export default function OfferForm({ settings, rates, onSaved }) {
  const blank = { percent: '', from: '', to: '', special: true };
  const [form, setForm] = useState({
    percent: settings.offer_percent ?? '',
    from: settings.offer_from ?? '',
    to: settings.offer_to ?? '',
    special: settings.offer_special ?? true,
  });
  const [done, setDone] = useState('');
  const { busy, error, act } = useAction();
  const running = settings.offer_percent != null;

  const set = (key) => (e) => {
    setDone('');
    setForm({ ...form, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  };
  const store = async (f, message) => {
    const ok = await act(async () => {
      if (f.from && f.to && f.to < f.from) throw new Error('The last date must be after the first date.');
      await run(supabase.from('site_settings').update({
        offer_percent: f.percent === '' ? null : Number(f.percent),
        offer_from: f.from || null,
        offer_to: f.to || null,
        offer_special: f.special,
      }).eq('id', true));
    });
    if (!ok) return;
    setForm(f);
    setDone(message);
    onSaved();
  };

  const percent = Number(form.percent);
  const examples = percent >= 1 && percent <= 90 ? SLOTS.filter((s) => rates.find((r) => r.slot === s.id)?.weekday_price) : [];

  return (
    <form onSubmit={(e) => { e.preventDefault(); store(form, 'Saved. The offer is on the website.'); }} className="card">
      <h2 className="flex flex-wrap items-center gap-3 text-2xl">
        <FaTag className="text-maroon" size={20} /> Booking offer
        <span className={`rounded-full px-3 py-1 font-body text-sm font-semibold ${running ? 'bg-maroon text-gold-light' : 'bg-dark/10 text-dark/75'}`}>
          {running ? `${settings.offer_percent}% off is running` : 'No offer running'}
        </span>
      </h2>
      <p className="mt-1 text-dark/80">Customers see the old price crossed out and the offer price next to it. Leave both dates empty to give the offer on every date.</p>
      <div className="mt-5 grid items-end gap-3 sm:grid-cols-3">
        <Label text="Offer (%)"><input className="field" type="number" required min="1" max="90" step="1" inputMode="numeric" placeholder="Example: 10" value={form.percent} onChange={set('percent')} /></Label>
        <Label text="First event date (optional)"><input className="field" type="date" value={form.from} onChange={set('from')} /></Label>
        <Label text="Last event date (optional)"><input className="field" type="date" value={form.to} onChange={set('to')} /></Label>
      </div>
      <label className="mt-4 flex w-fit cursor-pointer items-center gap-3">
        <input type="checkbox" className="h-5 w-5 accent-maroon" checked={form.special} onChange={set('special')} /> Give the offer on special dates too
      </label>
      {examples.length > 0 && (
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-[#FBF6EC] px-4 py-3">
          {examples.map((s) => {
            const price = rates.find((r) => r.slot === s.id).weekday_price;
            return <span key={s.id}>{s.name}: <Price price={off(price, percent)} original={price} className="font-semibold text-maroon" /></span>;
          })}
        </p>
      )}
      <div className="mt-5 space-y-3">
        <ErrorNote>{error}</ErrorNote>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className="b-main">{busy ? 'Saving…' : 'Save offer'}</button>
          {running && <button type="button" disabled={busy} onClick={() => store(blank, 'Offer removed. The website shows normal prices.')} className="b-danger">Remove offer</button>}
          {done && <span role="status" className="text-sm font-medium text-green-800">{done}</span>}
        </div>
      </div>
    </form>
  );
}
