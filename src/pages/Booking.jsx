import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowDown, FaMoon, FaPhoneAlt, FaStar, FaSun, FaTag } from 'react-icons/fa';

import PageWrapper from '../components/PageWrapper';
import Breadcrumb from '../components/Breadcrumb';
import RevealText from '../components/RevealText';
import SectionTitle from '../components/SectionTitle';
import BookingForm, { emptyForm } from '../components/BookingForm';
import Invoice from '../components/booking/Invoice';
import MonthCalendar, { specialLook } from '../components/booking/MonthCalendar';
import SlotPicker from '../components/booking/SlotPicker';
import Petals from '../components/decor/Petals';
import Toran from '../components/decor/Toran';
import { useInBrowser } from '../hooks/useMediaQuery';
import { useAvailability } from '../hooks/useAvailability';
import { useBilling } from '../hooks/useBilling';
import { usePublicData } from '../hooks/usePublicData';
import { capacity, site } from '../data/siteData';
import { SLOTS, addMonths, longDate, monthOf, today } from '../lib/booking';
import { makeBill } from '../lib/billing';
import { luxe } from '../utils/motion';

const NONE = [];
const FIRST_SCREEN = 'relative overflow-hidden bg-maroon-deep pb-14 pt-36 sm:pt-40 lg:min-h-[100svh]';
const BACKDROP = 'absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,#8d121f_0%,#4a0710_60%,#26080d_100%)]';
const textLink = 'font-semibold text-maroon underline underline-offset-4 dark:text-gold';

const Heading = () => (
  <motion.div initial="hidden" animate="show" className="mb-9 text-center">
    <h1 className="text-[2rem]/[2.5rem] font-bold text-white sm:text-5xl">
      <RevealText text="Book Your Date" />
    </h1>
    <Breadcrumb name="Booking" className="mt-3" />
  </motion.div>
);

