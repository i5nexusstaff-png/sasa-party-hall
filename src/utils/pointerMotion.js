const CARD = '.card-lift';
const BUTTON = '.btn, .btn-primary, .btn-outline';
const WORDS = [['.living-row > *', 'View'], ['a[href*="instagram.com"].aspect-\\[3\\/4\\], a[href*="youtu"].aspect-\\[3\\/4\\]', 'Play']];
const TAPPABLE = 'a, button, summary, label, select, input, textarea';

/**
 * Effects that follow the mouse, one listener for the whole site:
 * cards lean towards it with a light under the pointer, buttons are drawn to it,
 * and a gold ring trails behind. Not used on touch screens or when less motion is preferred.
 * Uses the separate `rotate` and `translate` properties, so it never fights Framer Motion.
 */
export function startPointerMotion() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');
  ring.append(document.createElement('span'));
  document.body.append(ring);

  let card = null;
  let button = null;
  let frame = 0;
  const to = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };

  const trail = () => {
    at.x += (to.x - at.x) * 0.18;
    at.y += (to.y - at.y) * 0.18;
    ring.style.transform = `translate(${at.x}px, ${at.y}px)`;
    frame = Math.hypot(to.x - at.x, to.y - at.y) > 0.2 ? requestAnimationFrame(trail) : 0;
  };

  const rest = (el) => {
    if (!el) return;
    el.style.rotate = '';
    el.style.translate = '';
  };

  const follow = (e) => {
    const target = e.target instanceof Element ? e.target : null;
    to.x = e.clientX;
    to.y = e.clientY;
    if (!ring.classList.contains('on')) {
      Object.assign(at, to);
      ring.classList.add('on');
    }
    frame ||= requestAnimationFrame(trail);

    const word = WORDS.find(([where]) => target?.closest(where))?.[1] ?? '';
    if (ring.firstChild.textContent !== word && word) ring.firstChild.textContent = word;
    ring.classList.toggle('word', Boolean(word));
    ring.classList.toggle('over', !word && Boolean(target?.closest(TAPPABLE)));

    const nextCard = target?.closest(CARD) ?? null;
    if (nextCard !== card) { rest(card); card = nextCard; }
    if (card) {
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
      card.style.setProperty('--my', `${(y + 0.5) * 100}%`);
      card.style.rotate = `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${(Math.hypot(x, y) * 13).toFixed(2)}deg`;
    }

    const nextButton = target?.closest(BUTTON) ?? null;
    if (nextButton !== button) { rest(button); button = nextButton; }
    if (button && !button.disabled) {
      const box = button.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2;
      const y = e.clientY - box.top - box.height / 2;
      button.style.translate = `${(x * 0.16).toFixed(1)}px ${(y * 0.28).toFixed(1)}px`;
    }
  };

  // A mouse reports far more often than the screen is drawn: only the latest place counts
  let latest = null;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calm.matches) return;
    if (!latest) requestAnimationFrame(() => { follow(latest); latest = null; });
    latest = e;
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => {
    ring.classList.remove('on');
    rest(card);
    rest(button);
    card = null;
    button = null;
  });
}
