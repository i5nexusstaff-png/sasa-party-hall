import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';

// Opens once per page load; coming back to Home shows the stage already open.
let shown = false;

/** [open, setOpen]: open is true once the curtain is out of sight. */
export function useCurtain() {
  // With animations switched off there is no curtain to wait for
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [open, setOpen] = useState(shown);
  useEffect(() => {
    shown = true;
    const t = setTimeout(() => setOpen(true), 4000); // never leave the text hidden
    return () => clearTimeout(t);
  }, []);
  return [open || calm, setOpen];
}

/** Maroon silk stage curtain that parts and leaves the whole screen clear. */
export default function Curtain({ onOpen }) {
  const ref = useRef(null);
  // The page is drawn before React starts: on a slow phone the curtain may already have opened
  useEffect(() => {
    if (ref.current.getAnimations({ subtree: true }).every((a) => a.playState === 'finished')) onOpen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      onAnimationEnd={onOpen}
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      <div className="curtain curtain-left" />
      <div className="curtain curtain-right" />
    </div>
  );
}
