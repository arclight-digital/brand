import { css } from 'lit';
import { AttributionBadge } from './attribution-badge.js';

/**
 * The "Powered by Arclight" attribution badge.
 *
 * @tag arclight-powered-by
 * @attr {'sm'|'md'} size - Default `md`.
 * @attr {string} href - Link target; empty renders a non-link span.
 */
export class ArclightPoweredBy extends AttributionBadge {
  static properties = {
    ...AttributionBadge.properties,
    size: { type: String, reflect: true },
  };

  static styles = [
    ...AttributionBadge.styles,
    css`
      :host {
        --_gap: 8px;
        --_fs: 10px;
      }

      :host([size='sm']) {
        --_gap: 6px;
        --_fs: 9px;
      }
    `,
  ];

  get labelText() {
    return 'Powered by';
  }

  constructor() {
    super();
    this.size = 'md';
  }
}
