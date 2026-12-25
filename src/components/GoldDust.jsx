import { useEffect, useRef } from 'react';

/**
 * Specks of gold light floating up through a section. They drift out of the way of the
 * mouse. Rests while off the screen, and is not drawn for visitors who prefer less motion.
 */
export default function GoldDust({ count = 60, className = '' }) {
  const canvas = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = canvas.current;
    const pen = el.getContext('2d');
    if (!pen) return undefined;
    const phone = window.innerWidth < 768;
    let W = 0;
    let H = 0;

    // Drawn once, then stamped
    const glow = document.createElement('canvas');
    glow.width = glow.height = 64;
    const g = glow.getContext('2d');
    const light = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    light.addColorStop(0, 'rgba(255,243,207,1)');
    light.addColorStop(0.2, 'rgba(251,229,154,0.75)');
    light.addColorStop(0.5, 'rgba(224,165,68,0.22)');
    light.addColorStop(1, 'rgba(224,165,68,0)');
    g.fillStyle = light;
    g.fillRect(0, 0, 64, 64);

    const specks = Array.from({ length: phone ? Math.round(count * 0.35) : count }, () => {
      const near = Math.random();
      return {
        x: Math.random(), y: Math.random(), dx: 0, dy: 0,
        size: 5 + near ** 3 * 38, rise: 0.006 + near * 0.018, alpha: 0.75 - near * 0.45,
        sway: Math.random() * 6.28, pace: 0.4 + Math.random() * 0.8,
      };
    });

    const measure = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      el.width = W; // the specks are soft: more pixels cost time and show nothing
      el.height = H;
    };
    const mouse = { x: -999, y: -999 };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      mouse.x = e.clientX - box.left;
      mouse.y = e.clientY - box.top;
    };

    let frame = 0;
    let last = 0;
    const pause = phone ? 30 : 0; // milliseconds between drawings
    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      if (now - last < pause) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pen.clearRect(0, 0, W, H);
      pen.globalCompositeOperation = 'lighter';
      specks.forEach((s) => {
        s.y -= s.rise * dt;
        s.sway += s.pace * dt;
        if (s.y < -0.06) { s.y = 1.05; s.x = Math.random(); }
        const x = s.x * W + Math.sin(s.sway) * 18;
        const y = s.y * H;
        const fx = x - mouse.x;
        const fy = y - mouse.y;
        const far = Math.hypot(fx, fy) || 1;
        const push = Math.max(0, 1 - far / 170) * 70;
        s.dx += ((fx / far) * push - s.dx) * Math.min(1, dt * 4);
        s.dy += ((fy / far) * push - s.dy) * Math.min(1, dt * 4);
        pen.globalAlpha = s.alpha * (0.65 + 0.35 * Math.sin(s.sway * 2.3));
        pen.drawImage(glow, x + s.dx - s.size / 2, y + s.dy - s.size / 2, s.size, s.size);
      });
    };

    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    seen.observe(el);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', move);
    };
  }, [count]);

  return <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
