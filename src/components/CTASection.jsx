import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { fadeUp } from '../utils/motion';
import Kolam from './decor/Kolam';
import Petals from './decor/Petals';
import { KuthuVilakku } from './decor/Lamp';

/**
 * Closing call-to-action: the two standing lamps are lit, flame by flame,
 * as the section scrolls into view.
 */
export default function CTASection() {
  const ref = useRef(null);
  const lit = useInView(ref, { once: true, amount: 0.45 });

  return (
    <section ref={ref} className={`relative overflow-hidden bg-maroon-gradient ${lit ? 'lit' : ''}`}>
      <Kolam className="absolute left-1/2 top-1/2 h-[min(110svh,70rem)] w-[min(110svh,70rem)] -translate-x-1/2 -translate-y-1/2 text-gold/20" />
      <Petals count={12} dust={40} />

      <div className="container-x section relative flex items-center justify-center gap-6 lg:min-h-[100svh] lg:justify-around">
        <KuthuVilakku className="hidden w-40 shrink-0 lg:block" />

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="max-w-2xl text-center"
        >
          <KuthuVilakku className="mx-auto mb-4 w-12 sm:mb-5 sm:w-16 lg:hidden" />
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

        <KuthuVilakku className="hidden w-40 shrink-0 lg:block" />
      </div>
    </section>
  );
}
