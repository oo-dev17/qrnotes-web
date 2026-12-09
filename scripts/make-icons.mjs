// Generates the PWA icons in public/icons from public/favicon.svg.
// Run manually after changing the favicon: node scripts/make-icons.mjs
// The artwork is placed on a full-bleed square with padding, so the same PNGs also
// work as maskable icons (Android crops them to circles or squircles).
import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const favicon = await readFile(`${root}public/favicon.svg`, 'utf8');
const artwork = favicon.match(/<path[\s\S]*?\/>/)?.[0];
if (!artwork) throw new Error('No <path> found in public/favicon.svg');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 15">
  <rect width="15" height="15" fill="#0f0f14"/>
  <g transform="translate(1.5 1.5) scale(0.8)">${artwork}</g>
</svg>`;

await mkdir(`${root}public/icons`, { recursive: true });
for (const size of [192, 512]) {
  await sharp(Buffer.from(svg), { density: 300 })
    .resize(size, size)
    .png()
    .toFile(`${root}public/icons/icon-${size}.png`);
  console.log(`wrote public/icons/icon-${size}.png`);
}
