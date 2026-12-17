import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import PageWrapper from '../components/PageWrapper';
import Breadcrumb from '../components/Breadcrumb';
import RevealText from '../components/RevealText';
import CTASection from '../components/CTASection';
import Petals from '../components/decor/Petals';
import Toran from '../components/decor/Toran';
import StageCarousel from '../components/gallery/StageCarousel';
import LivingRows from '../components/gallery/LivingRows';
import Lightbox from '../components/gallery/Lightbox';
import { galleryCategories, galleryImages, stagePhotos } from '../data/gallery';
import { usePublicData } from '../hooks/usePublicData';
import { photo } from '../lib/media';
import { luxe } from '../utils/motion';

const NONE = [];

export default function Gallery() {
  const [filter, setFilter] = useState('All');
  const [viewer, setViewer] = useState(null); // { photos, index }

  // Photos added in the admin website come first, newest first
  const added = usePublicData('gallery_photos?select=*&url=not.is.null&order=created_at.desc', NONE);
  const all = useMemo(
    () => [
      ...added.map((p) => ({
        id: p.id,
        category: p.category,
        alt: p.caption || p.category,
        portrait: p.portrait,
        src: photo(p.url, 1800),
        thumb: photo(p.url, 900),
      })),
      ...galleryImages,
    ],
    [added]
  );
  const inCategory = (cat) => (cat === 'All' ? all : all.filter((p) => p.category === cat));
  const photos = inCategory(filter);

  const openFrom = (list) => (photo) => setViewer({ photos: list, index: list.indexOf(photo) });

  return (
    <PageWrapper noPad>
      {/* ===== Rotating stage ===== */}
      <section className="relative flex flex-col justify-center overflow-hidden bg-maroon-deep pb-12 pt-40 lg:min-h-[100svh] lg:pb-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#8d121f_0%,#4a0710_55%,#26080d_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="beam left-[2%]" style={{ '--from': '-20deg', '--to': '2deg' }} />
          <span className="beam right-[2%]" style={{ '--from': '20deg', '--to': '-2deg', animationDelay: '-6s' }} />
        </div>
        <Petals count={10} dust={50} />
        <div className="pointer-events-none absolute inset-x-0 top-20">
          <Toran maxDrops={2} />
        </div>

        <motion.div initial="hidden" animate="show" className="container-x relative mb-8 text-center">
          <h1 className="text-[2rem]/[2.5rem] font-bold text-white sm:text-5xl lg:text-6xl">
            <RevealText text="The SASA Gallery" />
          </h1>
          <Breadcrumb name="Gallery" className="mt-3" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 70 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.25, ease: luxe }}
          className="relative"
        >
          <StageCarousel photos={stagePhotos} onOpen={openFrom(stagePhotos)} paused={viewer !== null} />
        </motion.div>
      </section>

      {/* ===== All photos ===== */}
      <section className="bg-cream pb-3 dark:bg-dark">
        <div className="sticky top-[3.75rem] z-30 bg-cream/95 py-4 backdrop-blur dark:bg-dark/95">
          <div className="no-scrollbar flex gap-1 overflow-x-auto px-4 lg:justify-center">
            {galleryCategories.map((cat) => {
              const on = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(cat)}
                  className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-500
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-gold
                    ${on ? 'text-gold-light' : 'text-dark hover:text-maroon dark:text-cream dark:hover:text-gold'}`}
                >
                  {on && (
                    <motion.span
                      layoutId="gallery-filter"
                      transition={{ duration: 0.8, ease: luxe }}
                      className="absolute inset-0 rounded-full bg-maroon"
                    />
                  )}
                  <span className="relative">
                    {cat} <span className="ml-1 text-xs opacity-80">{inCategory(cat).length}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <LivingRows key={filter} photos={photos} onOpen={openFrom(photos)} />
      </section>

      <CTASection />

      <AnimatePresence>
        {viewer && (
          <Lightbox
            photos={viewer.photos}
            index={viewer.index}
            onChange={(index) => setViewer((v) => v && { ...v, index })}
            onClose={() => setViewer(null)}
          />
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}
