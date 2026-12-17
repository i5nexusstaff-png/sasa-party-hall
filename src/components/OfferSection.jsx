import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelopeOpenText, FaFilm, FaGift } from 'react-icons/fa';
import { offer } from '../data/siteData';
import { stagger } from '../utils/motion';

const icons = { invite: FaEnvelopeOpenText, video: FaFilm };

// Gift cards swing down on a thread, like tags on a wedding gift.
const drop = {
  hidden: { opacity: 0, y: -50, rotate: -9 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 110, damping: 9 } },
};

/** Current booking offer. Set `offer.active` to false in siteData.js to hide it. */
export default function OfferSection() {
  if (!offer.active) return null;

  return (
    <section className="relative overflow-hidden bg-maroon-gradient text-cream">
      <div className="h-1.5 bg-gold-gradient" />
      {/* Phones: words, gifts, button. Computers: gifts beside the words and button. */}
      <div className="container-x grid gap-x-10 py-12 text-center lg:grid-cols-2 lg:py-16 lg:text-left">
        <div className="lg:self-end">
          <h2 className="text-[1.65rem] font-bold leading-tight text-white sm:text-4xl">
            {offer.title} <span className="text-gradient whitespace-nowrap">{offer.highlight}</span>
          </h2>
          <p className="mt-3 text-cream/85 lg:mt-4">{offer.text}</p>
        </div>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center"
        >
          {offer.gifts.map((g) => {
            const Icon = icons[g.icon];
            return (
              <motion.li
                key={g.title}
                variants={drop}
                whileHover={{ rotate: [0, -2.5, 2, 0], transition: { duration: 0.6 } }}
                className="relative origin-top rounded-2xl border-2 border-gold bg-cream px-3 pb-5 pt-9 text-center sm:px-6 sm:pb-7 text-dark shadow-gold"
              >
                <span className="absolute left-1/2 top-3 h-3 w-3 -translate-x-1/2 rounded-full bg-maroon-deep ring-2 ring-gold" />
                <Icon className="mx-auto text-3xl text-maroon sm:text-4xl" />
                <h3 className="mt-3 text-base font-bold leading-tight sm:mt-4 sm:text-xl">{g.title}</h3>
                <p className="mt-1 font-semibold uppercase tracking-widest text-maroon">Free</p>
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
      <div className="h-1.5 bg-gold-gradient" />
    </section>
  );
}
