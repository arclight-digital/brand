import { css } from 'lit';

/**
 * The styles every brand element adopts: a box-sizing reset, the opacity
 * transition that lets an element fade in rather than pop, and one
 * reduced-motion rule.
 *
 * It replaces `shared-styles.js`, whose docblock claimed to "re-export
 * tokenStyles from the main arc-ui package" and did nothing of the kind — it
 * imported `css` from lit and hand-declared six design tokens. The name went
 * with it: `tokenStyles` describes what this no longer does.
 *
 * **This layer declares no design tokens, deliberately.** A token declared on
 * :host beats the same token inherited from :root, so the old block pinned
 * --space-md at 16px inside every brand shadow root and a consumer page set to
 * [data-density="compact"] could not reach in. Four of the six tokens it pinned
 * were read by nothing at all. Components now spell inherited values as
 * `var(--space-md, 16px)` at the point of use: the fallback keeps the promise
 * that these render correctly with no base.css present, while an inherited
 * value still wins when there is one.
 *
 * That is a deliberate divergence from arc-ui, which does pin tokens on :host
 * and re-opens them with a `:where(...)` list in base.css. Brand takes the
 * cheaper branch of the same argument, so no `arclight-*` tag needs adding to
 * that list — and adding one would do nothing.
 */
export const resetStyles = css`
  *,
  *::before,
  *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  :host {
    transition: opacity var(--transition-fast, 150ms ease);
  }

  /* Reduced motion, once, for every element that adopts these styles.
   *
   * v1 had three hand-rolled copies of this and two of them were wrong. The
   * fullscreen loader's was the instructive one: it animated :host([fullscreen])
   * at specificity (0,2,0) and guarded :host at (0,1,0), so the guard lost the
   * cascade and a reduced-motion visitor got the animation anyway. !important
   * makes that class of mistake unrepresentable rather than merely fixed.
   *
   * :host is in the selector list because brand animates hosts — arc-ui's
   * otherwise-identical block omits it, since no arc component does.
   *
   * 0.01ms rather than "animation: none", matching arc-ui and for its reason: an
   * element that tears down on animationend would wait forever for an event a
   * canceled animation never fires. */
  @media (prefers-reduced-motion: reduce) {
    :host,
    :host *,
    :host *::before,
    :host *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
