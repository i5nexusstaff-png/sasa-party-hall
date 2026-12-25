import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GoldDust from './GoldDust';
import RevealText from './RevealText';
import Shine from './Shine';
import { fadeUp, stagger } from '../utils/motion';

/** Closing call-to-action: a warm light and gold dust drift behind the words. */
export default function CTASection() {
  return (
    <section className="relative overflow-hidden bg-maroon-gradient">
      <div aria-hidden="true" className="drift-light" />
      <GoldDust count={45} />
      <div className="container-x relative flex items-center justify-center py-20 sm:py-24 lg:py-32">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="glass w-full max-w-3xl rounded-3xl px-5 py-10 text-center sm:px-14 sm:py-14"
        >
          {/* From the SASA Instagram: "Your family's function is a celebration for us too." */}
          <motion.p variants={fadeUp} lang="ta" className="font-heading text-base leading-relaxed text-gold-light sm:text-xl">
            உங்க வீட்டு விசேஷம்… எங்களுக்கு ஒரு கொண்டாட்டம்!
          </motion.p>
          <h2 className="mt-4 text-[1.65rem]/[2.1rem] sm:text-4xl lg:text-5xl font-bold text-white">
            <RevealText text="Let's Make Your Event" /><motion.span variants={fadeUp} className="inline-block"><Shine>Unforgettable</Shine></motion.span>
          </h2>
          <motion.p variants={fadeUp} className="mx-auto mt-5 max-w-xl text-cream/85">
            You bring the people you love. We bring the perfect celebration space.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/booking" className="btn-primary">Book Your Date</Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
