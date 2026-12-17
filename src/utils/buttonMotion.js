const TAPPABLE = 'button, a.btn, a.btn-primary, a.btn-outline, a.rounded-full, a.tap';

/**
 * Every button sinks under the finger or mouse and springs back; the large ones
 * also send out a ripple from the point touched (::before in index.css).
 * One listener for the whole site, so new buttons get it without extra code.
 * Uses the separate `scale` property, so it never fights a button's own transform.
 */
export function startButtonMotion() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.(TAPPABLE);
    if (!el || el.disabled || e.button > 0 || calm.matches || !el.animate) return;

    const box = el.getBoundingClientRect();
    const depth = Math.max(0.86, 1 - 10 / box.width); // about 10px, whatever the size
    const press = el.animate({ scale: ['1', String(depth)] }, { duration: 110, easing: 'ease-out', fill: 'forwards' });

    if (el.matches('.btn, .btn-primary, .btn-outline')) {
      el.style.setProperty('--tap-x', `${e.clientX - box.left}px`);
      el.style.setProperty('--tap-y', `${e.clientY - box.top}px`);
      el.animate(
        { transform: ['scale(0)', `scale(${box.width / 16})`], opacity: [0.45, 0] },
        { duration: 700, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::before' }
      );
    }

    const release = () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      // A quick tap still shows the whole press
      press.finished.then(() => {
        const over = 1 + (1 - depth) * 0.6;
        el.animate({ scale: [String(depth), String(over), '0.99', '1'] }, { duration: 480, easing: 'ease-out' });
        press.cancel();
      }, () => {});
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  }, { passive: true });
}
