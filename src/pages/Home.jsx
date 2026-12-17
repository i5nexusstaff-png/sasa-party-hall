import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';

import PageWrapper from '../components/PageWrapper';
import Hero from '../components/Hero';
import SectionTitle from '../components/SectionTitle';
import FaqList from '../components/FaqList';
import FeatureCard from '../components/FeatureCard';
import RevealImage from '../components/RevealImage';
import SpacesShowcase from '../components/SpacesShowcase';
import MapSection from '../components/MapSection';
import CTASection from '../components/CTASection';
import { HomeAds, PopupAd } from '../components/Ads';
import OfferSection from '../components/OfferSection';
import SwipeRow from '../components/SwipeRow';
import Testimonials from '../components/Testimonials';

import { features } from '../data/features';
import { events } from '../data/events';
import { homeFaqs } from '../data/faqs';
import { site, venueDescription, venueSpecs } from '../data/siteData';
import { usePublicData } from '../hooks/usePublicData';
import { fadeRight, fadeUp, stagger, zoomIn } from '../utils/motion';

const NONE = [];

export default function Home() {
  const ads = usePublicData('ads?select=*&order=created_at.desc', NONE);
  const settings = usePublicData('site_settings?select=show_gift_offer', NONE);

  return (
    <PageWrapper noPad>
      <Hero ads={ads.filter((a) => a.placement === 'slide' && a.media_url)} />
      {settings[0]?.show_gift_offer !== false && <OfferSection />}
      <HomeAds ads={ads.filter((a) => a.placement === 'home')} />
      <PopupAd ad={ads.find((a) => a.placement === 'popup')} />

      {/* ===== About Preview ===== */}
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x grid items-center gap-8 sm:gap-12 lg:grid-cols-2 lg:gap-[5vw]">
          <div className="relative">
            <RevealImage src="/sign.webp" srcSet="/sign-small.webp 800w, /sign.webp 1637w" sizes="(min-width: 1024px) 42vw, 90vw" alt="SASA Party Hall: birthday parties, weddings and receptions, corporate events, baby showers and social gatherings" still className="aspect-[1637/886] w-full" />
            <div className="absolute right-8 top-full -mt-3 hidden rounded-2xl bg-gold-gradient px-7 py-4 text-dark shadow-gold lg:block">
              <p className="font-heading text-3xl font-bold">2026</p>
              <p className="text-sm">Newly Opened</p>
            </div>
          </div>

          <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
            <span className="eyebrow">About SASA</span>
            <h2 className="mt-3 text-[1.65rem]/[2.1rem] sm:text-4xl lg:text-5xl font-bold text-dark dark:text-cream">
              Where Every Celebration Becomes a <span className="text-gradient-brand">Royal Affair</span>
            </h2>
            <p className="mt-4 max-w-3xl max-sm:text-[0.95rem] text-dark/75 sm:mt-5 dark:text-cream/75 leading-relaxed">
              {venueDescription}
            </p>
            {/* Area specifications */}
            <div className="panel-list mt-6 sm:mt-7 sm:grid sm:grid-cols-3 sm:gap-3">
              {venueSpecs.map((s) => (
                <div key={s.label} className="flex flex-row-reverse items-center justify-between gap-3 px-4 py-3 sm:block sm:rounded-2xl sm:border sm:border-gold/50 sm:bg-white/60 sm:dark:bg-white/5 sm:p-4 sm:text-center">
                  <p className="whitespace-nowrap font-heading text-base font-bold text-maroon sm:text-lg dark:text-gold sm:whitespace-normal">{s.value}</p>
                  <p className="text-sm text-dark/75 dark:text-cream/75 sm:mt-1 sm:text-xs">{s.label}</p>
                </div>
              ))}
            </div>
            <Link to="/about" className="btn-primary mt-6 max-sm:w-full sm:mt-8">
              Discover More <FaArrowRight size={13} />
            </Link>
          </motion.div>
        </div>
      </section>

      <SpacesShowcase />

      {/* ===== Hall Highlights / Features ===== */}
      <section className="section bg-white dark:bg-dark-soft">
        <div className="container-x">
          <SectionTitle
            eyebrow="Hall Highlights"
            title="Everything You Need, Under One Roof"
            subtitle="The facilities that make a celebration run smoothly, ready when you arrive."
          />
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="panel-list sm:grid sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== Events We Host ===== */}
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x">
          <SectionTitle
            eyebrow="Occasions"
            title="Events We Host"
            subtitle="Birthdays, receptions, engagements, baby showers and company events, all in Valasaravakkam."
          />
          <SwipeRow className="sm:grid sm:grid-cols-2 sm:gap-5 md:grid-cols-5 md:gap-3 lg:gap-5">
            {events.map((ev) => (
              <motion.li
                key={ev.title}
                variants={zoomIn}
                whileHover={{ y: -8 }}
                className="group relative w-[66vw] overflow-hidden sm:w-auto rounded-b-2xl rounded-t-[999px] border-[3px] border-gold shadow-soft"
              >
                <img
                  src={ev.img}
                  alt={ev.alt}
                  loading="lazy"
                  className="aspect-[5/8] w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/90 via-dark/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 pb-5 text-center sm:p-5 md:max-lg:px-1.5 md:max-lg:pb-4">
                  <h3 className="font-heading text-lg font-bold text-white md:max-lg:text-[0.85rem] md:max-lg:leading-tight">{ev.title}</h3>
                  <p className="mt-1 overflow-hidden text-sm text-cream/85 sm:max-h-0 sm:opacity-0
                                transition-all duration-500 sm:group-hover:max-h-24 sm:group-hover:opacity-100">
                    {ev.desc}
                  </p>
                </div>
              </motion.li>
            ))}
          </SwipeRow>
          <div className="mt-7 text-center sm:mt-10">
            <Link to="/services" className="btn-primary">See Events and Services <FaArrowRight size={13} /></Link>
          </div>
        </div>
      </section>

      <Testimonials />

      {/* ===== Questions ===== */}
      <section className="section bg-white dark:bg-dark-soft">
        <div className="container-x">
          <SectionTitle
            eyebrow="Good to Know"
            title="Questions We Are Often Asked"
            subtitle="Capacity, prices and booking at SASA Party Hall, answered."
          />
          <div className="mx-auto max-w-4xl">
            <FaqList items={homeFaqs} />
            <div className="mt-7 text-center sm:mt-10">
              <Link to="/faq" className="btn-primary">All Questions and Answers <FaArrowRight size={13} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Map Preview ===== */}
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x">
          <SectionTitle
            eyebrow="Find Us"
            title="A Party Hall Near You in Valasaravakkam"
            subtitle={`In Alapakkam, near Arcot Road, and close to ${site.nearby.slice(0, -1).join(', ')} and ${site.nearby.at(-1)}.`}
          />
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            <MapSection />
          </motion.div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <CTASection />
    </PageWrapper>
  );
}
