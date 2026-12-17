// Small Supabase client for the public website: it only reads public data and
// sends booking requests, so plain fetch keeps the site light.
// The key here is the PUBLISHABLE key. It is meant to be public; what it may do
// is limited by the rules in supabase/setup.sql.
const URL_ = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const KEY = (import.meta.env.VITE_SUPABASE_KEY || '').trim();

/** False until the project details are in .env; the site then works without a database. */
export const connected = Boolean(URL_ && KEY);

async function request(path, options = {}) {
  const res = await fetch(`${URL_}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    // P0001 = a message written for customers in setup.sql
    const err = new Error(body?.code === 'P0001' ? body.message : 'Something went wrong.');
    err.friendly = body?.code === 'P0001';
    throw err;
  }
  return body;
}

export const rpc = (name, args) => request(`rpc/${name}`, { method: 'POST', body: JSON.stringify(args) });
export const select = (query) => request(query);
