import { injectBrandFont } from '../shared/font-face.js';
import { isophaseSansSubsetBase64 } from './wordmark-font.js';

/**
 * Register the embedded wordmark face.
 *
 * Weight is declared as a range because the subset keeps Isophase Sans's
 * variable axis (200–900) — the wordmark is set at 500, which exists as an
 * interpolated instance. Subsetting from a static cut would render 400 and look
 * almost right, which is the worst kind of wrong.
 */
export const injectWordmarkFont = () =>
  injectBrandFont({
    family: 'Arclight Wordmark',
    base64: isophaseSansSubsetBase64,
    weight: '200 900',
  });
