import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import {
  FaUser, FaPhone, FaEnvelope, FaUsers, FaCommentDots, FaCheckCircle, FaWhatsapp, FaPaperPlane,
} from 'react-icons/fa';
import { eventTypes } from '../data/stats';
import { site } from '../data/siteData';
import { connected, rpc } from '../lib/api';
import { billText } from '../lib/billing';
import { longDate, rupees, slotName } from '../lib/booking';
import Petals from './decor/Petals';
import AcceptTerms from './booking/AcceptTerms';
import Price from './booking/Price';

export const emptyForm = { name: '', phone: '', email: '', eventType: '', guests: '', message: '' };

const fields = [
  { name: 'name', label: 'Full Name', icon: FaUser, type: 'text', autoComplete: 'name', maxLength: 100 },
  { name: 'phone', label: 'Phone Number', icon: FaPhone, type: 'tel', autoComplete: 'tel', maxLength: 15 },
  { name: 'email', label: 'Email Address (optional)', icon: FaEnvelope, type: 'email', autoComplete: 'email', maxLength: 200 },
  { name: 'guests', label: 'Expected Guests', icon: FaUsers, type: 'number', min: 1, max: 5000 },
];

const input =
  'w-full rounded-xl border border-gold/50 bg-white/60 py-3 pr-4 text-dark outline-none transition ' +
  'focus:border-maroon focus:ring-2 focus:ring-gold/40 dark:bg-dark/40 dark:text-cream dark:focus:border-gold';

