/**
 * Canonical Arclight brand color palette — pure JS, no framework deps.
 * Import this when you need raw hex / RGB values without pulling in Lit.
 */
export const brandColors = {
  primary: '#4d7ef7',
  primaryRgb: '77, 126, 247',
  secondary: '#a855f7',
  secondaryRgb: '168, 85, 247',
  surface: '#1a1a2e',
  deep: '#0f0f1a',
  text: '#e8e8ec',
  textGhost: '#6b6b80',
};

/** primaryRgb → primary-rgb */
function toKebab(str) {
  return str.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

/**
 * Write the palette onto an element as `--{prefix}-{key}` custom properties.
 *
 * This replaces <arclight-brand-colors>, which was a Lit element that rendered
 * nothing and existed to run this loop. It is a function, so it is spelled as
 * one — and calling it again re-applies, which the element could not do: it
 * remembered what it had injected in a module-level Set rather than checking the
 * DOM, so once a soft navigation reset the root's style attribute the properties
 * were gone for the life of the page and every var() referencing them silently
 * fell back to nothing.
 *
 * @param {HTMLElement} [target] - Defaults to <html>.
 * @param {{ prefix?: string }} [options]
 * @returns {() => void} removes the properties again
 */
export function applyBrandColors(target, { prefix = 'arclight' } = {}) {
  const element = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!element) return () => {};

  const names = [];
  for (const [key, value] of Object.entries(brandColors)) {
    const name = `--${prefix}-${toKebab(key)}`;
    element.style.setProperty(name, value);
    names.push(name);
  }

  return () => names.forEach((name) => element.style.removeProperty(name));
}
