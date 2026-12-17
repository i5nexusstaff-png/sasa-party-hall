import { useState } from 'react';
import { FaCheck } from 'react-icons/fa';
import { bookingTerms } from '../../data/terms';

/** "I accept" checkbox; the conditions themselves stay folded until asked for. */
export default function AcceptTerms({ accepted, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-7 rounded-2xl border border-gold/50 px-3 py-2 text-dark sm:px-4 dark:text-cream">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <label className="flex min-h-[2.75rem] cursor-pointer items-center gap-2.5 font-medium max-sm:text-[0.95rem]">
          <input type="checkbox" className="peer sr-only" checked={accepted} onChange={(e) => onChange(e.target.checked)} />
          <span
            aria-hidden="true"
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2
              ${accepted ? 'border-maroon bg-maroon text-gold-light' : 'border-dark/40 dark:border-cream/50'}`}
          >
            {accepted && <FaCheck size={12} />}
          </span>
          I accept the Terms &amp; Conditions
        </label>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="booking-terms"
          onClick={() => setOpen(!open)}
          className="min-h-[2.75rem] font-medium text-maroon underline underline-offset-4 dark:text-gold max-sm:ml-[2.125rem] max-sm:text-[0.95rem]"
        >
          {open ? 'Show less' : 'Show more'}
        </button>
      </div>
      <ul
        id="booking-terms"
        hidden={!open}
        className="mb-2 mt-1 list-disc space-y-2 border-t border-gold/40 pl-5 pt-4 text-[0.95rem] leading-relaxed text-dark/85 marker:text-gold dark:text-cream/85"
      >
        {bookingTerms.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </div>
  );
}
