import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const key = (import.meta.env.VITE_SUPABASE_KEY || '').trim();

export const connected = Boolean(url && key);
export const supabase = connected ? createClient(url, key) : null;

/** Runs a query and returns its data, or throws an error written for the hall's staff. */
export async function run(query) {
  const { data, error } = await query;
  if (!error) return data;
  if (error.code === '23505') throw new Error('That slot is already booked or closed on this date.');
  // Table, column or function that this version needs but the database doesn't have
  if (['42P01', '42703', 'PGRST202', 'PGRST204', 'PGRST205'].includes(error.code)) {
    throw new Error('Your database needs an update. Run supabase/setup.sql again in the Supabase SQL Editor, then reload this page.');
  }
  if (error.code === '42501') throw new Error('Your login is not allowed to do this. Please sign in again.');
  if (/fetch|network/i.test(error.message)) throw new Error('No connection to the database. Check your internet and try again.');
  throw new Error(error.message);
}

/** Loads data when `deps` change. `load` must return a promise. */
export function useLoad(load, deps) {
  const [state, setState] = useState({ data: null, error: '' });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    load()
      .then((data) => live && setState({ data, error: '' }))
      .catch((e) => live && setState((s) => ({ ...s, error: e.message })));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

/** Runs a save action: tracks "busy" and keeps the error to show. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const act = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const clear = () => setError('');
  return { busy, error, act, clear };
}
