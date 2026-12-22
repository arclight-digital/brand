import { brandColors } from './brand-palette.js';

export { brandColors };

export const brandAssets = [
  {
    name: 'Logo (small)',
    filename: 'logo-sm.svg',
    description: 'Compact logo for inline use, favicons, and small spaces',
    category: 'logo',
  },
  {
    name: 'Logo (large)',
    filename: 'logo-lg.svg',
    description: 'Full-size logo with gradient rings for hero sections',
    category: 'logo',
  },
  {
    name: 'Logo Square (small)',
    filename: 'logo-sq-sm.svg',
    description: 'Square-cropped logo for favicons and app icons',
    category: 'logo',
  },
  {
    name: 'Logo Square (large)',
    filename: 'logo-sq-lg.svg',
    description: 'Square-cropped logo, large version',
    category: 'logo',
  },
  {
    name: 'Wordmark',
    filename: 'wordmark.svg',
    description: 'ARCLIGHT text wordmark with outlined letterforms',
    category: 'wordmark',
  },
  {
    name: 'Logo + Wordmark (inline)',
    filename: 'logo-wordmark-inline.svg',
    description: 'Horizontal lockup — logo left, wordmark right',
    category: 'lockup',
  },
  {
    name: 'Logo + Wordmark (stacked)',
    filename: 'logo-wordmark-stacked.svg',
    description: 'Vertical lockup — logo top, wordmark bottom',
    category: 'lockup',
  },
];

/* The key is `label`, not `display`: this face's job is small uppercase
 * lettering on badges and eyebrows, and calling it the display face is what let
 * it drift. The value is what the house actually sets — the role went Tektur,
 * then Azeret Mono, and is now Tomorrow at 600. A brand-kit page renders these
 * verbatim, so a stale entry here is published as fact. */
export const brandFonts = {
  label: { family: 'Tomorrow', weight: '600', usage: 'Labels, badges, eyebrows' },
  body: { family: 'Isophase Sans', weight: '280 700', usage: 'Body text, wordmark' },
};