function whatsappLink(form, date, slot, bill, reference) {
  const lines = [
    '*Booking Request: SASA Party Hall*',
    reference && `*Reference:* ${reference}`,
    `*Date:* ${longDate(date)}`,
    `*Slot:* ${slotName(slot)}`,
    `*Name:* ${form.name}`,
    `*Phone:* ${form.phone}`,
    form.email && `*Email:* ${form.email}`,
    `*Event Type:* ${form.eventType}`,
    `*Expected Guests:* ${form.guests}`,
    form.message && `*Message:* ${form.message}`,
  ].filter(Boolean);
  if (bill) lines.push('', '*Invoice (estimate)*', ...billText(bill));
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Customer details for the chosen date and slot. The request is saved for the
 * hall to confirm; without a database it opens WhatsApp instead.
 */
export default function BookingForm({ date, slot, price, original, bill, extras, form, setForm, sent, onSent, onRefused, onReset }) {
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    setErrors({});
  }, [date, slot]);

  // The form was much taller than the thank-you card that replaces it
  const thanks = useRef(null);
  useEffect(() => {
    if (!sent) return;
    thanks.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setAccepted(false); // the next request needs its own yes
  }, [sent]);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '', submit: '' });
  };

  const validate = () => {
    const err = {};
    if (!form.name.trim()) err.name = 'Please enter your name';
    if (!/^[0-9+\- ]{7,15}$/.test(form.phone.trim())) err.phone = 'Enter a valid phone number';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) err.email = 'Enter a valid email';
    if (!form.eventType) err.eventType = 'Select an event type';
    const g = Number(form.guests);
    if (!Number.isInteger(g) || g < 1 || g > 5000) err.guests = 'Enter expected guests';
    setErrors(err);
    // The Send button is at the bottom: bring the first field to correct into view
    const first = ['name', 'phone', 'email', 'guests', 'eventType'].find((k) => err[k]);
    const field = first && document.getElementById(`f-${first}`);
    field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    field?.focus({ preventScroll: true });
    return !first;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending || !accepted || !validate()) return;

    if (!connected) {
      const link = whatsappLink(form, date, slot, bill);
      window.open(link, '_blank', 'noopener,noreferrer');
      onSent({ link, bill });
      return;
    }

    setSending(true);
    try {
      const reference = await rpc('request_booking', {
        p_date: date, p_slot: slot, p_name: form.name, p_phone: form.phone.trim(), p_email: form.email,
        p_event_type: form.eventType, p_guests: Number(form.guests), p_message: form.message,
        ...(bill && { p_extras: extras, p_total: bill.total }),
      });
      onSent({ reference, bill, link: whatsappLink(form, date, slot, bill, reference) });
    } catch (err) {
      setErrors({
        submit: err.friendly
          ? err.message
          : `Your request was not sent. Check your internet and try again, or call ${site.phone}.`,
      });
      onRefused();
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <motion.div
        ref={thanks}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        role="status"
        className="mx-auto max-w-3xl rounded-3xl border border-gold/40 bg-white p-8 text-center shadow-soft dark:bg-white/5 sm:p-12"
      >
        {createPortal(<Petals burst count={130} className="fixed inset-0 z-[70]" />, document.body)}
        <FaCheckCircle className="mx-auto text-6xl text-maroon dark:text-gold" />
        <h2 className="mt-6 text-2xl font-bold text-dark dark:text-cream sm:text-3xl">
          {sent.reference ? 'Booking Request Received' : 'Send Your Request on WhatsApp'}
        </h2>
        <p className="mt-3 font-medium text-dark dark:text-cream">{longDate(date)}, {slotName(slot)}</p>
        <p className="mx-auto mt-3 max-w-xl text-dark/75 dark:text-cream/75">
          {sent.reference ? (
            <>Your reference is <strong>{sent.reference}</strong>. We will call you to confirm. The date is
              yours once we confirm your advance payment.</>
          ) : (
            <>Your details are ready in WhatsApp. Press send there and our team will confirm the date.</>
          )}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a href={sent.link} target="_blank" rel="noreferrer" className="btn-primary max-sm:px-4">
            <FaWhatsapp size={18} className="shrink-0" /> {sent.reference ? 'Message Us on WhatsApp' : 'Open WhatsApp'}
          </a>
          <button
            type="button"
            onClick={onReset}
            className="btn border border-maroon text-maroon hover:bg-maroon hover:text-cream dark:border-gold dark:text-gold"
          >
            Choose Another Date
          </button>
        </div>
      </motion.div>
    );
  }

  const error = (name) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1 text-sm text-red-700 dark:text-red-300">{errors[name]}</p>
    );
  const aria = (name) => ({
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mx-auto w-full max-w-4xl rounded-3xl border border-gold/40 bg-white p-6 shadow-soft dark:bg-white/5 sm:p-10"
    >
      <h2 className="text-2xl font-bold text-dark dark:text-cream sm:text-3xl">Your Details</h2>
      <p className="mt-2 font-medium text-maroon dark:text-gold">
        {longDate(date)}, {slotName(slot)}{bill?.total != null ? `, total ${rupees(bill.total)}` : price != null && <>, <Price price={price} original={original} /></>}
      </p>

      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {fields.map(({ name, label, icon: Icon, ...rest }) => (
          <div key={name}>
            <label htmlFor={`f-${name}`} className="mb-1.5 block text-sm font-medium text-dark dark:text-cream">{label}</label>
            <div className="relative">
              <Icon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-maroon dark:text-gold" />
              <input id={`f-${name}`} name={name} value={form[name]} onChange={update} {...rest} {...aria(name)} className={`${input} pl-11`} />
            </div>
            {error(name)}
          </div>
        ))}

        <div className="sm:col-span-2">
          <label htmlFor="f-eventType" className="mb-1.5 block text-sm font-medium text-dark dark:text-cream">Event Type</label>
          <select id="f-eventType" name="eventType" value={form.eventType} onChange={update} {...aria('eventType')} className={`${input} pl-4 dark:[&>option]:bg-dark`}>
            <option value="">Select event</option>
            {eventTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {error('eventType')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="f-message" className="mb-1.5 block text-sm font-medium text-dark dark:text-cream">Message (optional)</label>
          <div className="relative">
            <FaCommentDots className="pointer-events-none absolute left-4 top-4 text-maroon dark:text-gold" />
            <textarea id="f-message" name="message" rows="4" maxLength={1500} value={form.message} onChange={update} className={`${input} pl-11`} />
          </div>
        </div>
      </div>

      {errors.submit && (
        <p role="alert" className="mt-5 rounded-xl border border-red-700/40 bg-red-50 p-4 text-sm text-red-800">{errors.submit}</p>
      )}

      <AcceptTerms accepted={accepted} onChange={setAccepted} />

      <button
        type="submit"
        disabled={sending || !accepted}
        className="btn-primary mt-5 w-full max-sm:px-4 disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none disabled:after:hidden"
      >
        {connected ? <FaPaperPlane size={15} /> : <FaWhatsapp size={18} />}
        {sending ? 'Sending…' : connected ? 'Send Booking Request' : 'Send Request on WhatsApp'}
      </button>
      <p className="mt-3 text-center text-sm text-dark/70 dark:text-cream/70">
        No payment is taken now. We will call you to confirm the date.
      </p>
    </form>
  );
}
