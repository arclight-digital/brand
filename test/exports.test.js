import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function manifest() {
  return JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
}

test('every export subpath points at a file that exists', async () => {
  const { exports: map } = await manifest();

  for (const [subpath, target] of Object.entries(map)) {
    if (subpath.includes('*')) continue; // wildcards are checked by the entries beside them
    await assert.doesNotReject(
      () => access(resolve(root, target)),
      `${subpath} points at ${target}, which does not exist`,
    );
  }
});

test('every JS export subpath imports without a DOM', async () => {
  const { exports: map } = await manifest();

  for (const [subpath, target] of Object.entries(map)) {
    if (!target.endsWith('.js')) continue;

    /* Bare Node has no window and no document. This is the SSR gate the package
       never had: v1 reached for document at module scope in places and got away
       with it only because Lit's SSR path happens not to call
       connectedCallback. */
    await assert.doesNotReject(
      () => import(resolve(root, target)),
      `${subpath} throws when imported without a DOM`,
    );
  }
});

test('the pure entry points stay free of side effects', async () => {
  const { sideEffects } = await manifest();

  assert.ok(Array.isArray(sideEffects), 'sideEffects is not an allowlist — bundlers cannot prune');
  assert.deepEqual(sideEffects, ['./src/**/*.register.js', './src/register.js']);

  // The modules a bundler is told are pure must not define elements.
  for (const path of [
    'src/index.js',
    'src/brand-palette.js',
    'src/brand-kit.js',
    'src/logo-geometry.js',
    'src/assets/inline.js',
    'src/install-favicon.js',
  ]) {
    const source = await readFile(resolve(root, path), 'utf8');
    assert.ok(
      !source.includes('customElements.define'),
      `${path} is declared pure but defines an element`,
    );
  }
});

test('the package ships what its exports promise', async () => {
  const { files } = await manifest();
  assert.deepEqual(files, ['src/', 'favicons/'], 'favicons/ must ship — consumers link them');
});
