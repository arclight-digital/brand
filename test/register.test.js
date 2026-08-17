import { test } from 'node:test';
import assert from 'node:assert/strict';

const TAGS = [
  'arclight-logo',
  'arclight-wordmark',
  'arclight-logo-wordmark',
  'arclight-by',
  'arclight-powered-by',
  'arclight-loading',
  'arclight-favicon',
  'arclight-watermark',
];

test('the register entry point defines every element', async () => {
  await import('../src/register.js');

  for (const tag of TAGS) {
    assert.ok(customElements.get(tag), `${tag} was not defined`);
  }
});

test('every element carries its tag name', async () => {
  await import('../src/register.js');

  for (const tag of TAGS) {
    const ctor = customElements.get(tag);
    assert.equal(
      ctor[Symbol.for('tagName')],
      tag,
      `${tag} is missing the tagName symbol arc-ui's tooling reads`,
    );
  }
});

test('registering twice does not throw', async () => {
  await import('../src/register.js');
  await assert.doesNotReject(() => import('../src/components/logo.register.js'));
});
