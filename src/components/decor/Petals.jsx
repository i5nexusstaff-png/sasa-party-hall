import { useEffect, useRef } from 'react';

// Marigold, rose and jasmine petals, plus the two ribbon colours from the logo.
const COLORS = ['#F6B51E', '#E8701A', '#FFD95A', '#B3192B', '#7B0D17', '#FFF6E2', '#F07BE6', '#8FB4FF'];
const WEIGHTS = [5, 5, 4, 5, 2, 4, 1, 1];
const BAG = COLORS.flatMap((c, i) => Array(WEIGHTS[i]).fill(c));

const rand = (a, b) => a + Math.random() * (b - a);

function drawPetal(ctx, p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip))); // tumbling
  ctx.globalAlpha = p.alpha;
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(0, -p.r);
  ctx.bezierCurveTo(p.r * 0.95, -p.r * 0.5, p.r * 0.7, p.r * 0.8, 0, p.r);
  ctx.bezierCurveTo(-p.r * 0.7, p.r * 0.8, -p.r * 0.95, -p.r * 0.5, 0, -p.r);
  ctx.fill();
  ctx.restore();
}

// Soft glowing speck, drawn once and stamped for every dust particle.
function makeSpeck() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,250,225,1)');
  grad.addColorStop(0.18, 'rgba(255,220,130,0.9)');
  grad.addColorStop(0.5, 'rgba(224,165,68,0.25)');
  grad.addColorStop(1, 'rgba(224,165,68,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  return c;
}

/**
 * Falling flower petals on a canvas filling its positioned parent.
 * - default: a light, continuous fall
 * - dust: adds twinkling gold specks that drift upwards
 * - burst: one generous shower (like guests throwing petals), then it stops
 * Pauses off-screen and does nothing for visitors who prefer reduced motion.
 */
export default function Petals({ count = 26, dust = 0, burst = false, className = 'absolute inset-0' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let visible = false;

    const spawn = (first) => ({
      x: rand(-20, w + 20),
      y: burst ? rand(-h * 0.9, -10) : first ? rand(-h * 0.3, h) : -20,
      r: rand(5, 10),
      vy: burst ? rand(150, 290) : rand(28, 62),
      sway: rand(12, 34),
      phase: rand(0, 6.3),
      rot: rand(0, 6.3),
      spin: rand(-1.2, 1.2),
      flip: rand(0, 6.3),
      alpha: rand(0.65, 0.95),
      color: BAG[Math.floor(Math.random() * BAG.length)],
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let petals = Array.from(
      { length: w < 640 ? Math.ceil(count * 0.55) : count },
      () => spawn(true)
    );

    const speck = dust ? makeSpeck() : null;
    const specks = Array.from({ length: w < 640 ? Math.ceil(dust * 0.5) : dust }, () => ({
      x: rand(0, 1), y: rand(0, 1), r: rand(3, 11), v: rand(0.008, 0.028), t: rand(0, 6.3), s: rand(0.7, 1.9),
    }));

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      specks.forEach((d) => {
        d.t += dt * d.s;
        d.y -= d.v * dt;
        if (d.y < -0.03) d.y = 1.03;
        ctx.globalAlpha = 0.15 + 0.75 * Math.max(0, Math.sin(d.t)) ** 2;
        ctx.drawImage(speck, d.x * w + Math.sin(d.t * 0.5) * 14 - d.r, d.y * h - d.r, d.r * 2, d.r * 2);
      });
      ctx.globalAlpha = 1;
      petals = petals.flatMap((p) => {
        p.phase += dt * 1.3;
        p.y += p.vy * dt;
        p.x += Math.sin(p.phase) * p.sway * dt;
        p.rot += p.spin * dt;
        p.flip += dt * 1.8;
        if (p.y > h + 20) return burst ? [] : [spawn(false)];
        drawPetal(ctx, p);
        return [p];
      });
      raf = petals.length || specks.length ? requestAnimationFrame(frame) : 0;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    observer.observe(canvas);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [count, dust, burst]);

  return (
    <canvas ref={ref} aria-hidden="true" className={`pointer-events-none h-full w-full ${className}`} />
  );
}
