import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa';
import { site } from '../data/siteData';

const pages = [
  { name: 'Instagram', href: site.social.instagram, icon: FaInstagram },
  { name: 'Facebook', href: site.social.facebook, icon: FaFacebookF },
  { name: 'YouTube', href: site.social.youtube, icon: FaYoutube },
];

/** Icons for the hall's social pages. `linkClass` may be a function of the page's name. */
export default function SocialLinks({ linkClass, size = 18 }) {
  return pages.map(({ name, href, icon: Icon }) => (
    <a
      key={name}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`SASA Party Hall on ${name}`}
      className={typeof linkClass === 'function' ? linkClass(name) : linkClass}
    >
      <Icon size={size} />
    </a>
  ));
}
