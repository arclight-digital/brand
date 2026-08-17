import { canUseDOM } from './shared/ssr.js';
import { faviconSvg } from './assets/favicon-svg.js';

let dataUri = '';

/** Encoded once. v1 rebuilt and re-encoded the whole tile on every render. */
function faviconDataUri(svg) {
  if (svg) return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  if (!dataUri) dataUri = `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`;
  return dataUri;
}

let installed = null;

/**
 * Point the tab at the Arclight mark.
 *
 * A function, because that is what it is. Consumers were reaching for
 * `document.head.appendChild(document.createElement('arclight-favicon'))` to get
 * at this from a layout script — an element costume over a one-line side effect,
 * and a whole Lit dependency for a page that wanted nothing else.
 *
 * @param {{ svg?: string }} [options] - Custom SVG markup; omit for the brand tile.
 * @returns {() => void} removes the link again
 */
export function installFavicon({ svg } = {}) {
  if (!canUseDOM) return () => {};

  const link = installed ?? document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.setAttribute('data-arclight', '');
  link.href = faviconDataUri(svg);

  if (!link.isConnected) document.head.appendChild(link);
  installed = link;

  return () => {
    link.remove();
    if (installed === link) installed = null;
  };
}

/**
 * Re-attach the link if something detached it.
 *
 * Astro's view transitions replace <head> wholesale, which drops the icon and
 * leaves the tab on the browser default. Cheap to call on every update.
 */
export function ensureFavicon() {
  if (!canUseDOM || !installed) return;
  if (!installed.isConnected) document.head.appendChild(installed);
}
