import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';

/** "Home > This page", under the page title. Matches the breadcrumb in seo/schema.js. */
export default function Breadcrumb({ name, className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex items-center justify-center gap-2 text-sm text-cream/80">
        <li><Link to="/" className="hover:text-gold">Home</Link></li>
        <li className="flex items-center gap-2" aria-current="page">
          <FaChevronRight aria-hidden="true" size={10} className="text-gold" />
          <span className="text-gold">{name}</span>
        </li>
      </ol>
    </nav>
  );
}
