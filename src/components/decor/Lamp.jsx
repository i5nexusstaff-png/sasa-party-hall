/** One flickering oil-lamp flame. `delay` controls when it is lit. */
export function Flame({ className = '', style, delay = 0 }) {
  return (
    <span className={`flame ${className}`} style={{ ...style, '--lit': `${delay}s` }}>
      <span className="flame-glow" />
      <span className="flame-body" />
    </span>
  );
}

/**
 * Brass lamp (thooku vilakku) on a chain, swinging gently.
 * Callers set the display class, e.g. `hidden lg:flex`.
 */
export function HangingLamp({ className = '', chain = 120, delay = 0 }) {
  return (
    <div
      aria-hidden="true"
      className={`lamp-hang ${className}`}
      style={{ animationDelay: `${-delay * 2}s` }}
    >
      <span className="lamp-chain" style={{ height: chain }} />
      <span className="relative -mt-1 block w-full">
        <img src="/decor/lamp.svg" alt="" width="80" height="126" className="w-full" />
        {[18, 50, 82].map((x, i) => (
          <Flame key={x} style={{ left: `${x}%`, top: '61%' }} delay={1.2 + delay + i * 0.18} />
        ))}
      </span>
    </div>
  );
}

/**
 * Standing brass lamp (kuthu vilakku). Its five flames are lit one by one
 * when an ancestor gains the `lit` class.
 */
export function KuthuVilakku({ className = '' }) {
  const flames = [
    [14, 19], [32, 18], [50, 17.5], [68, 18], [86, 19],
  ];
  return (
    <div aria-hidden="true" className={`vilakku ${className}`}>
      <img src="/decor/vilakku.svg" alt="" width="120" height="264" loading="lazy" className="w-full" />
      {flames.map(([x, y], i) => (
        <Flame key={x} style={{ left: `${x}%`, top: `${y}%` }} delay={0.3 + i * 0.22} />
      ))}
    </div>
  );
}
