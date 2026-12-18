import { useSyncExternalStore } from 'react';

// Whether the opening (components/Intro.jsx) is over, so the first screen knows when to begin.
let over = false;
const waiting = new Set();

export function endIntro() {
  if (over) return;
  over = true;
  waiting.forEach((tell) => tell());
}

const subscribe = (tell) => {
  waiting.add(tell);
  return () => waiting.delete(tell);
};

export const useIntroOver = () => useSyncExternalStore(subscribe, () => over, () => false);
