#!/usr/bin/env node

/**
 * Turns the committed SVG sources into the modules the package ships.
 *
 * Three artifacts, from two sources:
 *
 *   src/assets/svg/*.svg  →  src/assets/logo.js       Lit svg`` templates, currentColor
 *                         →  src/assets/inline.js     plain strings, currentColor
 *                         →  src/logo-geometry.js     numbers derived from the arc paths
 *   src/assets/favicon.svg → src/assets/favicon-svg.js  the favicon string, verbatim
 *
 * The colour rewrite is deliberate and one-directional: the .svg files keep
 * literal brand hex because they are also the downloadable assets, where an
 * <img> would render currentColor as black; the generated modules carry
 * currentColor because they are inlined into a document that has a theme. Both
 * forms come from the one source, so they cannot disagree. Do not "unify" them.
 *
 * The favicon is copied verbatim — no colour rewrite. Its whites are literal
 * paint on a fixed gradient tile, not a themeable mark.
 *
 * CI reruns this and fails on any diff, so every generated file is covered.
 */

import fs from 'fs';
import path from 'path';

const SVG_DIR = 'src/assets/svg';
const OUT_FILE = 'src/assets/logo.js';
const INLINE_FILE = 'src/assets/inline.js';
const GEOMETRY_FILE = 'src/logo-geometry.js';
const FAVICON_SRC = 'src/assets/favicon.svg';
const FAVICON_OUT = 'src/assets/favicon-svg.js';

if (!fs.existsSync(SVG_DIR)) {
  fs.mkdirSync(SVG_DIR, { recursive: true });
  console.log(`Created ${SVG_DIR}/ — drop your SVG files there and re-run.`);
  process.exit(0);
}

const files = fs
  .readdirSync(SVG_DIR)
  .filter((f) => f.endsWith('.svg'))
  .sort();

if (files.length === 0) {
  console.log(`No .svg files found in ${SVG_DIR}/`);
  process.exit(0);
}

