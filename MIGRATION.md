# Migrating to @arclux/brand v2

v2 is a quality pass: the label face is the one the house actually uses, the favicon is the current
artwork, motion is opt-in and honours `prefers-reduced-motion` everywhere, and importing the package
no longer costs you every element in it. Most consumers change one line.

Ordered by how likely it is to affect you.

## 1. `import '@arclux/brand'` no longer registers anything

The barrel used to define all nine elements as a side effect, and `sideEffects: true` meant no
bundler could prune the ones you did not use — one attribution badge pulled in every element and both
embedded fonts.

```js
// before
import '@arclux/brand';

// after — everything
import '@arclux/brand/register';

// after — better, just what you use
import '@arclux/brand/by';
```

**Per-element subpaths are unchanged.** If you already import `@arclux/brand/by`, there is nothing to
do. `import { ArclightBy } from '@arclux/brand'` still gives you the class; it just no longer defines
the tag behind your back.

## 2. `<arclight-brand-colors>` is gone

It was a Lit element that rendered nothing and existed to run one loop. It is a function now — and
one that works more than once, which the element did not: it recorded what it had injected in a
module-level `Set`, so after any navigation that reset the root's `style` attribute the properties
were gone for the life of the page.

```js
// before
import '@arclux/brand/brand-colors';
// <arclight-brand-colors></arclight-brand-colors>

// after
import { applyBrandColors } from '@arclux/brand/palette';
applyBrandColors();
```

## 3. `<arclight-favicon>`'s `dark`, `bg` and `fg` are gone

**They never worked.** The favicon SVG declared `--bg`, `--fg` and `--st` custom properties and not
one of its shapes ever read them, so all three props — and the matching `--dark`/`--bg`/`--fg` flags
on `pnpm favicons` — were inert. Removing them changes no rendered pixel. Delete them from your
markup.

The artwork itself is new (see §8), and if you only need the side effect there is now a function:

```js
import { installFavicon } from '@arclux/brand/install-favicon';
installFavicon();
```

## 4. The label face is Tomorrow, not Azeret Mono

The badges' small uppercase labels are set in Tomorrow at weight 600 — the house label role, which
went Tektur, then Azeret Mono, and is now Tomorrow. Labels will be slightly wider and no longer
monospaced. If you depended on the old look, `--arclight-label-font` substitutes any face.

`brandFonts.display` is now `brandFonts.label`, and its value is `{ family: 'Tomorrow', weight:
'600', usage: 'Labels, badges, eyebrows' }`. Code that iterates `Object.entries(brandFonts)` needs no
change; code that reads `brandFonts.display` by name does.

## 5. Props that changed shape

| Element                | Before                          | After                                      |
| ---------------------- | ------------------------------- | ------------------------------------------ |
| `<arclight-logo>`      | `size="sq-sm"` / `size="sq-lg"` | `shape="square"` with `size="sm"` / `"lg"` |
| `<arclight-logo>`      | —                               | `size="md"` (48px) is new                  |
| `<arclight-wordmark>`  | `size="stacked"`                | `size="md"`; the lockup sets the tracking  |
| `<arclight-loading>`   | `size="lg"` — identical to `md` | `size="lg"` is now genuinely larger        |
| `<arclight-watermark>` | `size` ignored when tiled       | `size` honoured in both modes              |
| `<arclight-watermark>` | `position` implemented for two  | all five values implemented                |

The last three are **visual** changes, not just API ones. A page that set `size="lg"` on a tiled
watermark and tuned its layout around the hardcoded 240px will shift, and a `position` value other
than `center` or `bottom-right` used to land wherever the element happened to sit.

## 6. The logo no longer animates by default

The mark carried a 4s infinite pulse on SVG geometry, unconditionally, including inside the
attribution badge — so a site with a badge in its footer repainted on the main thread on every page,
forever. Motion is opt-in now:

```html
<arclight-logo animated></arclight-logo>
```

It also pauses when the mark is off screen or the tab is in the background, and stops entirely under
`prefers-reduced-motion`. `<arclight-loading>` animates its own mark without being asked, because a
loading indicator that does not move is broken.

## 7. The logo is sized by CSS

`<arclight-logo>` used to write `height` as an inline style on its inner SVG, which no external rule
could outrank. It is a custom property now:

```css
arclight-logo {
  --logo-size: 64px;
}
```

## 8. New in v2

- **`@arclux/brand/geometry`** — the arc and orb as numbers, derived from the SVGs at build time.
  If you were parsing a mark with `DOMParser` and sampling it with `getPointAtLength()` to place a
  canvas or shader, this replaces that entirely.

  ```js
  import { logoLg } from '@arclux/brand/geometry';
  logoLg.arc.crown; // { x: 1505.015, y: 1338.546 }
  ```

- **`@arclux/brand/inline`** — the marks as `currentColor` strings with namespaced ids, for
  inlining into a themed page with no runtime JS. If you hand-pasted SVG paths because an `<img>`
  could not inherit your theme colour, this is the supported version of that.

  ```js
  import { inlineSvg } from '@arclux/brand/inline';
  inlineSvg('logo-wordmark-inline', { idPrefix: 'footer', title: 'Arclight' });
  ```

- **`@arclux/brand/favicons/*`** — the rasterized icon set now ships in the package, so you can copy
  real files into your `public/` instead of maintaining your own.

- **`@arclux/brand/install-favicon`** — see §3.

## 9. Fixed, with nothing to do on your side

- The favicon drew the mark's core dot and arc stroke at exactly **twice** their real weight, from
  constants retyped out of the logo SVG in early 2026. The artwork is v7 now and the geometry is
  derived, with a test asserting the two agree.
- The fullscreen loader animated for visitors who asked for reduced motion: it animated
  `:host([fullscreen])` and guarded `:host`, losing the cascade.
- The attribution badges rendered a link inside a link — the badge's anchor wrapped the lockup's own.
- The lockup sat on the text baseline as an `inline-block`, carrying a descender gap consumers were
  cancelling with hand-tuned negative margins. It is `inline-flex` now; delete the nudge.
- The tiled watermark rendered ~240 inline copies of the mark (~8,000 nodes, 720 duplicate ids) on
  top of a CSS layer already drawing the same thing, and the CSS layer could never take your theme
  colour. One masked layer now.
- Screen readers announced the lockup twice ("by, Arclight, ARCLIGHT").
- Both embedded fonts leaked their blob URLs, and the label subset covered nine letters while
  `<arclight-loading label>` accepted arbitrary text.
