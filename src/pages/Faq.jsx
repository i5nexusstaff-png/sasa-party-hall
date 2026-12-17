import { FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';
import PageWrapper from '../components/PageWrapper';
import PageBanner from '../components/PageBanner';
import FaqList from '../components/FaqList';
import CTASection from '../components/CTASection';
import { faqGroups } from '../data/faqs';
import { site } from '../data/siteData';

export default function Faq() {
  return (
    <PageWrapper noPad>
      <PageBanner
        title="Frequently Asked Questions"
        crumb="FAQ"
        subtitle="Clear answers about the hall, your event, and how booking works."
        image="/gallery/thumbs/interior1.jpg.webp"
      />
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x">
          <div className="mx-auto max-w-4xl space-y-10 sm:space-y-14">
            {faqGroups.map((g) => (
              <div key={g.title}>
                <h2 className="mb-4 text-[1.65rem]/[2.1rem] font-bold text-dark dark:text-cream sm:mb-6 sm:text-3xl">{g.title}</h2>
                <FaqList items={g.items} />
              </div>
            ))}
            <div className="rounded-3xl border border-gold/50 bg-white p-6 text-center shadow-soft dark:bg-white/5 sm:p-9">
              <h2 className="text-xl font-bold text-dark dark:text-cream sm:text-2xl">Still Have a Question?</h2>
              <p className="mt-2 text-dark/75 dark:text-cream/75">Call or message us any day from 9:00 AM to 9:00 PM.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a href={`tel:${site.phoneRaw}`} className="btn-primary"><FaPhoneAlt size={14} /> {site.phone}</a>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="btn border border-maroon text-maroon hover:bg-maroon hover:text-cream dark:border-gold dark:text-gold">
                  <FaWhatsapp size={17} /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <CTASection />
    </PageWrapper>
  );
}
