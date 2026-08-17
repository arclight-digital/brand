/**
 * The classes and the data, with no side effects.
 *
 * Importing this defines no custom elements. In v1 it defined all nine, so a
 * consumer who wanted one attribution badge paid for every element in the
 * package plus both embedded fonts — and `sideEffects: true` meant no bundler
 * could tell that the rest was unused.
 *
 * Import `@arclux/brand/register` to define everything, or a single element's
 * subpath — `@arclux/brand/by` — to define just that one.
 */
export { ArclightLogo } from './components/logo.js';
export { ArclightWordmark } from './components/wordmark.js';
export { ArclightLogoWordmark } from './components/logo-wordmark.js';
export { ArclightBy } from './components/by-arclight.js';
export { ArclightPoweredBy } from './components/powered-by.js';
export { ArclightLoading } from './components/loading.js';
export { ArclightFavicon } from './components/favicon.js';
export { ArclightWatermark } from './components/watermark.js';

export { brandColors, applyBrandColors } from './brand-palette.js';
export { brandAssets, brandFonts } from './brand-kit.js';
export { logoGeometry, logoLg } from './logo-geometry.js';
export { inlineSvgs, inlineSvg } from './assets/inline.js';
export { installFavicon, ensureFavicon } from './install-favicon.js';
