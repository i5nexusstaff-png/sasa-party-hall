import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaCheckCircle, FaEnvelope, FaPaperPlane, FaPhone, FaTimes, FaUser, FaWhatsapp } from 'react-icons/fa';
import { connected, rpc } from '../lib/api';
import { site } from '../data/siteData';

const AFTER = 25; // seconds on the website before it opens
const REST = 30 * 24 * 60 * 60 * 1000; // not shown again for a month after an enquiry

const fields = [
  { name: 'name', label: 'Name', icon: FaUser, type: 'text', autoComplete: 'name', maxLength: 100 },
  { name: 'phone', label: 'Phone Number', icon: FaPhone, type: 'tel', autoComplete: 'tel', maxLength: 15 },
  { name: 'email', label: 'Email (optional)', icon: FaEnvelope, type: 'email', autoComplete: 'email', maxLength: 200 },
];
const empty = { name: '', phone: '', email: '' };

// Storage can be switched off in the browser: the form then simply works without a memory
const read = (box, key) => { try { return box().getItem(key); } catch { return null; } };
const write = (box, key, value) => { try { box().setItem(key, value); } catch { /* nothing to do */ } };
const visit = () => sessionStorage;
const device = () => localStorage;

const done = () => read(visit, 'sasa-enquiry') || Date.now() - Number(read(device, 'sasa-enquiry-sent') || 0) < REST;

/** Something the visitor is in the middle of: another window, the menu, or typing. */
const occupied = () =>
  document.hidden
  || document.querySelector('dialog[open], [role="dialog"], aside')
  || document.activeElement?.matches('input, textarea, select, iframe');

const check = (form) => {
  const err = {};
  if (!form.name.trim()) err.name = 'Please enter your name';
  if (!/^[0-9+\- ]{7,15}$/.test(form.phone.trim()) || form.phone.replace(/\D/g, '').length < 7) err.phone = 'Enter a valid phone number';
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err.email = 'Enter a valid email, or leave it empty';
  return err;
};

const whatsapp = (form) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
    [`Hi ${site.name}, I would like to know more.`, form.name && `Name: ${form.name.trim()}`, form.phone && `Phone: ${form.phone.trim()}`].filter(Boolean).join('\n')
  )}`;

/**
 * Enquiry form that opens by itself after 25 seconds on the website, counted over all pages
 * and only while the tab is in front. Once per visit, and never on the booking page.
 * Enquiries are saved as leads for the admin website (save_lead in supabase/setup.sql).
 */
export default function EnquiryPopup() {
  const { pathname } = useLocation();
  const booking = pathname === '/booking';
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('ready'); // ready | sending | sent
  const box = useRef(null);
  const trap = useRef(null);

  useEffect(() => {
    if (!connected || open || booking || done()) return undefined;
    const t = setInterval(() => {
      if (document.hidden) return;
      const time = Number(read(visit, 'sasa-time') || 0) + 1;
      write(visit, 'sasa-time', String(time));
      if (time < AFTER || occupied()) return;
      clearInterval(t);
      write(visit, 'sasa-enquiry', 'shown');
      setOpen(true);
    }, 1000);
    return () => clearInterval(t);
  }, [open, booking]);

  useEffect(() => {
    if (open) box.current?.showModal();
  }, [open]);

  if (!open) return null;

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '', submit: '' });
  };
  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const err = check(form);
    setErrors(err);
    const first = fields.find((f) => err[f.name]);
    if (first) {
      document.getElementById(`e-${first.name}`)?.focus();
      return;
    }
    setState('sending');
    try {
      // People never see the extra field; programs that fill in every form do
      if (!trap.current.value) {
        await rpc('save_lead', { p_name: form.name.trim(), p_phone: form.phone.trim(), p_email: form.email.trim(), p_page: pathname });
      }
      write(device, 'sasa-enquiry-sent', String(Date.now()));
      setState('sent');
    } catch (problem) {
      setState('ready');
      setErrors({ submit: problem.friendly ? problem.message : 'Your enquiry was not sent. Please try again, or message us on WhatsApp.' });
    }
  };

  const close = () => box.current.close();
  const chat = 'btn border border-maroon text-maroon hover:bg-maroon hover:text-cream dark:border-gold dark:text-gold';

  return (
    <dialog
      ref={box}
      aria-labelledby="enquiry-title"
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === box.current && close()} // the dark area around it
      className="enquiry w-[min(27rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-gold/60 bg-white p-0 text-dark shadow-2xl dark:bg-dark-soft dark:text-cream"
    >
      <div className="relative bg-maroon-gradient px-6 pb-6 pt-7 text-center sm:px-8">
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-cream hover:text-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
        >
          <FaTimes size={18} />
        </button>
        <img src="/logo-mark.webp" width="400" height="109" alt="" className="mx-auto w-32" />
        <h2 id="enquiry-title" className="mt-4 text-3xl font-bold text-white">{state === 'sent' ? 'Thank You!' : 'Planning a Celebration?'}</h2>
        <p className="mt-2 text-sm text-cream/90">
          {state === 'sent' ? 'We have your enquiry and will call you soon.' : 'Leave your number. We will call you with free dates and prices.'}
        </p>
      </div>

      {state === 'sent' ? (
        <div role="status" className="p-6 text-center sm:p-8">
          <FaCheckCircle className="mx-auto text-5xl text-green-700 dark:text-green-400" />
          <div className="mt-6 grid gap-3">
            <Link to="/booking" onClick={close} className="btn-primary">See Free Dates</Link>
            <button type="button" onClick={close} className={chat}>Close</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="p-6 sm:p-8">
          <div className="space-y-4">
            {fields.map(({ name, label, icon: Icon, ...rest }) => (
              <div key={name}>
                <label htmlFor={`e-${name}`} className="mb-1.5 block text-sm font-medium">{label}</label>
                <div className="relative">
                  <Icon aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-maroon dark:text-gold" />
                  <input
                    id={`e-${name}`}
                    name={name}
                    value={form[name]}
                    onChange={update}
                    aria-invalid={Boolean(errors[name])}
                    aria-describedby={errors[name] ? `e-${name}-error` : undefined}
                    {...rest}
                    className="w-full rounded-xl border border-gold/60 bg-white py-3 pl-11 pr-4 text-base text-dark outline-none transition focus:border-maroon focus:ring-2 focus:ring-gold/40 dark:bg-dark/40 dark:text-cream dark:focus:border-gold"
                  />
                </div>
                {errors[name] && <p id={`e-${name}-error`} className="mt-1 text-sm text-red-700 dark:text-red-300">{errors[name]}</p>}
              </div>
            ))}
            <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[999rem] h-px w-px" />
          </div>
          {errors.submit && (
            <div role="alert" className="mt-4 rounded-xl border border-red-700/40 bg-red-50 p-4 text-sm text-red-800">
              {errors.submit}
              <a href={whatsapp(form)} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 font-semibold underline"><FaWhatsapp size={16} /> Send on WhatsApp</a>
            </div>
          )}
          <button type="submit" disabled={state === 'sending'} className="btn-primary mt-6 w-full disabled:opacity-60">
            <FaPaperPlane size={14} /> {state === 'sending' ? 'Sending…' : 'Request a Call'}
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-dark/70 dark:text-cream/70">
            We use these details only to contact you about your event. <Link to="/privacy-policy" onClick={close} className="underline">Privacy Policy</Link>
          </p>
        </form>
      )}
    </dialog>
  );
}
