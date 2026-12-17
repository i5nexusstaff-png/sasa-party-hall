import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import useAdVideo from '../../hooks/useAdVideo';
import { luxe } from '../../utils/motion';

// The next slide wipes in from the side it comes from while its picture glides
// the other way, like one stage backdrop being drawn across another.
const wipe = {
  enter: (dir) => ({ clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }),
  center: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: luxe } },
  exit: { opacity: 0.999, transition: { duration: 1.3 } }, // stays underneath until covered
};
const glide = {
  enter: (dir) => ({ x: `${dir * 18}%` }),
  center: { x: '0%', transition: { duration: 1.5, ease: luxe } },
  exit: (dir) => ({ x: `${dir * -12}%`, transition: { duration: 1.5, ease: luxe } }),
};

function Video({ slide, playing, sound, className, onProgress, onEnd, onFail }) {
  // Phones in low-power mode refuse to autoplay: onFail shows the still for a while instead
  const ref = useAdVideo({ play: playing, sound, rank: 1, onFail });

  return (
    <video
      ref={ref}
      src={slide.video}
      poster={slide.img}
      muted
      playsInline
      preload="auto"
      onTimeUpdate={(e) => onProgress(e.target.currentTime / (e.target.duration || 1))}
      onEnded={onEnd}
      onError={onFail}
      className={className}
    />
  );
}

/** Full-screen photo or video of one slide. */
export default function SlideMedia({ slide, dir, playing, sound, onProgress, onEnd, onFail }) {
  const [failed, setFailed] = useState(false);
  const fail = useRef(() => {
    setFailed(true);
    onFail();
  }).current;

  // Tall posters and reels fill a phone; on wide screens they stand whole, in a gold frame
  const fit = slide.tall
    ? 'absolute inset-0 h-full w-full object-cover lg:inset-auto lg:right-[10vw] lg:top-[58%] lg:h-[70svh] lg:w-auto lg:max-w-[42vw] ' +
      'lg:z-10 lg:-translate-y-1/2 lg:rounded-3xl lg:border-2 lg:border-gold lg:object-contain lg:shadow-2xl'
    : 'h-full w-full object-cover';

  return (
    <motion.div variants={wipe} custom={dir} initial="enter" animate="center" exit="exit" className="absolute inset-0 overflow-hidden bg-dark">
      <motion.div variants={glide} custom={dir} className="absolute inset-0">
        {slide.backdrop && (
          <img src={slide.backdrop} alt="" className="absolute inset-0 hidden h-full w-full scale-110 object-cover lg:block" />
        )}
        {slide.video && !failed ? (
          <Video slide={slide} playing={playing} sound={sound} className={fit} onProgress={onProgress} onEnd={onEnd} onFail={fail} />
        ) : (
          <picture>
            {slide.phone && <source srcSet={slide.phone} media="(max-aspect-ratio: 3/4)" />}
            <img src={slide.img} alt={slide.alt ?? ''} fetchpriority={slide.welcome ? 'high' : undefined} className={`${fit} ${slide.tall ? '' : 'ken-burns'}`} />
          </picture>
        )}
        {slide.welcome ? (
          <div className="absolute inset-0 bg-gradient-to-b from-dark/40 via-dark/25 via-30% to-dark/95 to-75% lg:from-dark/75 lg:via-dark/45 lg:via-50% lg:to-dark/85 lg:to-100%" />
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/40 to-dark/25 lg:from-dark/90 lg:via-dark/10" />
            <div className="absolute inset-0 hidden bg-gradient-to-r from-dark/80 via-dark/30 to-transparent lg:block" />
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