/** kebab-case filename to camelCase export name: logo-sm → logoSm */
function toCamelCase(name) {
  return name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function clean(raw) {
  return raw
    .trim()
    .replace(/<\?xml[^?]*\?>\s*/g, '')
    .replace(/<!DOCTYPE[^>]*>\s*/g, '');
}

function themeable(content) {
  return content
    .replace(/#e8e8ec/gi, 'currentColor')
    .replace(/#e8e8f4/gi, 'currentColor')
    .replace(/#adadb0/gi, 'currentColor');
}

function escapeTemplate(content) {
  return content.replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

/* Ids are namespaced per asset at generate time. Two lockups on one page would
 * otherwise both define #_Radial1, and url(#_Radial1) resolves to whichever came
 * first in the document — so the second mark silently borrows the first's
 * gradient. Consumers were hand-prefixing these after pasting the markup. */
function namespaceIds(content, prefix) {
  const ids = [...content.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  let out = content;
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\sid="${escaped}"`, 'g'), ` id="${prefix}-${id}"`);
    out = out.replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${prefix}-${id})`);
    out = out.replace(new RegExp(`href="#${escaped}"`, 'g'), `href="#${prefix}-${id}"`);
  }
  return out;
}

/* The arc in every mark is two mirrored relative cubics: the join between them
 * is both the geometric apex and the midpoint by arc length. That makes the
 * crown exactly derivable, so nobody has to sample it from a live DOM node —
 * and nobody has to retype it, which is how coreR and arcStroke ended up at
 * exactly 2x their real values and stayed there for six months. */
function deriveArc(content) {
  const path2d = content.match(/d="(M[^"]+)"/);
  if (!path2d) return null;
  const d = path2d[1];

  const nums = (s) => s.match(/-?\d*\.?\d+(?:e-?\d+)?/g)?.map(Number) ?? [];
  const move = d.match(/M\s*(-?[\d.]+)\s*,?\s*(-?[\d.]+)/);
  const curves = [...d.matchAll(/c([^a-zA-Z]+)/g)].map((m) => nums(m[1]));
  if (!move || curves.length < 2 || curves[0].length < 6) return null;

  const start = { x: Number(move[1]), y: Number(move[2]) };
  const crown = { x: start.x + curves[0][4], y: start.y + curves[0][5] };
  const end = { x: crown.x + curves[1][4], y: crown.y + curves[1][5] };

  const chord = Math.abs(end.x - start.x);
  const sagitta = Math.abs(start.y - crown.y);
  // Circular segment: R = (c² + 4s²) / 8s
  const radius = sagitta ? (chord * chord + 4 * sagitta * sagitta) / (8 * sagitta) : 0;

  const strokeMatch = content.match(/stroke-width[:=]"?\s*([\d.]+)/);
  const round = (n) => Number(n.toFixed(3));

  return {
    d,
    strokeWidth: strokeMatch ? round(Number(strokeMatch[1])) : null,
    start: { x: round(start.x), y: round(start.y) },
    crown: { x: round(crown.x), y: round(crown.y) },
    end: { x: round(end.x), y: round(end.y) },
    chord: round(chord),
    sagitta: round(sagitta),
    radius: round(radius),
  };
}

/* The orb is a stack of concentric rings drawn as a mix of <circle r> and
 * <ellipse rx ry> — the small marks use one, the large ones the other. Radii
 * come back as a sorted list rather than as invented names: the count differs
 * per asset, and guessing which ring is "the halo" is how you end up asserting
 * something the artwork never agreed to. */
function deriveOrb(content) {
  const shapes = [...content.matchAll(/<(?:circle|ellipse)[^>]*>/g)].map((m) => m[0]);
  if (!shapes.length) return null;

  const attr = (tag, name) => {
    const m = tag.match(new RegExp(`\\s${name}="([\\d.]+)"`));
    return m ? Number(m[1]) : null;
  };

  const radii = shapes.map((s) => attr(s, 'r') ?? attr(s, 'rx')).filter((r) => r !== null);
  if (!radii.length) return null;

  radii.sort((a, b) => a - b);
  return {
    cx: attr(shapes[0], 'cx'),
    cy: attr(shapes[0], 'cy'),
    coreR: radii[0],
    outerR: radii[radii.length - 1],
    radii,
  };
}

// ---------- logo.js + inline.js + logo-geometry.js ----------

let litOutput = '// Generated by scripts/generate-assets.js — do not edit by hand\n';
litOutput += "import { svg } from 'lit';\n\n";

const inlineEntries = [];
const geometry = {};

for (const file of files) {
  const name = path.basename(file, '.svg');
  const exportName = toCamelCase(name);
  const source = clean(fs.readFileSync(path.join(SVG_DIR, file), 'utf8'));
  const themed = themeable(source);

  litOutput += `export const ${exportName} = svg\`${escapeTemplate(themed)}\`;\n\n`;

  inlineEntries.push([name, namespaceIds(themed, name)]);

  const viewBox = source.match(/viewBox="([^"]+)"/);
  const arc = deriveArc(source);
  const orb = deriveOrb(source);
  if (viewBox && (arc || orb)) {
    geometry[name] = {
      viewBox: viewBox[1].split(/[\s,]+/).map(Number),
      ...(arc ? { arc } : {}),
      ...(orb ? { orb } : {}),
    };
  }
}

fs.writeFileSync(OUT_FILE, litOutput);

let inlineOutput = `// Generated by scripts/generate-assets.js — do not edit by hand
//
// The same marks as logo.js, as plain strings rather than Lit templates, so a
// static site generator, an OG-image renderer or a worker can inline them
// without pulling in Lit. currentColor throughout, ids namespaced per asset.

export const inlineSvgs = {
`;
for (const [name, content] of inlineEntries) {
  inlineOutput += `  ${JSON.stringify(name)}: ${JSON.stringify(content)},\n`;
}
inlineOutput += `};

/**
 * A brand mark as inlinable markup.
 *
 * Sizing is left to CSS — width and height attributes are stripped — and the
 * mark inherits colour, which is the whole reason to inline rather than point
 * an <img> at the same file.
 *
 * @param {keyof typeof inlineSvgs} name
 * @param {{ idPrefix?: string, className?: string, title?: string }} [options]
 *   idPrefix disambiguates a mark used more than once on one page; title gives
 *   it an accessible name, and its absence marks it decorative.
 * @returns {string} SVG markup
 */
export function inlineSvg(name, { idPrefix, className, title } = {}) {
  let markup = inlineSvgs[name];
  if (!markup) throw new Error(\`Unknown brand asset: \${name}\`);

  if (idPrefix) {
    markup = markup
      .replace(/ id="/g, \` id="\${idPrefix}-\`)
      .replace(/url\\(#/g, \`url(#\${idPrefix}-\`)
      .replace(/href="#/g, \`href="#\${idPrefix}-\`);
  }

  markup = markup.replace(/\\s(?:width|height)="[^"]*"/g, '');

  const attrs = [
    className ? \` class="\${className}"\` : '',
    title ? ' role="img"' : ' aria-hidden="true"',
  ].join('');
  markup = markup.replace(/<svg/, \`<svg\${attrs}\`);

  if (title) {
    markup = markup.replace(/(<svg[^>]*>)/, \`$1<title>\${title}</title>\`);
  }

  return markup;
}
`;
fs.writeFileSync(INLINE_FILE, inlineOutput);

const geometryOutput = `// Generated by scripts/generate-assets.js — do not edit by hand
//
// Derived from the arc and circle geometry in src/assets/svg/, so the numbers
// cannot drift from the drawings. Consumers that need the mark's shape as data
// — a canvas or WebGL scene positioning itself against the logo's arc — read it
// here instead of parsing an SVG and sampling it with getPointAtLength().
//
// Keyed by asset name. Lengths are in the asset's own viewBox units.

export const logoGeometry = ${JSON.stringify(geometry, null, 2)};

/** The large round mark — the common case. */
export const logoLg = logoGeometry['logo-lg'];
`;
fs.writeFileSync(GEOMETRY_FILE, geometryOutput);

// ---------- favicon-svg.js ----------

let faviconCount = 0;
if (fs.existsSync(FAVICON_SRC)) {
  const favicon = clean(fs.readFileSync(FAVICON_SRC, 'utf8'));
  fs.writeFileSync(
    FAVICON_OUT,
    `// Generated by scripts/generate-assets.js — do not edit by hand
//
// The favicon tile, verbatim from src/assets/favicon.svg. It is hand-drawn
// artwork rather than something built from the logo constants: v1 assembled it
// programmatically and drew the core dot and arc stroke at exactly twice their
// real weight for six months, because the constants were retyped by hand.

export const faviconSvg = ${JSON.stringify(favicon)};
`,
  );
  faviconCount = 1;
}

console.log(
  `Generated ${OUT_FILE}, ${INLINE_FILE} and ${GEOMETRY_FILE} from ${files.length} SVG(s)` +
    (faviconCount ? `, plus ${FAVICON_OUT}` : ''),
);
