// Booking basics shared by the website and the admin website.

export const SLOTS = [
  { id: 'morning', name: 'Morning' },
  { id: 'night', name: 'Night' },
  { id: 'full', name: 'Full Day' },
];
export const slotName = (id) => SLOTS.find((s) => s.id === id)?.name ?? id;

// Dates are plain 'YYYY-MM-DD' text throughout, so time zones can't shift them.
const pad = (n) => String(n).padStart(2, '0');
export const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

/** Today's date in India, wherever the visitor is. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const parts = (date) => date.split('-').map(Number);
const asDate = (date) => {
  const [y, m, d = 1] = parts(date);
  return new Date(y, m - 1, d);
};

/** Months are 'YYYY-MM'. */
export const monthOf = (date) => date.slice(0, 7);
export const addMonths = (month, n) => {
  const [y, m] = parts(month);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
export const monthName = (month) => asDate(month).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const monthEnd = (month) => {
  const [y, m] = parts(month);
  return iso(y, m - 1, new Date(y, m, 0).getDate());
};

/** Calendar cells for a month, weeks starting Sunday; null = empty cell. */
export const monthDays = (month) => {
  const [y, m] = parts(month);
  const blanks = new Date(y, m - 1, 1).getDay();
  const count = new Date(y, m, 0).getDate();
  return [...Array(blanks).fill(null), ...Array.from({ length: count }, (_, i) => iso(y, m - 1, i + 1))];
};

export const longDate = (date) =>
  asDate(date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** Pieces for a calendar-leaf look: { weekday: 'Sun', day: '20', month: 'Dec 2026' } */
export const dateLeaf = (date) => {
  const part = (options) => asDate(date).toLocaleDateString('en-IN', options);
  return { weekday: part({ weekday: 'short' }), day: part({ day: 'numeric' }), month: part({ month: 'short', year: 'numeric' }) };
};

export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
