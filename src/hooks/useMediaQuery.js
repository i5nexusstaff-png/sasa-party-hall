import { useCallback, useSyncExternalStore } from 'react';

/** True while the media query matches. False in the pre-built page, until React has taken over. */
export function useMediaQuery(query) {
  const subscribe = useCallback((changed) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', changed);
    return () => mq.removeEventListener('change', changed);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

const never = () => () => {};

/** False in the pre-built page and for the first moment in the browser. For content that depends on today's date. */
export const useInBrowser = () => useSyncExternalStore(never, () => true, () => false);
