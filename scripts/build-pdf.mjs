// Build cv.pdf — a single-page A4 export of the CV.
//
// The page has a compact "pdf mode" triggered by the ?pdf=1 query string
// (see the small script in index.html's <head>): it condenses spacing and
// type so everything fits one A4 page. The live site and normal browser
// printing (no ?pdf) keep the roomier, ~2-page layout.
//
// Option A — Node + Playwright (cross-platform):
//   npm i -D playwright && npx playwright install chromium
//   node scripts/build-pdf.mjs
//
// Option B — no Node, just Chrome headless (what this repo was built with):
//   chrome --headless=new --no-pdf-header-footer \
//     --print-to-pdf=cv.pdf "index.html?pdf=1"

import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const input = pathToFileURL(resolve(root, 'index.html')).href + '?pdf=1';
const output = resolve(root, 'cv.pdf');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.emulateMedia({ media: 'print', colorScheme: 'light' });
  await page.goto(input, { waitUntil: 'networkidle' });
  await page.pdf({
    path: output,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true, // honor @page { size: A4; margin }
  });
  console.log(`Wrote ${output}`);
} finally {
  await browser.close();
}
