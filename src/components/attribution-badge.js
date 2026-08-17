import { LitElement, html, css } from 'lit';
import { resetStyles } from '../base-styles.js';
import { surfaceStyles, labelStyles } from '../shared/badge-styles.js';
import { injectLabelFont } from '../assets/label-face.js';
import './logo-wordmark.register.js';

/**
 * Shared behaviour of the attribution badges — a small uppercase label beside
 * the lockup, optionally linked.
 *
 * Not registered as an element. <arclight-by> and <arclight-powered-by> were
 * near-identical files differing in one string and one size map, and the copies
 * had already begun to drift in their glow radii.
 *
 * @cssprop [--arclight-label-font] - Substitute the label face.
 */
export class AttributionBadge extends LitElement {
  static properties = {
    href: { type: String },
  };

  static styles = [
    resetStyles,
    surfaceStyles,
    labelStyles,
    css`
      :host {
        display: inline-block;
        --_gap: 6px;
        --_fs: 10px;
      }

      .surface {
        gap: var(--_gap);
        font-size: var(--_fs);
      }
    `,
  ];

  /** The words in front of the lockup. Subclasses override. */
  get labelText() {
    return '';
  }

  constructor() {
    super();
    this.href = 'https://arclight.build';
  }

  connectedCallback() {
    super.connectedCallback();
    injectLabelFont();
  }

  render() {
    /* The nested lockup is explicitly unlinked. It defaults to linking itself,
       and the badge already wraps it in an anchor — shadow roots keep that out
       of the HTML parser's way but not out of the accessibility tree, where it
       flattened into a link inside a link. */
    const content = html`
      <span class="label">${this.labelText}</span>
      <arclight-logo-wordmark layout="inline" href=""></arclight-logo-wordmark>
    `;

    return this.href
      ? html`<a class="surface" href="${this.href}">${content}</a>`
      : html`<span class="surface">${content}</span>`;
  }
}
