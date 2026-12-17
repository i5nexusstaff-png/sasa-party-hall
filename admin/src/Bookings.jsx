import { useEffect, useState } from 'react';
import { FaFileExcel, FaPlus, FaWhatsapp } from 'react-icons/fa';
import { run, supabase, useAction, useLoad } from './supabase';
import { Dialog, Empty, ErrorNote, Label, Loading, Title } from './ui';
import BookingCard from './BookingCard';
import { Tabs, ask } from './controls';
import { exportBookings } from './exportBookings';
import { invoiceLink } from './whatsapp';
import { SLOTS, longDate, slotName, today } from '../../src/lib/booking';
import { eventTypes } from '../../src/data/stats';

const tabs = [
  { id: 'pending', name: 'New requests', short: 'New', empty: 'No new requests. They appear here as soon as a customer sends one.' },
  { id: 'confirmed', name: 'Confirmed', empty: 'No upcoming confirmed bookings.' },
  { id: 'old', name: 'Past and closed', short: 'Past', empty: 'Nothing here yet.' },
];

// Asked before ending a booking
const questions = {
  declined: (b) => ({
    title: 'Decline this request?',
    text: `The website does not tell ${b.name || 'the customer'}, so please call or message them.`,
    yes: 'Decline request',
    no: 'Go back',
  }),
  cancelled: (b) => ({
    title: 'Cancel this booking?',
    text: `The booking of ${b.name || 'this customer'} on ${longDate(b.event_date)} ends, and the date opens again on the website.`,
    yes: 'Cancel booking',
  }),
};

const query = (tab) => {
  const q = supabase.from('bookings').select('*');
  if (tab === 'old') {
    return q
      .neq('status', 'blocked')
      .or(`event_date.lt.${today()},status.in.(declined,cancelled)`)
      .order('event_date', { ascending: false })
      .limit(200);
  }
  return q.eq('status', tab).gte('event_date', today()).order('event_date').order('created_at');
};

const holds = (x, b) => x.event_date === b.event_date && (x.slot === b.slot || x.slot === 'full' || b.slot === 'full');

/** For bookings taken by phone or in person. */
function AddBooking({ onClose, onSaved }) {
  const { busy, error, act } = useAction();
  const save = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const number = (v) => (v === '' ? null : Number(v));
    const ok = await act(() =>
      run(supabase.from('bookings').insert({ ...f, guests: number(f.guests), price: number(f.price), status: 'confirmed' }))
    );
    if (ok) onSaved();
  };
  return (
    <Dialog title="Add a booking" onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        <Label text="Date"><input className="field" type="date" name="event_date" required min={today()} /></Label>
        <Label text="Slot">
          <select className="field" name="slot">{SLOTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </Label>
        <Label text="Customer name"><input className="field" name="name" required maxLength={100} /></Label>
        <Label text="Phone"><input className="field" type="tel" name="phone" required maxLength={15} /></Label>
        <Label text="Event type">
          <select className="field" name="event_type">{eventTypes.map((t) => <option key={t}>{t}</option>)}</select>
        </Label>
        <Label text="Guests (optional)"><input className="field" type="number" name="guests" min="1" max="5000" /></Label>
        <Label text="Price in ₹ (optional)"><input className="field" type="number" name="price" min="0" /></Label>
        <Label text="Note (optional)"><input className="field" name="message" maxLength={1500} /></Label>
        <div className="space-y-4 sm:col-span-2">
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" disabled={busy} className="b-main w-full">{busy ? 'Saving…' : 'Save as confirmed'}</button>
        </div>
      </form>
    </Dialog>
  );
}

