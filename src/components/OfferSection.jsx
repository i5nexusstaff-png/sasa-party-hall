import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelopeOpenText, FaFilm, FaGift } from 'react-icons/fa';
import { offer } from '../data/siteData';
import { fadeUp, stagger } from '../utils/motion';

const icons = { invite: FaEnvelopeOpenText, video: FaFilm };

/** Current booking offer. Set `offer.active` to false in siteData.js to hide it. */
export default function OfferSection() {
  if (!offer.active) return null;

  return (
    <section className="relative overflow-hidden bg-maroon-gradient text-cream">
      <div className="h-px bg-gold/50" />
      {/* Phones: words, gifts, button. Computers: gifts beside the words and button. */}
      <div className="container-x grid gap-x-10 py-12 text-center lg:grid-cols-2 lg:py-16 lg:text-left">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }} className="lg:self-end">
          <h2 className="text-[1.65rem] font-bold leading-tight text-white sm:text-4xl">
            {offer.title} <span className="text-gradient whitespace-nowrap">{offer.highlight}</span>
          </h2>
          <p className="mt-3 text-cream/85 lg:mt-4">{offer.text}</p>
        </motion.div>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="lift-stage mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center"
        >
          {offer.gifts.map((g) => {
            const Icon = icons[g.icon];
            return (
              <motion.li
                key={g.title}
                variants={fadeUp}
                className="card-lift glass rounded-2xl px-3 py-6 text-center sm:px-6 sm:py-8"
              >
                <Icon className="mx-auto text-2xl text-gold-light sm:text-3xl" />
                <h3 className="mt-3 text-lg font-semibold leading-tight text-white sm:mt-4 sm:text-2xl">{g.title}</h3>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">Free</p>
              </motion.li>
            );
          })}
        </motion.ul>

        <div className="mt-7 lg:self-start">
          <Link to="/booking" className="btn-primary max-sm:w-full">
            <FaGift /> Claim With Your Booking
          </Link>
          <p className="mt-3 text-xs text-cream/70">{offer.note}</p>
        </div>
      </div>
      <div className="h-px bg-gold/50" />
    </section>
  );
}
