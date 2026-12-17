import { useCallback, useEffect, useState } from 'react';
import { connected, rpc } from '../lib/api';
import { monthEnd } from '../lib/booking';

/**
 * Free/taken and price for every slot of a month.
 * status: 'off' (no database yet) | 'loading' | 'ready' | 'error'
 * days:   { '2027-01-20': { morning: { available, price, original }, night: …, full: …, special: 'Muhurtham Day' | null, offer: 10 | null } }
 */
export function useAvailability(month) {
  const [state, setState] = useState({ month: null, status: 'loading', days: {} });
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!connected) return undefined;
    let live = true;
    rpc('get_availability', { from_date: `${month}-01`, to_date: monthEnd(month) })
      .then((rows) => {
        if (!live) return;
        const days = {};
        rows.forEach((r) => {
          days[r.day] ??= { special: r.special, offer: r.offer };
          days[r.day][r.slot] = { available: r.available, price: r.price, original: r.original };
        });
        setState({ month, status: 'ready', days });
      })
      .catch(() => live && setState({ month, status: 'error', days: {} }));
    return () => { live = false; };
  }, [month, tick]);

  // Someone may have booked while this tab was in the background
  useEffect(() => {
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [refresh]);

  if (!connected) return { status: 'off', days: {}, refresh };
  // Never show one month's availability under another month's name
  if (state.month !== month) return { status: 'loading', days: {}, refresh };
  return { ...state, refresh };
}
