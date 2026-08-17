import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = resolve(root, 'src');

async function sourceFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await sourceFiles(path)));
    else if (entry.name.endsWith('.js')) files.push(path);
  }
  return files;
}

test('the reduced-motion guard lives in exactly one place', async () => {
  const files = await sourceFiles(srcDir);
  const withGuard = [];

  for (const file of files) {
    const source = await readFile(file, 'utf8');
    if (source.includes('prefers-reduced-motion')) withGuard.push(relative(root, file));
  }

  /* v1 had three copies of this rule and two were wrong — the fullscreen loader
     guarded :host while animating :host([fullscreen]), and lost the cascade. A
     cross-cutting rule needs a place, not a convention. */
  assert.deepEqual(
    withGuard,
    ['src/base-styles.js'],
    'reduced motion is handled in more than one file again',
  );
});

test('the reduced-motion guard cannot lose a specificity contest', async () => {
  const source = await readFile(resolve(srcDir, 'base-styles.js'), 'utf8');
  const block = source.slice(source.indexOf('prefers-reduced-motion'));

  for (const declaration of [
    'animation-duration: 0.01ms !important',
    'animation-iteration-count: 1 !important',
    'transition-duration: 0.01ms !important',
  ]) {
    assert.ok(block.includes(declaration), `the guard no longer sets ${declaration}`);
  }

  // The host itself animates in this package, unlike arc-ui's components.
  assert.match(block, /:host,/, 'the guard no longer covers the host element');
});

test('no element animates forever unless asked to', async () => {
  const files = await sourceFiles(resolve(srcDir, 'components'));
  files.push(resolve(srcDir, 'shared/pulse.js'));

  for (const file of files) {
    const source = await readFile(file, 'utf8');
    if (!source.includes('infinite')) continue;

    /* An infinite animation on SVG geometry repaints on the main thread for as
       long as the page is open. v1 ran one inside the attribution badge, which
       the docs site puts in the footer of every page. Opting in is what makes
       that a choice rather than a default. */
    assert.match(
      source,
      /\[animated\]/,
      `${relative(root, file)} declares an infinite animation with no [animated] opt-in`,
    );
  }
});

test('the pulse is parked when it cannot be seen', async () => {
  const source = await readFile(resolve(srcDir, 'shared/pulse.js'), 'utf8');

  assert.match(source, /animation-play-state:\s*paused/, 'the pulse no longer starts paused');
  assert.match(
    source,
    /:host\(\[animated\]\[data-visible\]\)/,
    'the pulse no longer waits for the visibility gate',
  );
});
