import { canUseDOM } from './ssr.js';

/**
 * Toggle `data-visible` on a host while it is both on screen and in a
 * foreground tab, so an animation can be paused rather than merely running
 * where nobody can see it.
 *
 * The logo's pulse is a 4s infinite animation on SVG geometry, which Chromium
 * paints on the main thread because SVG children get no compositor layer of
 * their own. v1 ran it unconditionally inside the attribution badge, which the
 * docs site puts in the footer of every page — a repaint that never stopped and
 * that nobody was looking at. Opt-in fixed most of that; this fixes the rest.
 *
 * @param {HTMLElement} host
 * @returns {() => void} teardown
 */
export function createVisibilityGate(host) {
  if (!canUseDOM) return () => {};

  // Treat "cannot observe" as "always visible": a missing IntersectionObserver
  // should degrade to v1's behaviour, not to a permanently frozen mark.
  if (typeof IntersectionObserver === 'undefined') {
    host.toggleAttribute('data-visible', true);
    return () => {};
  }

  let onScreen = false;
  const sync = () => {
    host.toggleAttribute('data-visible', onScreen && document.visibilityState === 'visible');
  };

  const observer = new IntersectionObserver((entries) => {
    onScreen = entries.some((entry) => entry.isIntersecting);
    sync();
  });
  observer.observe(host);
  document.addEventListener('visibilitychange', sync);

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    host.removeAttribute('data-visible');
  };
}
