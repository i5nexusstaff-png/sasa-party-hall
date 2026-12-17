import { useEffect, useState } from 'react';
import { Dialog } from './ui';

/** Parts of one page. `tabs`: [{ id, name, short, count }]; `short` is the name on phones. */
export const Tabs = ({ label, tabs, value, onChange }) => (
  <div role="group" aria-label={label} className="mb-6 flex max-w-full gap-1 overflow-x-auto rounded-xl [scrollbar-width:none] border border-gold/50 bg-white p-1 sm:w-fit">
    {tabs.map((t) => {
      const on = t.id === value;
      return (
        <button
          key={t.id}
          type="button"
          aria-pressed={on}
          onClick={() => onChange(t.id)}
          className={`flex min-h-[2.75rem] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-semibold
            transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:flex-none sm:px-5
            ${on ? 'bg-maroon text-cream' : 'text-dark/80 hover:text-maroon'}`}
        >
          {t.short ? <><span className="sm:hidden">{t.short}</span><span className="hidden sm:inline">{t.name}</span></> : t.name}
          {Boolean(t.count) && (
            <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${on ? 'bg-gold-light text-maroon-deep' : 'bg-maroon/10 text-maroon'}`}>{t.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

/** On/off control with its explanation. */
export const Switch = ({ title, note, checked, disabled, onChange }) => (
  <label className="card flex cursor-pointer items-center justify-between gap-5">
    <span>
      <span className="block font-semibold">{title}</span>
      <span className="text-sm text-dark/80">{note}</span>
    </span>
    <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    <span
      aria-hidden="true"
      className="relative h-7 w-12 shrink-0 rounded-full bg-dark/25 transition-colors after:absolute after:left-1 after:top-1 after:h-5
                 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-green-700
                 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-gold
                 peer-focus-visible:ring-offset-2 peer-disabled:opacity-50"
    />
  </label>
);

// "Are you sure?" box: if (await ask({ title, text, yes })) …
let show = null;
// eslint-disable-next-line react-refresh/only-export-components
export const ask = (question) => new Promise((answer) => show({ ...question, answer }));

/** Put once in the app; `ask` opens it. */
export function AskHost() {
  const [q, setQ] = useState(null);
  useEffect(() => {
    show = setQ;
  }, []);
  if (!q) return null;
  const close = (yes) => {
    setQ(null);
    q.answer(yes);
  };
  return (
    <Dialog title={q.title} onClose={() => close(false)} small>
      <p className="leading-relaxed">{q.text}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" className="b-line" onClick={() => close(false)}>{q.no ?? 'Keep it'}</button>
        <button type="button" className="b bg-red-800 text-white hover:bg-red-900" onClick={() => close(true)}>{q.yes}</button>
      </div>
    </Dialog>
  );
}
