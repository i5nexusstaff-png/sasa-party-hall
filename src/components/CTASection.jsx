import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeUp } from '../utils/motion';

/** Closing call-to-action. */
export default function CTASection() {
  return (
    <section className="relative overflow-hidden bg-maroon-gradient">
      <div className="container-x relative flex items-center justify-center py-20 sm:py-24 lg:py-32">

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="max-w-2xl text-center"
        >
          {/* From the SASA Instagram: "Your family's function is a celebration for us too." */}
          <p lang="ta" className="font-heading text-base leading-relaxed text-gold-light sm:text-xl">
            உங்க வீட்டு விசேஷம்… எங்களுக்கு ஒரு கொண்டாட்டம்!
          </p>
          <h2 className="mt-4 text-[1.65rem]/[2.1rem] sm:text-4xl lg:text-5xl font-bold text-white">
            Let's Make Your Event <span className="text-gradient">Unforgettable</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-cream/85">
            You bring the people you love. We bring the perfect celebration space.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/booking" className="btn-primary">Book Your Date</Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
