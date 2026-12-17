import { useEffect, useState } from 'react';
import { connected, select } from '../lib/api';

/**
 * Extras managed from the admin website (ads, photos, settings). Returns
 * `fallback` until loaded; if loading fails the page simply shows without them.
 */
export function usePublicData(query, fallback) {
  const [data, setData] = useState(fallback);

  useEffect(() => {
    if (!connected) return undefined;
    let live = true;
    select(query).then((rows) => live && setData(rows)).catch(() => {});
    return () => { live = false; };
  }, [query]);

  return data;
}
