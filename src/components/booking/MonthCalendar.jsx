import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaChevronLeft, FaChevronRight, FaStar } from 'react-icons/fa';
import { addMonths, monthDays, monthName } from '../../lib/booking';
import { luxe } from '../../utils/motion';

/** Look of a special date, the same on the website and in the admin. */
export const specialLook = 'border-maroon/60 bg-gradient-to-br from-gold-light to-gold text-maroon-deep hover:border-maroon hover:shadow-gold';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const arrow =
  'grid h-11 w-11 place-items-center rounded-full border border-maroon/30 text-maroon transition-colors duration-300 ' +
  'enabled:hover:bg-maroon enabled:hover:text-gold-light disabled:opacity-30 focus:outline-none focus-visible:ring-2 ' +
  'focus-visible:ring-gold dark:border-gold/40 dark:text-gold';

/**
 * Month calendar used by the website and the admin.
 * `day(date)` returns how to show a date: { label, disabled, pressed, special, className, content }.
 */
export default function MonthCalendar({ month, onMonth, min, max, selected, onSelect, day }) {
  const direction = useRef(1);
  const move = (n) => {
    direction.current = n;
    onMonth(addMonths(month, n));
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={month <= min} onClick={() => move(-1)} className={arrow}>
          <FaChevronLeft size={14} />
        </button>
        <h2 aria-live="polite" className="text-center font-heading text-lg font-bold min-[360px]:text-xl text-dark dark:text-cream sm:text-2xl">
          {monthName(month)}
        </h2>
        <button type="button" aria-label="Next month" disabled={month >= max} onClick={() => move(1)} className={arrow}>
          <FaChevronRight size={14} />
        </button>
      </div>

      <div aria-hidden="true" className="mt-5 grid grid-cols-7 text-center text-xs font-medium text-dark/70 dark:text-cream/70 sm:text-sm">
        {WEEK.map((w) => <span key={w} className="py-2">{w}</span>)}
      </div>

      <div className="overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={month}
            initial={{ opacity: 0, x: direction.current * 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction.current * -50 }}
            transition={{ duration: 0.3, ease: luxe }}
            className="grid grid-cols-7 gap-1 p-1 sm:gap-1.5"
          >
            {monthDays(month).map((date, i) => {
              if (!date) return <span key={`blank-${i}`} />;
              const d = day(date);
              return (
                <button
                  key={date}
                  type="button"
                  disabled={d.disabled}
                  aria-label={d.label}
                  aria-pressed={d.pressed ?? selected === date}
                  onClick={() => onSelect(date)}
                  className={`relative flex aspect-[1/1.12] min-w-0 flex-col items-center justify-center rounded-xl border text-center
                    transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon
                    dark:focus-visible:ring-gold sm:aspect-[1/0.92] ${d.className}
                    ${selected === date ? '!border-maroon !bg-maroon !bg-none !text-cream shadow-soft dark:!border-gold' : ''}`}
                >
                  {d.special && <FaStar aria-hidden="true" className="absolute right-0.5 top-0.5 text-[0.4rem] sm:right-1.5 sm:top-1.5 sm:text-[0.65rem]" />}
                  <span className="text-base font-semibold leading-none sm:text-lg">{Number(date.slice(8))}</span>
                  {d.content}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
