import { useEffect, useRef, useState } from 'react';
import { endIntro } from '../lib/intro';

const LOGO = '/logo-mark.webp';
const GATHER = 1.35; // seconds: the dust becomes the logo
const OPEN = 1.95; // the logo bursts and the doorway starts to open
const END = 3.05;

const clamp = (n) => Math.min(1, Math.max(0, n));
const out = (t) => 1 - (1 - t) ** 4;
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** One speck of gold for every few points of the logo, in that point's own colour. */
function specks(logo, width, height, left, top, most) {
  const sample = document.createElement('canvas');
  sample.width = logo.naturalWidth;
  sample.height = logo.naturalHeight;
  const pen = sample.getContext('2d', { willReadFrequently: true });
  pen.drawImage(logo, 0, 0);
  const { data } = pen.getImageData(0, 0, sample.width, sample.height);
  const points = [];
  for (let y = 0; y < sample.height; y += 2) {
    for (let x = 0; x < sample.width; x += 2) {
      const i = (y * sample.width + x) * 4;
      if (data[i + 3] > 140) points.push([x, y, `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`]);
    }
  }
  const keep = Math.min(1, most / points.length);
  const scale = width / sample.width;
  return points.filter(() => Math.random() < keep).map(([x, y, color]) => {
    const angle = Math.random() * Math.PI * 2;
    const far = Math.max(innerWidth, innerHeight) * (0.35 + Math.random() * 0.45);
    const tx = left + x * scale;
    const ty = top + (y / sample.height) * height;
    const away = Math.atan2(ty - innerHeight / 2, tx - innerWidth / 2) + (Math.random() - 0.5) * 0.9;
    const speed = 160 + Math.random() * 620;
    return {
      color, tx, ty,
      x: innerWidth / 2 + Math.cos(angle) * far,
      y: innerHeight / 2 + Math.sin(angle) * far,
      bend: (Math.random() - 0.5) * 260,
      wait: Math.random() * 0.4,
      size: 1.3 + Math.random() * 1.9,
      vx: Math.cos(away) * speed,
      vy: Math.sin(away) * speed - 80,
    };
  });
}

/**
 * The opening of the website, once per visit and only when arriving on Home: gold dust
 * gathers into the SASA logo, bursts, and an arched doorway opens onto the hall.
 * A tap, key or scroll goes straight to the opening doorway. index.html adds `no-intro`
 * to skip it, and index.css removes it by itself should the script never run.
 */
export default function Intro() {
  const canvas = useRef(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const finish = () => {
      endIntro();
      setGone(true);
    };
    if (document.documentElement.classList.contains('no-intro')) {
      finish();
      return undefined;
    }

    const el = canvas.current;
    const pen = el?.getContext('2d');
    if (!pen) {
      finish();
      return undefined;
    }
    const W = innerWidth;
    const H = innerHeight;
    const density = Math.min(devicePixelRatio || 1, 1.5);
    el.width = W * density;
    el.height = H * density;
    pen.scale(density, density);

    const back = pen.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 2);
    back.addColorStop(0, '#6d0c16');
    back.addColorStop(0.55, '#3a060c');
    back.addColorStop(1, '#1c0509');

    const logo = new Image();
    const width = Math.min(620, W * 0.8);
    const height = (width * 109) / 400;
    const left = (W - width) / 2;
    const top = (H - height) / 2;
    let dust = [];
    const glowing = document.createElement('canvas'); // the logo with its glow, drawn once
    let frame = 0;
    let began = 0;
    let jump = 0;

    const doorway = (t) => {
      // Grows from a slit of light in the middle to past the edges of the screen
      const w = W * 1.15 * t;
      const h = H * (0.5 + 0.95 * t);
      const x = (W - w) / 2;
      const y = H * (1 - t) * 0.22 + H * 0.78 + (H * 0.62) * t - h;
      const r = w / 2;
      pen.beginPath();
      pen.moveTo(x, y + h + H);
      pen.lineTo(x, y + r);
      pen.arc(x + r, y + r, r, Math.PI, 0);
      pen.lineTo(x + w, y + h + H);
      pen.closePath();
    };

    const draw = (now) => {
      began ||= now;
      const t = (now - began) / 1000 + jump;
      if (t >= END) {
        finish();
        return;
      }
      pen.globalCompositeOperation = 'source-over';
      pen.globalAlpha = 1;
      pen.fillStyle = back;
      pen.fillRect(0, 0, W, H);

      const opening = clamp((t - OPEN) / (END - OPEN));
      if (opening > 0) {
        endIntro();
        doorway(inOut(opening));
        pen.globalCompositeOperation = 'destination-out';
        pen.fill();
        pen.globalCompositeOperation = 'source-over';
        // Wide faint lines under a thin bright one: a glow without the slow canvas shadow
        [[26, 0.07], [14, 0.14], [3, 1]].forEach(([thick, alpha]) => {
          pen.lineWidth = thick;
          pen.globalAlpha = alpha;
          pen.strokeStyle = '#e8b65c';
          pen.stroke();
        });
      }

      // The real logo fades in over the specks once they are in place
      const solid = clamp((t - GATHER + 0.2) / 0.3) * (1 - clamp((t - OPEN) / 0.12));
      if (solid < 1) {
        const burst = Math.max(0, t - OPEN);
        const fade = 1 - clamp(burst / 0.95);
        dust.forEach((s) => {
          const go = out(clamp((t - s.wait) / (GATHER - 0.4)));
          const curve = Math.sin(go * Math.PI) * s.bend;
          const ease = 1 - Math.exp(-2.2 * burst);
          pen.globalAlpha = Math.min(1, go * 1.6) * fade;
          pen.fillStyle = s.color;
          pen.fillRect(s.x + (s.tx - s.x) * go + curve + s.vx * ease * 0.6, s.y + (s.ty - s.y) * go - curve + s.vy * ease * 0.6 + 120 * burst * burst, s.size, s.size);
        });
      }
      if (solid > 0) {
        pen.globalAlpha = solid;
        pen.drawImage(glowing, left - 60, top - 60, width + 120, height + 120);
      }
      frame = requestAnimationFrame(draw);
    };

    const skip = () => {
      if (began) jump = Math.max(jump, OPEN - (performance.now() - began) / 1000);
      else finish();
    };
    logo.onload = () => {
      glowing.width = (width + 120) * density;
      glowing.height = (height + 120) * density;
      const g = glowing.getContext('2d');
      g.scale(density, density);
      g.shadowColor = 'rgba(232, 182, 92, 0.55)';
      g.shadowBlur = 40 * density;
      g.drawImage(logo, 60, 60, width, height);
      try {
        dust = specks(logo, width, height, left, top, W < 768 ? 1300 : 3400);
      } catch { /* a browser that does not let pictures be read: the logo simply fades in */ }
      frame = requestAnimationFrame(draw);
      el.parentElement.style.background = 'none';
    };
    logo.onerror = finish;
    logo.src = LOGO;

    const late = setTimeout(finish, 6000); // a hidden tab or a very slow phone
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    events.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));
    try { sessionStorage.setItem('sasa-intro', '1'); } catch { /* private browsing: it plays again */ }
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(late);
      events.forEach((e) => window.removeEventListener(e, skip));
    };
  }, []);

  if (gone) return null;
  return <div aria-hidden="true" className="intro"><canvas ref={canvas} className="h-full w-full" /></div>;
}
