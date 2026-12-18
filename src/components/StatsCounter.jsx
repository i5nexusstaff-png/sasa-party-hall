import { useCountUp } from '../hooks/useCountUp';

/**
 * Single animated statistic — counts up when scrolled into view.
 */
export default function StatsCounter({ icon: Icon, value, suffix = '', label }) {
  const [ref, count] = useCountUp(value);

  return (
    <div ref={ref} className="text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full
                      border border-gold/60 text-xl text-maroon dark:text-gold">
        <Icon />
      </div>
      <div className="text-4xl sm:text-5xl font-bold text-maroon dark:text-gold font-heading">
        {count.toLocaleString()}
        {suffix}
      </div>
      <p className="mt-2 text-sm uppercase tracking-widest text-dark/70 dark:text-cream/70">
        {label}
      </p>
    </div>
  );
}
