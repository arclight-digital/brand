import { inlineSvgs } from './inline.js';

const cache = new Map();

/**
 * A brand mark as a data URI, encoded on first use.
 *
 * v1 encoded two ~5.4 KB SVGs at module top level — 14.7 KB of URI text built
 * on import, in every environment, whether or not a watermark was ever put on
 * the page. It had to live there because `static styles` is evaluated when the
 * class is defined; keeping the URI out of the stylesheet is what lets it wait.
 *
 * @param {string} name
 * @returns {string}
 */
export function markDataUri(name) {
  let uri = cache.get(name);
  if (!uri) {
    const markup = inlineSvgs[name];
    if (!markup) throw new Error(`Unknown brand asset: ${name}`);
    uri = `data:image/svg+xml,${encodeURIComponent(markup)}`;
    cache.set(name, uri);
  }
  return uri;
}
