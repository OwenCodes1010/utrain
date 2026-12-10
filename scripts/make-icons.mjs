// Renders public/icons/icon.svg into the PNG sizes the manifest and iOS need.
// Usage: node scripts/make-icons.mjs
import { readFileSync } from 'node:fs';
import { launch } from './browser.mjs';

const svg = readFileSync('public/icons/icon.svg', 'utf8');
const browser = await launch();
for (const [file, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180], ['icon-1024.png', 1024]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<html><body style="margin:0;background:#09090b">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: `public/icons/${file}`, omitBackground: false });
  await page.close();
  console.log('wrote', file);
}
await browser.close();
