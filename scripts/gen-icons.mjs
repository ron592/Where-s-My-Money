/**
 * Generates all PWA / app icons from an inline SVG using sharp.
 * Run: node scripts/gen-icons.mjs
 * Re-runnable; overwrites files in public/.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
await mkdir(pub, { recursive: true });

const BRAND = '#14312a'; // deep teal-green
const SOFT = '#9fc3b4';  // brand soft
const ACCENT = '#3f9d6d'; // calculated green

/**
 * Ascending cash-flow bars motif (matches the app's MiniBarChart concept).
 * `pad` is the fraction of empty margin around the art (maskable needs a safe zone).
 */
function svg({ size = 512, pad = 0, bg = BRAND, rounded = true } = {}) {
  const r = rounded ? Math.round(size * 0.22) : 0;
  const m = size * pad;               // outer margin
  const inner = size - m * 2;         // drawable area
  const x0 = m + inner * 0.2;
  const y0 = m + inner * 0.18;
  const w = inner * 0.6;
  const h = inner * 0.64;
  const gap = w * 0.12;
  const barW = (w - gap * 3) / 4;
  const heights = [0.42, 0.62, 0.82, 1.0]; // ascending
  let bars = '';
  heights.forEach((frac, i) => {
    const bh = h * frac;
    const bx = x0 + i * (barW + gap);
    const by = y0 + (h - bh);
    const fill = i === heights.length - 1 ? ACCENT : SOFT;
    bars += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(barW * 0.28).toFixed(1)}" fill="${fill}"/>`;
  });
  // baseline
  const baseY = y0 + h + inner * 0.02;
  const baseline = `<rect x="${x0.toFixed(1)}" y="${baseY.toFixed(1)}" width="${w.toFixed(1)}" height="${(inner * 0.03).toFixed(1)}" rx="${(inner * 0.015).toFixed(1)}" fill="${SOFT}" opacity="0.5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect x="0" y="0" width="${size}" height="${size}" rx="${r}" fill="${bg}"/>
    ${bars}${baseline}
  </svg>`;
}

async function png(name, opts) {
  const buf = Buffer.from(svg(opts));
  await sharp(buf).png().toFile(join(pub, name));
  console.log('  ✓', name);
}

console.log('Generating icons →', pub);
// Standard PWA icons (full-bleed rounded)
await png('pwa-192x192.png', { size: 192 });
await png('pwa-512x512.png', { size: 512 });
// Maskable (safe-zone padding, square bg so any mask crop keeps the brand)
await png('maskable-512x512.png', { size: 512, pad: 0.14, rounded: false });
// Apple touch icon (iOS ignores rounding/transparency; 180, no round)
await png('apple-touch-icon.png', { size: 180, rounded: false });
// Favicon
const { writeFile } = await import('node:fs/promises');
await writeFile(join(pub, 'favicon.svg'), svg({ size: 64 }));
console.log('  ✓ favicon.svg');
console.log('Done.');
