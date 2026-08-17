import { test } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Its own file on purpose: custom element registration is global and permanent,
 * so this assertion is only meaningful in a process that has not imported a
 * register module. node --test gives each file its own process.
 */
test('the barrel defines no elements', async () => {
  await import('../src/index.js');

  assert.equal(
    customElements.get('arclight-by'),
    undefined,
    'importing the barrel registered an element — the whole point of v2 is that it does not',
  );
});

test('the barrel still exports the classes and the data', async () => {
  const brand = await import('../src/index.js');

  for (const name of [
    'ArclightLogo',
    'ArclightWordmark',
    'ArclightLogoWordmark',
    'ArclightBy',
    'ArclightPoweredBy',
    'ArclightLoading',
    'ArclightFavicon',
    'ArclightWatermark',
  ]) {
    assert.equal(typeof brand[name], 'function', `${name} is missing from the barrel`);
  }

  for (const name of ['brandColors', 'brandAssets', 'brandFonts', 'logoGeometry', 'inlineSvgs']) {
    assert.ok(brand[name], `${name} is missing from the barrel`);
  }
});
