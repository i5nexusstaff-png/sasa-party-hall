const TAPPABLE = 'button, a.btn, a.btn-primary, a.btn-outline, a.rounded-full, a.tap';

/**
 * Every button sinks slightly under the finger or mouse and springs back.
 * One listener for the whole site, so new buttons get it without extra code.
 * Uses the separate `scale` property, so it never fights a button's own transform.
 */
export function startButtonMotion() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.(TAPPABLE);
    if (!el || el.disabled || e.button > 0 || calm.matches || !el.animate) return;

    const box = el.getBoundingClientRect();
    const depth = Math.max(0.94, 1 - 4 / box.width); // about 4px, whatever the size
    const press = el.animate({ scale: ['1', String(depth)] }, { duration: 110, easing: 'ease-out', fill: 'forwards' });

    const release = () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      // A quick tap still shows the whole press
      press.finished.then(() => {
        el.animate({ scale: [String(depth), '1'] }, { duration: 220, easing: 'ease-out' });
        press.cancel();
      }, () => {});
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  }, { passive: true });
}
