// Draws the app icons in public/ from the logo, with Playwright's Chromium.
// Run after changing the logo: npm run icons

import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const olive = '#4F6B2C';
const cream = '#F6F3EA';
const amber = '#C8892B';

const logo = `
  <path d="M60 8 C60 8 100 50 100 76 A40 40 0 0 1 20 76 C20 50 60 8 60 8 Z" fill="${cream}"/>
  <path d="M60 102 C46 90 44 66 60 46 C76 66 74 90 60 102 Z" fill="${olive}"/>
  <path d="M60 98 L60 60" stroke="${amber}" stroke-width="3" stroke-linecap="round" fill="none"/>`;

/** The logo on olive, scaled to `scale` of the side; rounded corners or a full square. */
const icon = (scale, radius) => {
  const offset = (120 - 120 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="${radius}" fill="${olive}"/>
    <g transform="translate(${offset} ${offset}) scale(${scale})">${logo}</g>
  </svg>`;
};

const icons = [
  // "any": the same rounded square as the favicon.
  { file: 'pwa-192x192.png', size: 192, svg: icon(0.7, 30) },
  { file: 'pwa-512x512.png', size: 512, svg: icon(0.7, 30) },
  // "maskable": full bleed, logo inside the 80 % safe zone, for Android's shapes.
  { file: 'maskable-512x512.png', size: 512, svg: icon(0.56, 0) },
  // iOS rounds the corners itself.
  { file: 'apple-touch-icon.png', size: 180, svg: icon(0.66, 0) },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const { file, size, svg } of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await writeFile(`public/${file}`, await page.screenshot({ omitBackground: true }));
  console.log(`public/${file}`);
}
await browser.close();
