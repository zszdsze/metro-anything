import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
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

test('zones grow to hold their stations\' labels and keep their name clear of lines', () => {
  const src = 'zone: Core @ 2,2 6,2\n## A [red]\n- In @0,2\n- Start @2,2 | a fairly long note here\n- End @6,2\n- Out @8,2\n';
  const { scene, diagnostics } = compile(src);
  const z = scene.zones[0];
  for (const st of scene.placed.filter((s) => s.x >= 2 && s.x <= 6)) {
    const b = st.label.box;
    assert.ok(b.x >= z.rect.x && b.x + b.w <= z.rect.x + z.rect.w && b.y >= z.rect.y && b.y + b.h <= z.rect.y + z.rect.h, `label of ${st.name} inside zone`);
  }
  assert.ok(z.lbl.x >= z.rect.x && z.lbl.y >= z.rect.y && z.lbl.y + z.lbl.h <= z.rect.y + z.rect.h, 'zone name inside zone');
  assert.equal(diagnostics.filter((d) => d.code === 'zone').length, 0);
});

test('a blocked label says what it hits, and a forced side lists the free ones', () => {
  const hub = compile('## A [red]\n- W @0,2\n- Hub @3,2 | a long note that makes the label wide\n- E @6,2\n## B [blue]\n- N @3,0\n- Hub\n- S @3,4\n## C [green]\n- NW @1,0\n- Hub\n- SE @5,4\n## D [orange]\n- NE @5,0\n- Hub\n- SW @1,4\n');
  const msg = hub.diagnostics.find((d) => d.code === 'label');
  assert.ok(msg, 'label warning present');
  assert.match(msg.message, /hits line "[A-D]"/);
  assert.match(msg.message, /8 of 8 directions/);
  const forced = compile('## A [red]\n- One @0,2\n- Two @3,2 [s]\n- Three @6,2\n## B [blue]\n- Up @3,0\n- Two\n- Down @3,4\n');
  const f = forced.diagnostics.find((d) => d.code === 'label');
  assert.ok(f, 'forced-side warning present');
  assert.match(f.message, /forced to \[s\].*Free sides: [a-z, ]+/);
});

test('an interchange on a bend of parallel lines is flagged as tilted, and a waypoint fixes it', () => {
  const bent = compile('## A [red]\n- P @0,2\n- Q @3,2\n- R @5,4\n## B [blue]\n- P\n- Q\n- R\n');
  assert.ok(bent.diagnostics.some((d) => d.code === 'tilt'));
  const fixed = compile('## A [red]\n- P @0,2\n- Q @2,2\n- @3,2\n- R @5,4\n## B [blue]\n- P\n- Q\n- @3,2\n- R\n');
  assert.ok(!fixed.diagnostics.some((d) => d.code === 'tilt'));
  assert.equal(fixed.diagnostics.filter((d) => d.level !== 'info').length, 0);
});

test('very wide maps get a shape note', () => {
  const stops = Array.from({ length: 14 }, (_, i) => `- S${i} @${i * 3},0`).join('\n');
  const { diagnostics } = compile(`## Long [red]\n${stops}\n`);
  assert.ok(diagnostics.some((d) => d.code === 'shape' && d.level === 'info'));
});

test('two lines that both turn and line up across an interchange are flagged as a colour swap', () => {
  const swap = compile('## Red [red]\n- A @0,2\n- X @3,2\n- B @5,0\n## Blue [blue]\n- C @1,4\n- X\n- D @6,2\n');
  const w = swap.diagnostics.find((d) => d.code === 'swap');
  assert.ok(w && w.level === 'warn', 'swap warning at a two-line interchange');
  const ok = compile('## Red [red]\n- A @0,2\n- X @3,2\n- E @6,2\n## Blue [blue]\n- C @1,4\n- X\n- D @5,0\n');
  assert.ok(!ok.diagnostics.some((d) => d.code === 'swap'), 'no swap when a line passes straight through');
});

test('a line joining a bundle does not block the label sides above and below the station', () => {
  const src = '## A [red]\n- P @0,3\n- B @3,3 [n]\n- Q @6,3\n## C [blue]\n- P\n- B\n- Q\n## D [green]\n- S @0,6\n- B\n- Q\n';
  const res = compile(src);
  assert.ok(!res.diagnostics.some((d) => d.code === 'label'), JSON.stringify(res.diagnostics.filter((d) => d.code === 'label')));
  assert.equal(res.scene.placed.find((s) => s.name === 'B').label.dir, 'n');
});

test('Chinese colour words only colour a line when they name a colour line', () => {
  const red = THEMES.classic.palette.red;
  // another line already uses red, so a name without a colour word gets a different palette colour
  const hexOf = (name) => compile(`## Hero [red]\n- A @0,0\n- B @3,0\n## ${name}\n- C @0,3\n- D @3,3\n`).scene.doc.lines[1].hex;
  assert.equal(hexOf('红线'), red);
  assert.equal(hexOf('红色线路'), red);
  assert.notEqual(hexOf('红孩儿'), red);
  assert.equal(hexOf('Red Line'), red);
});

