import { motion } from 'framer-motion';
import GoldDust from './GoldDust';
import Breadcrumb from './Breadcrumb';
import RevealText from './RevealText';
import { fadeUp } from '../utils/motion';

/**
 * Reusable inner-page hero banner: maroon-tinted photo in a slow zoom,
 * the title and the breadcrumb.
 */
export default function PageBanner({ title, subtitle, image, crumb }) {
  return (
    <section
      className="relative flex min-h-[20rem] items-center justify-center overflow-hidden bg-maroon-deep pb-10 pt-36 sm:min-h-[26rem] lg:min-h-[max(27.5rem,66svh)] sm:pb-12 sm:pt-40"
    >
      <div aria-hidden="true" className="ken-burns absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${image}')` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-dark/75 via-maroon-deep/60 to-dark/80" />
      <GoldDust count={35} />

      <motion.div
        initial="hidden"
        animate="show"
        className="container-x relative z-10"
      >
        <div className="glass-dark mx-auto w-fit max-w-full rounded-3xl px-6 py-7 text-center sm:px-14 sm:py-10">
        <h1 className="text-[2rem]/[2.5rem] sm:text-5xl lg:text-6xl font-bold text-white"><RevealText text={title} /></h1>
        {subtitle && <motion.p variants={fadeUp} className="mx-auto mt-3 max-w-2xl text-[0.95rem] text-cream/85 sm:mt-4 sm:text-base">{subtitle}</motion.p>}
        <motion.div variants={fadeUp}><Breadcrumb name={crumb || title} className="mt-4 sm:mt-5" /></motion.div>
        </div>
      </motion.div>
    </section>
  );
}
