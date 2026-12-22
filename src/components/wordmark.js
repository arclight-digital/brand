import { LitElement, html, css } from 'lit';
import { resetStyles } from '../base-styles.js';
import { injectWordmarkFont } from '../assets/wordmark-face.js';

/**
 * The ARCLIGHT wordmark, as live text.
 *
 * @tag arclight-wordmark
 * @attr {'sm'|'md'|'lg'} size - Default `sm`.
 * @cssprop [--arclight-wordmark-tracking] - Overrides the tracking `size` sets.
 */
export class ArclightWordmark extends LitElement {
  static properties = {
    size: { type: String, reflect: true },
  };

  static styles = [
    resetStyles,
    css`
      /* Sizes are CSS, not inline styles written from render(). v1's "stacked"
         size lived here too — it was a layout wearing a size's clothes, and it
         differed from "md" by 1px of tracking, which the lockup now sets through
         --arclight-wordmark-tracking. */
      :host {
        display: inline-block;
        line-height: 1;
        --_fs: 15px;
        --_ls: 6px;
      }

      :host([size='md']) {
        --_fs: 18px;
        --_ls: 9px;
      }

      :host([size='lg']) {
        --_fs: 24px;
        --_ls: 12px;
      }

      .wordmark {
        font-family: var(
          --arclight-wordmark-font,
          'Isophase Sans',
          'Arclight Wordmark',
          system-ui,
          sans-serif
        );
        font-size: var(--_fs);
        font-weight: 500;
        letter-spacing: var(--arclight-wordmark-tracking, var(--_ls));
        text-transform: uppercase;
        color: var(--text-primary, #e8e8ec);
        white-space: nowrap;
        user-select: none;
        /* Tracking is applied after the last letter too; pull it back so the
           mark ends at the R rather than a letter-space past it. */
        margin-right: calc(-1 * var(--arclight-wordmark-tracking, var(--_ls)));
      }
    `,
  ];

  constructor() {
    super();
    this.size = 'sm';
  }

  connectedCallback() {
    super.connectedCallback();
    injectWordmarkFont();
  }

  render() {
    return html`<span class="wordmark">ARCLIGHT</span>`;
  }
}
