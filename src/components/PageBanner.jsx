import { motion } from 'framer-motion';
import Breadcrumb from './Breadcrumb';
import RevealText from './RevealText';

/**
 * Reusable inner-page hero banner: maroon-tinted photo, the title and the breadcrumb.
 */
export default function PageBanner({ title, subtitle, image, crumb }) {
  return (
    <section
      className="relative flex min-h-[20rem] items-center justify-center overflow-hidden bg-maroon-deep bg-cover bg-center pb-10 pt-36 sm:min-h-[26rem] lg:min-h-[max(27.5rem,66svh)] sm:pb-12 sm:pt-40"
      style={{ backgroundImage: `url('${image}')` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-dark/90 via-maroon-deep/80 to-dark/90" />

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
