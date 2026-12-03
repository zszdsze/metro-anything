#!/usr/bin/env node
// Render every examples/*.metro to SVG and (when a browser is available) PNG.
//   node scripts/build-examples.mjs          render everything
//   node scripts/build-examples.mjs --check  only lint; exit 1 on any error or warning (used in CI)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from '../skills/metro/scripts/metro-core.mjs';
import { findBrowser, svgToPng } from '../skills/metro/scripts/png.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dir = path.join(root, 'examples');
const checkOnly = process.argv.includes('--check');
const browser = checkOnly ? null : findBrowser();
let failed = 0;

for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.metro')).sort()) {
  const res = compile(fs.readFileSync(path.join(dir, f), 'utf8'));
  const bad = res.diagnostics.filter((d) => d.level !== 'info');
  for (const d of bad) console.error(`${f}:${d.line ?? ''} ${d.level} ${d.message}`);
  if (bad.length) { failed++; continue; }
  if (checkOnly) { console.log(`ok   ${f}`); continue; }
  const base = path.join(dir, f.replace(/\.metro$/, ''));
  fs.writeFileSync(`${base}.svg`, res.svg);
  if (browser) svgToPng(res.svg, res.scene.W, res.scene.H, `${base}.png`, 2);
  console.log(`built ${f} → ${path.basename(base)}.svg${browser ? ' + .png' : ''} (${res.scene.W}×${res.scene.H})`);
}
if (failed) { console.error(`${failed} example(s) have problems`); process.exit(1); }