test('credit and page buttons follow the map language', () => {
  const zh = compile('# 西游记\n## 唐僧\n- 长安 @0,0\n- 灵山 @3,0\n');
  assert.ok(zh.svg.includes('用 metro-anything 绘制'));
  const html = renderHTML(zh.scene, zh.svg);
  assert.ok(html.includes('lang="zh-CN"') && html.includes('适应'));
  const en = compile('# Trip\n## Red\n- A @0,0\n- B @3,0\n');
  assert.ok(en.svg.includes('drawn with metro-anything'));
  const forced = compile('# 西游记\nlang: en\n## 唐僧\n- 长安 @0,0\n- 灵山 @3,0\n');
  assert.ok(forced.svg.includes('drawn with metro-anything'));
});

test('lines that leave a shared station the same way get a fan-out hint', () => {
  const res = compile('## A [red]\n- Hub @0,0\n- X @4,0\n## B [blue]\n- Hub\n- Y @6,0\n');
  const w = res.diagnostics.find((d) => d.code === 'overlap');
  assert.ok(w && /leave "Hub" in the same direction/.test(w.message), w && w.message);
});

test('stations without coordinates continue their line along the row', () => {
  const res = compile('## A [red]\n- P @0,0\n- Q\n- R @5,0\n- S\n## B [blue]\n- Q\n- T @3,3\n- U\n');
  const at = (n) => { const s = res.scene.placed.find((x) => x.name === n); return [s.x, s.y]; };
  assert.deepEqual(at('Q'), [3, 0]);
  assert.deepEqual(at('S'), [7, 0], 'keeps the last step along the row');
  assert.deepEqual(at('U'), [6, 3], 'a diagonal step does not set the spacing');
  assert.ok(res.diagnostics.some((d) => d.code === 'auto' && d.level === 'info'));
  const bad = compile('## C\n- V\n- W @1,1\n');
  assert.ok(bad.diagnostics.some((d) => d.code === 'position' && d.level === 'error'));
});

test('hubs read as hubs: [major] small hubs become rings, markers grow with lines', () => {
  const src = '## A [red]\n- A1 @0,0\n- Hub @3,3 [major]\n- A2 @6,6\n## B [blue]\n- B1 @0,3\n- Hub\n- B2 @6,3\n## C [green]\n- C1 @0,0\n- Hub\n- C2 @6,6\n## D [orange]\n- D1 @3,0\n- Hub\n- D2 @3,6\n## E [purple]\n- E1 @9,0\n- Side @9,3\n- E2 @9,6\n## F [teal]\n- F1 @12,3\n- Side\n- F2 @6,3\n';
  const { scene } = compile(src);
  const hub = scene.placed.find((s) => s.name === 'Hub');
  const side = scene.placed.find((s) => s.name === 'Side');
  assert.equal(hub.marker.type, 'ring', 'a [major] hub across two tracks is a ring');
  assert.ok(hub.marker.r > side.marker.r, 'the 4-line major hub is bigger than a 2-line crossing');
});

test('tilt names the line that turns at the station', () => {
  // "Turner" arrives on a diagonal and turns onto the track it shares with "Starter", which begins at "Joint"
  const src = '## Starter [red]\n- Joint @3,2\n- Next @7,2\n## Turner [grey]\n- Far @0,5\n- Joint\n- Next\n';
  const tilt = compile(src).diagnostics.find((d) => d.code === 'tilt');
  assert.ok(tilt, 'tilt reported');
  assert.match(tilt.message, /"Turner" turns at "Joint"/);
  assert.match(tilt.message, /waypoint \("- @x,y"\) on "Turner"/);
});

test('--crop draws only a window of the map', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'metro-crop-'));
  const map = path.join(dir, 'm.metro');
  fs.writeFileSync(map, '## A [red]\n- One @0,0\n- Two @4,0\n- Three @8,0\n');
  const out = path.join(dir, 'c.svg');
  const r = spawnSync(process.execPath, [path.join(root, 'skills/metro/scripts/metro.mjs'), 'render', map, '--crop', '3,-1,5,1', '-o', out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const head = fs.readFileSync(out, 'utf8').slice(0, 300);
  const [, , , w, h] = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(head).map(Number);
  const G = compile(fs.readFileSync(map, 'utf8')).scene.G;
  assert.deepEqual([w, h], [3 * G, 3 * G]);
  const bad = spawnSync(process.execPath, [path.join(root, 'skills/metro/scripts/metro.mjs'), 'render', map, '--crop', '5,0,3,1', '-o', out], { encoding: 'utf8' });
  assert.notEqual(bad.status, 0);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('empty areas are a "space" note; tall maps get a shape note', () => {
  const tall = compile('## A [red]\n- A @0,0\n- B @0,3\n- C @0,6\n- D @0,9\n- E @0,12\n## B [blue]\n- F @3,0\n- G @3,3\n- H @3,6\n- I @3,9\n- J @3,12\n');
  assert.ok(tall.diagnostics.some((d) => d.code === 'shape' && /taller than it is wide/.test(d.message)));
  assert.ok(!tall.diagnostics.some((d) => d.code === 'empty'));
});
