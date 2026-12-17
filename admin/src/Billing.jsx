import { useState } from 'react';
import { FaFileInvoiceDollar, FaPlus, FaTrashAlt } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { ErrorNote, Label, Loading } from './ui';
import BillTable from '../../src/components/booking/BillTable';
import { KINDS, hasUnit, makeBill } from '../../src/lib/billing';

function BillingForm({ saved, hallRent, onSaved }) {
  const [items, setItems] = useState(saved.items);
  const [gst, setGst] = useState(saved.gst);
  const [done, setDone] = useState(false);
  const { busy, error, act } = useAction();

  const change = (next) => {
    setDone(false);
    setItems(next);
  };
  const set = (id, key) => (e) => change(items.map((i) => (i.id === id ? { ...i, [key]: e.target.value } : i)));

  const rows = items.map((i, at) => ({
    id: i.id, name: i.name.trim(), amount: Number(i.amount), kind: i.kind, unit: hasUnit(i.kind) ? i.unit.trim() : '', position: at + 1,
  }));
  const save = async (e) => {
    e.preventDefault();
    const ok = await act(async () => {
      const names = rows.map((r) => r.name.toLowerCase());
      if (names.includes('') || rows.some((r) => hasUnit(r.kind) && !r.unit)) throw new Error('Fill in every name and unit.');
      if (new Set(names).size < names.length) throw new Error('Two charges have the same name. Give each one its own name.');
      const gone = saved.items.filter((s) => !items.some((i) => i.id === s.id)).map((s) => s.id);
      if (rows.length) await run(supabase.from('billing_items').upsert(rows));
      if (gone.length) await run(supabase.from('billing_items').delete().in('id', gone));
      await run(supabase.from('site_settings').update({ gst_percent: Number(gst) }).eq('id', true));
    });
    setDone(ok);
    if (ok) onSaved();
  };

  return (
    <form onSubmit={save}>
      <ul className="mt-5 space-y-3">
        {items.map((i) => (
          <li key={i.id} className="grid items-end gap-3 rounded-xl border border-gold/40 p-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_0.8fr_1.4fr_0.8fr_auto]">
            <Label text="Charge"><input className="field" required maxLength={60} value={i.name} onChange={set(i.id, 'name')} placeholder="Example: Generator" /></Label>
            <Label text="Amount (₹)"><input className="field" type="number" required min="0" max="10000000" step="1" inputMode="numeric" value={i.amount} onChange={set(i.id, 'amount')} /></Label>
            <Label text="When to charge">
              <select className="field" value={i.kind} onChange={set(i.id, 'kind')}>
                {KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
            </Label>
            {hasUnit(i.kind) ? (
              <Label text="Amount is per"><input className="field" required maxLength={20} value={i.unit} onChange={set(i.id, 'unit')} placeholder="Example: chair" /></Label>
            ) : <span className="hidden xl:block" />}
            <button type="button" aria-label={`Remove ${i.name || 'this charge'}`} onClick={() => change(items.filter((x) => x.id !== i.id))} className="b-danger sm:w-fit">
              <FaTrashAlt /> <span className="xl:sr-only">Remove</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => change([...items, { id: crypto.randomUUID(), name: '', amount: '', kind: 'fixed', unit: '' }])} className="b-line mt-3">
        <FaPlus /> Add charge
      </button>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <div>
          <Label text="GST (%), on the hall rent and all charges">
            <input className="field max-w-[10rem]" type="number" required min="0" max="50" step="1" inputMode="numeric" value={gst} onChange={(e) => { setDone(false); setGst(e.target.value); }} />
          </Label>
          <p className="mt-1 text-sm text-dark/75">Enter 0 for no GST.</p>
          <div className="mt-5 space-y-3">
            <ErrorNote>{error}</ErrorNote>
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" disabled={busy} className="b-main">{busy ? 'Saving…' : 'Save billing'}</button>
              {done && <span role="status" className="text-sm font-medium text-green-800">Saved. The website is updated.</span>}
            </div>
          </div>
        </div>
        {hallRent != null && (
          <div className="rounded-xl bg-[#FBF6EC] p-5">
            <h3 className="mb-1 text-lg">Example invoice</h3>
            <BillTable bill={makeBill({ price: hallRent }, rows, Number(gst))} slot="Morning, normal date, no extras" />
          </div>
        )}
      </div>
    </form>
  );
}

/** Charges added to the hall rent on the customer's invoice. Loads by itself so the calendar never waits for it. */
export default function Billing({ rates }) {
  const { data, error, reload } = useLoad(async () => {
    const [items, settings] = await Promise.all([
      run(supabase.from('billing_items').select('*').order('position').order('name')),
      run(supabase.from('site_settings').select('gst_percent').single()),
    ]);
    return { items, gst: settings.gst_percent };
  }, []);

  return (
    <section aria-labelledby="billing" className="card">
      <h2 id="billing" className="flex items-center gap-3 text-2xl"><FaFileInvoiceDollar className="text-maroon" size={20} /> Billing</h2>
      <p className="mt-1 text-dark/80">Customers see these charges on an invoice after they press Continue on the booking page. Requests you already have keep their own bill.</p>
      <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>
      {!data && !error && <Loading />}
      {data && <BillingForm saved={data} hallRent={rates.find((r) => r.slot === 'morning')?.weekday_price} onSaved={reload} />}
    </section>
  );
}
