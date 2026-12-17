// Central site configuration — brand, contact, social links.
export const site = {
  name: 'SASA Party Hall',
  tagline: 'One Elegant Space for Every Celebration',
  subTagline: 'Banquet Hall · Corporate Space · Family Gathering',
  phone: '+91 91769 67778',
  url: 'https://sasapartyhall.com', // the one official address, without www
  area: 'Valasaravakkam',
  city: 'Chennai',
  opened: '2026-04', // inaugurated
  phoneRaw: '919176967778',
  whatsapp: '919176967778',
  email: 'sasapartyhallofficial@gmail.com',
  address:
    'First Floor, i5 Complex, 10-B, Ekambaram Industrial Estate Road, Alapakkam, Valasaravakkam, Chennai\u00a0—\u00a0600116',
  // The same address in parts, for search engines
  postal: {
    street: 'First Floor, i5 Complex, 10-B, Ekambaram Industrial Estate Road, Alapakkam, Valasaravakkam',
    region: 'Tamil Nadu',
    code: '600116',
  },
  geo: { lat: 13.040033, lng: 80.1682653 }, // from the hall's own Google Maps listing (mapLink)
  // Areas the venue serves, as tagged on Instagram.
  nearby: ['Porur', 'Ramapuram', 'Alwarthirunagar', 'Virugambakkam', 'KK Nagar'],
  hours: 'Mon – Sun: 9:00 AM – 9:00 PM',
  opens: '09:00',
  closes: '21:00',
  founder: 'Archana Prasad',
  // Google Maps embed — query by business name so the real listing (info card)
  // loads instead of a bare coordinate pin. No API key required.
  mapLink: 'https://maps.app.goo.gl/XAbS4XHcFo7ixSW87',
  mapEmbed:
    'https://maps.google.com/maps?q=SASA%20Party%20Hall,%20Ekambaram%20Industrial%20Estate%20Road,%20Alapakkam,%20Valasaravakkam,%20Chennai%20600116&z=16&hl=en&output=embed',
  instagramHandle: 'sasapartyhallofficial',
  social: {
    facebook: 'https://www.facebook.com/profile.php?id=61581586352876',
    instagram: 'https://www.instagram.com/sasapartyhallofficial/',
    youtube: 'https://www.youtube.com/@SasaPartyHall',
  },
};

// Booking offer announced on Instagram (22–23 Nov 2026).
// When the offer ends, set `active: false` and the section disappears.
export const offer = {
  active: true,
  title: 'Book Your Party Hall and Get',
  highlight: '2 Gifts Free',
  text: 'One booking, two free surprises: we design the invitation so you can start inviting.',
  note: 'Terms and conditions apply. Contact us for confirmed details.',
  gifts: [
    { icon: 'invite', title: 'E-Invitation' },
    { icon: 'video', title: 'Video Invitation' },
  ],
};

// Venue area / specifications (from the venue brochure).
export const venueSpecs = [
  { label: 'Banquet Hall + Balcony', value: '2,000 + 800 Sq Ft' },
  { label: 'Dining Hall', value: '1,000 Sq Ft' },
  { label: 'Total Area', value: '3,800 Sq Ft' },
];

// Short factual description. Also used for search engines, so keep it true and plain.
export const venueDescription =
  'SASA Party Hall is a premium, fully equipped event venue in Valasaravakkam, Chennai, inaugurated in April 2026. Its 3,800 sq. ft. bring together a 2,000 sq. ft. air-conditioned banquet hall, an 800 sq. ft. open balcony and a separate 1,000 sq. ft. dining hall. Families celebrate birthdays, wedding receptions, engagements, baby showers and anniversaries here, and companies use it for meetings.';

// The three spaces, described on the About page.
export const venueSpaces = [
  {
    name: 'Banquet Hall',
    area: 2000,
    text: 'The heart of SASA: 2,000 sq. ft. of air-conditioned space with a decorated stage at one end and an aisle leading up to it. It seats 120 to 150 guests for a reception, birthday or engagement, and suits corporate meetings and launches just as well.',
  },
  {
    name: 'Open Balcony',
    area: 800,
    text: 'The banquet hall comes with an 800 sq. ft. open balcony, where guests can step out for fresh air, catch up with family and take photographs away from the stage.',
  },
  {
    name: 'Dining Hall',
    area: 1000,
    text: 'Meals have a hall of their own. The separate 1,000 sq. ft. dining hall is ready for a traditional banana-leaf feast or a buffet, so the celebration carries on while guests eat in comfort.',
  },
];

// Guests the hall is comfortable for (also in the booking conditions, data/terms.js).
export const capacity = { seated: '120 to 150', floating: '180 to 200', most: 200 };
