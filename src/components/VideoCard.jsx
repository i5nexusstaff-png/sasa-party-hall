import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { FaInstagram, FaPlay, FaYoutube } from 'react-icons/fa';
import { parseVideo } from '../lib/videos';

// Instagram only shows a cover through its own embed page. At 400px wide that page is
// a header, the video, then likes and comments; it reports its full height to us.
const WIDTH = 400;
const HEADER = 54;
const REST = 208; // everything except the video
const REEL = 281; // width of an upright 9:16 reel, which stands between black bars

/** Only the picture of Instagram's embed, zoomed to fill its box. `onShape` gets true for an upright video. */
function InstagramCover({ url, onShape }) {
  const box = useRef(null);
  const frame = useRef(null);
  const [media, setMedia] = useState(0); // height of the video part
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== 'https://www.instagram.com' || e.source !== frame.current?.contentWindow) return;
      try {
        const { type, details } = JSON.parse(e.data);
        const height = details?.height - REST;
        if (type !== 'MEASURE' || !(height > 150 && height < 900)) return;
        setMedia(height);
        onShape(height > 330);
      } catch {
        // not a message for us
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onShape]);

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const scale = media ? Math.max(size.w / (media > 450 ? REEL : WIDTH), size.h / media) : 1;
  return (
    <span ref={box} className="absolute inset-0 overflow-hidden">
      <iframe
        ref={frame}
        src={`${url}embed/`}
        title="Instagram video cover"
        tabIndex={-1}
        aria-hidden="true"
        scrolling="no"
        sandbox="allow-scripts allow-same-origin"
        className={`pointer-events-none absolute left-0 top-0 max-w-none origin-top-left border-0 transition-opacity duration-700 ${media ? '' : 'opacity-0'}`}
        style={{
          width: WIDTH,
          height: media ? media + REST : 800,
          transform: `translate(${size.w / 2 - (WIDTH / 2) * scale}px, ${size.h / 2 - (HEADER + media / 2) * scale}px) scale(${scale})`,
        }}
      />
    </span>
  );
}

function YoutubeCover({ id, tall }) {
  const [small, setSmall] = useState(false); // not every video has the large cover
  const src = `https://i.ytimg.com/vi/${id}/${small ? 'hqdefault' : tall ? 'oardefault' : 'maxresdefault'}.jpg`;
  return (
    <img
      src={src}
      alt=""
      onError={() => setSmall(true)}
      onLoad={(e) => !small && e.currentTarget.naturalWidth < 200 && setSmall(true)}
      // The small cover has black bars around the picture
      className={`absolute inset-0 h-full w-full object-cover ${small ? (tall ? 'scale-[1.45]' : 'scale-[1.35]') : ''}`}
    />
  );
}

/** A testimonial video: its cover from Instagram or YouTube. Opens the video there. */
export default function VideoCard({ video, className = '' }) {
  const card = useRef(null);
  const near = useInView(card, { once: true, margin: '500px' }); // Instagram's page is heavy
  const info = parseVideo(video.url);
  // null = no cover yet: a plain maroon card, which also stays if Instagram does not load
  const [tall, setTall] = useState(info?.platform === 'youtube' ? info.tall : null);
  if (!info) return null;

  const instagram = info.platform === 'instagram';
  const Icon = instagram ? FaInstagram : FaYoutube;
  const name = instagram ? 'Instagram' : 'YouTube';
  return (
    <a
      ref={card}
      href={info.url}
      target="_blank"
      rel="noreferrer"
      className={`group relative flex aspect-[3/4] w-full flex-col justify-end overflow-hidden rounded-lg bg-maroon-gradient text-cream shadow-soft
                  focus:outline-none focus-visible:ring-4 focus-visible:ring-gold ${className}`}
    >
      {/* Upright videos fill the card; wide ones sit on top, above the text */}
      <span className={`absolute inset-x-0 top-0 ${tall ? 'bottom-0' : 'h-[55%]'}`}>
        {near && (instagram ? <InstagramCover url={info.url} onShape={setTall} /> : <YoutubeCover id={info.id} tall={info.tall} />)}
        {tall && <span className="absolute inset-0 bg-gradient-to-t from-dark via-dark/30 to-transparent" />}
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-16 w-16 place-items-center xl:h-20 xl:w-20 rounded-full border border-white/70 bg-dark/40 text-white backdrop-blur-sm transition-colors duration-300 group-hover:bg-gold group-hover:text-dark group-hover:border-gold">
            <FaPlay size={20} className="ml-1" />
          </span>
        </span>
      </span>
      <span className={`relative flex flex-col p-4 xl:p-5 ${tall ? '' : 'h-[45%] justify-end'}`}>
        {video.title && <span className="line-clamp-2 font-heading text-xl font-bold leading-snug text-white">{video.title}</span>}
        {video.body && <span className="mt-1 line-clamp-2 text-sm lg:max-xl:hidden leading-relaxed text-cream/90">{video.body}</span>}
        <span className="mt-2 flex items-center gap-2 text-sm font-semibold text-gold-light"><Icon size={17} /> Watch on {name}</span>
      </span>
    </a>
  );
}
