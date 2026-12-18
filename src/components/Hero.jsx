import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { FaCalendarAlt, FaChevronLeft, FaChevronRight, FaPlay } from 'react-icons/fa';
import GoldDust from './GoldDust';
import RevealText from './RevealText';
import SlideMedia from './hero/SlideMedia';
import SoundButton from './SoundButton';
import { AdButton } from './Ads';
import { blurred, isVideo, still, video } from '../lib/media';
import { site } from '../data/siteData';
import { useIntroOver } from '../lib/intro';
import { luxe } from '../utils/motion';

const welcome = { id: 'welcome', welcome: true, img: '/home.webp', phone: '/home-phone.webp', alt: 'Banquet hall with rows of white chairs on both sides of the aisle at SASA Party Hall, Valasaravakkam, Chennai' };

const fromAd = (ad) => ({
  ...ad,
  img: still(ad.media_url, 1920),
  video: isVideo(ad.media_url) ? video(ad.media_url) : null,
  tall: ad.portrait,
  backdrop: ad.portrait ? blurred(ad.media_url) : null,
});

const low = { opacity: 0, y: 30 };
const rise = (delay, start = true) => ({
  initial: low,
  animate: start ? { opacity: 1, y: 0, transition: { delay, duration: 1.2, ease: luxe } } : low,
});

/** `start` is false while the opening is still in front; `tilt` follows the mouse. */
function Welcome({ start, tilt }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.94 }}
      animate={start ? { opacity: 1, y: 0, scale: 1, transition: { duration: 1.4, ease: luxe } } : undefined}
      style={{ ...tilt, transformPerspective: 1200 }}
      className="glass-dark relative mx-auto w-full max-w-[62rem] rounded-3xl px-4 py-7 text-center sm:px-10 sm:py-10 lg:px-14 lg:py-12"
    >
      <motion.h1
        initial="hidden"
        animate={start ? 'show' : 'hidden'}
        className="mx-auto text-[min(2.25rem,8.1vw)] sm:text-5xl md:text-6xl lg:text-[clamp(4.25rem,5.4vw,8.5rem)] font-bold leading-tight
                   text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.45)]"
      >
        <motion.span
          {...rise(0.05, start)}
          className="mb-2 block font-body text-[0.95rem] font-medium leading-normal tracking-wide text-gold-light sm:mb-3 sm:text-base sm:uppercase sm:tracking-[0.22em] lg:text-lg"
        >
          Party Hall in {site.area}, {site.city}
        </motion.span>{' '}
        <span className="block"><RevealText text="Celebrate Life's" delay={0.1} /></span>
        <motion.span {...rise(0.35, start)} className="relative inline-block pb-2 [text-shadow:none]">
          <span className="text-shine">Beautiful Moments</span>
        </motion.span>
      </motion.h1>
      <motion.p
        {...rise(0.55, start)}
        className="mx-auto mt-6 max-w-2xl text-[0.95rem] leading-relaxed [@media(max-height:700px)]:max-sm:mt-4 [@media(max-height:700px)]:max-sm:text-sm sm:text-lg lg:mt-8 text-cream [text-shadow:0_1px_10px_rgba(0,0,0,0.8)]"
      >
        A new, fully air-conditioned venue for birthdays, receptions, engagements and family
        functions, with 3,800 sq. ft. of banquet hall, open balcony and dining space.
      </motion.p>
      <motion.div {...rise(0.75, start)} className="mt-7 flex items-center justify-center gap-3 [@media(max-height:700px)]:max-sm:mt-5 sm:gap-4 lg:mt-10">
        <Link to="/booking" className="btn-primary max-sm:flex-1 max-sm:whitespace-nowrap max-sm:px-2 max-sm:text-[0.8rem] max-sm:tracking-[0.06em]"><FaCalendarAlt /> Book Now</Link>
        <Link to="/gallery" className="btn-outline max-sm:flex-1 max-sm:whitespace-nowrap max-sm:px-2 max-sm:text-[0.8rem] max-sm:tracking-[0.06em] text-cream border-cream hover:bg-cream hover:text-dark">
          <FaPlay size={12} /> Explore Hall
        </Link>
      </motion.div>
    </motion.div>
  );
}

function AdText({ slide }) {
  return (
    <div className={`max-w-xl self-end lg:max-w-[44vw] ${slide.tall ? 'lg:self-center' : ''}`}>
      <motion.h2
        initial="hidden"
        animate="show"
        className="line-clamp-3 pb-[0.2em] text-3xl font-bold leading-tight text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.6)] sm:text-5xl lg:text-[clamp(3.25rem,4.2vw,6.5rem)]"
      >
        <RevealText text={slide.title} delay={0.35} />
      </motion.h2>
      {slide.body && (
        <motion.p
          {...rise(0.65)}
          className="mt-3 line-clamp-5 max-w-2xl whitespace-pre-line text-base leading-relaxed text-cream [text-shadow:0_1px_10px_rgba(0,0,0,0.8)] sm:text-lg"
        >
          {slide.body}
        </motion.p>
      )}
      <motion.div {...rise(0.85)}><AdButton ad={slide} /></motion.div>
    </div>
  );
}

const control =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/30 bg-dark/40 text-gold-light backdrop-blur-md transition-colors ' +
  'duration-300 hover:bg-gold hover:text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light';

