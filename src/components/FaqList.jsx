import { Link } from 'react-router-dom';
import { FaArrowRight, FaPlus } from 'react-icons/fa';

/**
 * Questions that open to show their answer. Uses the browser's own <details>, so the
 * answers are always in the page for search engines and work without JavaScript.
 */
export default function FaqList({ items, as: Heading = 'h3' }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details key={f.q} className="group rounded-2xl border border-gold/50 bg-white shadow-soft transition-colors open:border-gold dark:bg-white/5">
          <summary
            className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-dark focus:outline-none
                       focus-visible:ring-2 focus-visible:ring-gold dark:text-cream sm:px-6 [&::-webkit-details-marker]:hidden"
          >
            <Heading className="font-body text-base font-semibold leading-snug sm:text-lg">{f.q}</Heading>
            <FaPlus aria-hidden="true" size={13} className="shrink-0 text-maroon transition-transform duration-300 group-open:rotate-45 dark:text-gold" />
          </summary>
          <div className="px-5 pb-5 text-[0.95rem] leading-relaxed text-dark/80 dark:text-cream/80 sm:px-6 sm:text-base">
            <p>{f.a}</p>
            {f.link && (
              <Link to={f.link.to} className="mt-3 inline-flex items-center gap-2 font-semibold text-maroon hover:underline dark:text-gold">
                {f.link.label} <FaArrowRight aria-hidden="true" size={11} />
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
