// Structured data (schema.org) for search engines, as one connected graph per page.
// Everything here must also be visible on the website: no ratings, prices or
// facilities that a visitor cannot read for themselves.
import { allFaqs } from '../data/faqs';
import { capacity, site, venueDescription, venueSpaces } from '../data/siteData';
import { address } from './pages';

const VENUE = address('/#venue');
const WEBSITE = address('/#website');
const squareFeet = (value) => ({ '@type': 'PropertyValue', name: 'Floor area', value, unitCode: 'FTK', unitText: 'sq. ft.' });

const postalAddress = {
  '@type': 'PostalAddress',
  streetAddress: site.postal.street,
  addressLocality: site.city,
  addressRegion: site.postal.region,
  postalCode: site.postal.code,
  addressCountry: 'IN',
};

const venue = {
  '@type': ['EventVenue', 'LocalBusiness'],
  '@id': VENUE,
  name: site.name,
  description: venueDescription,
  url: address('/'),
  telephone: site.phone,
  email: site.email,
  logo: address('/logo.png'),
  image: ['/venue/hall.webp', '/venue/stage.webp', '/gallery/interior4.jpg'].map(address),
  address: postalAddress,
  geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.mapLink,
  foundingDate: site.opened,
  founder: { '@type': 'Person', name: site.founder },
  maximumAttendeeCapacity: capacity.most,
  additionalProperty: squareFeet(venueSpaces.reduce((sum, s) => sum + s.area, 0)),
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: site.opens,
    closes: site.closes,
  },
  amenityFeature: ['Air conditioning', 'Stage', 'Separate dining hall', 'Open balcony', 'Bride and groom room', 'Sound system', 'CCTV'].map((name) => ({
    '@type': 'LocationFeatureSpecification',
    name,
    value: true,
  })),
  containsPlace: venueSpaces.map((s) => ({
    '@type': 'Place',
    name: `${s.name}, ${site.name}`,
    description: s.text,
    additionalProperty: squareFeet(s.area),
  })),
  areaServed: [site.area, 'Alapakkam', ...site.nearby].map((name) => ({ '@type': 'Place', name: `${name}, ${site.city}` })),
  sameAs: Object.values(site.social),
};

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE,
  url: address('/'),
  name: site.name,
  inLanguage: 'en-IN',
  publisher: { '@id': VENUE },
};

const crumbs = (page) => ({
  '@type': 'BreadcrumbList',
  '@id': `${address(page.path)}#breadcrumb`,
  itemListElement: [['Home', '/'], [page.crumb, page.path]].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: address(path),
  })),
});

const questions = allFaqs.map((f) => ({
  '@type': 'Question',
  name: f.q,
  acceptedAnswer: { '@type': 'Answer', text: f.a },
}));

export function schemaFor(page) {
  const home = page.path === '/';
  const webPage = {
    '@type': page.type ?? 'WebPage',
    '@id': `${address(page.path)}#webpage`,
    url: address(page.path),
    name: page.title,
    description: page.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': WEBSITE },
    about: { '@id': VENUE },
    dateModified: page.updated,
    ...(!home && { breadcrumb: { '@id': `${address(page.path)}#breadcrumb` } }),
    ...(page.type === 'FAQPage' && { mainEntity: questions }),
  };
  return { '@context': 'https://schema.org', '@graph': [venue, website, webPage, ...(home ? [] : [crumbs(page)])] };
}
