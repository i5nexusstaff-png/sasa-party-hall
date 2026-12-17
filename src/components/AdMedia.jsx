import { useRef } from 'react';
import { useInView } from 'framer-motion';
import SoundButton from './SoundButton';
import useAdVideo from '../hooks/useAdVideo';
import { blurred, isVideo, photo, still, video } from '../lib/media';

const WIDTH = 1600;

function AdVideo({ url, visible, rank, className }) {
  const ref = useAdVideo({ play: visible, sound: visible, rank });
  return <video ref={ref} src={video(url)} poster={still(url, WIDTH)} muted loop playsInline aria-hidden="true" className={className} />;
}

/**
 * An ad's photo, or its video on repeat with sound while most of it is on screen.
 * Always whole: a tall one sits in front of a blurred copy of itself.
 * `rank` decides which video is heard when two are on screen.
 */
export function FramedAdMedia({ ad, rank = 0, className = '' }) {
  const box = useRef(null);
  const visible = useInView(box, { amount: 0.6 });
  const url = ad.media_url;
  const fit = `relative h-full w-full ${ad.portrait ? 'object-contain' : 'object-cover'}`;

  return (
    <div ref={box} className={`relative overflow-hidden ${className}`}>
      {ad.portrait && <img src={blurred(url)} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover" />}
      {isVideo(url) ? (
        <>
          <AdVideo url={url} visible={visible} rank={rank} className={fit} />
          <SoundButton className="absolute bottom-3 left-3 z-10" />
        </>
      ) : (
        <img src={photo(url, WIDTH)} alt="" loading="lazy" className={fit} />
      )}
    </div>
  );
}
