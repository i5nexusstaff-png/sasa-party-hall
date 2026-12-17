import { rupees } from '../../lib/booking';

/** A price; with an offer, the old price crossed out before the new one. */
export default function Price({ price, original, className = '' }) {
  if (original == null || original === price) return <span className={className}>{rupees(price)}</span>;
  return (
    <span className="inline-flex flex-wrap items-baseline justify-end gap-x-2">
      <del className="text-base font-medium opacity-85">
        <span className="sr-only">Old price </span>{rupees(original)}
      </del>
      <ins className={`no-underline ${className}`}>
        <span className="sr-only">Offer price </span>{rupees(price)}
      </ins>
    </span>
  );
}
