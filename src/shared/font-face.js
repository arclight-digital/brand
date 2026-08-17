import { canUseDOM } from './ssr.js';

/* Registered faces, keyed by family, so the work happens once no matter how
 * many badges mount. The value is the in-flight promise rather than a boolean:
 * two elements connecting in the same tick would otherwise both decode and
 * both register. */
const registered = new Map();

/**
 * Register an embedded subset with the document.
 *
 * The @font-face has to reach document scope — a shadow root cannot declare one
 * for its own content — and it is registered through the FontFace API rather
 * than an injected <style> because Astro's view transitions discard
 * runtime-added <head> elements while leaving document.fonts intact. A badge
 * that lost its face on the second navigation is the bug this shape prevents.
 *
 * @param {{ family: string, base64: string, weight?: string, display?: FontDisplay }} face
 * @returns {Promise<FontFace|null>}
 */
export function injectBrandFont({ family, base64, weight = '400', display = 'swap' }) {
  if (!canUseDOM) return Promise.resolve(null);

  const inFlight = registered.get(family);
  if (inFlight) return inFlight;

  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: 'font/woff2' }));
  const font = new FontFace(family, `url(${url}) format('woff2')`, { weight, display });

  /* Revoke once load() settles, either way. The bytes are read by then, so the
   * URL is dead weight — v1 created one per face and never revoked any, and
   * leaked a second on the failure path it wrote to allow a retry. */
  const pending = font
    .load()
    .then((loaded) => {
      document.fonts.add(loaded);
      return loaded;
    })
    .catch(() => {
      registered.delete(family);
      return null;
    })
    .finally(() => URL.revokeObjectURL(url));

  registered.set(family, pending);
  return pending;
}
