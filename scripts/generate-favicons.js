#!/usr/bin/env node

/**
 * Rasterizes the favicon tile to the PNG sizes browsers and app launchers ask
 * for, and copies the SVG beside them.
 *
 * The artwork is src/assets/favicon.svg and this script only resizes it. v1
 * assembled the tile programmatically from hand-copied logo constants, and two
 * of those constants — the core dot's radius and the arc's stroke width — were
 * exactly double their real values for six months. Every icon it produced drew
 * a heavier mark than the logo it was mirroring, in a file nobody re-reads.
 *
 * The `--dark`, `--bg` and `--fg` flags are gone with it: they fed custom
 * properties the SVG declared and never read.
 *
 * Usage: pnpm favicons [--out <dir>]
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { faviconSvg } from '../src/assets/favicon-svg.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
function opt(name) {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && i + 1 < args.length ? args[i + 1] : '';
}

const outDir = resolve(opt('out') || resolve(__dirname, '..', 'favicons'));

const SIZES = [
  { size: 16, name: 'favicon-16x16.png' },
  { size: 32, name: 'favicon-32x32.png' },
  { size: 48, name: 'favicon-48x48.png' },
  { size: 180, name: 'apple-touch-icon.png' },
  { size: 192, name: 'android-chrome-192x192.png' },
  { size: 512, name: 'android-chrome-512x512.png' },
];

/* The tile's viewBox is 1600 units square. Rasterize once at that size and
 * resample down, rather than re-rendering per size — v1 computed a density of
 * `Math.round(72 * (size / 1600) * 10) || 72`, which is 0 for every size below
 * 107 and so fell through to 72 every single time. The arithmetic looked
 * deliberate and did nothing. */
const NATIVE = 1600;

await mkdir(outDir, { recursive: true });
await writeFile(resolve(outDir, 'favicon.svg'), `${faviconSvg}\n`);

const master = await sharp(Buffer.from(faviconSvg), { density: 384 })
  .resize(NATIVE, NATIVE)
  .png()
  .toBuffer();

for (const { size, name } of SIZES) {
  await sharp(master)
    .resize(size, size, { fit: 'cover' })
    // The tile is a smooth gradient field, which palettes badly and deflates
    // well; max compression is worth the second it costs at build time.
    .png({ compressionLevel: 9, effort: 10 })
    .toFile(resolve(outDir, name));
  console.log(`  ${name} (${size}x${size})`);
}

console.log(`\nFavicons written to ${outDir}`);
