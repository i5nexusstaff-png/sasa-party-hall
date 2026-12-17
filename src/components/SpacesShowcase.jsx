import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import RevealText from './RevealText';
import Petals from './decor/Petals';
import { spaces } from '../data/gallery';
import { curtainReveal, stagger } from '../utils/motion';

/**
 * Full-screen row of "doors" into the venue. The chosen one swings wide while
 * the others stay ajar. Hover on a computer, tap on a phone.
 */
export default function SpacesShowcase() {
  const [active, setActive] = useState(0);

  return (
    <section className="relative flex flex-col overflow-hidden bg-maroon-gradient pb-12 pt-14 lg:min-h-[100svh] lg:pb-3 lg:pt-24">
      <Petals count={6} dust={36} />

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        className="container-x relative mb-7 flex items-end justify-center gap-6 lg:mb-10 lg:justify-between"
      >
        <h2 className="text-[1.65rem]/[2.1rem] font-bold text-white sm:text-4xl lg:text-5xl">
          <RevealText text="Step Inside SASA" />
        </h2>
        <Link to="/gallery" className="btn-outline hidden lg:inline-flex">
          See the Full Gallery <FaArrowRight size={13} />
        </Link>
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="relative flex h-[34rem] flex-col gap-2 px-5 sm:gap-3 sm:px-8 lg:h-auto lg:flex-1 lg:flex-row lg:px-3"
      >
        {spaces.map((s, i) => {
          const open = i === active;
          return (
            <motion.button
              key={s.title}
              type="button"
              variants={curtainReveal}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-expanded={open}
              aria-label={`${s.title}. ${s.text}`}
              className={`relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-2xl text-left
                transition-[flex-grow] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]
                focus:outline-none focus-visible:ring-4 focus-visible:ring-gold
                ${open ? 'grow-[6]' : 'grow'}`}
            >
              <img
                src={s.image.thumb}
                srcSet={`${s.image.thumb} 900w, ${s.image.src} 1600w`}
                sizes="(min-width: 1024px) 55vw, 100vw"
                alt={`${s.title} at SASA Party Hall`}
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000
                  ${open ? 'scale-100 brightness-100' : 'scale-110 brightness-[0.45] saturate-50'}`}
              />
              <span
                className={`absolute inset-0 bg-gradient-to-t from-dark/90 via-transparent to-transparent
                  transition-opacity duration-1000 ${open ? '' : 'opacity-0'}`}
              />

              {/* Closed: name along the door */}
              <span
                className={`absolute inset-0 grid place-items-center font-heading text-lg text-gold-light
                  transition-opacity duration-500 lg:text-2xl ${open ? 'opacity-0' : 'delay-300'}`}
              >
                <span className="whitespace-nowrap lg:rotate-180 lg:[writing-mode:vertical-rl]">{s.title}</span>
              </span>

              {/* Open: name and detail */}
              <span
                className={`absolute bottom-0 left-0 w-max max-w-[85vw] p-5 transition-all duration-700 lg:p-10 lg:pb-24
                  ${open ? 'translate-y-0 opacity-100 delay-300' : 'translate-y-8 opacity-0'}`}
              >
                <span className="block font-heading text-2xl font-bold text-white lg:text-4xl">{s.title}</span>
                <span className="mt-2 block text-sm text-cream/90 lg:text-base">{s.text}</span>
              </span>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Phones and tablets: the button follows the doors */}
      <div className="relative mt-7 text-center lg:hidden">
        <Link to="/gallery" className="btn-outline">
          See the Full Gallery <FaArrowRight size={13} />
        </Link>
      </div>
    </section>
  );
}