/**
 * Full-screen first view. Photo and glass move against each other with the mouse, for depth.
 * The welcome text comes first, and after it the admin's slides follow one another. Photos stay 7 seconds (index.css);
 * videos play to their end, with sound until the visitor starts scrolling down.
 */
export default function Hero({ ads }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const mediaY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textOpacity = useTransform(scrollYProgress, [0.15, 0.8], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  const slides = [welcome, ...ads.map(fromAd)];
  const open = useIntroOver();
  const [{ at, dir }, setPlace] = useState({ at: 0, dir: 1 });
  const index = at % slides.length; // the list can change once the ads have loaded
  const slide = slides[index];
  const next = slides[(index + 1) % slides.length];

  const calm = useReducedMotion();
  // Where the mouse is, from -1 to 1 each way
  const mouseX = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const mouseY = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const tilt = { rotateY: useTransform(mouseX, [-1, 1], [-5, 5]), rotateX: useTransform(mouseY, [-1, 1], [4, -4]) };
  const deepX = useTransform(mouseX, [-1, 1], ['1.6%', '-1.6%']);
  const deepY = useTransform(mouseY, [-1, 1], ['1.6%', '-1.6%']);
  const look = (e) => {
    if (e.pointerType !== 'mouse' || calm) return;
    mouseX.set((e.clientX / window.innerWidth) * 2 - 1);
    mouseY.set((e.clientY / window.innerHeight) * 2 - 1);
  };
  const inView = useInView(ref, { amount: 0.3 });
  const running = open && !calm && inView && slides.length > 1;

  const [atTop, setAtTop] = useState(true);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setAtTop(p < 0.15));

  const [failedVideo, setFailedVideo] = useState(null);
  const timed = !slide.video || failedVideo === slide.id; // else the video decides when to move on
  const fill = useRef(null);

  const count = slides.length;
  const go = useCallback((to, d) => setPlace({ at: (to + count) % count, dir: d }), [count]);
  const forward = () => go(index + 1, 1);
  const back = () => go(index - 1, -1);

  useEffect(() => {
    if (!next.welcome) new Image().src = next.img; // ready before its turn
  }, [next.img, next.welcome]);

  return (
    <section
      ref={ref}
      onPointerMove={look}
      aria-roledescription="carousel"
      aria-label="SASA Party Hall highlights"
      className="relative flex min-h-[100svh] overflow-hidden bg-dark pb-[calc(var(--bar)+6rem)] pt-40 lg:pb-28 lg:pt-44"
    >
      <motion.div style={{ y: mediaY }} className="absolute inset-0">
        <motion.div style={{ x: deepX, y: deepY, scale: 1.05 }} className="absolute inset-0">
        <AnimatePresence initial={false} custom={dir}>
          <SlideMedia
            key={slide.id}
            slide={slide}
            dir={dir}
            playing={running}
            sound={atTop}
            onProgress={(p) => fill.current && (fill.current.style.transform = `scaleX(${p})`)}
            onEnd={forward}
            onFail={() => setFailedVideo(slide.id)}
          />
        </AnimatePresence>
        </motion.div>
      </motion.div>
      <GoldDust count={70} />

      <motion.div
        style={{ opacity: textOpacity, y: textY }}
        // Swipe on phones
        onPanEnd={(_, { offset }) => {
          if (open && count > 1 && Math.abs(offset.x) > 60 && Math.abs(offset.x) > Math.abs(offset.y) * 1.5) (offset.x < 0 ? forward : back)();
        }}
        className="container-x relative z-30 flex w-full touch-pan-y"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
            className={`flex w-full ${slide.welcome ? 'items-end lg:items-center' : ''}`}
          >
            {slide.welcome ? <Welcome start={open} tilt={tilt} /> : (
              <>
                {/* The page keeps its main heading while an ad is showing */}
                <h1 className="sr-only">{site.name}, party hall in {site.area}, {site.city}</h1>
                <AdText slide={slide} />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Controls, once there is an ad to move to */}
      {open && count > 1 && <div className="container-x absolute inset-x-0 bottom-[calc(var(--bar)+1.25rem)] z-30 flex items-center gap-3 lg:bottom-6">
        <button type="button" onClick={back} aria-label="Previous slide" className={control}><FaChevronLeft size={14} /></button>
        <button type="button" onClick={forward} aria-label="Next slide" className={control}><FaChevronRight size={14} /></button>
        {!timed && !calm && <SoundButton />}
        <div className="ml-2 flex max-w-md flex-1 gap-1 sm:gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => i !== index && go(i, i > index ? 1 : -1)}
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === index ? 'true' : undefined}
              className="group flex h-11 flex-1 items-center focus:outline-none"
            >
              <span className="h-1 w-full overflow-hidden rounded-full bg-cream/35 transition-colors group-hover:bg-cream/60 group-focus-visible:ring-2 group-focus-visible:ring-gold-light">
                {i === index && (
                  <span
                    key={`${at}-${timed}`}
                    ref={fill}
                    onAnimationEnd={forward}
                    style={{ animationPlayState: running ? 'running' : 'paused', transform: calm ? 'none' : undefined }}
                    className={`block h-full origin-left rounded-full bg-gold-light ${timed ? 'slide-timer' : 'scale-x-0'}`}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>}
    </section>
  );
}
