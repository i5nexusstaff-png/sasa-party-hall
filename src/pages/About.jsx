import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBullseye, FaEye, FaQuoteRight } from 'react-icons/fa';

import PageWrapper from '../components/PageWrapper';
import PageBanner from '../components/PageBanner';
import FeatureCard from '../components/FeatureCard';
import RevealImage from '../components/RevealImage';
import SectionTitle from '../components/SectionTitle';
import CTASection from '../components/CTASection';

import { reasons } from '../data/features';
import { venueSpaces, venueSpecs } from '../data/siteData';
import { fadeRight, fadeUp, stagger } from '../utils/motion';

export default function About() {
  return (
    <PageWrapper noPad>
      <PageBanner
        title="About Us"
        subtitle="A premium party hall in Valasaravakkam, Chennai, inaugurated in 2026."
        image="/gallery/thumbs/interior4.jpg.webp"
      />

      {/* History */}
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x grid items-center gap-8 sm:gap-12 lg:grid-cols-2 lg:gap-[5vw]">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <RevealImage src="/venue/hall.webp" srcSet="/venue/hall-small.webp 800w, /venue/hall.webp 1448w" sizes="(min-width: 1024px) 42vw, 90vw" alt="SASA Party Hall set for a birthday, with the stage at the end of the aisle" className="col-span-2 aspect-video" />
            <RevealImage src="/venue/stage.webp" srcSet="/venue/stage-small.webp 700w, /venue/stage.webp 1200w" sizes="(min-width: 1024px) 21vw, 45vw" alt="Birthday stage with a blue and white balloon arch and lit SASA letters" className="aspect-[4/3]" />
            <RevealImage src="/venue/seating.webp" srcSet="/venue/seating-small.webp 700w, /venue/seating.webp 1200w" sizes="(min-width: 1024px) 21vw, 45vw" alt="Rows of white-covered chairs on both sides of the aisle" className="aspect-[4/3]" />
          </div>
          <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
            <span className="eyebrow">Our Story</span>
            <h2 className="mt-3 text-[1.65rem]/[2.1rem] sm:text-4xl font-bold text-dark dark:text-cream">
              A Fresh Address for Luxury Celebrations
            </h2>
            <p className="mt-4 max-sm:text-[0.95rem] text-dark/70 sm:mt-5 dark:text-cream/70 leading-relaxed">
              SASA Party Hall was inaugurated in April 2026 with one aim: to give the families of
              Valasaravakkam an elegant place to celebrate, close to home. Everything is new, from
              the air-conditioned banquet hall to the dining hall and the couple&rsquo;s room.
            </p>
            <p className="mt-4 max-sm:text-[0.95rem] text-dark/70 dark:text-cream/70 leading-relaxed">
              Families come to us for birthdays, wedding receptions, engagements, baby showers and
              anniversaries, and companies for their meetings. Our team can help with the stage, the
              flowers, the food and the photographs, so you are free to be with your guests.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Our Space — area specifications */}
      <section className="section bg-white dark:bg-dark-soft">
        <div className="container-x">
          <SectionTitle
            eyebrow="Our Space"
            title="3,800 Sq Ft of Premium Space"
            subtitle="A banquet hall, an open balcony and a dining hall, booked together."
          />

          {/* Specs table */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="mx-auto max-w-4xl overflow-hidden rounded-2xl shadow-soft"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3">
              {venueSpecs.map((s) => (
                <div key={s.label} className="flex border-b sm:block sm:border-b-0 sm:border-r last:border-0 border-gold/40">
                  <div className="flex w-[46%] shrink-0 items-center bg-maroon px-4 py-4 sm:block sm:w-auto sm:px-6 sm:text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest text-gold">{s.label}</p>
                  </div>
                  <div className="flex flex-1 items-center justify-end bg-accent/40 dark:bg-white/5 px-4 py-4 sm:block sm:px-6 sm:py-6 sm:text-center">
                    <p className="whitespace-nowrap font-heading text-base font-bold text-dark dark:text-cream sm:whitespace-normal sm:text-2xl">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-3 md:gap-6"
          >
            {venueSpaces.map((v) => (
              <motion.article key={v.name} variants={fadeUp} className="rounded-2xl border border-gold/40 bg-cream p-5 dark:bg-white/5 sm:p-7">
                <h3 className="text-xl font-bold text-dark dark:text-cream">{v.name}</h3>
                <p className="mt-1 font-semibold text-maroon dark:text-gold">{v.area.toLocaleString('en-IN')} sq. ft.</p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-dark/75 dark:text-cream/75">{v.text}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x">
          <SectionTitle eyebrow="Why SASA" title="Why Choose SASA Party Hall" subtitle="Six practical reasons families and companies book with us." />
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="panel-list sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
          >
            {reasons.map((r) => <FeatureCard key={r.title} {...r} />)}
          </motion.div>
          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:mt-10">
            <Link to="/booking" className="btn-primary">Check Available Dates</Link>
            <Link to="/gallery" className="btn border border-maroon text-maroon hover:bg-maroon hover:text-cream dark:border-gold dark:text-gold">See the Photos</Link>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section bg-white dark:bg-dark-soft">
        <div className="container-x grid gap-5 md:grid-cols-2 md:gap-8">
          {[
            { icon: FaBullseye, title: 'Our Mission', text: 'To transform every celebration into an extraordinary experience through elegant venues, meticulous planning, and heartfelt hospitality, ensuring every guest leaves with cherished memories.' },
            { icon: FaEye, title: 'Our Vision', text: 'To be recognized as Chennai\'s most admired celebration venue, known for exceptional service, timeless elegance, and unforgettable experiences that bring people together.' },
          ].map((item) => (
            <motion.div
              key={item.title}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              className="glass-light !bg-cream dark:!bg-white/5 dark:border-white/10 rounded-3xl p-6 sm:p-9 sm:text-center"
            >
              <div className="flex items-center gap-4 sm:block">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-xl text-dark shadow-gold sm:mx-auto sm:mb-5 sm:h-16 sm:w-16 sm:text-2xl">
                  <item.icon />
                </div>
                <h3 className="text-xl font-bold text-dark dark:text-cream sm:text-2xl">{item.title}</h3>
              </div>
              <p className="mt-3 max-sm:text-[0.95rem] text-dark/70 dark:text-cream/70 leading-relaxed">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Founder Message */}
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x">
          <div className="glass-light dark:bg-white/5 dark:border-white/10 grid items-center gap-6 rounded-3xl p-6 sm:gap-10 sm:p-12 lg:grid-cols-3">
            <div className="text-center">
              <img
                src="/founder.webp"
                width="440"
                height="587"
                alt="Archana Prasad, founder and owner of SASA Party Hall"
                loading="lazy"
                className="mx-auto h-36 w-36 sm:h-44 sm:w-44 rounded-full object-cover ring-4 ring-gold"
              />
              <h2 className="mt-4 font-heading text-xl font-bold text-dark dark:text-cream">Archana Prasad</h2>
              <span className="text-sm uppercase tracking-wider text-maroon dark:text-gold">Founder &amp; Owner</span>
            </div>
            <div className="lg:col-span-2">
              <FaQuoteRight className="text-3xl text-gold sm:text-4xl" />
              <p className="mt-3 text-[0.95rem] italic sm:mt-4 sm:text-lg leading-relaxed text-dark/80 dark:text-cream/80">
                "At SASA Party Hall, we believe every celebration marks the beginning of a beautiful
                story. Our mission is to provide a venue where elegance meets comfort, every guest
                feels welcomed, and every moment becomes a cherished memory. It is our privilege to
                be part of your life's most meaningful occasions."
              </p>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </PageWrapper>
  );
}
