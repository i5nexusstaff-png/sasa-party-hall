/**
 * Marigold-and-mango-leaf thoranam. Hangs from the top edge of its
 * (position: relative) parent; strands get longer towards the sides so the
 * middle stays clear for text. Pure CSS motion — see "Decor" in index.css.
 */
const SIDE = 11; // strands each side of centre; extras are clipped

export default function Toran({ className = '', maxDrops = 5 }) {
  const strands = Array.from({ length: SIDE * 2 + 1 }, (_, i) => i - SIDE);

  return (
    <div aria-hidden="true" className={`toran ${className}`}>
      {strands.map((i) => (
        <span
          key={i}
          className="toran-strand"
          style={{
            '--i': i,
            '--drops': Math.min(Math.max(Math.abs(i) - 1, 0), maxDrops),
            animationDelay: `${-((i + SIDE) * 0.37)}s`,
          }}
        />
      ))}
      <span className="toran-swag" />
    </div>
  );
}
