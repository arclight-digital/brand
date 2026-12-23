import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('embedded fonts are real WOFF2 and stay small', async () => {
  const faces = [
    ['../src/assets/label-font.js', 'isophaseMonoSubsetBase64'],
    ['../src/assets/wordmark-font.js', 'isophaseSansSubsetBase64'],
  ];

  for (const [path, exportName] of faces) {
    const module = await import(path);
    const bytes = Buffer.from(module[exportName], 'base64');

    assert.equal(bytes.subarray(0, 4).toString(), 'wOF2', `${path} is not a WOFF2`);
    // A brand package embeds type only while it is nearly free. If a subset
    // outgrows this, it wants loading, not embedding.
    assert.ok(bytes.length < 8192, `${path} is ${bytes.length} bytes — too large to embed`);
  }
});

test('the label subset covers every string the badges render', async () => {
  const { SUBSET_CHARS } = await import('../src/assets/label-font.js');
  const covered = new Set(SUBSET_CHARS);

  // The labels are text-transform: uppercase, so uppercase is what gets drawn.
  for (const label of ['by', 'Powered by', 'Loading']) {
    for (const char of label.toUpperCase()) {
      assert.ok(
        covered.has(char),
        `the label subset cannot draw ${JSON.stringify(char)} from ${JSON.stringify(label)} — ` +
          'it would silently fall back to another face mid-word',
      );
    }
  }
});

test('the favicon module round-trips its source artwork', async () => {
  const { faviconSvg } = await import('../src/assets/favicon-svg.js');
  const source = await readFile(resolve(root, 'src/assets/favicon.svg'), 'utf8');

  assert.equal(faviconSvg, source.trim(), 'run `pnpm generate` — favicon-svg.js has drifted');
  assert.match(faviconSvg, /viewBox="0 0 1600 1600"/);
});

test('the rasterized favicons match the current artwork', async () => {
  const { faviconSvg } = await import('../src/assets/favicon-svg.js');
  const shipped = await readFile(resolve(root, 'favicons/favicon.svg'), 'utf8');

  assert.equal(shipped.trim(), faviconSvg, 'run `pnpm favicons` — the icon set is stale');

  const files = await readdir(resolve(root, 'favicons'));
  for (const name of [
    'favicon.svg',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'favicon-48x48.png',
    'apple-touch-icon.png',
    'android-chrome-192x192.png',
    'android-chrome-512x512.png',
  ]) {
    assert.ok(files.includes(name), `favicons/${name} is missing`);
  }
});

test('the favicon draws the mark at the logo geometry, not a multiple of it', async () => {
  const { faviconSvg } = await import('../src/assets/favicon-svg.js');
  const { logoGeometry } = await import('../src/logo-geometry.js');

  const core = Number(faviconSvg.match(/<circle[^>]*r="([\d.]+)"[^>]*fill="#ffffff"/)?.[1]);
  assert.ok(core, 'could not find the favicon core dot');

  /* This is the assertion v1 needed. Its favicon was assembled from constants
     retyped out of logo-sq-sm.svg, and the core radius and arc stroke were
     entered at exactly twice their real values — so every icon it produced was
     visibly heavier than the logo, for six months, in a file nobody re-reads. */
  assert.equal(
    core,
    logoGeometry['logo-sq-sm'].orb.coreR,
    'the favicon core dot no longer matches the square mark it is drawn from',
  );
});

test('logo geometry is derivable from the artwork it claims to describe', async () => {
  const { logoGeometry } = await import('../src/logo-geometry.js');

  for (const [name, entry] of Object.entries(logoGeometry)) {
    if (!entry.arc) continue;
    const { d, start, crown, end, chord, sagitta, radius } = entry.arc;

    // Re-derive independently of the generator: two mirrored relative cubics,
    // so the join between them is the apex.
    const move = d.match(/M\s*(-?[\d.]+)\s*,?\s*(-?[\d.]+)/);
    const curves = [...d.matchAll(/c([^a-zA-Z]+)/g)].map((m) =>
      m[1].match(/-?\d*\.?\d+/g).map(Number),
    );

    const sx = Number(move[1]);
    const sy = Number(move[2]);
    const cx = sx + curves[0][4];
    const cy = sy + curves[0][5];
    const ex = cx + curves[1][4];
    const ey = cy + curves[1][5];

    const near = (a, b, label) =>
      assert.ok(Math.abs(a - b) < 0.01, `${name}: ${label} is ${a}, derived ${b}`);

    near(start.x, sx, 'start.x');
    near(start.y, sy, 'start.y');
    near(crown.x, cx, 'crown.x');
    near(crown.y, cy, 'crown.y');
    near(end.x, ex, 'end.x');
    near(end.y, ey, 'end.y');
    near(chord, Math.abs(ex - sx), 'chord');
    near(sagitta, Math.abs(sy - cy), 'sagitta');
    near(radius, (chord * chord + 4 * sagitta * sagitta) / (8 * sagitta), 'radius');
  }
});

test('inline marks are themeable and self-contained', async () => {
  const { inlineSvgs, inlineSvg } = await import('../src/assets/inline.js');

  for (const [name, markup] of Object.entries(inlineSvgs)) {
    assert.match(markup, /currentColor/, `${name} has no themeable colour`);
    for (const literal of ['#e8e8ec', '#e8e8f4', '#adadb0']) {
      assert.ok(!markup.includes(literal), `${name} still carries the literal ${literal}`);
    }

    // Every url(#id) must resolve inside its own markup, or it silently borrows
    // whatever element defined that id first in the document.
    const ids = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, reference] of markup.matchAll(/url\(#([^)]+)\)/g)) {
      assert.ok(ids.has(reference), `${name} references #${reference}, which it does not define`);
    }
  }

  const prefixed = inlineSvg('logo-wordmark-inline', { idPrefix: 'ab', title: 'Arclight' });
  const prefixedIds = new Set([...prefixed.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  assert.ok(prefixedIds.size > 0, 'the lockup defines no ids to prefix');
  for (const id of prefixedIds) {
    assert.ok(id.startsWith('ab-'), `id ${id} escaped the prefix`);
  }
  for (const [, reference] of prefixed.matchAll(/url\(#([^)]+)\)/g)) {
    assert.ok(prefixedIds.has(reference), `prefixed markup references #${reference}`);
  }
  assert.match(prefixed, /<title>Arclight<\/title>/);
  assert.ok(!/\swidth="/.test(prefixed), 'inline markup should be sized by CSS');

  assert.match(inlineSvg('logo-sm'), /aria-hidden="true"/, 'an untitled mark is decorative');
});

test('the palette applies and removes cleanly', async () => {
  const { applyBrandColors, brandColors } = await import('../src/brand-palette.js');

  const properties = new Map();
  const fake = {
    style: {
      setProperty: (name, value) => properties.set(name, value),
      removeProperty: (name) => properties.delete(name),
    },
  };

  const remove = applyBrandColors(fake);
  assert.equal(properties.get('--arclight-primary'), brandColors.primary);
  assert.equal(properties.get('--arclight-primary-rgb'), brandColors.primaryRgb);

  // Re-applying has to work. v1 remembered what it had injected in a module
  // Set, so once a soft navigation cleared the root style attribute the
  // properties never came back.
  remove();
  assert.equal(properties.size, 0);
  applyBrandColors(fake);
  assert.equal(properties.get('--arclight-primary'), brandColors.primary);
});
