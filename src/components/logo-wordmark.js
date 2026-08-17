import { LitElement, html, css } from 'lit';
import { resetStyles } from '../base-styles.js';
import { surfaceStyles } from '../shared/badge-styles.js';
import './logo.register.js';
import './wordmark.register.js';

const LAYOUTS = {
  inline: { logoSize: 'sm', wordmarkSize: 'sm', gap: '8px' },
  stacked: { logoSize: 'lg', wordmarkSize: 'md', gap: '12px' },
};

/**
 * The mark and the wordmark, locked up.
 *
 * @tag arclight-logo-wordmark
 * @attr {'inline'|'stacked'} layout - Default `inline`.
 * @attr {string} href - Link target; empty renders a non-link span.
 * @cssprop [--arclight-lockup-shift] - Optical nudge of the wordmark against the mark.
 */
export class ArclightLogoWordmark extends LitElement {
  static properties = {
    layout: { type: String, reflect: true },
    href: { type: String },
  };

  static styles = [
    resetStyles,
    surfaceStyles,
    css`
      /* inline-flex, not inline-block. An inline-block host sits on the text
         baseline and carries the descender gap below it, which is what
         consumers were cancelling with a hand-tuned margin-top: -3px on the
         element. The gap is the package's to remove, not theirs. */
      :host {
        display: inline-flex;
        line-height: 0;
      }

      :host([layout='stacked']) .surface {
        flex-direction: column;
      }

      /* The stacked lockup sets the wordmark a touch tighter than its own size
         would; this is the one number size="stacked" used to encode. */
      :host([layout='stacked']) arclight-wordmark {
        --arclight-wordmark-tracking: 8px;
      }

      :host(:not([layout='stacked'])) arclight-wordmark {
        margin-top: var(--arclight-lockup-shift, 0.15em);
      }
    `,
  ];

  constructor() {
    super();
    this.layout = 'inline';
    this.href = 'https://arclight.build';
  }

  render() {
    const s = LAYOUTS[this.layout] || LAYOUTS.inline;
    /* The mark is decorative here: the wordmark beside it already says
       ARCLIGHT, and two announcements of one lockup is one too many. */
    const content = html`
      <arclight-logo size="${s.logoSize}" decorative></arclight-logo>
      <arclight-wordmark size="${s.wordmarkSize}"></arclight-wordmark>
    `;

    return this.href
      ? html`<a class="surface" href="${this.href}" style="gap: ${s.gap};">${content}</a>`
      : html`<span class="surface" style="gap: ${s.gap};">${content}</span>`;
  }
}
