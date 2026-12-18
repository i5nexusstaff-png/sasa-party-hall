import { useState } from 'react';

/** Going to another page: a maroon curtain with the logo covers the change and lifts away. */
export default function PageTransition({ page }) {
  const [seen, setSeen] = useState(page);
  const [turn, setTurn] = useState(0);
  if (seen !== page) { // while rendering, so the new page is never seen before the curtain
    setSeen(page);
    setTurn(turn + 1);
  }

  if (!turn) return null;
  return (
    <div key={turn} aria-hidden="true" className="page-lift">
      <img src="/logo-mark.webp" width="400" height="109" alt="" className="w-[min(18rem,60vw)]" />
    </div>
  );
}
