import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaPhoneAlt, FaWhatsapp, FaEnvelope, FaMapMarkerAlt, FaClock } from 'react-icons/fa';

import PageWrapper from '../components/PageWrapper';
import PageBanner from '../components/PageBanner';
import SectionTitle from '../components/SectionTitle';
import ContactCard from '../components/ContactCard';
import MapSection from '../components/MapSection';
import CTASection from '../components/CTASection';
import { site } from '../data/siteData';
import { stagger, fadeUp } from '../utils/motion';

const cards = [
  { icon: FaPhoneAlt, label: 'Call Us', value: site.phone, href: `tel:${site.phoneRaw}` },
  { icon: FaWhatsapp, label: 'WhatsApp', value: site.phone, href: `https://wa.me/${site.whatsapp}` },
  { icon: FaEnvelope, label: 'Email', value: site.email, href: `mailto:${site.email}` },
  { icon: FaMapMarkerAlt, label: 'Address', value: site.address },
  { icon: FaClock, label: 'Working Hours', value: site.hours },
];

/** How to reach the hall and where it is. Bookings are on /booking. */
export default function Contact() {
  return (
    <PageWrapper noPad>
      <PageBanner
        title="Contact Us"
        subtitle="Call, message or visit SASA Party Hall in Valasaravakkam. We are happy to show you around."
        image="/gallery/thumbs/exterior3.jpg.webp"
      />

      {/* Contact cards */}
      <section className="section glow bg-cream dark:bg-dark">
        <div className="container-x">
          <SectionTitle eyebrow="Get in Touch" title="How to Reach Us" />
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="lift-stage panel-list sm:grid sm:gap-6 sm:grid-cols-2 sm:max-lg:[&>:last-child]:col-span-2 lg:grid-cols-3"
          >
            {cards.map((c) => <ContactCard key={c.label} {...c} />)}
          </motion.div>
        </div>
      </section>

      {/* Map */}
      <section className="section glow bg-cream dark:bg-dark">
        <div className="container-x">
          <SectionTitle
            eyebrow="Find Us"
            title="Visit Our Venue"
            subtitle="First floor of the i5 Complex, on Ekambaram Industrial Estate Road in Alapakkam."
          />
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            <MapSection />
          </motion.div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-[0.95rem] leading-relaxed text-dark/80 dark:text-cream/80 sm:mt-8 sm:text-base">
            The hall is near Arcot Road and an easy trip for guests from {site.nearby.slice(0, -1).join(', ')} and {site.nearby.at(-1)}.
            Coming to see it? Call us first so someone is ready to show you around, or{' '}
            <Link to="/booking" className="font-semibold text-maroon underline underline-offset-4 dark:text-gold">check which dates are free</Link>.
          </p>
        </div>
      </section>

      <CTASection />
    </PageWrapper>
  );
}
