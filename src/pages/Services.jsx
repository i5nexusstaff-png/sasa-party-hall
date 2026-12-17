import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageWrapper from '../components/PageWrapper';
import PageBanner from '../components/PageBanner';
import SectionTitle from '../components/SectionTitle';
import ServiceCard from '../components/ServiceCard';
import CTASection from '../components/CTASection';
import { services } from '../data/services';
import { celebrations } from '../data/celebrations';
import { fadeUp, stagger } from '../utils/motion';

export default function Services() {
  return (
    <PageWrapper noPad>
      <PageBanner
        title="Our Services"
        subtitle="One hall for birthdays, receptions and company events, and a team to help with the rest."
        image="/gallery/thumbs/interior2.jpg.webp"
      />

      <section className="section bg-cream dark:bg-dark">
        <div className="container-x">
          <SectionTitle
            eyebrow="What We Offer"
            title="Everything for Your Event in One Place"
            subtitle="Book the hall on its own, or let us arrange décor, catering, photography and sound."
          />
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            className="panel-list sm:grid sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {services.map((s) => (
              <ServiceCard key={s.title} {...s} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* Kinds of events; the footer links to each one */}
      <section className="section bg-white dark:bg-dark-soft">
        <div className="container-x">
          <SectionTitle eyebrow="Celebrations" title="What Can You Celebrate at SASA?" subtitle="How the hall works for the events we host most." />
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
          >
            {celebrations.map((c) => (
              <motion.article key={c.id} id={c.id} variants={fadeUp} className="scroll-mt-28 rounded-2xl border border-gold/40 bg-cream p-5 dark:bg-white/5 sm:p-7">
                <h3 className="text-xl font-bold text-dark dark:text-cream">{c.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-dark/75 dark:text-cream/75">{c.text}</p>
              </motion.article>
            ))}
          </motion.div>
          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:mt-10">
            <Link to="/booking" className="btn-primary">See Free Dates and Prices</Link>
            <Link to="/faq" className="btn border border-maroon text-maroon hover:bg-maroon hover:text-cream dark:border-gold dark:text-gold">Read the FAQ</Link>
          </div>
        </div>
      </section>

      <CTASection />
    </PageWrapper>
  );
}
