import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, layout, lint, compile, renderSVG, renderHTML, textWidth, THEMES } from '../skills/metro/scripts/metro-core.mjs';
import { TEMPLATES } from '../skills/metro/scripts/templates.mjs';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const SIMPLE = `# Test
> sub

## Red [red] | first
- A @0,0
- B @3,0
- C @5,2

## Blue
- D @3,-3
- B
- E @3,3
`;

test('parses title, subtitle, lines, stations and interchanges', () => {
  const doc = parse(SIMPLE);
  assert.equal(doc.title, 'Test');
  assert.equal(doc.subtitle, 'sub');
  assert.equal(doc.lines.length, 2);
  assert.equal(doc.lines[0].color, 'red');
  assert.equal(doc.lines[0].desc, 'first');
  assert.equal(doc.stations.size, 5);
  const res = compile(SIMPLE);
  assert.ok(res.ok, JSON.stringify(res.diagnostics));
  assert.equal(res.stats.interchanges, 1);
});

test('every routed segment is horizontal, vertical or 45°', () => {
  const src = `## L\n- A @0,0\n- B @5,2\n- C @6,7\n- D @1,9\n- E @-4,3\n`;
  const { scene } = compile(src);
  for (const e of scene.edges) {
    for (let i = 0; i < e.route.length - 1; i++) {
      const dx = Math.abs(e.route[i + 1][0] - e.route[i][0]);
      const dy = Math.abs(e.route[i + 1][1] - e.route[i][1]);
      assert.ok(dx < 1e-9 || dy < 1e-9 || Math.abs(dx - dy) < 1e-9, `segment ${dx},${dy} is not octilinear`);
    }
  }
});

test('stations keep one position; conflicting positions are an error', () => {
  const res = compile(`## A\n- X @0,0\n- Y @2,0\n## B\n- X @1,1\n- Z @3,3\n`);
  assert.equal(res.ok, false);
  assert.ok(res.diagnostics.some((d) => d.code === 'position'));
});

test('missing coordinates are reported with a line number', () => {
  const res = compile(`## A\n- X\n- Y @2,0\n`);
  const d = res.diagnostics.find((x) => x.code === 'position');
  assert.ok(d);
  assert.equal(d.level, 'error');
});

test('lint flags a line running through a station it does not serve', () => {
  const res = compile(`## A\n- P @0,0\n- Q @4,0\n## B\n- M @2,0\n- N @2,3\n`);
  assert.ok(res.diagnostics.some((d) => d.code === 'through'), JSON.stringify(res.diagnostics));
});

test('lint flags two lines drawn on top of each other', () => {
  const res = compile(`## A\n- P @0,0\n- Q @6,0\n## B\n- M @2,0\n- N @8,0\n`);
  assert.ok(res.diagnostics.some((d) => d.code === 'overlap' || d.code === 'through'));
});

test('lines sharing a stretch get parallel offsets, not the same track', () => {
  const { scene } = compile(`## A\n- P @0,0\n- Q @4,0\n- R @8,0\n## B\n- P\n- Q\n- S @8,4\n`);
  const shared = scene.edges.find((e) => e.lines.length === 2);
  assert.ok(shared);
  const ys = scene.doc.lines.map((l) => l.geoms[0].verts[0].p[1]);
  assert.notEqual(ys[0], ys[1]);
});

test('branches and waypoints are supported', () => {
  const res = compile(`## Y\n- A @0,0\n- B @2,0\n- C @4,-2\n+ B\n- @3,1\n- D @5,2\n`);
  assert.ok(res.ok, JSON.stringify(res.diagnostics));
  assert.equal(res.doc.lines[0].runs.length, 2);
  assert.equal(res.stats.stations, 4);
});

test('zones, rivers and transfers render', () => {
  const res = compile(`zone: Core @ 0,0 4,2\nriver: 0,3 2,2.5 5,3.5 | Data\ntransfer: A ~ C\n## L\n- A @0,0\n- B @4,0\n## M\n- C @1,2\n- D @4,2\n`);
  assert.ok(res.ok, JSON.stringify(res.diagnostics));
  assert.match(res.svg, /class="zones"/);
  assert.match(res.svg, /class="rivers"/);
  assert.match(res.svg, /class="transfers"/);
});

test('colour words in line names pick the colour', () => {
  const { doc } = compile(`## Blue Line\n- A @0,0\n- B @2,0\n## 红线\n- C @0,2\n- D @2,2\n`);
  assert.equal(doc.lines[0].hex, THEMES.classic.palette.blue);
  assert.equal(doc.lines[1].hex, THEMES.classic.palette.red);
});

test('output is deterministic and embeds the source', () => {
  const a = compile(SIMPLE).svg;
  const b = compile(SIMPLE).svg;
  assert.equal(a, b);
  assert.match(a, /<metadata id="metro-source"/);
  assert.match(a, /^<svg /);
});

test('every theme renders', () => {
  for (const theme of Object.keys(THEMES)) {
    const res = compile(SIMPLE, { theme });
    assert.match(res.svg, new RegExp(`data-theme="${theme}"`));
  }
});

test('HTML wrapper contains the map and the controls', () => {
  const { scene, svg } = compile(SIMPLE);
  const html = renderHTML(scene, svg);
  assert.match(html, /<!doctype html>/);
  assert.match(html, /dl-png/);
  assert.ok(html.includes(svg));
});

test('CJK text is measured wider than Latin text of the same length', () => {
  assert.ok(textWidth('地铁线路', 14) > textWidth('abcd', 14) * 1.5);
});

test('all starter templates render without warnings', () => {
  for (const lang of Object.keys(TEMPLATES)) {
    for (const [kind, src] of Object.entries(TEMPLATES[lang])) {
      const res = compile(src);
      const bad = res.diagnostics.filter((d) => d.level !== 'info');
      assert.deepEqual(bad, [], `${lang}/${kind}: ${JSON.stringify(bad)}`);
    }
  }
});

test('all example maps render without errors or warnings', () => {
  const dir = path.join(root, 'examples');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.metro'));
  assert.ok(files.length > 0);
  for (const f of files) {
    const res = compile(fs.readFileSync(path.join(dir, f), 'utf8'));
    const bad = res.diagnostics.filter((d) => d.level !== 'info');
    assert.deepEqual(bad, [], `${f}: ${JSON.stringify(bad)}`);
  }
});

test('renderSVG escapes markup in names', () => {
  const res = compile(`# <b>&</b>\n## L\n- <A> @0,0\n- "B" @2,0\n`);
  const markup = res.svg.replace(/<metadata[\s\S]*?<\/metadata>/, ''); // the source lives in CDATA there
  assert.ok(!markup.includes('<b>&</b>'));
  assert.match(markup, /&lt;b&gt;&amp;&lt;\/b&gt;/);
  assert.match(markup, /&lt;A&gt;/);
});

test('layout and lint can run on a parsed document directly', () => {
  const doc = parse(SIMPLE);
  const scene = layout(doc, { theme: 'paper' });
  const { stats } = lint(scene);
  assert.equal(stats.lines, 2);
  assert.match(renderSVG(scene), /data-theme="paper"/);
});
