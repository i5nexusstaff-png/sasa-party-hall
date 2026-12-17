import { motion } from 'framer-motion';
import { FaMoon, FaStar, FaSun } from 'react-icons/fa';
import Price from './Price';
import { SLOTS } from '../../lib/booking';
import { luxe } from '../../utils/motion';

export const slotIcon = { morning: FaSun, night: FaMoon, full: FaStar };

/** Morning / Night / Full Day cards for one date. `info` is null when there is no database yet. */
export default function SlotPicker({ info, timings, value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Slot" className="grid gap-3">
      {SLOTS.map((s, i) => {
        const Icon = slotIcon[s.id];
        const free = info ? Boolean(info[s.id]?.available) : true;
        const price = info?.[s.id]?.price;
        const on = value === s.id;
        return (
          <motion.button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={!free}
            onClick={() => onChange(s.id)}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: luxe }}
            className={`flex w-full items-center gap-3 rounded-2xl sm:gap-4 border-2 p-4 text-left transition-colors duration-300
              focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-light
              ${on ? 'border-gold bg-gold-gradient text-dark' : 'border-gold/40 bg-white/5 text-cream'}
              ${free ? (on ? '' : 'hover:border-gold hover:bg-white/10') : 'cursor-not-allowed border-dashed !border-cream/30'}`}
          >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-lg
              ${on ? 'bg-maroon text-gold-light' : free ? 'bg-gold/20 text-gold-light' : 'bg-white/10 text-cream/50'}`}>
              <Icon />
            </span>
            <span className={`min-w-0 flex-1 ${free ? '' : 'opacity-70'}`}>
              <span className={`block font-heading text-lg font-bold ${free ? '' : 'line-through'}`}>{s.name}</span>
              {timings[s.id] && <span className="block text-sm">{timings[s.id]}</span>}
            </span>
            <span className="shrink-0 text-right text-sm font-semibold max-sm:max-w-[5.5rem]">
              {!free && 'Not available'}
              {free && info && (price != null ? <Price price={price} original={info[s.id].original} className="text-lg" /> : 'Contact us for price')}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
