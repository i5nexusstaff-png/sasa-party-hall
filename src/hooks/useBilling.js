import { useCallback, useEffect, useState } from 'react';
import { connected, select } from '../lib/api';

/** Charges and GST from the admin: { items, gst }, or null until loaded (the booking page then works without an invoice). */
export function useBilling() {
  const [billing, setBilling] = useState(null);
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!connected) return undefined;
    let live = true;
    Promise.all([select('billing_items?select=*&order=position,name'), select('site_settings?select=gst_percent')])
      .then(([items, [settings]]) => live && setBilling({ items, gst: settings.gst_percent }))
      .catch(() => {});
    return () => { live = false; };
  }, [tick]);

  return { billing, refresh };
}
