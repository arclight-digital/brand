import { css } from 'lit';

/**
 * The breathing rings behind the logo mark.
 *
 * This lived character-for-character in both logo.js and watermark.js, and the
 * two copies had already drifted — the watermark's was gated on [animated] and
 * the logo's was not. One copy now, and the watermark renders a real
 * <arclight-logo> instead of restating it.
 *
 * Play state is attribute-driven so shared/visibility.js can park the animation
 * off screen without teardown: pausing keeps phase, so scrolling a mark back
 * into view resumes the breath rather than restarting it.
 */
export const pulseStyles = css`
  @keyframes pulse-expand {
    0%,
    100% {
      transform: scale(1);
      opacity: 0.7;
    }
    50% {
      transform: scale(1.15);
      opacity: 1;
    }
  }

  @keyframes pulse-contract {
    0%,
    100% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(0.92);
      opacity: 0.5;
    }
  }

  .pulse-out,
  .pulse-in {
    transform-box: fill-box;
    transform-origin: center;
    animation-duration: 4s;
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;
    animation-play-state: paused;
  }

  .pulse-out {
    animation-name: pulse-expand;
  }

  .pulse-in {
    animation-name: pulse-contract;
  }

  :host([animated][data-visible]) .pulse-out,
  :host([animated][data-visible]) .pulse-in {
    animation-play-state: running;
  }
`;

/* Which ring does what, by position inside #Circles:
 *   0  solid dot        — the mark itself, never moves
 *   1  7% opacity ring  — expands
 *   2  large gradient   — contracts, so the two read as counter-motion
 *   3  medium gradient  — expands
 * The negative delays spread the three across the cycle; they are offsets into
 * a running animation, not waits. */
const RINGS = [
  { index: 1, className: 'pulse-out', delay: '0s' },
  { index: 2, className: 'pulse-in', delay: '-1s' },
  { index: 3, className: 'pulse-out', delay: '-2s' },
];

/**
 * Tag the rings inside a rendered logo SVG so pulseStyles can reach them.
 *
 * @param {SVGElement|null} svg
 */
export function applyPulseClasses(svg) {
  const circles = svg?.querySelector('#Circles');
  if (!circles) return;

  const children = [...circles.children];
  for (const { index, className, delay } of RINGS) {
    const ring = children[index];
    if (!ring) continue;
    ring.classList.add(className);
    ring.style.animationDelay = delay;
  }
}
