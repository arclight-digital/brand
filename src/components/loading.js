import { LitElement, html, css } from 'lit';
import { resetStyles } from '../base-styles.js';
import { labelStyles } from '../shared/badge-styles.js';
import { injectLabelFont } from '../assets/label-face.js';
import './logo.register.js';

/**
 * A loading state wearing the mark.
 *
 * @tag arclight-loading
 * @attr {'sm'|'md'|'lg'} size - Default `md`.
 * @attr {boolean} fullscreen - Cover the viewport behind a scrim.
 * @attr {string} label - Announced, and shown beneath the mark.
 */
export class ArclightLoading extends LitElement {
  static properties = {
    size: { type: String, reflect: true },
    fullscreen: { type: Boolean, reflect: true },
    label: { type: String },
  };

  static styles = [
    resetStyles,
    labelStyles,
    css`
      :host {
        display: flex;
        align-items: center;
        justify-content: center;
        --_logo: 48px;
        --_label: 10px;
      }

      /* v1's md and lg were byte-identical configs, so a documented size did
         nothing. Three sizes, three heights. */
      :host([size='sm']) {
        --_logo: 28px;
        --_label: 9px;
      }

      :host([size='lg']) {
        --_logo: 96px;
        --_label: 12px;
      }

      :host([fullscreen]) {
        position: fixed;
        inset: 0;
        z-index: var(--z-max, 9999);
        /* Mixed from a token rather than hardcoded rgba(15,15,26,.92), which
           made a light-theme page's loader a dark slab. */
        background: color-mix(in srgb, var(--bg-deep, #0f0f1a) 92%, transparent);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        animation: fade-in 300ms ease-out both;
      }

      @keyframes fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      .container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-md, 16px);
      }

      arclight-logo {
        --logo-size: var(--_logo);
      }

      .label {
        font-size: var(--_label);
        margin-top: 0;
      }

      /* Present to the accessibility tree, absent from layout. A live region
         needs content to announce; an aria-label only renames it. */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }
    `,
  ];

  constructor() {
    super();
    this.size = 'md';
    this.fullscreen = false;
    this.label = '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('aria-busy', 'true');
    injectLabelFont();
  }

  render() {
    /* The mark animates here and only here. It is the one place the pulse pays
       for itself — a loading indicator that does not move is a broken one. */
    return html`
      <div class="container" role="status">
        <arclight-logo animated decorative></arclight-logo>
        ${
          this.label
            ? html`<span class="label">${this.label}</span>`
            : html`<span class="sr-only">Loading</span>`
        }
      </div>
    `;
  }
}
