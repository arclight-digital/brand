import { injectBrandFont } from '../shared/font-face.js';
import { isophaseMonoSubsetBase64 } from './label-font.js';

/**
 * Register the embedded label face.
 *
 * The family is named 'Arclight Label' rather than 'Isophase Mono' on purpose:
 * it is a 45-glyph subset, and a page that also loads the real Isophase Mono
 * should get the full cut rather than colliding with a partial one under the
 * same name. The label stack in shared/badge-styles.js asks for 'Isophase Mono'
 * first for exactly that reason.
 */
export const injectLabelFont = () =>
  injectBrandFont({
    family: 'Arclight Label',
    base64: isophaseMonoSubsetBase64,
    weight: '600',
  });
