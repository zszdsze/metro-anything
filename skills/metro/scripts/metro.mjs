#!/usr/bin/env node
// metro-anything CLI: render, check and export `.metro` subway maps.
// Zero dependencies. Node 18+. MIT License.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { compile, renderHTML, THEMES, VERSION } from './metro-core.mjs';
import { TEMPLATES } from './templates.mjs';
import { svgToPng } from './png.mjs';

const HELP = `metro-anything ${VERSION}: turn anything into a subway map

Usage
  metro render <map.metro> [-o out.svg|out.html|out.png] [--theme NAME] [--png] [--scale N] [--debug] [--open]
  metro check  <map.metro> [--json] [--strict]
  metro png    <map.metro> [-o out.png] [--scale N] [--theme NAME] [--crop x1,y1,x2,y2]
  metro new    <${Object.keys(TEMPLATES.en).join('|')}> [--lang zh] [-o map.metro]
  metro themes

Options
  -o, --out FILE   Output file. The extension picks the format (.svg, .html, .png).
                   Without -o, render writes <name>.svg and <name>.html next to the input.
  --theme NAME     ${Object.keys(THEMES).join(', ')} (overrides "theme:" in the file)
  --png            Also write <name>.png (needs a local Chrome, Edge, Brave or Chromium)
  --scale N        PNG pixel ratio, default 2
  --debug          Draw the coordinate grid under the map (handy while laying out)
  --crop X1,Y1,X2,Y2  Only draw this part of the map, in grid units (SVG and PNG), to check
                   a busy area up close: metro png map.metro --crop 10,0,18,6 -o hub.png
  --open           Open the HTML in your browser when done
  --json           Machine-readable output for check
  --strict         check exits with code 1 on warnings too

Use "-" as the file name to read from stdin. Set METRO_CHROME to choose the browser for PNG export.
Docs: https://github.com/zszdsze/metro-anything`;

/* ---------------------------------------------------------------- args --- */

function parseArgs(argv) {
  const a = { _: [], scale: 2 };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    const next = () => { if (i + 1 >= argv.length) fail(`${t} needs a value`); return argv[++i]; };
    if (t === '-o' || t === '--out') a.out = next();
    else if (t === '--theme') a.theme = next();
    else if (t === '--scale') a.scale = Number(next());
    else if (t === '--lang') a.lang = next();
    else if (t === '--png') a.png = true;
    else if (t === '--debug') a.debug = true;
    else if (t === '--crop') a.crop = next();
    else if (t === '--open') a.open = true;
    else if (t === '--json') a.json = true;
    else if (t === '--strict') a.strict = true;
    else if (t === '--no-credit') a.credit = false;
    else if (t === '-h' || t === '--help') a.help = true;
    else if (t === '-v' || t === '--version') a.version = true;
    else if (t.startsWith('--') && t.includes('=')) { const [k, v] = t.slice(2).split(/=(.*)/s); a[k] = k === 'scale' ? Number(v) : v; }
    else a._.push(t);
  }
  if (!Number.isFinite(a.scale) || a.scale <= 0 || a.scale > 6) a.scale = 2;
  return a;
}

function fail(msg, code = 2) {
  process.stderr.write(`metro: ${msg}\n`);
  process.exit(code);
}

function readSource(file) {
  if (!file) fail('missing input file. Try: metro render map.metro');
  if (file === '-') return fs.readFileSync(0, 'utf8');
  if (!fs.existsSync(file)) fail(`no such file: ${file}`);
  return fs.readFileSync(file, 'utf8');
}

/* --------------------------------------------------------- diagnostics --- */

const TAG = { error: 'error', warn: 'warn ', info: 'note ' };

function printDiagnostics(file, diagnostics, stream = process.stderr) {
  for (const d of diagnostics) {
    const where = d.line ? `${file === '-' ? 'stdin' : path.basename(file)}:${d.line} ` : '';
    stream.write(`${TAG[d.level]} ${where}${d.message} [${d.code}]\n`);
  }
}

function summary(diagnostics) {
  const n = (lvl) => diagnostics.filter((d) => d.level === lvl).length;
  return `${n('error')} error(s), ${n('warn')} warning(s), ${n('info')} note(s)`;
}

