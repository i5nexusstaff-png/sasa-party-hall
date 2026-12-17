import { useEffect, useRef } from 'react';
import { FaTimes } from 'react-icons/fa';

export const ErrorNote = ({ children }) =>
  children ? (
    <p role="alert" className="rounded-lg border border-red-700/40 bg-red-50 px-4 py-3 text-sm text-red-800">{children}</p>
  ) : null;

export const Loading = () => <p role="status" className="py-10 text-center text-dark/70">Loading…</p>;

export const Empty = ({ children }) => (
  <p className="rounded-2xl border border-dashed border-gold py-12 text-center text-dark/75">{children}</p>
);

export function Label({ text, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{text}</span>
      {children}
    </label>
  );
}

/** Top of every page: its name, what it is for, and its main button. */
export const Title = ({ children, note, action }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-gold/60 pb-5">
    <div className="min-w-0">
      <h1 className="text-3xl">{children}</h1>
      {note && <p className="mt-1 max-w-2xl text-dark/75">{note}</p>}
    </div>
    {action}
  </header>
);

const tones = {
  good: 'bg-green-100 text-green-900',
  wait: 'bg-gold-light text-[#5C3A00]',
  bad: 'bg-red-100 text-red-900',
  off: 'bg-dark/10 text-dark/80',
};
export const Badge = ({ tone = 'off', children }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 font-body text-xs font-semibold ${tones[tone]}`}>{children}</span>
);

export function Dialog({ title, onClose, children, small = false }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={onClose}
      aria-label={title}
      className={`${small ? 'w-[min(28rem,calc(100vw-1.5rem))]' : 'w-[min(40rem,calc(100vw-1.5rem))]'} rounded-2xl border border-gold p-0 backdrop:bg-dark/60`}
    >
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="b-line w-11 px-0"><FaTimes /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
