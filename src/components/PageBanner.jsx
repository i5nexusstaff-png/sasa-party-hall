import { motion } from 'framer-motion';
import Kolam from './decor/Kolam';
import Petals from './decor/Petals';
import Toran from './decor/Toran';
import { HangingLamp } from './decor/Lamp';
import Breadcrumb from './Breadcrumb';
import RevealText from './RevealText';

/**
 * Reusable inner-page hero banner: maroon-tinted photo with a kolam drawing
 * itself behind the title, a thoranam above, and the breadcrumb.
 */
export default function PageBanner({ title, subtitle, image, crumb }) {
  return (
    <section
      className="relative flex min-h-[20rem] items-center justify-center overflow-hidden bg-maroon-deep bg-cover bg-center pb-10 pt-36 sm:min-h-[26rem] lg:min-h-[max(27.5rem,66svh)] sm:pb-12 sm:pt-40"
      style={{ backgroundImage: `url('${image}')` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-maroon-deep/95 via-maroon/85 to-maroon-deep/95" />
      <Kolam className="absolute left-1/2 top-[58%] h-[min(90svh,60rem)] w-[min(90svh,60rem)] -translate-x-1/2 -translate-y-1/2 text-gold/25" />

      <Petals count={8} dust={30} />

      <div className="pointer-events-none absolute inset-x-0 top-20">
        <HangingLamp className="left-[9%] hidden w-14 md:flex" chain={110} />
        <HangingLamp className="right-[9%] hidden w-14 md:flex" chain={110} delay={0.3} />
        <Toran maxDrops={2} />
      </div>

      <motion.div
        initial="hidden"
        animate="show"
        className="container-x relative z-10 text-center"
      >
        <h1 className="text-[2rem]/[2.5rem] sm:text-5xl lg:text-6xl font-bold text-white"><RevealText text={title} /></h1>
        {subtitle && <p className="mx-auto mt-3 max-w-2xl text-[0.95rem] text-cream/85 sm:mt-4 sm:text-base">{subtitle}</p>}
        <Breadcrumb name={crumb || title} className="mt-4 sm:mt-5" />
      </motion.div>
    </section>
  );
}
