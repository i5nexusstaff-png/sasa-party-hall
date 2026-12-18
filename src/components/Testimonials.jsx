import { motion } from 'framer-motion';
import { FaInstagram } from 'react-icons/fa';
import SectionTitle from './SectionTitle';
import SwipeRow from './SwipeRow';
import VideoCard from './VideoCard';
import { usePublicData } from '../hooks/usePublicData';
import { site } from '../data/siteData';
import { zoomIn } from '../utils/motion';

const NONE = [];

/** Customer videos on Instagram and YouTube, added in the admin under Testimonials. */
export default function Testimonials() {
  const videos = usePublicData('testimonials?select=*&order=created_at.desc', NONE);
  if (!videos.length) return null;
  return (
    <section className="section glow bg-white dark:bg-dark-soft">
      <div className="container-x">
        <SectionTitle
          eyebrow="Happy Customers"
          title="Real People, Real Celebrations"
          subtitle="Customer stories and celebrations at SASA. Tap a video to watch it."
        />
        <SwipeRow className="sm:flex sm:flex-wrap sm:justify-center sm:gap-5">
          {videos.map((v) => (
            <motion.li key={v.id} variants={zoomIn} className="w-[74vw] sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]">
              <VideoCard video={v} />
            </motion.li>
          ))}
        </SwipeRow>
        <div className="mt-7 text-center sm:mt-10">
          <a href={site.social.instagram} target="_blank" rel="noreferrer" className="btn-primary">
            <FaInstagram size={18} /> Follow @{site.instagramHandle}
          </a>
        </div>
      </div>
    </section>
  );
}
