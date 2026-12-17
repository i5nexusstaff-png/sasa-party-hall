import LegalLayout from '../components/LegalLayout';
import { bookingTerms } from '../data/terms';

/** The same conditions customers accept on the booking page; edit them in data/terms.js. */
export default function Terms() {
  return (
    <LegalLayout
      title="Terms & Conditions"
      image="/gallery/thumbs/interior1.jpg.webp"
      updated="December 2026"
      items={bookingTerms}
    />
  );
}
