import { LitElement } from 'lit';
import { installFavicon, ensureFavicon } from '../install-favicon.js';

/**
 * Installs the Arclight favicon, declaratively.
 *
 * Renders nothing — it is markup's handle on installFavicon(). v1's `dark`, `bg`
 * and `fg` props are gone: the SVG they claimed to recolour declared --bg/--fg
 * custom properties that none of its shapes ever read, so all three were inert
 * and the advertised light-mode adaptation never once happened.
 *
 * @tag arclight-favicon
 * @attr {string} svg - Custom SVG markup; omit for the brand tile.
 */
export class ArclightFavicon extends LitElement {
  static properties = {
    svg: { type: String },
  };

  constructor() {
    super();
    this.svg = '';
    this._remove = null;
  }

  /* No shadow root: nothing renders, and a shadow-rooted element is still an
     inline box that contributes a phantom gap to a flex container. */
  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.hidden = true;
    this._install();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    /* Removes only the link this instance owns. v1 queried
       `link[rel=icon][data-arclight]` globally, so a second instance could
       delete the first's link — and any DOM move flashed the tab back to the
       browser default on the way through. */
    this._remove?.();
    this._remove = null;
  }

  updated(changed) {
    if (changed.has('svg')) this._install();
    else ensureFavicon();
  }

  _install() {
    this._remove?.();
    this._remove = installFavicon(this.svg ? { svg: this.svg } : undefined);
  }

  render() {
    return null;
  }
}
