#!/usr/bin/env node
// Renders a deterministic HTML overlay to a transparent PNG sequence.
// The page must define window.seek(t) (seconds) that sets every element for time t.
// Usage: node overlay-render.mjs --html overlay.html --out dir --w 1080 --h 1920 --fps 30 --dur 12 [--layer back] [--scale 0.5]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { try { pw = require(require.resolve('playwright', { paths: [process.cwd()] })); }
  catch { console.error('playwright not found: npm i playwright (ask the user first)'); process.exit(2); } }
const a = Object.fromEntries(process.argv.slice(2).reduce((r, v, i, arr) => (v.startsWith('--') ? [...r, [v.slice(2), arr[i + 1]?.startsWith('--') || arr[i + 1] === undefined ? '1' : arr[i + 1]]] : r), []));
const W = +(a.w || 1080), H = +(a.h || 1920), fps = +(a.fps || 30), dur = +(a.dur || 3), scale = +(a.scale || 1);
const out = resolve(a.out || 'frames'); mkdirSync(out, { recursive: true });
const url = pathToFileURL(resolve(a.html)).href + (a.layer ? `#layer=${a.layer}` : '');
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts && document.fonts.ready);
if (!(await page.evaluate(() => typeof window.seek === 'function'))) { console.error('page has no window.seek(t)'); process.exit(3); }
const n = Math.round(dur * fps);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.seek(t), i / fps);
  await page.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.png`, omitBackground: true });
  if (i % 60 === 0) process.stdout.write(`frame ${i}/${n}\n`);
}
await browser.close();
console.log(`done ${n} frames -> ${out}/f%05d.png`);
