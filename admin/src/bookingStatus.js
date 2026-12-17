import { today } from '../../src/lib/booking';

/** How a booking's status is worded, and the colour of its badge. */
export const badgeOf = (b) => {
  if (b.status === 'declined') return ['Declined', 'bad'];
  if (b.status === 'cancelled') return ['Cancelled', 'bad'];
  const past = b.event_date < today();
  if (b.status === 'confirmed') return past ? ['Completed', 'good'] : ['Confirmed', 'good'];
  return past ? ['Not answered', 'off'] : ['New request', 'wait'];
};
