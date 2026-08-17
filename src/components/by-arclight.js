import { AttributionBadge } from './attribution-badge.js';

/**
 * The "by Arclight" attribution badge.
 *
 * @tag arclight-by
 * @attr {string} href - Link target; empty renders a non-link span.
 */
export class ArclightBy extends AttributionBadge {
  get labelText() {
    return 'by';
  }
}
