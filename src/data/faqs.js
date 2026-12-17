// Questions customers ask, answered in full in the first sentence.
// Shown on the FAQ page (and read there by search engines); `home: true` also shows on the Home page.
// Answers must match the booking conditions (terms.js) and the policies.
import { capacity, site } from './siteData';

export const faqGroups = [
  {
    title: 'The Venue',
    items: [
      {
        q: 'Where is SASA Party Hall located?',
        a: `SASA Party Hall is on the first floor of the i5 Complex, 10-B, Ekambaram Industrial Estate Road, Alapakkam, Valasaravakkam, Chennai ${site.postal.code}. It is near Arcot Road, and close to Porur, Ramapuram, Alwarthirunagar, Virugambakkam and KK Nagar.`,
        link: { to: '/contact', label: 'See the map' },
        home: true,
      },
      {
        q: 'How many guests can SASA Party Hall hold?',
        a: `The hall seats ${capacity.seated} guests. For events where people come and go through the evening, it suits a floating crowd of ${capacity.floating}, subject to approved occupancy limits.`,
        home: true,
      },
      {
        q: 'How big is the venue?',
        a: 'The venue is 3,800 sq. ft. in total: a 2,000 sq. ft. banquet hall, an 800 sq. ft. open balcony and a 1,000 sq. ft. dining hall.',
        link: { to: '/about', label: 'About the spaces' },
      },
      {
        q: 'When did SASA Party Hall open?',
        a: 'SASA Party Hall was inaugurated in April 2026, so the interiors are new.',
      },
      {
        q: 'Is the party hall air-conditioned?',
        a: 'Yes. The banquet hall is fully air-conditioned.',
      },
      {
        q: 'Is there a separate dining hall?',
        a: 'Yes. Food is served in a separate 1,000 sq. ft. dining hall, which works for both banana-leaf meals and buffets.',
      },
      {
        q: 'Is there a room for the bride and groom?',
        a: 'Yes. There is a private air-conditioned room with a dressing table where the couple can get ready and rest.',
        link: { to: '/gallery', label: 'See photos' },
      },
    ],
  },
  {
    title: 'Events and Services',
    items: [
      {
        q: 'What events can I host at SASA Party Hall?',
        a: 'You can host birthdays, wedding receptions, engagements, baby showers, naming ceremonies, anniversaries, Mapillai Virundhu, family get-togethers and corporate meetings.',
        link: { to: '/services', label: 'Events and services' },
        home: true,
      },
      {
        q: 'Is SASA Party Hall suitable for a first birthday party?',
        a: 'Yes. First birthdays are a natural fit: there is a stage for a themed backdrop and cake table, seating for 120 to 150 guests, and a separate dining hall for the meal.',
        link: { to: '/services#birthdays', label: 'Birthday parties at SASA' },
      },
      {
        q: 'Do you help with decoration, catering and photography?',
        a: 'Yes. We can arrange stage and flower decoration, birthday themes, catering partners, photography support and event coordination. Tell us what you need when you send your booking request.',
      },
      {
        q: 'Can I bring my own decorator or other vendors?',
        a: 'Yes, with approval from our management before the event. Drilling, nailing or damaging walls and fixtures is not allowed.',
        home: true,
      },
      {
        q: 'Is there a sound system?',
        a: 'Yes. The hall has a premium sound system for music and speeches. If you would also like an LED screen or a DJ, mention it when you book.',
      },
      {
        q: 'Are firecrackers allowed at the venue?',
        a: 'No. Firecrackers, hazardous materials and unauthorised electrical equipment are strictly prohibited.',
      },
    ],
  },
  {
    title: 'Booking and Payment',
    items: [
      {
        q: 'How do I book SASA Party Hall?',
        a: `Open the booking page, choose a date, pick Morning, Night or Full Day, check the invoice and send your request. We call you to confirm, and the date is yours once your advance payment is confirmed. You can also call ${site.phone}.`,
        link: { to: '/booking', label: 'Check available dates' },
        home: true,
      },
      {
        q: 'How much does it cost to book the hall?',
        a: 'The price depends on the date and the slot. Choose a date on the booking page to see the current price for each slot, followed by an invoice with the hall rent, charges and GST before you send your request. Charges that depend on use, such as electricity, are added after the event.',
        link: { to: '/booking', label: 'See prices by date' },
        home: true,
      },
      {
        q: 'How much advance do I need to pay?',
        a: 'A 30% advance confirms your date, and it is non-refundable. The full balance must be paid before the event starts.',
      },
      {
        q: 'How many hours do I get the hall for?',
        a: 'The hall is booked for up to 6 hours, and this includes decoration, the celebration and dismantling. If you are thinking of a Full Day booking, please confirm the timings with us when we call.',
      },
      {
        q: 'How can I check if my date is available?',
        a: 'The calendar on the booking page shows which dates are free in the morning and at night, up to 18 months ahead.',
        link: { to: '/booking', label: 'Open the calendar' },
      },
      {
        q: 'Can I change my event date after booking?',
        a: 'Yes. One free date change is allowed if you ask at least 60 days before the event and the new date is free. Later changes may carry an administrative fee.',
        link: { to: '/cancellation-policy', label: 'Cancellation policy' },
      },
      {
        q: 'Can I cancel my booking and get a refund?',
        a: 'You can cancel in writing, but the 30% advance is not refunded. Of any other payments, 50% is refunded if you cancel more than 90 days before the event, 25% if you cancel 30 to 90 days before, and nothing after that.',
        link: { to: '/cancellation-policy', label: 'Cancellation policy' },
      },
      {
        q: 'When can I call or visit?',
        a: `Our team is available every day from 9:00 AM to 9:00 PM. Call or message ${site.phone} before you visit, so that someone can show you around.`,
      },
    ],
  },
];

export const allFaqs = faqGroups.flatMap((g) => g.items);
export const homeFaqs = allFaqs.filter((f) => f.home);