function openFile(file) {
  const cmd = process.platform === 'darwin' ? ['open', [file]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', file]] : ['xdg-open', [file]];
  spawnSync(cmd[0], cmd[1], { stdio: 'ignore', detached: true });
}

/* ------------------------------------------------------------ commands --- */

function cmdRender(a, forcePng = false) {
  const file = a._[1];
  const src = readSource(file);
  const res = compile(src, { theme: a.theme, debug: a.debug, credit: a.credit });
  printDiagnostics(file, res.diagnostics);
  if (!res.ok) {
    process.stderr.write(`metro: not rendered, fix the error(s) above first (${summary(res.diagnostics)}).\n`);
    process.exit(1);
  }
  const base = file && file !== '-' ? file.replace(/\.(metro|md|txt)$/i, '') : 'metro-map';
  const outputs = [];
  let svg = res.svg, W = res.scene.W, H = res.scene.H;
  if (a.crop) ({ svg, W, H } = cropSvg(res, a.crop));
  const want = [];
  if (a.out) want.push(a.out);
  else if (forcePng) want.push(`${base}.png`);
  else want.push(`${base}.svg`, `${base}.html`);
  if (a.png && !want.some((f) => /\.png$/i.test(f))) want.push(a.out ? a.out.replace(/\.(svg|html?)$/i, '') + '.png' : `${base}.png`);

  for (const out of want) {
    const ext = path.extname(out).toLowerCase();
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    if (ext === '.svg') fs.writeFileSync(out, svg);
    else if (ext === '.html' || ext === '.htm') fs.writeFileSync(out, renderHTML(res.scene, res.svg));
    else if (ext === '.png') {
      try { svgToPng(svg, W, H, out, a.scale); }
      catch (e) { process.stderr.write(`metro: ${e.message}\n`); process.exitCode = 1; continue; }
    } else fail(`unknown output format "${ext}". Use .svg, .html or .png.`);
    outputs.push(out);
  }
  const { stats } = res;
  process.stdout.write(`${outputs.map((o) => `wrote ${o}`).join('\n')}\n`);
  const pngNote = outputs.some((o) => /\.png$/i.test(o)) ? ` (PNG at ${a.scale}×: ${Math.round(W * a.scale)}×${Math.round(H * a.scale)}px${a.crop ? `, cropped to grid ${a.crop}` : ''})` : '';
  process.stdout.write(`${stats.lines} lines, ${stats.stations} stations, ${stats.interchanges} interchanges, map ${stats.size.width}×${stats.size.height}px${pngNote} · ${summary(res.diagnostics)}\n`);
  if (a.open) { const html = outputs.find((o) => /\.html?$/i.test(o)) || outputs[0]; if (html) openFile(path.resolve(html)); }
}

// Keep only a window of the map, given in grid units ("x1,y1,x2,y2"), with half a unit of margin.
function cropSvg(res, spec) {
  const n = String(spec).split(/[\s,]+/).map(Number);
  if (n.length !== 4 || n.some((v) => !Number.isFinite(v)) || n[2] <= n[0] || n[3] <= n[1]) fail(`--crop needs four numbers x1,y1,x2,y2 with x2 > x1 and y2 > y1, in grid units (got "${spec}")`);
  const { G, tx, ty } = res.scene;
  const x = Math.round(tx + (n[0] - 0.5) * G), y = Math.round(ty + (n[1] - 0.5) * G);
  const W = Math.round((n[2] - n[0] + 1) * G), H = Math.round((n[3] - n[1] + 1) * G);
  const svg = res.svg.replace(/^<svg([^>]*?) viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `<svg$1 viewBox="${x} ${y} ${W} ${H}" width="${W}" height="${H}"`);
  return { svg, W, H };
}

function cmdCheck(a) {
  const file = a._[1];
  const res = compile(readSource(file), { theme: a.theme });
  if (a.json) {
    process.stdout.write(`${JSON.stringify({ ok: res.ok, diagnostics: res.diagnostics, stats: res.stats }, null, 2)}\n`);
  } else {
    printDiagnostics(file, res.diagnostics, process.stdout);
    const s = res.stats;
    process.stdout.write(`${res.ok ? 'ok' : 'failed'} · ${summary(res.diagnostics)} · ${s.lines} lines, ${s.stations} stations, ${s.interchanges} interchanges, ${s.crossings} crossing(s)`
      + `${s.grid ? `, grid x ${s.grid.x[0]}…${s.grid.x[1]} y ${s.grid.y[0]}…${s.grid.y[1]}` : ''}\n`);
  }
  const warned = res.diagnostics.some((d) => d.level === 'warn');
  if (!res.ok || (a.strict && warned)) process.exit(1);
}

function cmdNew(a) {
  const kind = a._[1] || 'roadmap';
  const lang = (a.lang || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  const t = TEMPLATES[lang][kind];
  if (!t) fail(`unknown template "${kind}". Choose one of: ${Object.keys(TEMPLATES.en).join(', ')}`);
  if (a.out) { fs.writeFileSync(a.out, t); process.stdout.write(`wrote ${a.out}\n`); }
  else process.stdout.write(t);
}

function cmdThemes() {
  for (const [id, t] of Object.entries(THEMES)) process.stdout.write(`${id.padEnd(8)} ${t.label.padEnd(8)} background ${t.bg}, ink ${t.ink}\n`);
}

const a = parseArgs(process.argv.slice(2));
const cmd = a._[0];
if (a.version) process.stdout.write(`${VERSION}\n`);
else if (a.help || !cmd || cmd === 'help') process.stdout.write(`${HELP}\n`);
else if (cmd === 'render') cmdRender(a);
else if (cmd === 'png') cmdRender(a, true);
else if (cmd === 'check' || cmd === 'lint') cmdCheck(a);
else if (cmd === 'new' || cmd === 'init') cmdNew(a);
else if (cmd === 'themes') cmdThemes();
else if (fs.existsSync(cmd)) { a._.unshift('render'); cmdRender(a); }
else fail(`unknown command "${cmd}". Run "metro --help".`);
