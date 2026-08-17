import { injectBrandFont } from '../shared/font-face.js';
import { hostGroteskSubsetBase64 } from './wordmark-font.js';

/**
 * Register the embedded wordmark face.
 *
 * Weight is declared as a range because the subset keeps Host Grotesk's
 * variable axis — the wordmark is set at 500, which exists only as an
 * interpolated instance. Subsetting from a static cut would render 400 and look
 * almost right, which is the worst kind of wrong.
 */
export const injectWordmarkFont = () =>
  injectBrandFont({
    family: 'Arclight Wordmark',
    base64: hostGroteskSubsetBase64,
    weight: '100 900',
  });
