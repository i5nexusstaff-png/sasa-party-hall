import { billText } from '../../src/lib/billing';
import { longDate, rupees, slotName } from '../../src/lib/booking';
import { site } from '../../src/data/siteData';

/** Indian mobile numbers are often typed without 91. */
const fullNumber = (phone) => {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  return digits.length === 10 ? `91${digits}` : digits;
};
const chat = (phone, text) => `https://wa.me/${fullNumber(phone)}?text=${encodeURIComponent(text)}`;

export const helloLink = (b) =>
  chat(b.phone, `Hello ${b.name}, this is SASA Party Hall about your booking for ${longDate(b.event_date)}, ${slotName(b.slot)}.`);

export const leadLink = (l) =>
  chat(l.phone, `Hello ${l.name}, this is SASA Party Hall. Thank you for your enquiry. Which date are you planning your event for?`);

/** Opens the customer's chat with the confirmation and invoice written out, ready to send. */
export function invoiceLink(b) {
  const amounts = b.bill ? billText(b.bill) : b.price != null ? [`*Total: ${rupees(b.price)}*`] : [];
  return chat(b.phone, [
    `*${site.name}*`,
    '*Booking Confirmed*',
    '',
    `Dear ${b.name || 'Customer'}, your booking is confirmed.`,
    '',
    `*Reference:* ${b.id.slice(0, 8).toUpperCase()}`, // same as the customer saw on the website
    `*Date:* ${longDate(b.event_date)}`,
    `*Slot:* ${slotName(b.slot)}`,
    ...(b.event_type ? [`*Event:* ${b.event_type}`] : []),
    ...(b.guests ? [`*Guests:* ${b.guests}`] : []),
    ...(amounts.length ? ['', '*Invoice*', ...amounts] : []),
    '',
    `*Venue:* ${site.address}`,
    `*Map:* ${site.mapLink}`,
    `*Phone:* ${site.phone}`,
    '',
    `Thank you for choosing ${site.name}.`,
  ].join('\n'));
}