/** Pick a date, pick a slot, see the invoice, send the request. */
function BookingTool() {
  const now = today();
  const [month, setMonth] = useState(monthOf(now));
  const [date, setDate] = useState(null);
  const [slot, setSlot] = useState(null);
  const [open, setOpen] = useState(false); // invoice and form, after Continue
  const [extras, setExtras] = useState({}); // { billing item id: how many }
  const [form, setForm] = useState(emptyForm);
  const [sent, setSent] = useState(null); // { link, reference, bill } once the request is in
  const { status, days, refresh } = useAvailability(month);
  const { billing, refresh: refreshBilling } = useBilling();
  const rates = usePublicData('slot_rates?select=slot,timing', NONE);
  const timings = Object.fromEntries(rates.map((r) => [r.slot, r.timing]));
  const details = useRef(null);
  const slots = useRef(null);

  const info = date ? days[date] : null;
  const ahead = Object.keys(days).filter((d) => d >= now);
  const offered = ahead.filter((d) => SLOTS.some((s) => days[d][s.id]?.original != null));
  const offer = offered.length > 0 && days[offered[0]].offer;
  // A slot taken since it was picked is no longer a valid choice
  const slotOk = slot && (status === 'off' || info?.[slot]?.available);

  const rate = slot && info?.[slot];
  const bill = sent ? sent.bill : rate && billing && makeBill({ ...rate, offer: rate.original == null ? null : info.offer }, billing.items, billing.gst, extras);

  // A new date or slot starts a new request; typed details and extras are kept
  const pickSlot = (s) => {
    setSlot(s);
    setSent(null);
  };
  const pickDate = (d) => {
    setDate(d);
    pickSlot(null);
    setOpen(false);
  };
  const changeMonth = (m) => {
    setMonth(m);
    pickDate(null);
  };
  const startAgain = () => {
    pickDate(null);
    setForm(emptyForm);
    setExtras({});
    refresh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const goToDetails = () => details.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  useEffect(() => {
    if (open) goToDetails();
  }, [open]);

  const day = (d) => {
    if (d < now) return { disabled: true, label: longDate(d), className: 'border-transparent text-dark/35 dark:text-cream/35' };
    const open = 'border-gold/50 bg-cream text-dark hover:border-maroon hover:shadow-gold dark:bg-white/5 dark:text-cream dark:hover:border-gold';
    if (status === 'off') return { label: longDate(d), className: open };

    const s = days[d];
    if (!s) return { disabled: true, label: longDate(d), className: 'border-dark/10 text-dark/50 dark:border-cream/10 dark:text-cream/50' };
    const m = s.morning?.available;
    const n = s.night?.available;
    if (!m && !n) {
      return {
        disabled: true,
        label: `${longDate(d)}, not available`,
        className: 'cursor-not-allowed border-dashed border-dark/25 bg-dark/5 text-dark/60 dark:border-cream/25 dark:bg-white/5 dark:text-cream/60',
        content: (
          <span className="mt-1.5 text-[0.6rem] font-medium leading-none sm:text-xs sm:leading-tight">
            <span className="sm:hidden">Booked</span>
            <span className="hidden sm:inline">Not available</span>
          </span>
        ),
      };
    }
    return {
      label: `${longDate(d)}, morning ${m ? 'available' : 'not available'}, night ${n ? 'available' : 'not available'}${s.special ? `, ${s.special}` : ''}`,
      special: Boolean(s.special),
      className: s.special ? specialLook : open,
      content: (
        <span className="mt-1.5 flex gap-1 text-[0.65rem] sm:gap-2 sm:text-sm">
          <FaSun className={!m ? 'opacity-20' : s.special && d !== date ? 'text-maroon' : 'text-gold'} />
          <FaMoon className={!n ? 'opacity-20' : s.special && d !== date ? 'text-[#274690]' : 'text-[#5B7FD6] dark:text-ribbon-blue'} />
        </span>
      ),
    };
  };

  return (
    <>
      <section className={FIRST_SCREEN}>
        <div className={BACKDROP} />
        <Petals count={8} dust={36} />
        <div className="pointer-events-none absolute inset-x-0 top-20">
          <Toran maxDrops={1} />
        </div>

        <div className="container-x relative">
          <Heading />

          <div className="mx-auto grid max-w-[88rem] items-start gap-6 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
            {/* Calendar */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.2, ease: luxe }}
              aria-busy={status === 'loading'}
              className="rounded-3xl border-2 border-gold bg-white p-4 shadow-2xl dark:bg-dark-soft sm:p-7"
            >
              {offer && (
                <p className="mb-5 flex items-center justify-center gap-2 rounded-xl bg-maroon px-4 py-2.5 text-center font-semibold text-gold-light">
                  <FaTag aria-hidden="true" size={14} /> {offer}% off on {offered.length === ahead.length ? 'every date' : 'selected dates'} this month
                </p>
              )}
              <MonthCalendar
                month={month}
                onMonth={changeMonth}
                min={monthOf(now)}
                max={addMonths(monthOf(now), 17)}
                selected={date}
                onSelect={pickDate}
                day={day}
              />
              <div className="mt-5 min-h-[1.5rem] text-sm text-dark/80 dark:text-cream/80">
                {status === 'ready' && (
                  <p className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                    <span className="flex items-center gap-2"><FaSun className="text-gold" /> Morning free</span>
                    <span className="flex items-center gap-2"><FaMoon className="text-[#5B7FD6] dark:text-ribbon-blue" /> Night free</span>
                    <span className="flex items-center gap-2"><FaSun className="opacity-20" /> Faded means taken</span>
                    {Object.values(days).some((d) => d.special) && (
                      <span className="flex items-center gap-2">
                        <span className={`grid h-5 w-5 place-items-center rounded border ${specialLook}`}><FaStar size={9} /></span> Special date
                      </span>
                    )}
                  </p>
                )}
                {status === 'loading' && <p className="text-center">Checking available dates…</p>}
                {status === 'error' && (
                  <p role="alert" className="text-center">
                    We couldn't load the available dates.{' '}
                    <button type="button" onClick={refresh} className="font-semibold text-maroon underline dark:text-gold">Try again</button>
                    {' '}or call <a href={`tel:${site.phoneRaw}`} className="font-semibold text-maroon underline dark:text-gold">{site.phone}</a>.
                  </p>
                )}
                {status === 'off' && <p className="text-center">Choose a date. We will confirm if it is free on WhatsApp.</p>}
              </div>
            </motion.div>

            {/* Slots */}
            <div className="text-cream lg:pt-4">
              <AnimatePresence mode="wait" initial={false}>
                {date ? (
                  <motion.div
                    key={date}
                    ref={slots}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    // On phones the slots sit below the calendar: bring them into view
                    onAnimationStart={(to) => {
                      if (to.opacity === 1) slots.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }}
                    className="scroll-my-24"
                  >
                    <h2 aria-live="polite" className="mb-5 text-2xl font-bold text-white sm:text-3xl">
                      {longDate(date)}
                      {info?.special && (
                        <span className="mt-2 flex items-center gap-2 font-body text-base font-semibold text-gold-light"><FaStar size={13} /> {info.special}</span>
                      )}
                      {info?.offer && SLOTS.some((s) => info[s.id]?.original != null) && (
                        <span className="mt-2 flex w-fit items-center gap-2 rounded-full bg-gold-gradient px-4 py-1.5 font-body text-base font-semibold text-dark">
                          <FaTag size={13} /> {info.offer}% off on this date
                        </span>
                      )}
                    </h2>
                    <SlotPicker info={status === 'off' ? null : info ?? {}} timings={timings} value={slotOk ? slot : null} onChange={pickSlot} />
                    <button type="button" disabled={!slotOk} onClick={() => (open ? goToDetails() : setOpen(true))} className="btn-primary mt-6 w-full disabled:opacity-40">
                      Continue <FaArrowDown size={13} />
                    </button>
                    {billing && <p className="mt-3 text-center text-sm text-cream/85">Next, you see the full invoice with all charges{billing.gst > 0 && ' and GST'}.</p>}
                  </motion.div>
                ) : (
                  <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <h2 className="text-2xl font-bold text-white sm:text-3xl">Morning, Night or Full Day</h2>
                    <p className="mt-4 max-w-md leading-relaxed text-cream/85">
                      Tap a date to see which slots are free. Choosing one takes a minute and no payment is needed now.
                    </p>
                    <a href={`tel:${site.phoneRaw}`} className="mt-6 inline-flex items-center gap-3 text-gold-light hover:underline">
                      <FaPhoneAlt /> Prefer to call? {site.phone}
                    </a>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      <div ref={details} className="scroll-mt-16">
        {open && slot && (
          <section className="bg-cream py-14 dark:bg-dark lg:py-20">
            <div className={`container-x ${bill ? 'grid max-w-[88rem] items-start gap-8 xl:grid-cols-2' : ''}`}>
              {bill && (
                <Invoice date={date} slot={slot} bill={bill} items={billing?.items ?? NONE} extras={extras} onExtras={setExtras} locked={Boolean(sent)} />
              )}
              <BookingForm
                date={date}
                slot={slot}
                price={info?.[slot]?.price}
                original={info?.[slot]?.original}
                bill={bill}
                extras={extras}
                form={form}
                setForm={setForm}
                sent={sent}
                onSent={setSent}
                onRefused={() => { refresh(); refreshBilling(); }}
                onReset={startAgain}
              />
            </div>
          </section>
        )}
      </div>
    </>
  );
}

/** The same first screen without dates: what the pre-built page shows until the browser knows what day it is. */
function BookingShell() {
  return (
    <section className={FIRST_SCREEN}>
      <div className={BACKDROP} />
      <div className="container-x relative">
        <Heading />
        <div className="mx-auto min-h-[34rem] max-w-[88rem] rounded-3xl border-2 border-gold bg-white p-7 text-center text-dark/80 dark:bg-dark-soft dark:text-cream/80">
          <p>Loading the calendar of free dates…</p>
          <noscript>Please call or WhatsApp {site.phone} to ask about a date.</noscript>
        </div>
      </div>
    </section>
  );
}

const steps = [
  ['Choose a date', 'The calendar shows which dates are free in the morning and at night, up to 18 months ahead.'],
  ['Pick your slot', 'Morning, Night or Full Day, each with its price for that date.'],
  ['Check the invoice', 'Add extras if you need them. Hall rent, charges and GST are listed before you send anything.'],
  ['Send your request', 'No payment is taken online. We call you and confirm the date.'],
];

function HowItWorks() {
  return (
    <section className="section bg-white dark:bg-dark-soft">
      <div className="container-x">
        <SectionTitle eyebrow="Simple Booking" title="How to Book SASA Party Hall" subtitle="Four steps, about a minute, and no payment online." />
        <ol className="mx-auto grid max-w-[88rem] gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
          {steps.map(([title, text], i) => (
            <li key={title} className="rounded-2xl border border-gold/40 bg-cream p-5 dark:bg-white/5 sm:p-7">
              <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient font-bold text-dark">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold text-dark dark:text-cream">{title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-dark/75 dark:text-cream/75">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-7 max-w-3xl text-center text-[0.95rem] leading-relaxed text-dark/80 dark:text-cream/80 sm:text-base">
          The hall seats {capacity.seated} guests. More about capacity, hours and decorators is in the{' '}
          <Link to="/faq" className={textLink}>FAQ</Link>, and the full conditions are in the{' '}
          <Link to="/terms" className={textLink}>terms</Link> and the{' '}
          <Link to="/cancellation-policy" className={textLink}>cancellation policy</Link>.
        </p>
      </div>
    </section>
  );
}

export default function Booking() {
  const ready = useInBrowser();
  return (
    <PageWrapper noPad>
      {ready ? <BookingTool /> : <BookingShell />}
      <HowItWorks />
    </PageWrapper>
  );
}
