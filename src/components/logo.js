import { LitElement, html, css } from 'lit';
import { resetStyles } from '../base-styles.js';
import { pulseStyles, applyPulseClasses } from '../shared/pulse.js';
import { createVisibilityGate } from '../shared/visibility.js';
import { logoSm, logoLg, logoSqSm, logoSqLg } from '../assets/logo.js';

/* Two drawings per shape, not four sizes: the small cut is redrawn for legibility
 * at badge scale, the large one carries the full ring detail. `size` picks a
 * height, `shape` picks the artwork family — v1 conflated the two into one enum
 * (`sm | lg | sq-sm | sq-lg`), which is why there was no medium to grow into. */
const ART = {
  round: { sm: logoSm, lg: logoLg },
  square: { sm: logoSqSm, lg: logoSqLg },
};

const HEIGHTS = { sm: '28px', md: '48px', lg: '96px' };

/**
 * The Arclight mark.
 *
 * @tag arclight-logo
 * @attr {'sm'|'md'|'lg'} size - Rendered height: 28, 48 or 96px. Default `sm`.
 * @attr {'round'|'square'} shape - Which drawing to use. Default `round`.
 * @attr {boolean} animated - Breathe the rings. Off by default, and paused off screen.
 * @attr {boolean} decorative - Hide from assistive tech, for use inside a labelled lockup.
 * @cssprop [--logo-size] - Overrides the height `size` sets.
 */
export class ArclightLogo extends LitElement {
  static properties = {
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    animated: { type: Boolean, reflect: true },
    decorative: { type: Boolean, reflect: true },
  };

  static styles = [
    resetStyles,
    pulseStyles,
    css`
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        overflow: visible;
        color: var(--text-primary, #e8e8ec);
        --logo-size: 28px;
      }

      :host([size='md']) {
        --logo-size: 48px;
      }

      :host([size='lg']) {
        --logo-size: 96px;
      }

      /* Sized in CSS, not by an inline style written from updated(). v1 set
         svg.style.height directly, which no external rule could outrank — an
         element nobody could resize. */
      svg {
        height: var(--logo-size);
        width: auto;
        overflow: visible;
      }
    `,
  ];

  constructor() {
    super();
    this.size = 'sm';
    this.shape = 'round';
    this.animated = false;
    this.decorative = false;
    this._releaseGate = null;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._releaseGate?.();
    this._releaseGate = null;
  }

  render() {
    const art = ART[this.shape] ?? ART.round;
    return html`${this.size === 'sm' ? art.sm : art.lg}`;
  }

  updated() {
    const svg = this.renderRoot.querySelector('svg');
    if (svg) {
      /* Decorative marks say nothing. Inside <arclight-logo-wordmark> the very
         next element renders the word ARCLIGHT, so v1's unconditional
         aria-label made a screen reader announce "by, Arclight, ARCLIGHT". */
      if (this.decorative) {
        svg.setAttribute('aria-hidden', 'true');
        svg.removeAttribute('role');
        svg.removeAttribute('aria-label');
      } else {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Arclight');
        svg.removeAttribute('aria-hidden');
      }
      applyPulseClasses(svg);
    }

    // Only observe while there is something to pause.
    if (this.animated && !this._releaseGate) {
      this._releaseGate = createVisibilityGate(this);
    } else if (!this.animated && this._releaseGate) {
      this._releaseGate();
      this._releaseGate = null;
    }
  }

  /** Sized by `--logo-size`, so callers can measure without reading the SVG. */
  static get heights() {
    return { ...HEIGHTS };
  }
}
