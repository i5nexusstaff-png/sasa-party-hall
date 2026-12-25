import { useEffect, useState } from 'react';
import { connected, select } from '../lib/api';

const FRESH = 60 * 1000; // not asked again within a minute
const KEEP = 24 * 60 * 60 * 1000; // the copy on the device is not shown after a day
const seen = new Map(); // query -> { at, rows }, for going from page to page

const place = (query) => `sasa:${query}`;
function stored(query) {
  try {
    const copy = JSON.parse(localStorage.getItem(place(query)));
    return copy && Date.now() - copy.at < KEEP ? copy : null;
  } catch {
    return null; // private browsing, or a damaged copy
  }
}
function remember(query, rows) {
  const copy = { at: Date.now(), rows };
  seen.set(query, copy);
  try { localStorage.setItem(place(query), JSON.stringify(copy)); } catch { /* full or not allowed */ }
}

/**
 * Extras managed from the admin website (ads, photos, settings). The last known answer is
 * shown at once, so sections do not jump in late, while the newest is fetched behind it.
 * Returns `fallback` until something is known; if loading fails the page shows without them.
 */
export function usePublicData(query, fallback) {
  const [data, setData] = useState(() => seen.get(query)?.rows ?? fallback);

  useEffect(() => {
    if (!connected) return undefined;
    let live = true;
    const known = seen.get(query);
    if (known && Date.now() - known.at < FRESH) return undefined;
    // Read here and not above: the first drawing must match the pre-built page
    const before = known ?? stored(query);
    if (before && !known) setData(before.rows);
    select(query)
      .then((rows) => {
        remember(query, rows);
        if (live && JSON.stringify(rows) !== JSON.stringify(before?.rows)) setData(rows);
      })
      .catch(() => {});
    return () => { live = false; };
  }, [query]);

  return data;
}