export default function Bookings({ onRequests }) {
  const [tab, setTab] = useState('pending');
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState('');
  const { data, error, reload } = useLoad(async () => {
    const [rows, ahead] = await Promise.all([
      run(query(tab)),
      run(supabase.from('bookings').select('id,event_date,slot,status,name').in('status', ['pending', 'confirmed', 'blocked']).gte('event_date', today()).order('event_date')),
    ]);
    return { tab, rows, ahead };
  }, [tab]);
  const ahead = data?.ahead ?? [];
  const count = (status) => ahead.filter((b) => b.status === status).length;
  const next = ahead.find((b) => b.status === 'confirmed');
  useEffect(() => {
    if (data) onRequests(data.ahead.filter((b) => b.status === 'pending').length);
  }, [data, onRequests]);

  const wanted = search.trim().toLowerCase();
  const matches = (b) => [b.name, b.phone, b.event_type, longDate(b.event_date), b.id.slice(0, 8)].some((x) => x.toLowerCase().includes(wanted));
  const shown = data?.tab === tab ? data.rows.filter((b) => !wanted || matches(b)) : [];
  const action = useAction();
  const excel = useAction();
  const [confirmed, setConfirmed] = useState(null); // the booking just confirmed
  const info = tabs.find((t) => t.id === tab);

  const openTab = (id) => {
    action.clear();
    setConfirmed(null);
    setTab(id);
  };

  // WhatsApp does not tell us if Send was pressed there, only that we opened it
  const noteInvoice = async (b) => {
    const save = run(supabase.from('bookings').update({ invoice_sent_at: new Date().toISOString() }).eq('id', b.id));
    // Only the button of an admin's own booking depends on this; for the others it just adds the time
    if (b.bill) await save.catch(() => {});
    else await action.act(() => save);
    reload();
  };

  const setStatus = async (b, status) => {
    if (questions[status] && !(await ask(questions[status](b)))) return;
    // Browsers only allow a new tab during the click, so it opens now and gets its address after saving
    const chat = status === 'confirmed' && b.phone ? window.open('', '_blank') : null;
    setConfirmed(null);
    const ok = await action.act(() => run(supabase.from('bookings').update({ status }).eq('id', b.id)));
    if (ok && status === 'confirmed') setConfirmed(b);
    if (chat && ok) {
      chat.opener = null;
      chat.location.replace(invoiceLink(b));
      await noteInvoice(b);
    } else {
      chat?.close();
      reload();
    }
  };

  return (
    <>
      <Title
        note={next ? `Next event: ${longDate(next.event_date)}, ${slotName(next.slot)}, ${next.name || 'no name'}` : 'Requests from the website, and bookings you add yourself.'}
        action={
          <div className="flex flex-wrap gap-2 max-sm:w-full">
            <button type="button" disabled={excel.busy} onClick={() => excel.act(exportBookings)} className="b-line max-sm:flex-1">
              <FaFileExcel className="text-green-800" /> {excel.busy ? 'Preparing…' : 'Download Excel'}
            </button>
            <button type="button" onClick={() => setAdding(true)} className="b-main max-sm:flex-1"><FaPlus /> Add booking</button>
          </div>
        }
      >
        Bookings
      </Title>
      <div className="flex flex-wrap items-start justify-between gap-x-6">
        <Tabs
          label="Kind of bookings"
          value={tab}
          onChange={openTab}
          tabs={tabs.map((t) => ({ ...t, count: t.id === 'old' ? 0 : count(t.id) }))}
        />
        <label className="mb-6 w-full sm:w-64">
          <span className="sr-only">Search bookings</span>
          <input type="search" className="field" placeholder="Name, phone or reference" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>
      <div className="space-y-4">
        <ErrorNote>{excel.error || action.error || error}</ErrorNote>
        {confirmed && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-green-700/50 bg-green-50 p-5">
            <p>
              <strong className="block text-lg">Booking confirmed for {confirmed.name || 'the customer'}.</strong>
              {confirmed.phone
                ? 'The invoice is ready in WhatsApp. Check it is your business number, then press Send there.'
                : 'There is no phone number on this booking, so no invoice was prepared.'}
            </p>
            {confirmed.phone && <a href={invoiceLink(confirmed)} target="_blank" rel="noreferrer" onClick={() => noteInvoice(confirmed)} className="b-main"><FaWhatsapp /> Open WhatsApp again</a>}
          </div>
        )}
        {data?.tab !== tab && !error && <Loading />}
        {data?.tab === tab && data.rows.length === 0 && <Empty>{info.empty}</Empty>}
        {data?.tab === tab && data.rows.length > 0 && shown.length === 0 && <Empty>No booking here matches “{search.trim()}”.</Empty>}
        <ul className="space-y-4">
          {shown.map((b) => {
            const same = b.status === 'pending' ? ahead.filter((x) => x.id !== b.id && holds(x, b)) : [];
            return (
              <BookingCard
                key={b.id}
                b={b}
                taken={same.find((x) => x.status !== 'pending')}
                others={same.filter((x) => x.status === 'pending').length}
                busy={action.busy}
                onStatus={setStatus}
                onInvoice={noteInvoice}
              />
            );
          })}
        </ul>
      </div>
      {adding && (
        <AddBooking onClose={() => setAdding(false)} onSaved={() => { setAdding(false); openTab('confirmed'); reload(); }} />
      )}
    </>
  );
}
