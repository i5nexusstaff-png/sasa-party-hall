import { useSyncExternalStore } from 'react';

const subscribe = (tell) => {
  window.addEventListener('scroll', tell, { passive: true });
  return () => window.removeEventListener('scroll', tell);
};

/** True once the page is scrolled past `far`. Renders only when that changes, not on every step. */
export const useScrolled = (far) => useSyncExternalStore(subscribe, () => window.scrollY > far, () => false);
