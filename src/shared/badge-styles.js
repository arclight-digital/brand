import { css } from 'lit';

/**
 * The interactive surface shared by the lockup and the two attribution badges.
 *
 * v1 carried three copies of the same transition-and-hover pair, and three
 * copies of the same undocumented `margin-top: 0.15em`. They had begun to
 * diverge in the glow radii, which is how a house style stops being one.
 *
 * The glow is a drop-shadow, and has to be. It was briefly a pseudo-element
 * transitioning opacity — cheaper, because filter transitions re-rasterise the
 * whole lockup on the main thread every frame — but a rectangle cannot glow like
 * a mark does. drop-shadow follows the alpha of what it is given, so the light
 * comes off the arc and the letterforms; a gradient box behind them just lights a
 * box. On a stacked lockup that is most of the element, and it looked like one.
 * The repaint is bounded by a hover on a small badge, which is a price worth
 * paying for the brand reading correctly. The infinite animations were the real
 * cost, and those are gone.
 *
 * `:focus-visible` is paired with `:hover` throughout. v1 had no keyboard
 * affordance at all beyond the UA outline, on an element whose entire job is
 * being a link.
 */
export const surfaceStyles = css`
  .surface {
    position: relative;
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    user-select: none;
    text-decoration: none;
    color: inherit;
    border-radius: 6px;
    transition:
      transform 240ms var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1)),
      filter 240ms var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1));
  }

  a.surface:is(:hover, :focus-visible) {
    transform: translateY(-1px);
    filter: drop-shadow(0 0 8px rgba(var(--accent-primary-rgb, 77, 126, 247), 0.3))
      drop-shadow(0 0 20px rgba(var(--accent-secondary-rgb, 168, 85, 247), 0.12));
  }

  a.surface:focus-visible {
    outline: none;
    box-shadow: var(
      --interactive-focus,
      0 0 0 3px rgba(var(--accent-primary-rgb, 77, 126, 247), 0.35)
    );
  }
`;

/**
 * The small uppercase label that sits beside the mark.
 *
 * The face is Tomorrow — the house label role, which arc-ui's token tree moved
 * to after Tektur and then Azeret Mono. Real 'Tomorrow' leads the stack so a
 * page already loading the house face draws from the full cut and the embedded
 * subset is never rasterised; 'Arclight Label' is the embedded fallback for a
 * page that loads nothing.
 *
 * The rest of the stack is proportional on purpose. v1 fell back from a
 * monospace to `ui-monospace, monospace`, and arc-ui's own token comment names
 * the trap: falling back from a proportional face to a monospace changes the
 * width of every label on the page.
 *
 * Weight 600 is the house label weight, and it is spelled rather than inherited
 * because Tomorrow ships 400 and 600 only — v1's `font-weight: 500` had no cut
 * to land on and quietly rendered 400.
 */
export const labelStyles = css`
  .label {
    font-family: var(
      --arclight-label-font,
      'Tomorrow',
      'Arclight Label',
      system-ui,
      -apple-system,
      'Segoe UI',
      sans-serif
    );
    font-weight: 600;
    text-transform: uppercase;
    /* --label-spacing-inline in arc-ui's tree. Tomorrow is set tight, so small
       caps need the tracking back; 1px was the Azeret-era value. */
    letter-spacing: var(--label-spacing-inline, 0.75px);
    color: var(--text-ghost, #6b6b80);
    /* Optical, not metric: the cap-height of a small uppercase label sits above
       the optical centre of the mark beside it. Nudging the text down centres
       the pair by eye. Spelled once here rather than three times by hand. */
    margin-top: var(--arclight-label-shift, 0.15em);
  }
`;
