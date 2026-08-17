import { LitElement, css } from 'lit';
import { resetStyles } from '../base-styles.js';
import { markDataUri } from '../assets/watermark-uri.js';
import { logoGeometry } from '../logo-geometry.js';

const SIZES = { sm: 120, md: 240, lg: 400 };

/**
 * A decorative brand watermark behind page content.
 *
 * Drawn entirely by one pseudo-element. v1 also rendered the artwork into the
 * DOM — in tiled mode, 240 inline copies of a 5.4 KB SVG, some 8,000 elements
 * carrying 720 duplicate ids, three lines below an ::after that already tiled
 * the same mark with one `background-repeat: repeat`. Both layers painted, so
 * the watermark was drawn twice at double the requested opacity.
 *
 * The mark is a mask rather than a background image, which is what fixes its
 * colour. A data-URI SVG loaded as a background is an independent document:
 * `currentColor` inside it resolves against *its* initial colour, black — so the
 * fallback layer was an invisible smudge on a dark page and a black double
 * image on a light one. As a mask it is alpha only, and `background-color:
 * currentColor` paints it in the host's real text colour.
 *
 * v1 also carried two MutationObserver "anti-tamper" guards that re-inserted the
 * element and tried to rebuild deleted nodes. Both were dead — a removal fires
 * disconnectedCallback synchronously, and disconnect() empties the observer's
 * record queue before the callback could ever see it. They are not replaced:
 * markup cannot be made undeletable from a document whose DOM the reader owns,
 * and a decorative watermark is not the place to pretend otherwise.
 *
 * @tag arclight-watermark
 * @attr {'logo'|'tiled'} mode - Default `logo`.
 * @attr {'sm'|'md'|'lg'} size - Mark width: 120, 240 or 400px. Honoured in both modes.
 * @attr {number} opacity - Default 0.04.
 * @attr {boolean} animated - Slow opacity breath.
 * @attr {'center'|'top-left'|'top-right'|'bottom-left'|'bottom-right'} position - Default `center`.
 */
export class ArclightWatermark extends LitElement {
  static properties = {
    mode: { type: String, reflect: true },
    size: { type: String, reflect: true },
    opacity: { type: Number, reflect: true },
    animated: { type: Boolean, reflect: true },
    position: { type: String, reflect: true },
  };

  static styles = [
    resetStyles,
    css`
      :host {
        position: absolute;
        pointer-events: none;
        user-select: none;
        color: var(--text-primary, #e8e8ec);
        --_wm-size: 240px;
        --_wm-opacity: 0.04;
      }

      /* Five positions, all implemented. v1 declared the prop with CSS for two
         of them, so top-left left the host at its static position with no
         offsets and simply landed wherever it happened to be. */
      :host([position='center']),
      :host(:not([position])) {
        inset: 0;
      }

      /* A corner watermark has to carry its own box. The centered one inherits
         one from inset: 0, but an absolutely positioned host with no children
         — this element renders nothing — collapses to 0x0, and a pseudo-element
         inset into nothing paints nothing. The aspect comes from the mark's own
         viewBox, set in willUpdate. */
      :host([position='top-left']),
      :host([position='top-right']),
      :host([position='bottom-left']),
      :host([position='bottom-right']) {
        width: var(--_wm-size);
        aspect-ratio: var(--_wm-aspect, 1);
      }

      :host([position='top-left']) {
        top: var(--space-md, 16px);
        left: var(--space-md, 16px);
      }

      :host([position='top-right']) {
        top: var(--space-md, 16px);
        right: var(--space-md, 16px);
      }

      :host([position='bottom-left']) {
        bottom: var(--space-md, 16px);
        left: var(--space-md, 16px);
      }

      :host([position='bottom-right']) {
        bottom: var(--space-md, 16px);
        right: var(--space-md, 16px);
      }

      :host([mode='tiled']) {
        inset: 0;
        overflow: hidden;
      }

      :host::after {
        content: '';
        position: absolute;
        inset: 0;
        background-color: currentColor;
        opacity: var(--_wm-opacity);
        pointer-events: none;
        mask-image: var(--_wm-mask);
        mask-repeat: no-repeat;
        mask-position: center;
        mask-size: var(--_wm-size) auto;
        -webkit-mask-image: var(--_wm-mask);
        -webkit-mask-repeat: no-repeat;
        -webkit-mask-position: center;
        -webkit-mask-size: var(--_wm-size) auto;
      }

      :host([mode='tiled'])::after {
        inset: -100%;
        transform: rotate(-30deg);
        transform-origin: center center;
        mask-repeat: repeat;
        -webkit-mask-repeat: repeat;
      }

      :host([animated])::after {
        animation: watermark-breathe 9s ease-in-out infinite;
      }

      @keyframes watermark-breathe {
        0%,
        100% {
          opacity: var(--_wm-opacity);
        }
        50% {
          opacity: calc(var(--_wm-opacity) * 1.75);
        }
      }
    `,
  ];

  constructor() {
    super();
    this.mode = 'logo';
    this.size = 'md';
    this.opacity = 0.04;
    this.animated = false;
    this.position = 'center';
  }

  connectedCallback() {
    super.connectedCallback();
    // Decoration, and nothing an assistive technology should read out — least
    // of all 240 times over in tiled mode.
    this.setAttribute('aria-hidden', 'true');
  }

  /* Host properties are written here rather than from render(), which Lit
     requires to be pure and which v1 mutated on every update. */
  willUpdate() {
    const mark = this.mode === 'tiled' ? 'logo-wordmark-inline' : 'logo-wordmark-stacked';
    this.style.setProperty('--_wm-mask', `url("${markDataUri(mark)}")`);
    this.style.setProperty('--_wm-size', `${SIZES[this.size] ?? SIZES.md}px`);
    this.style.setProperty('--_wm-opacity', String(this.opacity));

    const viewBox = logoGeometry[mark]?.viewBox;
    if (viewBox) this.style.setProperty('--_wm-aspect', `${viewBox[2]} / ${viewBox[3]}`);
  }

  render() {
    return null;
  }
}
