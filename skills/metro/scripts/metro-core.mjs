// metro-anything · metro-core.mjs
// Turn anything into a subway map.
//
// A zero-dependency parser, octilinear router, linter and SVG renderer for
// `.metro` files. The same module runs in Node 18+ (see metro.mjs) and in any
// modern browser (see the playground in /site).
//
// MIT License · https://github.com/zszdsze/metro-anything

export const VERSION = '0.3.0';

/* ========================================================================== */
/* Themes                                                                     */
/* ========================================================================== */

export const COLOR_NAMES = ['red', 'blue', 'green', 'orange', 'purple', 'teal', 'pink', 'brown', 'navy', 'lime', 'yellow', 'grey'];

const SANS = '"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif';
const SERIF = 'Georgia, "Times New Roman", "Songti SC", STSong, "Noto Serif CJK SC", "Noto Serif SC", serif';

export const THEMES = {
  classic: {
    label: 'Classic', bg: '#FFFFFF', ink: '#1B1B1F', muted: '#6F7079', halo: '#FFFFFF',
    station: '#FFFFFF', zone: '#F3F4F6', zoneInk: '#8A8C94', river: '#D4E7F5', riverInk: '#6A97BC',
    grid: '#E6E7EB', font: SANS, titleFont: SANS, titleWeight: 700,
    palette: { red: '#E1251B', blue: '#0F62C9', green: '#00A04A', orange: '#F08A00', purple: '#8A3FA8', teal: '#009C9A', pink: '#E0569B', brown: '#8E5A2B', navy: '#22306B', lime: '#79B530', yellow: '#F2BA00', grey: '#8B8D94' },
  },
  night: {
    label: 'Night', bg: '#0D1117', ink: '#E8ECF1', muted: '#8B95A1', halo: '#0D1117',
    station: '#0D1117', zone: '#151B23', zoneInk: '#66707C', river: '#12283C', riverInk: '#4E7EA6',
    grid: '#1E2630', font: SANS, titleFont: SANS, titleWeight: 700,
    palette: { red: '#FF5A52', blue: '#4C9BFF', green: '#35D07F', orange: '#FFA23A', purple: '#B57BFF', teal: '#2CCFC4', pink: '#FF78B5', brown: '#D19A66', navy: '#8090FF', lime: '#A7DF4F', yellow: '#FFD23F', grey: '#A2ABB6' },
  },
  paper: {
    label: 'Paper', bg: '#F4EEE1', ink: '#2A2520', muted: '#7C705F', halo: '#F4EEE1',
    station: '#FBF8F1', zone: '#EAE1CD', zoneInk: '#9B8A71', river: '#C9DBD8', riverInk: '#5F8781',
    grid: '#E3D9C4', font: SANS, titleFont: SERIF, titleWeight: 700,
    palette: { red: '#C4122F', blue: '#2C5C8F', green: '#3E7B4F', orange: '#D47B22', purple: '#6B4E8E', teal: '#2B8984', pink: '#C2577F', brown: '#8A5A34', navy: '#263A5C', lime: '#7A9A38', yellow: '#D3A100', grey: '#857B6E' },
  },
};

const THEME_ALIAS = { light: 'classic', default: 'classic', white: 'classic', dark: 'night', black: 'night', vintage: 'paper', retro: 'paper', cream: 'paper', print: 'paper' };

export function resolveTheme(name) {
  const key = String(name || 'classic').trim().toLowerCase();
  const id = THEMES[key] ? key : THEME_ALIAS[key];
  return id ? { id, ...THEMES[id] } : null;
}

/* ========================================================================== */
/* Small geometry kit                                                         */
/* ========================================================================== */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const len = (a) => Math.hypot(a[0], a[1]);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const unit = (a) => { const l = len(a); return l < 1e-12 ? [0, 0] : [a[0] / l, a[1] / l]; };
// Direction in which the polyline vs leaves vertex i (step -1: backwards, +1: forwards): the direction of the
// first segment that reaches outside(p). Jogs hidden under an interchange marker (a bundle re-centring when a
// line joins or leaves it) are skipped that way. Returns null if the polyline never gets outside.
// Smallest circle around a handful of points (incremental; a station has only a few attachment points).
function enclosingCircle(pts) {
  const inside = (z, c, r) => dist(z, c) <= r + 1e-7;
  let c = pts[0].slice(), r = 0;
  for (let i = 1; i < pts.length; i++) {
    if (inside(pts[i], c, r)) continue;
    c = pts[i].slice(); r = 0;
    for (let j = 0; j < i; j++) {
      if (inside(pts[j], c, r)) continue;
      c = mul(add(pts[i], pts[j]), 0.5); r = dist(pts[i], c);
      for (let k = 0; k < j; k++) {
        if (inside(pts[k], c, r)) continue;
        const cc = circumcenter(pts[i], pts[j], pts[k]);
        if (cc) { c = cc; r = dist(pts[i], cc); }
      }
    }
  }
  return { c, r };
}

function circumcenter(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  if (Math.abs(d) < 1e-9) return null;
  const a2 = a[0] * a[0] + a[1] * a[1], b2 = b[0] * b[0] + b[1] * b[1], c2 = c[0] * c[0] + c[1] * c[1];
  return [(a2 * (b[1] - c[1]) + b2 * (c[1] - a[1]) + c2 * (a[1] - b[1])) / d, (a2 * (c[0] - b[0]) + b2 * (a[0] - c[0]) + c2 * (b[0] - a[0])) / d];
}

function exitDir(vs, i, step, outside) {
  let prev = vs[i].p;
  for (let j = i + step; j >= 0 && j < vs.length; j += step) {
    const q = vs[j].p;
    if (outside(q)) {
      const d = [q[0] - prev[0], q[1] - prev[1]];
      return Math.hypot(d[0], d[1]) > 1e-6 ? unit(d) : null;
    }
    prev = q;
  }
  return null;
}
// outside(p) test for exitDir: clear of the station's marker and at least `min` px from the line's own vertex.
function outsideMarker(mk, from, min) {
  return (q) => {
    if (Math.hypot(q[0] - from[0], q[1] - from[1]) <= min) return false;
    if (!mk) return true;
    const d = mk.type === 'capsule' ? distToSegment(q, mk.p, mk.q) : Math.hypot(q[0] - mk.c[0], q[1] - mk.c[1]);
    return d > mk.r + min * 0.5;
  };
}
const leftN = (d) => [d[1], -d[0]]; // left-hand normal on screen (y grows downward)
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r1 = (v) => (Math.round(v * 10) / 10).toString();
const fp = (p) => `${r1(p[0])},${r1(p[1])}`;

function angleDeg(d1, d2) {
  const a = unit(d1), b = unit(d2);
  return (Math.acos(clamp(dot(a, b), -1, 1)) * 180) / Math.PI;
}

// Signed turn from dIn to dOut. Positive = the traveller turns left on screen.
function leftness(dIn, dOut) {
  return -Math.atan2(cross(dIn, dOut), dot(dIn, dOut));
}

function turnCost(d1, d2) {
  const a = angleDeg(d1, d2);
  if (a < 1) return 0;
  if (a < 46) return 1;
  if (a < 91) return 3.2;
  if (a < 136) return 9;
  return 30;
}

function lineIntersect(p, d, q, e) {
  const den = cross(d, e);
  if (Math.abs(den) < 1e-9) return null;
  const t = cross(sub(q, p), e) / den;
  return add(p, mul(d, t));
}

function distToSegment(p, a, b) {
  const ab = sub(b, a);
  const l2 = dot(ab, ab);
  if (l2 < 1e-12) return dist(p, a);
  const t = clamp(dot(sub(p, a), ab) / l2, 0, 1);
  return dist(p, add(a, mul(ab, t)));
}

function distToPolyline(p, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) best = Math.min(best, distToSegment(p, pts[i], pts[i + 1]));
  return best;
}

// Proper crossing of two segments (touching at endpoints does not count).
function segmentsCross(a, b, c, d) {
  const d1 = cross(sub(b, a), sub(c, a));
  const d2 = cross(sub(b, a), sub(d, a));
  const d3 = cross(sub(d, c), sub(a, c));
  const d4 = cross(sub(d, c), sub(b, c));
  const eps = 1e-9;
  return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
}

// Length of the stretch where two segments lie on the same line and overlap.
function collinearOverlap(a, b, c, d) {
  const ab = sub(b, a);
  const L = len(ab);
  if (L < 1e-9) return 0;
  const u = mul(ab, 1 / L);
  if (Math.abs(cross(u, sub(c, a))) > 1e-6 || Math.abs(cross(u, sub(d, a))) > 1e-6) return 0;
  const t1 = dot(sub(c, a), u), t2 = dot(sub(d, a), u);
  const lo = Math.max(0, Math.min(t1, t2)), hi = Math.min(L, Math.max(t1, t2));
  return Math.max(0, hi - lo);
}

function segIntersectsRect(a, b, r) {
  // Liang–Barsky clip of segment ab against rect r = {x, y, w, h}
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const p = [-dx, dx, -dy, dy];
  const q = [a[0] - r.x, r.x + r.w - a[0], a[1] - r.y, r.y + r.h - a[1]];
  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-12) { if (q[i] < 0) return false; continue; }
    const t = q[i] / p[i];
    if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
    else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}

function rectOverlapArea(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

function permutations(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  arr.forEach((x, i) => {
    for (const rest of permutations(arr.slice(0, i).concat(arr.slice(i + 1)))) out.push([x, ...rest]);
  });
  return out;
}

class Box {
  constructor() { this.x0 = Infinity; this.y0 = Infinity; this.x1 = -Infinity; this.y1 = -Infinity; }
  point(p, pad = 0) { this.x0 = Math.min(this.x0, p[0] - pad); this.y0 = Math.min(this.y0, p[1] - pad); this.x1 = Math.max(this.x1, p[0] + pad); this.y1 = Math.max(this.y1, p[1] + pad); }
  rect(r) { this.point([r.x, r.y]); this.point([r.x + r.w, r.y + r.h]); }
  get w() { return this.x1 - this.x0; }
  get h() { return this.y1 - this.y0; }
  get empty() { return !(this.x1 >= this.x0); }
}

/* ========================================================================== */
/* Text measurement (estimated, deterministic in Node and browsers)          */
/* ========================================================================== */

function isWide(c) {
  return (c >= 0x1100 && c <= 0x115f) || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) ||
    (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) ||
    (c >= 0xffe0 && c <= 0xffe6) || (c >= 0x20000 && c <= 0x3fffd);
}

export function textWidth(str, size, bold = false) {
  let w = 0;
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (isWide(c)) w += 1.0;
    else if (c >= 0x1f300 && c <= 0x1faff) w += 1.2;
    else if (ch === ' ') w += 0.28;
    else if ("iIl.,:;|!'`·".includes(ch)) w += 0.27;
    else if ('fjrt()[]{}/\\-'.includes(ch)) w += 0.37;
    else if ('mwMW@%'.includes(ch)) w += 0.85;
    else if (ch >= 'A' && ch <= 'Z') w += 0.68;
    else if (ch >= '0' && ch <= '9') w += 0.56;
    else w += 0.54;
  }
  return w * size * (bold ? 1.07 : 1);
}

/* ========================================================================== */
/* Parser                                                                     */
/* ========================================================================== */

const DIRS = { e: [1, 0], ne: [1, -1], n: [0, -1], nw: [-1, -1], w: [-1, 0], sw: [-1, 1], s: [0, 1], se: [1, 1] };
const DIR_ALIAS = { '^': 'n', v: 's', '<': 'w', '>': 'e', up: 'n', down: 's', left: 'w', right: 'e', above: 'n', below: 's', top: 'n', bottom: 's', north: 'n', south: 's', east: 'e', west: 'w' };
const OPTION_KEYS = ['title', 'subtitle', 'theme', 'legend', 'credit', 'lang', 'grid', 'line-width', 'footnote', 'zone', 'river', 'transfer'];
const NUM = '(-?\\d+(?:\\.\\d+)?)';
const AT_RE = new RegExp(`^(.*?)\\s*@\\s*\\(?\\s*${NUM}\\s*[,\\s]\\s*${NUM}\\s*\\)?(.*)$`);
const HEX_RE = /(^|\s)(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})(?=\s|$)/;

export function stationKey(name) {
  return String(name).replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function takeBrackets(text, tokens) {
  return text.replace(/\[([^\]]*)\]/g, (_, t) => { tokens.push(...t.split(/[\s,;]+/).filter(Boolean)); return ' '; });
}

function parseItem(text, ln, diag) {
  let note = '';
  const bar = text.indexOf('|');
  if (bar >= 0) { note = text.slice(bar + 1).trim(); text = text.slice(0, bar); }
  const tokens = [];
  text = takeBrackets(text, tokens);
  let name = text.trim(), x = null, y = null;
  const at = AT_RE.exec(text);
  if (at) {
    name = at[1].trim();
    x = Number(at[2]);
    y = Number(at[3]);
    tokens.push(...at[4].split(/[\s,;]+/).filter(Boolean));
  } else if (/\s!$/.test(name)) {
    tokens.push('!');
    name = name.replace(/\s*!$/, '');
  }
  const it = { name: name.replace(/\\n/g, '\n').trim(), note: note.replace(/\\n/g, '\n'), x, y, dir: null, major: false, planned: false };
  for (const raw of tokens) {
    const t = raw.toLowerCase();
    if (DIRS[t]) it.dir = t;
    else if (DIR_ALIAS[t]) it.dir = DIR_ALIAS[t];
    else if (t === '!' || t === 'major' || t === 'big' || t === 'hub') it.major = true;
    else if (t === '?' || t === 'planned' || t === 'future' || t === 'soon') it.planned = true;
    else diag('warn', 'token', `Unknown station option "${raw}". Use n/s/e/w/ne/nw/se/sw, major or planned.`, ln);
  }
  if (!it.name) {
    if (x == null) { diag('error', 'empty', 'Empty station line.', ln); return null; }
    it.waypoint = true;
  }
  return it;
}

function upsertStation(doc, it, ln, diag) {
  const key = stationKey(it.name);
  let st = doc.stations.get(key);
  if (!st) {
    st = { key, name: it.name, note: it.note, x: it.x, y: it.y, dir: it.dir, major: it.major, planned: it.planned, lines: [], ln };
    doc.stations.set(key, st);
    return st;
  }
  if (it.x != null) {
    if (st.x == null) { st.x = it.x; st.y = it.y; }
    else if (st.x !== it.x || st.y !== it.y) {
      diag('error', 'position', `"${st.name}" is placed at ${st.x},${st.y} and again at ${it.x},${it.y}. A station has one position: drop the second "@" (repeating a name is how lines share an interchange).`, ln);
    }
  }
  if (it.note && !st.note) st.note = it.note;
  if (it.dir && !st.dir) st.dir = it.dir;
  st.major = st.major || it.major;
  st.planned = st.planned || it.planned;
  return st;
}

function parseLineHeader(text, ln, diag) {
  let desc = '';
  const bar = text.indexOf('|');
  if (bar >= 0) { desc = text.slice(bar + 1).trim(); text = text.slice(0, bar); }
  const tokens = [];
  text = takeBrackets(text, tokens);
  let color = null;
  text = text.replace(HEX_RE, (_, a, c) => { color = c; return ' '; });
  const line = { name: text.replace(/\s+/g, ' ').trim(), color, desc, dashed: false, runs: [], ln };
  for (const raw of tokens) {
    const t = raw.toLowerCase();
    if (t === 'dashed' || t === 'planned' || t === 'future') line.dashed = true;
    else if (COLOR_NAMES.includes(t)) line.color = t;
    else if (t === 'gray') line.color = 'grey';
    else if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(t)) line.color = raw;
    else diag('warn', 'token', `Unknown line option "${raw}". Use a color (#E1251B, red, blue, …) or "dashed".`, ln);
  }
  if (!line.name) { line.name = 'Line'; diag('warn', 'line-name', 'A line heading needs a name: "## Red Line #E1251B".', ln); }
  return line;
}

const PAIR = `\\(?\\s*${NUM}\\s*[,\\s]\\s*${NUM}\\s*\\)?`;
const ZONE_RE = new RegExp(`^(.*?)\\s*@\\s*${PAIR}\\s*(?:to|->|→|\\.\\.|\\s)\\s*${PAIR}\\s*$`);

function parseZone(val, ln, doc, diag) {
  let color = null;
  val = val.replace(HEX_RE, (_, a, c) => { color = c; return ' '; }).trim();
  const m = ZONE_RE.exec(val);
  if (!m) { diag('warn', 'zone', 'Zone format: "zone: Name @ x1,y1 x2,y2" (two opposite corners, in grid units).', ln); return; }
  const [x1, y1, x2, y2] = [m[2], m[3], m[4], m[5]].map(Number);
  doc.zones.push({ name: m[1].trim(), x1: Math.min(x1, x2), y1: Math.min(y1, y2), x2: Math.max(x1, x2), y2: Math.max(y1, y2), color, ln });
}

function parseRiver(val, ln, doc, diag) {
  let label = '';
  const bar = val.indexOf('|');
  if (bar >= 0) { label = val.slice(bar + 1).trim(); val = val.slice(0, bar); }
  const pts = [...val.matchAll(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  if (pts.length < 2) { diag('warn', 'river', 'A river needs at least two points: "river: 0,8 4,7 9,9 | River name".', ln); return; }
  doc.rivers.push({ pts, label, ln });
}

function parseTransfer(val, ln, doc, diag) {
  const parts = val.split(/\s*(?:~|<->|<>|↔|⇄|==)\s*/);
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) {
    diag('warn', 'transfer', 'Transfer format: "transfer: Station A ~ Station B".', ln);
    return;
  }
  doc.transfers.push({ a: parts[0].trim(), b: parts[1].trim(), ln });
}

/**
 * Parse `.metro` source text into a document.
 * The format is plain Markdown: `# Title`, `> subtitle`, `## Line #color`,
 * `- Station @x,y [options] | note`, `+ Station` (branch), `key: value`.
 */
export function parse(src) {
  const doc = { title: '', subtitle: '', options: {}, lines: [], stations: new Map(), zones: [], rivers: [], transfers: [], diagnostics: [], source: String(src ?? '') };
  const diag = (level, code, message, line) => doc.diagnostics.push({ level, code, message, line });
  let line = null;
  let run = null;
  let inComment = false;
  const rows = doc.source.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');

  const pushItem = (text, ln) => {
    const it = parseItem(text, ln, diag);
    if (!it) return;
    if (it.waypoint) { run.push({ type: 'via', x: it.x, y: it.y, ln }); return; }
    run.push({ type: 'station', st: upsertStation(doc, it, ln, diag), ln });
  };

  rows.forEach((raw, i) => {
    const ln = i + 1;
    const s = raw.trim();
    if (inComment) { if (s.includes('-->')) inComment = false; return; }
    if (s.startsWith('<!--')) { if (!s.includes('-->')) inComment = true; return; }
    if (!s || s.startsWith('//') || s.startsWith('```') || s.startsWith('---')) return;
    let m;
    if ((m = /^#\s+(.+)$/.exec(s))) {
      if (!doc.title) doc.title = m[1].trim();
      else diag('warn', 'title', 'Only one "# Title" per map; extra one ignored.', ln);
      return;
    }
    if ((m = /^>\s?(.*)$/.exec(s))) {
      doc.subtitle = doc.subtitle ? `${doc.subtitle}\n${m[1].trim()}` : m[1].trim();
      return;
    }
    if ((m = /^##\s+(.+)$/.exec(s))) {
      line = parseLineHeader(m[1], ln, diag);
      doc.lines.push(line);
      run = [];
      line.runs.push(run);
      return;
    }
    if ((m = /^[-*•]\s+(.*)$/.exec(s))) {
      if (!line) { diag('error', 'orphan', 'Stations must come after a "## Line name" heading.', ln); return; }
      pushItem(m[1], ln);
      return;
    }
    if ((m = /^\+\s*(.*)$/.exec(s))) {
      if (!line) { diag('error', 'orphan', '"+ Station" (a branch) must come after a "## Line name" heading.', ln); return; }
      const it = parseItem(m[1], ln, diag);
      if (!it) return;
      if (it.waypoint) { diag('error', 'branch', 'A branch starts at a named station: "+ Station name".', ln); return; }
      if (!doc.stations.has(stationKey(it.name)) && it.x == null) {
        diag('error', 'branch', `Branch start "${it.name}" is not a known station yet. List it first, or give it a position.`, ln);
        return;
      }
      run = [{ type: 'station', st: upsertStation(doc, it, ln, diag), ln }];
      line.runs.push(run);
      return;
    }
    if ((m = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(s)) && !(line && AT_RE.test(s))) {
      const key = m[1].toLowerCase();
      const val = m[2].trim();
      if (!OPTION_KEYS.includes(key)) { diag('warn', 'option', `Unknown setting "${m[1]}". Known: ${OPTION_KEYS.join(', ')}.`, ln); return; }
      if (key === 'title') doc.title = val;
      else if (key === 'subtitle') doc.subtitle = val;
      else if (key === 'zone') parseZone(val, ln, doc, diag);
      else if (key === 'river') parseRiver(val, ln, doc, diag);
      else if (key === 'transfer') parseTransfer(val, ln, doc, diag);
      else doc.options[key] = val;
      return;
    }
    if (line && AT_RE.test(s)) { pushItem(s, ln); return; } // forgiving: a station without "- "
    diag('warn', 'syntax', `Skipped a line I could not read: "${s.length > 60 ? `${s.slice(0, 57)}…` : s}"`, ln);
  });

  // A station listed without "@x,y" anywhere continues its line: same row as the station (or waypoint)
  // before it, one step further right. The step is the line's last step along that row, or 3 units.
  const taken = new Set([...doc.stations.values()].filter((st) => st.x != null).map((st) => `${st.x},${st.y}`));
  const auto = [];
  for (const l of doc.lines) {
    for (const run of l.runs) {
      let prev = null, step = 3;
      for (const it of run) {
        const pos = it.type === 'via' ? it : it.st;
        if (it.type === 'station' && pos.x == null && prev) {
          let x = prev.x + step;
          for (let k = 0; k < 40 && taken.has(`${x},${prev.y}`); k++) x += step;
          pos.x = x; pos.y = prev.y; pos.auto = true;
          taken.add(`${x},${pos.y}`);
          auto.push(pos);
        }
        if (pos.x == null) { prev = null; continue; }
        if (prev && prev.y === pos.y && pos.x > prev.x && pos.x - prev.x <= 6) step = pos.x - prev.x;
        prev = { x: pos.x, y: pos.y };
      }
    }
  }
  if (auto.length) {
    const fmt = (st) => `${st.name.replace(/\n/g, ' ')} @${st.x},${st.y}`;
    diag('info', 'auto', `Placed ${auto.length} station(s) without coordinates along their line: ${auto.slice(0, 6).map(fmt).join(', ')}${auto.length > 6 ? ` and ${auto.length - 6} more` : ''}.`, auto[0].ln);
  }
  for (const st of doc.stations.values()) {
    if (st.x == null) diag('error', 'position', `"${st.name}" has no position. Give it "@x,y" the first time it appears. Stations after it on a line can leave theirs out: they continue the same row.`, st.ln);
  }
  for (const l of doc.lines) {
    l.runs = l.runs.filter((r) => r.length);
    const count = l.runs.reduce((n, r) => n + r.filter((it) => it.type === 'station').length, 0);
    if (count < 2) diag('error', 'short-line', `Line "${l.name}" needs at least two stations.`, l.ln);
  }
  if (!doc.lines.length) diag('error', 'empty', 'No lines yet. Start one with "## Line name #color" followed by "- Station @x,y" items.', 1);
  return doc;
}

/* ========================================================================== */
/* Colour helpers                                                             */
/* ========================================================================== */

function expandHex(h) {
  const s = h.replace('#', '');
  return `#${(s.length === 3 ? s.split('').map((c) => c + c).join('') : s).toUpperCase()}`;
}
function hexRgb(h) { const s = expandHex(h).slice(1); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)); }
function rgbHex(rgb) { return `#${rgb.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`; }
function luminance(h) {
  const [r, g, b] = hexRgb(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function mix(h, target, t) { const a = hexRgb(h), b = hexRgb(target); return rgbHex(a.map((v, i) => v + (b[i] - v) * t)); }

function colorDistance(a, b) {
  const x = hexRgb(a), y = hexRgb(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

// English colour words anywhere in the name ("Blue Line"); Chinese ones only as "红线", "蓝色线路" or a name
// that is just the colour, so characters and places such as 红孩儿 or 金山寺 keep their palette colour.
const NAME_COLORS = [
  [/\bnavy\b/i, '藏蓝|深蓝', 'navy'], [/\bred\b/i, '红', 'red'], [/\bblue\b/i, '蓝', 'blue'], [/\bgreen\b/i, '绿', 'green'],
  [/\borange\b/i, '橙|橘', 'orange'], [/\bpurple\b|\bviolet\b/i, '紫', 'purple'], [/\bteal\b|\bcyan\b/i, '青', 'teal'],
  [/\bpink\b/i, '粉', 'pink'], [/\bbrown\b/i, '棕|褐', 'brown'], [/\blime\b/i, null, 'lime'],
  [/\byellow\b|\bgold\b/i, '黄|金', 'yellow'], [/\bgr[ae]y\b|\bsilver\b/i, '灰|银', 'grey'],
].map(([en, zh, c]) => [en, zh ? new RegExp(`(?:${zh})色?线|^(?:${zh})色?$`) : null, c]);

function colorFromName(name) {
  const n = String(name).trim();
  for (const [en, zh, c] of NAME_COLORS) if (en.test(n) || (zh && zh.test(n))) return c;
  return null;
}

// The language of the page around the map (credit, HTML buttons): Chinese when the map's words are mostly
// Chinese characters, otherwise English. `lang: zh` or `lang: en` overrides it.
export function docLang(doc) {
  const set = String(doc.options.lang || '').trim().toLowerCase();
  if (/^zh/.test(set)) return 'zh';
  if (/^en/.test(set)) return 'en';
  const text = [doc.title || '', ...doc.lines.map((l) => l.name), ...[...doc.stations.values()].map((st) => st.name || "")].join(' ');
  if (/[\u3040-\u30ff\uac00-\ud7af]/.test(text)) return 'en'; // Japanese kana or Korean: no translation yet
  const han = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return han * 2 > latin ? 'zh' : 'en';
}

function adaptColor(hex, theme) {
  const h = expandHex(hex);
  // A hex that is (nearly) one of the classic palette colours follows the theme.
  for (const name of COLOR_NAMES) {
    if (colorDistance(h, THEMES.classic.palette[name]) < 40) return theme.palette[name];
  }
  const L = luminance(h);
  if (theme.id === 'night' && L < 0.12) return mix(h, '#FFFFFF', 0.45);
  if (theme.id !== 'night' && L > 0.75) return mix(h, '#000000', 0.3);
  return h;
}

/* ========================================================================== */
/* Layout                                                                     */
/* ========================================================================== */

const CANDIDATE_DIRS = ['n', 's', 'e', 'w', 'ne', 'se', 'nw', 'sw'];

function legShapes(p, q) {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax < 1e-9 || ay < 1e-9 || Math.abs(ax - ay) < 1e-9) return ['line'];
  const straight = Math.abs(ax - ay), minor = Math.min(ax, ay);
  const shapes = ['sd', 'ds'];
  if (straight >= 2) shapes.push('sds');
  if (minor >= 2) shapes.push('dsd');
  return shapes;
}

function legPoints(p, q, shape) {
  if (shape === 'line') return [p, q];
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const ax = Math.abs(dx), ay = Math.abs(dy);
  const sx = Math.sign(dx), sy = Math.sign(dy);
  const minor = Math.min(ax, ay), straight = Math.abs(ax - ay);
  const horiz = ax > ay;
  const S = (l) => (horiz ? [sx * l, 0] : [0, sy * l]);
  const D = (l) => [sx * l, sy * l];
  const steps = shape === 'sd' ? [S(straight), D(minor)]
    : shape === 'ds' ? [D(minor), S(straight)]
      : shape === 'sds' ? [S(straight / 2), D(minor), S(straight / 2)]
        : [D(minor / 2), S(straight), D(minor / 2)];
  const pts = [p];
  let c = p;
  for (const s of steps) { c = add(c, s); pts.push(c); }
  pts[pts.length - 1] = q;
  return pts;
}

function simplify(pts) {
  const out = [];
  for (const p of pts) {
    if (out.length && dist(out[out.length - 1], p) < 1e-9) continue;
    out.push(p);
    while (out.length >= 3) {
      const a = out[out.length - 3], b = out[out.length - 2], c = out[out.length - 1];
      if (Math.abs(cross(sub(b, a), sub(c, b))) < 1e-9 && dot(sub(b, a), sub(c, b)) > 0) out.splice(out.length - 2, 1);
      else break;
    }
  }
  return out;
}

function offsetRoute(r, o) {
  const n = r.length;
  const dirs = [];
  for (let i = 0; i < n - 1; i++) dirs.push(unit(sub(r[i + 1], r[i])));
  const out = [add(r[0], mul(leftN(dirs[0]), o))];
  for (let i = 1; i < n - 1; i++) {
    const n1 = leftN(dirs[i - 1]), n2 = leftN(dirs[i]);
    const den = 1 + dot(n1, n2);
    if (den < 1e-6) { out.push(add(r[i], mul(n1, o)), add(r[i], mul(n2, o))); continue; }
    out.push(add(r[i], mul(add(n1, n2), o / den)));
  }
  out.push(add(r[n - 1], mul(leftN(dirs[n - 2]), o)));
  return out;
}

const travel = (route, fwd) => (fwd ? route : route.slice().reverse());
const startDir = (r) => unit(sub(r[1], r[0]));
const endDir = (r) => unit(sub(r[r.length - 1], r[r.length - 2]));

function smoothSegments(pts) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    segs.push([p1, c1, c2, p2]);
  }
  return segs;
}

function smoothPath(pts) {
  if (pts.length < 2) return '';
  return `M${fp(pts[0])}${smoothSegments(pts).map(([, c1, c2, p2]) => ` C${fp(c1)} ${fp(c2)} ${fp(p2)}`).join('')}`;
}

// Points along the smoothed river with their cumulative length, for label placement.
function sampleSmooth(pts, steps = 24) {
  const out = [];
  let acc = 0;
  let prev = null;
  for (const [a, b, c, d] of smoothSegments(pts)) {
    for (let i = prev ? 1 : 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const p = [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
      if (prev) acc += dist(prev, p);
      out.push({ p, s: acc });
      prev = p;
    }
  }
  return out;
}

function num(v, lo, hi, fallback) {
  const n = Number(v);
  return v != null && v !== '' && Number.isFinite(n) ? clamp(n, lo, hi) : fallback;
}

function flag(v, fallback) {
  if (v == null || v === '') return fallback;
  return !/^(off|no|false|0|none|hide|hidden)$/i.test(String(v).trim());
}

/**
 * Lay out a parsed document: route every line, order parallel lines,
 * place markers and labels, and size the canvas. Returns a scene that
 * renderSVG() turns into markup and lint() inspects.
 */
export function layout(doc, opts = {}) {
  const diags = [];
  const warn = (code, message, line, level = 'warn') => diags.push({ level, code, message, line });

  let theme = resolveTheme(opts.theme || doc.options.theme);
  if (!theme) { warn('theme', `Unknown theme "${opts.theme || doc.options.theme}". Use ${Object.keys(THEMES).join(', ')}.`); theme = resolveTheme('classic'); }
  const G = num(opts.grid ?? doc.options.grid, 30, 200, 64);
  const LW = num(doc.options['line-width'], 2, 30, Math.max(3, Math.round(G * 0.13 * 2) / 2));
  const GAP = Math.max(1.5, LW * 0.3);
  const SP = LW + GAP;
  const FS = Math.max(11, Math.round(G * 0.22 * 2) / 2);
  const NFS = Math.round(FS * 0.8 * 2) / 2;

  const placed = [...doc.stations.values()].filter((st) => st.x != null);
  for (const st of placed) { st.lines = []; st.attach = []; st.marker = null; st.label = null; }

  /* ---------- colours ---------- */
  // 1) explicit colours, 2) a colour word in the line's name ("Blue Line", "红线"),
  // 3) the theme palette, skipping anything close to a colour already in use.
  const chosen = doc.lines.map((l) => l.color || colorFromName(l.name));
  const usedHex = chosen.filter(Boolean).map((c) => (c.startsWith('#') ? expandHex(c) : theme.palette[c]));
  const auto = COLOR_NAMES.filter((c) => !chosen.includes(c) && usedHex.every((h) => colorDistance(h, theme.palette[c]) > 90));
  doc.lines.forEach((l, i) => {
    const c = chosen[i] || auto.shift() || COLOR_NAMES[i % COLOR_NAMES.length];
    l.hex = c.startsWith('#') ? adaptColor(c, theme) : theme.palette[c];
  });

  /* ---------- edges ---------- */
  const edgeMap = new Map();
  const edges = [];
  doc.lines.forEach((l, li) => {
    l.paths = [];
    for (const run of l.runs) {
      const seq = [], stops = [];
      let prev = null, via = [];
      for (const it of run) {
        if (it.type === 'via') {
          if (prev) via.push([it.x, it.y]);
          else warn('via', `A waypoint cannot start "${l.name}"; start with a station.`, it.ln);
          continue;
        }
        const st = it.st;
        if (st.x == null) { prev = null; via = []; continue; }
        if (prev) {
          if (prev === st) { warn('repeat', `"${st.name}" is listed twice in a row on "${l.name}".`, it.ln); via = []; continue; }
          const vk = (v) => v.map((p) => p.join(',')).join(';');
          const k1 = `${prev.key}|${vk(via)}|${st.key}`;
          const k2 = `${st.key}|${vk(via.slice().reverse())}|${prev.key}`;
          let e = edgeMap.get(k1), fwd = true;
          if (!e && edgeMap.has(k2)) { e = edgeMap.get(k2); fwd = false; }
          if (!e) { e = { id: edges.length, a: prev, b: st, via: via.slice(), lines: [], ctx: [] }; edgeMap.set(k1, e); edges.push(e); }
          if (!e.lines.includes(li)) e.lines.push(li);
          seq.push({ e, fwd });
        }
        if (!st.lines.includes(li)) st.lines.push(li);
        stops.push(st);
        prev = st;
        via = [];
      }
      if (stops.length >= 2 && seq.length) l.paths.push({ seq, stops, loop: stops.length > 2 && stops[0] === stops[stops.length - 1] });
    }
  });

  doc.lines.forEach((l, li) => l.paths.forEach((p) => {
    const n = p.seq.length;
    p.seq.forEach((t, i) => {
      let prev = p.seq[i - 1] || null, next = p.seq[i + 1] || null;
      if (p.loop) { if (!prev) prev = p.seq[n - 1]; if (!next) next = p.seq[0]; }
      t.e.ctx.push({ li, fwd: t.fwd, prev, next });
    });
  }));

  /* ---------- octilinear routing ---------- */
  const buildRoute = (e) => {
    let pts = [];
    e.legs.forEach((leg, i) => {
      const lp = legPoints(leg.p, leg.q, leg.shapes[leg.k]);
      pts = pts.concat(i ? lp.slice(1) : lp);
    });
    return simplify(pts);
  };
  for (const e of edges) {
    e.pts = [[e.a.x, e.a.y], ...e.via, [e.b.x, e.b.y]];
    e.legs = [];
    for (let i = 0; i < e.pts.length - 1; i++) e.legs.push({ p: e.pts[i], q: e.pts[i + 1], shapes: legShapes(e.pts[i], e.pts[i + 1]), k: 0 });
    e.route = buildRoute(e);
    if (e.route.length < 2) e.route = [e.pts[0], add(e.pts[0], [1e-3, 0])];
  }

  const ST_FACTOR = 1.25;
  const routeCost = (e, route) => {
    let c = 0;
    for (let i = 1; i < route.length - 1; i++) c += turnCost(sub(route[i], route[i - 1]), sub(route[i + 1], route[i]));
    for (const x of e.ctx) {
      const r = travel(route, x.fwd);
      if (x.prev) c += ST_FACTOR * turnCost(endDir(travel(x.prev.e === e ? route : x.prev.e.route, x.prev.fwd)), startDir(r));
      if (x.next) c += ST_FACTOR * turnCost(endDir(r), startDir(travel(x.next.e === e ? route : x.next.e.route, x.next.fwd)));
    }
    for (const st of placed) {
      if (st === e.a || st === e.b) continue;
      if (distToPolyline([st.x, st.y], route) < 0.3) c += 60;
    }
    for (const f of edges) {
      if (f === e) continue;
      for (let i = 0; i < route.length - 1; i++) {
        for (let j = 0; j < f.route.length - 1; j++) {
          if (collinearOverlap(route[i], route[i + 1], f.route[j], f.route[j + 1]) > 0.05) c += 25;
          else if (segmentsCross(route[i], route[i + 1], f.route[j], f.route[j + 1])) c += 2;
        }
      }
    }
    return c;
  };

  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (const e of edges) {
      for (const leg of e.legs) {
        if (leg.shapes.length < 2) continue;
        let bestK = leg.k, best = routeCost(e, e.route);
        const keep = leg.k;
        for (let k = 0; k < leg.shapes.length; k++) {
          if (k === keep) continue;
          leg.k = k;
          const c = routeCost(e, buildRoute(e));
          if (c < best - 1e-6) { best = c; bestK = k; }
        }
        leg.k = bestK;
        if (bestK !== keep) changed = true;
        e.route = buildRoute(e);
      }
    }
    if (!changed) break;
  }

  /* ---------- parallel line ordering ---------- */
  for (const e of edges) e.order = e.lines.slice();
  const slot = (e, li) => { const k = e.order.length; return (k - 1) / 2 - e.order.indexOf(li); };
  const towardSign = (e, S) => (e.b === S ? 1 : -1);
  const awaySign = (f, S) => (f.a === S ? 1 : -1);
  const neighbourAt = (e, li, S) => {
    const x = e.ctx.find((c) => c.li === li);
    if (!x) return null;
    const arriving = (x.fwd ? e.b : e.a) === S;
    const t = arriving ? x.next : x.prev;
    if (!t) return null;
    const outRoute = arriving ? travel(t.e.route, t.fwd) : travel(t.e.route, !t.fwd);
    return { f: t.e, out: startDir(outRoute) };
  };
  const crossingsOf = (e, order) => {
    const saved = e.order;
    e.order = order;
    let n = 0;
    for (const S of [e.a, e.b]) {
      if (e.a === e.b) break;
      const dirIn = endDir(travel(e.route, e.b === S));
      const info = order.map((li) => ({ li, nb: neighbourAt(e, li, S), lt: towardSign(e, S) * slot(e, li) }));
      for (let i = 0; i < info.length; i++) {
        for (let j = i + 1; j < info.length; j++) {
          const A = info[i], B = info[j];
          if (!A.nb || !B.nb) continue;
          if (A.nb.f === B.nb.f) {
            const f = A.nb.f;
            if (!f.order.includes(A.li) || !f.order.includes(B.li)) continue;
            const la = awaySign(f, S) * slot(f, A.li), lb = awaySign(f, S) * slot(f, B.li);
            if (Math.sign(A.lt - B.lt) !== Math.sign(la - lb)) n++;
          } else {
            const aa = leftness(dirIn, A.nb.out), ab = leftness(dirIn, B.nb.out);
            if (aa > ab + 1e-6 && A.lt < B.lt) n++;
            else if (ab > aa + 1e-6 && B.lt < A.lt) n++;
          }
        }
      }
    }
    e.order = saved;
    return n;
  };
  for (let pass = 0; pass < 6; pass++) {
    let changed = false;
    for (const e of edges) {
      if (e.order.length < 2 || e.order.length > 6) continue;
      let best = e.order, bestC = crossingsOf(e, e.order);
      if (bestC === 0) continue;
      for (const p of permutations(e.order)) {
        const c = crossingsOf(e, p);
        if (c < bestC) { bestC = c; best = p; }
      }
      if (best !== e.order) { e.order = best; changed = true; }
    }
    if (!changed) break;
  }
  const offsetOf = (e, li) => slot(e, li) * SP;
  let maxOff = 0;
  for (const e of edges) maxOff = Math.max(maxOff, ((e.order.length - 1) / 2) * SP);
  const R = Math.max(G * 0.45, maxOff + LW * 1.2);

  /* ---------- line geometry ---------- */
  const toPx = (p) => [p[0] * G, p[1] * G];
  for (const e of edges) e.px = e.route.map(toPx);

  const geoms = [];
  doc.lines.forEach((l, li) => {
    l.geoms = [];
    for (const path of l.paths) {
      const verts = [];
      const segDashed = [];
      path.seq.forEach((t, i) => {
        const r = travel(t.e.px, t.fwd);
        const o = offsetOf(t.e, li) * (t.fwd ? 1 : -1);
        const pts = offsetRoute(r, o);
        const dashed = l.dashed || t.e.a.planned || t.e.b.planned;
        const from = t.fwd ? t.e.a : t.e.b;
        const to = t.fwd ? t.e.b : t.e.a;
        if (i === 0) verts.push({ p: pts[0], o, st: from });
        else {
          const last = verts[verts.length - 1];
          const dPrev = unit(sub(last.p, verts[verts.length - 2].p));
          const dNext = unit(sub(pts[1], pts[0]));
          const ang = angleDeg(dPrev, dNext);
          let joined = false;
          if (ang > 0.5 && ang < 179.5) {
            const X = lineIntersect(last.p, dPrev, pts[0], dNext);
            if (X && dist(X, last.p) < G && dist(X, pts[0]) < G) { last.p = X; last.o = (last.o + o) / 2; joined = true; }
          } else if (dist(last.p, pts[0]) < 0.5) joined = true;
          if (!joined) { last.jog = true; verts.push({ p: pts[0], o, st: from, jog: true }); segDashed.push(dashed); }
        }
        for (let j = 1; j < pts.length; j++) { verts.push({ p: pts[j], o, st: j === pts.length - 1 ? to : null }); segDashed.push(dashed); }
      });
      if (path.loop && verts.length > 3) {
        const a = verts[0], b = verts[verts.length - 1];
        const X = lineIntersect(b.p, unit(sub(b.p, verts[verts.length - 2].p)), a.p, unit(sub(verts[1].p, a.p)));
        if (X && dist(X, a.p) < G) { a.p = X; b.p = X; }
      }
      for (const v of verts) if (v.st) v.st.attach.push({ li, p: v.p });
      const g = { li, verts, segDashed, loop: path.loop };
      l.geoms.push(g);
      geoms.push(g);
    }
  });

  /* ---------- station markers ---------- */
  const transferKeys = new Set();
  const transfers = [];
  for (const t of doc.transfers) {
    const a = doc.stations.get(stationKey(t.a)), b = doc.stations.get(stationKey(t.b));
    if (!a || !b || a.x == null || b.x == null) { warn('transfer', `Transfer "${t.a} ~ ${t.b}" names an unknown station.`, t.ln); continue; }
    transferKeys.add(a.key); transferKeys.add(b.key);
    transfers.push({ a, b });
  }

  for (const st of placed) {
    const pts = st.attach.map((a) => a.p);
    if (!pts.length) pts.push(toPx([st.x, st.y]));
    const multi = st.lines.length > 1 || transferKeys.has(st.key);
    // Hubs should read as hubs: [major] and every line beyond the second make the marker larger.
    const grow = multi ? 1 + 0.08 * Math.min(4, Math.max(0, st.lines.length - 2)) : 1;
    const baseR = LW * (multi ? 0.84 : 0.64) * (st.major ? 1.3 : 1) * grow;
    let mk;
    if (!multi) mk = { type: 'dot', c: pts[0], r: baseR, color: st.lines.length ? doc.lines[st.lines[0]].hex : theme.ink };
    else {
      let p = pts[0], q = pts[0], best = -1;
      for (const a of pts) for (const b of pts) { const d = dist(a, b); if (d > best) { best = d; p = a; q = b; } }
      const inLine = pts.every((z) => distToSegment(z, p, q) < 1.6);
      if (best < 1.5) mk = { type: 'ring', c: mul(add(p, q), 0.5), r: baseR };
      // a [major] station across one to three tracks gets a ring: a short slanted capsule does not look like a hub
      else if (inLine && !(st.major && best <= SP * 2.05)) mk = { type: 'capsule', p, q, r: baseR, c: mul(add(p, q), 0.5) };
      else {
        const e = enclosingCircle(pts);
        mk = { type: 'ring', c: e.c, r: e.r + baseR };
      }
    }
    const sw = mk.type === 'dot' ? LW * 0.42 : LW * 0.36;
    mk.sw = sw;
    if (mk.type === 'capsule') {
      const x0 = Math.min(mk.p[0], mk.q[0]) - mk.r - sw / 2, y0 = Math.min(mk.p[1], mk.q[1]) - mk.r - sw / 2;
      mk.box = { x: x0, y: y0, w: Math.abs(mk.p[0] - mk.q[0]) + 2 * mk.r + sw, h: Math.abs(mk.p[1] - mk.q[1]) + 2 * mk.r + sw };
    } else mk.box = { x: mk.c[0] - mk.r - sw / 2, y: mk.c[1] - mk.r - sw / 2, w: 2 * mk.r + sw, h: 2 * mk.r + sw };
    st.marker = mk;
  }

  /* ---------- zones & rivers ---------- */
  const zones = doc.zones.map((z) => {
    const x = z.x1 * G - G * 0.55, y = z.y1 * G - G * 0.55;
    const rect = { x, y, w: (z.x2 - z.x1) * G + G * 1.1, h: (z.y2 - z.y1) * G + G * 1.1 };
    const zfs = Math.max(9, FS * 0.78);
    const lbl = { x: x + 12, y: y + 10, w: textWidth(z.name.toUpperCase(), zfs, true) * 1.08, h: zfs * 1.2, fs: zfs };
    return { ...z, rect, lbl, fill: z.color ? mix(expandHex(z.color), theme.bg, theme.id === 'night' ? 0.82 : 0.86) : theme.zone };
  });
  const riverW = LW * 2.6;
  const rivers = doc.rivers.map((rv) => ({ ...rv, px: rv.pts.map(toPx) }));

  /* ---------- labels ---------- */
  const segs = [];
  for (const g of geoms) {
    for (let i = 0; i < g.verts.length - 1; i++) segs.push([g.verts[i].p, g.verts[i + 1].p, g.li]);
  }
  const placedLabels = [];
  const labelOwners = [];
  const markerBoxes = placed.map((st) => ({ st, box: st.marker.box }));
  let netX0 = Infinity, netX1 = -Infinity; // left and right ends of the network
  for (const sg of segs) netX0 = Math.min(netX0, sg[0][0], sg[1][0]), netX1 = Math.max(netX1, sg[0][0], sg[1][0]);
  for (const m of markerBoxes) netX0 = Math.min(netX0, m.box.x), netX1 = Math.max(netX1, m.box.x + m.box.w);

  const labelSize = (st) => {
    const nameLines = st.name.split('\n');
    const noteLines = st.note ? st.note.split('\n') : [];
    const fs = st.major ? FS * 1.1 : FS;
    const bold = st.major || st.lines.length > 1;
    let w = 0;
    for (const t of nameLines) w = Math.max(w, textWidth(t, fs, bold));
    for (const t of noteLines) w = Math.max(w, textWidth(t, NFS));
    const h = nameLines.length * fs * 1.2 + (noteLines.length ? noteLines.length * NFS * 1.25 + 1 : 0);
    return { w, h, fs, bold, nameLines, noteLines };
  };

  const boxFor = (mk, dir, w, h, push = 0) => {
    const b = mk.box;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, hw = b.w / 2, hh = b.h / 2;
    const gap = Math.max(4, LW * 0.6) + push;
    const dg = gap * 0.55;
    // round markers: diagonal labels sit off the circle's 45° point; capsules: off the box corner
    const k = mk.type === 'capsule' ? 1 : 0.72;
    switch (dir) {
      case 'e': return { x: cx + hw + gap, y: cy - h / 2, w, h, anchor: 'start' };
      case 'w': return { x: cx - hw - gap - w, y: cy - h / 2, w, h, anchor: 'end' };
      case 'n': return { x: cx - w / 2, y: cy - hh - gap - h, w, h, anchor: 'middle' };
      case 's': return { x: cx - w / 2, y: cy + hh + gap, w, h, anchor: 'middle' };
      case 'ne': return { x: cx + hw * k + dg, y: cy - hh * k - dg - h, w, h, anchor: 'start' };
      case 'nw': return { x: cx - hw * k - dg - w, y: cy - hh * k - dg - h, w, h, anchor: 'end' };
      case 'se': return { x: cx + hw * k + dg, y: cy + hh * k + dg, w, h, anchor: 'start' };
      default: return { x: cx - hw * k - dg - w, y: cy + hh * k + dg, w, h, anchor: 'end' }; // sw
    }
  };

  const incident = (st) => {
    const ds = [];
    for (const g of geoms) {
      g.verts.forEach((v, i) => {
        if (v.st !== st) return;
        for (const step of [-1, 1]) {
          const d = exitDir(g.verts, i, step, outsideMarker(st.marker, v.p, LW));
          if (d) ds.push(d);
        }
      });
    }
    return ds;
  };

  const prevOnLine = new Map();
  doc.lines.forEach((l) => l.paths.forEach((p) => p.stops.forEach((st, i) => { if (i > 0 && !prevOnLine.has(st)) prevOnLine.set(st, p.stops[i - 1]); })));

  const order = [];
  const seen = new Set();
  const enqueue = (st) => { if (st && st.marker && !seen.has(st)) { seen.add(st); order.push(st); } };
  placed.filter((st) => st.dir).forEach(enqueue);
  placed.filter((st) => st.lines.length > 1).sort((a, b) => b.lines.length - a.lines.length).forEach(enqueue);
  doc.lines.forEach((l) => l.paths.forEach((p) => p.stops.forEach(enqueue)));
  placed.forEach(enqueue);

  const scoreBox = (st, box, dir, inc) => {
    const pad = { x: box.x - 2, y: box.y - 1, w: box.w + 4, h: box.h + 2 };
    let s = 0;
    for (const o of placedLabels) s += 14 * rectOverlapArea(pad, o.box);
    for (const m of markerBoxes) if (m.st !== st) s += 14 * rectOverlapArea(pad, m.box);
    const fat = { x: pad.x - LW / 2, y: pad.y - LW / 2, w: pad.w + LW, h: pad.h + LW }; // lines have width
    for (const sg of segs) if (segIntersectsRect(sg[0], sg[1], fat)) s += 420;
    const dv = unit(DIRS[dir]);
    for (const d of inc) if (dot(dv, d) > 0.9) s += 300;
    if (dir.length === 2) s += 22;
    // a label pushed sideways past either end of the network makes the whole map wider
    if (/[ew]/.test(dir) && Number.isFinite(netX0)) s += 1.2 * (Math.max(0, netX0 - G * 0.5 - box.x) + Math.max(0, box.x + box.w - netX1 - G * 0.5));
    const pv = prevOnLine.get(st);
    if (pv && pv.label && !pv.dir && pv.label.dir === dir) s -= 35; // follow the neighbour's side, unless that side was forced
    return s;
  };

  const nm = (st) => st.name.replace(/\n/g, ' ');
  const labelHits = (st, box) => {
    const pad = { x: box.x - 2, y: box.y - 1, w: box.w + 4, h: box.h + 2 };
    const fat = { x: pad.x - LW / 2, y: pad.y - LW / 2, w: pad.w + LW, h: pad.h + LW };
    const hits = [];
    const add = (t) => { if (!hits.includes(t)) hits.push(t); };
    for (const sg of segs) if (segIntersectsRect(sg[0], sg[1], fat)) add(`line "${doc.lines[sg[2]].name}"`);
    placedLabels.forEach((L, i) => { if (rectOverlapArea(pad, L.box) > 4) add(`the label of "${nm(labelOwners[i])}"`); });
    for (const m of markerBoxes) if (m.st !== st && rectOverlapArea(pad, m.box) > 4) add(`station "${nm(m.st)}"`);
    return hits;
  };
  const labelProblem = (st, size, inc, best) => {
    const hits = labelHits(st, best.box);
    const what = hits.length ? hits.slice(0, 3).join(', ') + (hits.length > 3 ? ' and more' : '') : 'something';
    const free = CANDIDATE_DIRS.filter((d) => [0, 1].some((k) => scoreBox(st, boxFor(st.marker, d, size.w, size.h, k * FS * 0.9), d, inc) < 300));
    const nameW = Math.max(...size.nameLines.map((t) => textWidth(t, size.fs, size.bold)));
    const noteW = size.noteLines.length ? Math.max(...size.noteLines.map((t) => textWidth(t, NFS))) : 0;
    const narrower = noteW > nameW * 1.15
      ? 'shorten its note or break the note with \\n (it is the widest part of the label)'
      : 'break the name with \\n';
    if (st.dir && free.length) {
      return `The label of "${nm(st)}" is forced to [${st.dir}] and hits ${what} there. Free sides: ${free.join(', ')}. Use one of those or remove [${st.dir}].`;
    }
    const taken = new Set(inc.map((d) => ((Math.round(Math.atan2(d[1], d[0]) / (Math.PI / 4)) % 8) + 8) % 8));
    if (taken.size >= 5) {
      return `The label of "${nm(st)}" hits ${what}: lines leave "${nm(st)}" in ${taken.size} of 8 directions, so no side is left for it. Free a side: add a waypoint ("- @x,y") so one line leaves in a direction another line already uses, or move one of its neighbours.`;
    }
    return `The label of "${nm(st)}" hits ${what}, and no side of the station is free. Move "${nm(st)}" or its neighbour about one grid unit, or ${narrower}.`;
  };

  for (const st of order) {
    const size = labelSize(st);
    const inc = incident(st);
    const dirs = st.dir ? [st.dir] : CANDIDATE_DIRS;
    let best = null;
    // Try each side close to the station first, then a little further out
    // (busy interchanges with diagonals often need the label pushed clear).
    for (let k = 0; k < 4 && !(best && best.score < 300); k++) {
      for (const dir of dirs) {
        const box = boxFor(st.marker, dir, size.w, size.h, k * FS * 0.9);
        const score = scoreBox(st, box, dir, inc) + k * 70;
        if (!best || score < best.score) best = { dir, box, score };
      }
    }
    st.label = { ...size, dir: best.dir, box: best.box, anchor: best.box.anchor, score: best.score };
    if (best.score >= 400) warn('label', labelProblem(st, size, inc, best), st.ln);
    placedLabels.push(st.label);
    labelOwners.push(st);
  }

  /* ---------- zones grow around their stations' labels; each zone name takes the freest corner ---------- */
  const zoneLabelBoxes = [];
  for (const z of zones) {
    const inside = placed.filter((st) => st.x >= z.x1 - 1e-9 && st.x <= z.x2 + 1e-9 && st.y >= z.y1 - 1e-9 && st.y <= z.y2 + 1e-9);
    let x0 = z.rect.x, y0 = z.rect.y, x1 = z.rect.x + z.rect.w, y1 = z.rect.y + z.rect.h;
    for (const st of inside) {
      for (const b of [st.marker.box, st.label.box]) {
        x0 = Math.min(x0, b.x - 10); y0 = Math.min(y0, b.y - 8); x1 = Math.max(x1, b.x + b.w + 10); y1 = Math.max(y1, b.y + b.h + 8);
      }
    }
    z.rect = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    if (!z.name) continue;
    const { w, h } = z.lbl, r = z.rect, ix = 12, iy = 10;
    const cands = [
      [r.x + ix, r.y + iy], [r.x + r.w - ix - w, r.y + iy], [r.x + ix, r.y + r.h - iy - h], [r.x + r.w - ix - w, r.y + r.h - iy - h],
      [r.x + ix, r.y - h - 2], [r.x + ix, r.y + r.h + 2],
    ];
    let pick = null;
    cands.forEach(([x, y], i) => {
      const box = { x, y, w, h };
      const fat = { x: x - LW / 2 - 2, y: y - LW / 2 - 2, w: w + LW + 4, h: h + LW + 4 };
      let sc = i * 4;
      for (const sg of segs) if (segIntersectsRect(sg[0], sg[1], fat)) sc += 400;
      for (const m of markerBoxes) sc += 12 * rectOverlapArea(box, m.box);
      for (const L of placedLabels) sc += 12 * rectOverlapArea(box, L.box);
      for (const o of zoneLabelBoxes) sc += 12 * rectOverlapArea(box, o);
      if (!pick || sc < pick.sc) pick = { box, sc, i };
    });
    // a name that had to go above or below the box pulls the zone's edge out to enclose it
    if (pick.i === 4) z.rect = { ...r, y: pick.box.y - iy, h: r.y + r.h - (pick.box.y - iy) };
    if (pick.i === 5) z.rect = { ...r, h: pick.box.y + h + iy - r.y };
    z.lbl = { ...z.lbl, x: pick.box.x, y: pick.box.y };
    zoneLabelBoxes.push(pick.box);
    if (pick.sc >= 400) warn('zone', `The name of zone "${z.name}" is crossed by a line in every corner. Make the zone a unit bigger on a side no line uses, or route the lines away from its corners.`, z.ln);
  }

  /* ---------- river labels: the stretch of river with the fewest lines crossing it ---------- */
  const rfs = FS * 0.9;
  for (const rv of rivers) {
    if (!rv.label) continue;
    const samples = sampleSmooth(rv.px);
    const total = samples[samples.length - 1].s || 1;
    const w = textWidth(rv.label, rfs) * 1.25 + rfs;
    let best = null;
    for (let f = 0.12; f <= 0.881; f += 0.04) {
      const at = samples.find((q) => q.s >= f * total) || samples[samples.length - 1];
      const box = { x: at.p[0] - w / 2, y: at.p[1] - riverW * 0.5 - rfs * 1.5, w, h: rfs * 1.5 + riverW };
      let score = Math.abs(f - 0.5) * 40;
      for (const sg of segs) if (segIntersectsRect(sg[0], sg[1], box)) score += 500;
      for (const L of placedLabels) score += 4 * rectOverlapArea(box, L.box);
      for (const m of markerBoxes) score += 4 * rectOverlapArea(box, m.box);
      if (!best || score < best.score) best = { f, score };
    }
    rv.labelAt = best.f;
  }

  /* ---------- canvas ---------- */
  const bb = new Box();
  for (const g of geoms) for (const v of g.verts) bb.point(v.p, LW);
  for (const st of placed) { bb.rect(st.marker.box); bb.rect(st.label.box); }
  for (const z of zones) { bb.rect(z.rect); if (z.name) bb.rect(z.lbl); }
  for (const rv of rivers) for (const p of rv.px) bb.point(p, riverW);
  if (bb.empty) bb.point([0, 0], G);

  const M = Math.round(G * 0.85);
  const TFS = Math.round(FS * 2.35);
  const SFS = Math.round(FS * 1.15);
  const titleLines = doc.title ? doc.title.split('\n') : [];
  const subLines = doc.subtitle ? doc.subtitle.split('\n') : [];
  let headH = 0;
  if (titleLines.length) headH += titleLines.length * TFS * 1.12;
  if (subLines.length) headH += (titleLines.length ? 10 : 0) + subLines.length * SFS * 1.45;
  if (headH) headH += Math.round(G * 0.55);
  let headW = 0;
  for (const t of titleLines) headW = Math.max(headW, textWidth(t, TFS, true));
  for (const t of subLines) headW = Math.max(headW, textWidth(t, SFS));

  const legendMode = String(doc.options.legend || 'auto').toLowerCase();
  const showLegend = legendMode !== 'none' && legendMode !== 'off' && doc.lines.length > 0;
  const LFS = FS;
  const swatch = Math.round(LW * 4.2);
  const items = showLegend ? doc.lines.map((l, li) => {
    const w = swatch + 10 + Math.max(textWidth(l.name, LFS, true), l.desc ? textWidth(l.desc, NFS) : 0);
    return { li, name: l.name, desc: l.desc, hex: l.hex, dashed: l.dashed, w };
  }) : [];
  const hasDesc = items.some((it) => it.desc);
  const rowH = hasDesc ? LFS * 1.25 + NFS * 1.3 + 12 : LFS * 1.25 + 10;
  const availW = Math.max(bb.w, headW, 520);
  const colGap = 34;
  let rows = [], row = [], rowW = 0;
  for (const it of items) {
    if (row.length && rowW + colGap + it.w > availW) { rows.push(row); row = []; rowW = 0; }
    rowW += (row.length ? colGap : 0) + it.w;
    row.push(it);
  }
  if (row.length) rows.push(row);
  const legendW = rows.reduce((m, r) => Math.max(m, r.reduce((s, it, i) => s + it.w + (i ? colGap : 0), 0)), 0);
  const legendH = rows.length ? rows.length * rowH : 0;

  const credit = flag(doc.options.credit, opts.credit ?? true);
  const footnote = doc.options.footnote || '';
  const footH = credit || footnote ? NFS * 2.2 : 0;

  const W = Math.ceil(Math.max(bb.w, headW, legendW) + 2 * M);
  const tx = M - bb.x0 + Math.max(0, (Math.max(headW, legendW) - bb.w) / 2) * 0;
  const ty = M + headH - bb.y0;
  const legendY = M + headH + bb.h + (rows.length ? Math.round(G * 0.6) : 0);
  const footY = legendY + legendH + (footH ? Math.round(G * 0.3) : 0);
  const H = Math.ceil(footY + footH + M * 0.55);

  let y = 0;
  rows.forEach((r) => {
    let x = M;
    r.forEach((it) => { it.x = x; it.y = legendY + y; x += it.w + colGap; });
    y += rowH;
  });

  return {
    doc, theme, G, LW, SP, FS, NFS, TFS, SFS, LFS, R, M, W, H, tx, ty,
    edges, geoms, placed, zones, rivers, riverW, transfers,
    head: { titleLines, subLines, headH },
    legend: { items, rowH, swatch, show: showLegend && items.length > 0 },
    foot: { credit, footnote, y: footY + NFS * 1.4 },
    lang: docLang(doc),
    bounds: bb,
    diagnostics: diags,
  };
}

/* ========================================================================== */
/* Lint                                                                       */
/* ========================================================================== */

/** Structural checks an agent can act on. Returns diagnostics + stats. */
export function lint(scene) {
  const { doc, edges, placed } = scene;
  const out = [];
  const add = (level, code, message, line) => out.push({ level, code, message, line });
  const lineNames = (e) => e.lines.map((li) => `"${doc.lines[li].name}"`).join(' and ');

  for (const e of edges) {
    for (const st of placed) {
      if (st === e.a || st === e.b) continue;
      if (distToPolyline([st.x, st.y], e.route) < 0.3) {
        add('warn', 'through', `${lineNames(e)} passes through "${st.name.replace(/\n/g, ' ')}" (${st.x},${st.y}) without stopping, between "${e.a.name.replace(/\n/g, ' ')}" and "${e.b.name.replace(/\n/g, ' ')}". Move the station off the track, or list it on that line.`, st.ln);
      }
    }
  }

  const reported = new Set();
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const e = edges[i], f = edges[j];
      let overlap = 0;
      for (let a = 0; a < e.route.length - 1; a++) {
        for (let b = 0; b < f.route.length - 1; b++) overlap += collinearOverlap(e.route[a], e.route[a + 1], f.route[b], f.route[b + 1]);
      }
      if (overlap > 0.3) {
        const k = `${e.id}-${f.id}`;
        if (!reported.has(k)) {
          reported.add(k);
          const fork = [e.a, e.b].find((x) => x === f.a || x === f.b);
          const fix = fork
            ? `They leave "${fork.name.replace(/\n/g, ' ')}" in the same direction. Send them out of it in different directions (for example one east and one south-east), or let them share the next station too.`
            : 'Make them share the same stations so they run side by side, or move one of them.';
          add('warn', 'overlap', `${lineNames(e)} and ${lineNames(f)} are drawn on top of each other for ${overlap.toFixed(1)} grid units (near "${e.a.name.replace(/\n/g, ' ')}"–"${e.b.name.replace(/\n/g, ' ')}" and "${f.a.name.replace(/\n/g, ' ')}"–"${f.b.name.replace(/\n/g, ' ')}"). ${fix}`, e.a.ln);
        }
      }
    }
  }

  let crossings = 0;
  const crossList = [];
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const e = edges[i], f = edges[j];
      if (e.lines.every((l) => f.lines.includes(l)) && f.lines.every((l) => e.lines.includes(l))) continue;
      for (let a = 0; a < e.route.length - 1; a++) {
        for (let b = 0; b < f.route.length - 1; b++) {
          if (segmentsCross(e.route[a], e.route[a + 1], f.route[b], f.route[b + 1])) {
            crossings++;
            if (crossList.length < 4) crossList.push(`${lineNames(e)} × ${lineNames(f)}`);
          }
        }
      }
    }
  }
  if (crossings > 0) add('info', 'crossings', `${crossings} place(s) where lines cross between stations (${crossList.join('; ')}${crossings > crossList.length ? '; …' : ''}). Fine on real maps, but fewer crossings read better.`);

  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i], b = placed[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 1 - 1e-9) add('warn', 'crowded', `"${a.name.replace(/\n/g, ' ')}" and "${b.name.replace(/\n/g, ' ')}" are only ${d.toFixed(2)} grid units apart. Keep stations at least 1 unit apart (2+ when they carry long labels).`, b.ln);
    }
  }

  for (const st of placed) {
    const longest = Math.max(...st.name.split('\n').map((t) => t.length));
    if (longest > 24) add('info', 'long-label', `"${st.name}" is long. Break it with \\n, e.g. "${st.name.slice(0, 14).trim()}\\n${st.name.slice(14).trim()}".`, st.ln);
  }

  // Two lines that both turn at an interchange but line up across it read as one line changing colour.
  const dirsAt = (st) => {
    const by = new Map();
    for (const g of scene.geoms) {
      const vs = g.verts;
      vs.forEach((v, i) => {
        if (v.st !== st) return;
        const far = (step) => exitDir(vs, i, step, outsideMarker(st.marker, v.p, scene.LW));
        const list = by.get(g.li) || [];
        for (const d of [far(-1), far(1)]) if (d) list.push(d);
        by.set(g.li, list);
      });
    }
    return by;
  };
  const straight = (list, d) => list.some((e) => dot(e, d) < -0.985);
  for (const st of placed) {
    if (st.lines.length < 2) continue;
    const by = dirsAt(st);
    const ids = [...by.keys()];
    let hit = null;
    for (let i = 0; i < ids.length && !hit; i++) {
      for (let j = 0; j < ids.length && !hit; j++) {
        if (i === j) continue;
        const A = by.get(ids[i]), B = by.get(ids[j]);
        if (A.length < 2 || B.length < 2) continue;
        for (const a of A) {
          if (straight(A, a)) continue;
          for (const b of B) {
            if (dot(a, b) < -0.985 && !straight(B, b)) { hit = [ids[i], ids[j]]; break; }
          }
          if (hit) break;
        }
      }
    }
    if (hit) {
      const [A, B] = hit.map((li) => `"${doc.lines[li].name}"`);
      // where only two lines meet the straight reading wins; at a busy hub readers expect lines to turn
      add(st.lines.length === 2 ? 'warn' : 'info', 'swap', `At "${st.name.replace(/\n/g, ' ')}" both ${A} and ${B} turn, but one arrives in a straight line with where the other leaves, so ${A} seems to turn into ${B}. Let one of them pass straight through: move a neighbouring station or add a waypoint.`, st.ln);
    }
  }

  // A capsule off the 45° grid looks broken. Name the line whose turn at the station causes it.
  for (const st of placed) {
    const mk = st.marker;
    if (!mk || mk.type !== 'capsule') continue;
    const deg = (Math.atan2(mk.q[1] - mk.p[1], mk.q[0] - mk.p[0]) * 180 / Math.PI + 360) % 45;
    if (Math.min(deg, 45 - deg) <= 4) continue;
    const name = st.name.replace(/\n/g, ' ');
    const turning = [...dirsAt(st).entries()].filter(([, list]) => list.length >= 2 && !list.some((d) => straight(list, d))).map(([li]) => `"${doc.lines[li].name}"`);
    if (turning.length) {
      const who = turning.join(' and ');
      add('warn', 'tilt', `${who} ${turning.length > 1 ? 'turn' : 'turns'} at "${name}" while sharing track with another line, so its interchange marker is drawn at a slant. Add a waypoint ("- @x,y") on ${who} about one unit before "${name}" so the turn happens beside the station, or move the station one unit along the shared track.`, st.ln);
    } else {
      add('warn', 'tilt', `"${name}" sits exactly where its parallel lines bend, so its interchange marker is drawn at a slant. Move the station one grid unit onto the straight part, or add a waypoint ("- @x,y") on each line so the bend happens beside the station.`, st.ln);
    }
  }

  // Large empty areas inside the map (agents can't always see them in a downscaled PNG).
  if (placed.length > 3 && !scene.bounds.empty) {
    const G = scene.G, b = scene.bounds;
    const cx0 = Math.floor(b.x0 / G), cy0 = Math.floor(b.y0 / G), cx1 = Math.ceil(b.x1 / G), cy1 = Math.ceil(b.y1 / G);
    const nx = cx1 - cx0, ny = cy1 - cy0;
    if (nx > 0 && ny > 0 && nx * ny < 40000) {
      const used = Array.from({ length: ny }, () => new Uint8Array(nx));
      const mark = (x, y) => { const i = Math.floor(x / G) - cx0, j = Math.floor(y / G) - cy0; if (i >= 0 && j >= 0 && i < nx && j < ny) used[j][i] = 1; };
      const markRect = (r) => { for (let x = r.x; x <= r.x + r.w + 1e-6; x += G / 3) for (let y = r.y; y <= r.y + r.h + 1e-6; y += G / 3) mark(x, y); mark(r.x + r.w, r.y + r.h); };
      for (const g of scene.geoms) {
        for (let i = 0; i < g.verts.length - 1; i++) {
          const p = g.verts[i].p, q = g.verts[i + 1].p, n = Math.max(1, Math.ceil(dist(p, q) / (G / 4)));
          for (let k = 0; k <= n; k++) mark(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n);
        }
      }
      for (const st of placed) { markRect(st.marker.box); markRect(st.label.box); }
      for (const z of scene.zones) markRect(z.rect);
      for (const rv of scene.rivers) for (const s of sampleSmooth(rv.px)) mark(s.p[0], s.p[1]);
      // largest all-empty rectangle of cells (histogram method)
      const h = new Array(nx).fill(0);
      let best = { area: 0 };
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) h[i] = used[j][i] ? 0 : h[i] + 1;
        const stack = [];
        for (let i = 0; i <= nx; i++) {
          const cur = i < nx ? h[i] : 0;
          while (stack.length && h[stack[stack.length - 1]] >= cur) {
            const top = stack.pop();
            const height = h[top];
            const left = stack.length ? stack[stack.length - 1] + 1 : 0;
            const width = i - left;
            if (height >= 2 && width >= 3 && width * height > best.area) best = { area: width * height, x0: left, x1: i, y0: j - height + 1, y1: j + 1 };
          }
          stack.push(i);
        }
      }
      const share = best.area / (nx * ny);
      if (best.area >= 8 && share >= 0.12) {
        add('info', 'space', `There is an empty area around x ${best.x0 + cx0}–${best.x1 + cx0}, y ${best.y0 + cy0}–${best.y1 + cy0} (about ${Math.round(share * 100)}% of the map). A line, branch or spur could use it, or the layout can be tightened there.`);
      }
    }
  }

  const ratio = scene.W / Math.max(1, scene.H);
  if (placed.length > 1 && ratio > 2.6) {
    add('info', 'shape', `The map is about ${ratio.toFixed(1)}:1, so it will shrink a lot in chats, slides and READMEs. If the story allows, fold the longest stretch into a second row or move a line above or below the others.`);
  } else if (placed.length > 3 && ratio < 1) {
    add('info', 'shape', `The map is taller than it is wide (about 1:${(1 / ratio).toFixed(1)}), so it will be small in READMEs and slides. If the story allows, spread the stations out horizontally or let two short lines share a row.`);
  }

  const interchanges = placed.filter((st) => st.lines.length > 1).length;
  if (placed.length > 90) add('info', 'size', `${placed.length} stations is a lot for one map. Consider splitting it or merging minor stops.`);

  const stats = {
    lines: doc.lines.length,
    stations: placed.length,
    interchanges,
    edges: edges.length,
    crossings,
    grid: scene.bounds.empty ? null : {
      x: [Math.min(...placed.map((s) => s.x)), Math.max(...placed.map((s) => s.x))],
      y: [Math.min(...placed.map((s) => s.y)), Math.max(...placed.map((s) => s.y))],
    },
    size: { width: scene.W, height: scene.H },
  };
  return { diagnostics: out, stats };
}

/* ========================================================================== */
/* SVG                                                                        */
/* ========================================================================== */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function linePathD(verts, from, to, R, LW) {
  let d = `M${fp(verts[from].p)}`;
  for (let k = from + 1; k < to; k++) {
    const prev = verts[k - 1].p, cur = verts[k].p, next = verts[k + 1].p;
    const v = verts[k];
    const l1 = dist(prev, cur), l2 = dist(cur, next);
    if (v.jog || verts[k - 1].jog && verts[k].jog || l1 < 0.5 || l2 < 0.5) { d += ` L${fp(cur)}`; continue; }
    const dIn = unit(sub(cur, prev)), dOut = unit(sub(next, cur));
    const th = Math.acos(clamp(dot(dIn, dOut), -1, 1));
    if (th < 0.01 || th > Math.PI - 0.05) { d += ` L${fp(cur)}`; continue; }
    const left = cross(dIn, dOut) < 0;
    let r = Math.max(LW * 0.75, R - v.o * (left ? 1 : -1));
    let t = r * Math.tan(th / 2);
    let maxT = Math.min(l1 * (k - 1 > from ? 0.5 : 0.9), l2 * (k + 1 < to ? 0.5 : 0.9));
    if (v.st) maxT = Math.min(maxT, LW * 0.8); // a bend at a station stays inside its marker
    if (t > maxT) { t = maxT; r = t / Math.tan(th / 2); }
    const a = sub(cur, mul(dIn, t)), b = add(cur, mul(dOut, t));
    d += ` L${fp(a)} A${r1(r)} ${r1(r)} 0 0 ${left ? 0 : 1} ${fp(b)}`;
  }
  d += ` L${fp(verts[to].p)}`;
  return d;
}

function cdata(s) { return `<![CDATA[${String(s).replace(/\]\]>/g, ']]]]><![CDATA[>')}]]>`; }

/** Render a laid-out scene to a standalone SVG string. */
export function renderSVG(scene, opts = {}) {
  const { doc, theme: T, LW, FS, NFS, TFS, SFS, LFS, R, M, W, H, tx, ty } = scene;
  const o = [];
  const title = doc.title || 'Metro map';
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}" class="metro-map" data-theme="${T.id}">`);
  o.push(`<title>${esc(title)}</title>`);
  if (doc.subtitle) o.push(`<desc>${esc(doc.subtitle)}</desc>`);
  if (opts.source !== false && doc.source) o.push(`<metadata id="metro-source" data-generator="metro-anything ${VERSION}">${cdata(doc.source)}</metadata>`);
  o.push(`<style>
.metro-map text{font-family:${T.font};}
.metro-map .lbl{font-size:${FS}px;font-weight:500;fill:${T.ink};paint-order:stroke;stroke:${T.halo};stroke-width:${r1(Math.max(3, FS * 0.28))}px;stroke-linejoin:round;}
.metro-map .lbl .b{font-weight:700;}
.metro-map .lbl .nt{font-size:${NFS}px;font-weight:400;fill:${T.muted};}
.metro-map .ttl{font-family:${T.titleFont};font-size:${TFS}px;font-weight:${T.titleWeight};fill:${T.ink};letter-spacing:-0.01em;}
.metro-map .sub{font-size:${SFS}px;fill:${T.muted};}
.metro-map .lg{font-size:${LFS}px;font-weight:600;fill:${T.ink};}
.metro-map .lgd{font-size:${NFS}px;fill:${T.muted};}
.metro-map .zn{font-size:${r1(Math.max(9, FS * 0.78))}px;font-weight:700;letter-spacing:0.08em;fill:${T.zoneInk};}
.metro-map .rv{font-size:${r1(FS * 0.9)}px;font-style:italic;fill:${T.riverInk};letter-spacing:0.12em;}
.metro-map .ft{font-size:${NFS}px;fill:${T.muted};}
.metro-map .ln,.metro-map .cs{fill:none;stroke-linecap:round;stroke-linejoin:round;}
</style>`);
  o.push(`<rect width="${W}" height="${H}" fill="${T.bg}"/>`);
  o.push(`<g transform="translate(${r1(tx)},${r1(ty)})">`);

  if (opts.debug) {
    const ys = scene.bounds;
    const gx0 = Math.floor(ys.x0 / scene.G), gx1 = Math.ceil(ys.x1 / scene.G);
    const gy0 = Math.floor(ys.y0 / scene.G), gy1 = Math.ceil(ys.y1 / scene.G);
    const G = scene.G;
    o.push('<g class="grid">');
    for (let gx = gx0; gx <= gx1; gx++) o.push(`<line x1="${gx * G}" y1="${gy0 * G}" x2="${gx * G}" y2="${gy1 * G}" stroke="${T.grid}" stroke-width="${gx % 5 ? 1 : 2.2}"/>`);
    for (let gy = gy0; gy <= gy1; gy++) o.push(`<line x1="${gx0 * G}" y1="${gy * G}" x2="${gx1 * G}" y2="${gy * G}" stroke="${T.grid}" stroke-width="${gy % 5 ? 1 : 2.2}"/>`);
    // coordinates along the edges only, so they never sit on top of station labels
    for (let gx = gx0; gx <= gx1; gx++) {
      o.push(`<text x="${gx * G}" y="${gy0 * G - 8}" text-anchor="middle" font-size="11" font-weight="600" fill="${T.muted}">${gx}</text>`);
      o.push(`<text x="${gx * G}" y="${gy1 * G + 17}" text-anchor="middle" font-size="11" font-weight="600" fill="${T.muted}">${gx}</text>`);
    }
    for (let gy = gy0; gy <= gy1; gy++) {
      o.push(`<text x="${gx0 * G - 8}" y="${gy * G + 4}" text-anchor="end" font-size="11" font-weight="600" fill="${T.muted}">${gy}</text>`);
      o.push(`<text x="${gx1 * G + 8}" y="${gy * G + 4}" font-size="11" font-weight="600" fill="${T.muted}">${gy}</text>`);
    }
    o.push('</g>');
  }

  if (scene.zones.length) {
    o.push('<g class="zones">');
    for (const z of scene.zones) {
      o.push(`<rect x="${r1(z.rect.x)}" y="${r1(z.rect.y)}" width="${r1(z.rect.w)}" height="${r1(z.rect.h)}" rx="${r1(scene.G * 0.28)}" fill="${z.fill}"/>`);
      if (z.name) o.push(`<text class="zn" x="${r1(z.lbl.x)}" y="${r1(z.lbl.y + z.lbl.fs)}">${esc(z.name.toUpperCase())}</text>`);
    }
    o.push('</g>');
  }

  if (scene.rivers.length) {
    o.push('<g class="rivers">');
    scene.rivers.forEach((rv, i) => {
      const d = smoothPath(rv.px);
      o.push(`<path id="river-${i}" d="${d}" fill="none" stroke="${T.river}" stroke-width="${r1(scene.riverW)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      if (rv.label) o.push(`<text class="rv" dy="${r1(-scene.riverW * 0.75)}"><textPath href="#river-${i}" startOffset="${Math.round((rv.labelAt ?? 0.5) * 1000) / 10}%" text-anchor="middle">${esc(rv.label)}</textPath></text>`);
    });
    o.push('</g>');
  }

  o.push('<g class="lines">');
  doc.lines.forEach((l, li) => {
    if (!l.geoms || !l.geoms.length) return;
    o.push(`<g class="line" data-line="${li}"><title>${esc(l.name)}${l.desc ? ` · ${esc(l.desc)}` : ''}</title>`);
    const pieces = [];
    for (const g of l.geoms) {
      const n = g.verts.length;
      if (n < 2) continue;
      let start = 0;
      for (let k = 1; k <= n - 1; k++) {
        const style = g.segDashed[k - 1];
        const nextStyle = k < n - 1 ? g.segDashed[k] : null;
        if (nextStyle !== style) { pieces.push({ d: linePathD(g.verts, start, k, R, LW), dashed: style }); start = k; }
      }
    }
    for (const p of pieces) o.push(`<path class="cs" d="${p.d}" stroke="${T.bg}" stroke-width="${r1(LW + Math.max(3, LW * 0.5))}"/>`);
    for (const p of pieces) {
      const dash = p.dashed ? ` stroke-dasharray="${r1(LW * 0.9)} ${r1(LW * 2)}"` : ''; // round caps add one LW to each dash
      o.push(`<path class="ln" d="${p.d}" stroke="${l.hex}" stroke-width="${r1(LW)}"${dash}/>`);
    }
    o.push('</g>');
  });
  o.push('</g>');

  if (scene.transfers.length) {
    o.push('<g class="transfers">');
    for (const t of scene.transfers) {
      const a = t.a.marker.c, b = t.b.marker.c;
      o.push(`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${T.ink}" stroke-width="${r1(LW * 1.9)}" stroke-linecap="round"/>`);
      o.push(`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${T.station}" stroke-width="${r1(LW * 1.9 - LW * 0.72)}" stroke-linecap="round"/>`);
    }
    o.push('</g>');
  }

  o.push('<g class="stations">');
  for (const st of scene.placed) {
    const mk = st.marker;
    const dl = st.lines.join(' ');
    const dash = st.planned ? ` stroke-dasharray="${r1(LW * 0.55)} ${r1(LW * 0.45)}"` : '';
    const tip = `<title>${esc(st.name.replace(/\n/g, ' '))}${st.note ? ` · ${esc(st.note.replace(/\n/g, ' '))}` : ''}</title>`;
    if (mk.type === 'dot') {
      o.push(`<circle class="stn" data-lines="${dl}" cx="${r1(mk.c[0])}" cy="${r1(mk.c[1])}" r="${r1(mk.r)}" fill="${T.station}" stroke="${mk.color}" stroke-width="${r1(mk.sw)}"${dash}>${tip}</circle>`);
    } else if (mk.type === 'ring') {
      o.push(`<circle class="stn" data-lines="${dl}" cx="${r1(mk.c[0])}" cy="${r1(mk.c[1])}" r="${r1(mk.r)}" fill="${T.station}" stroke="${T.ink}" stroke-width="${r1(mk.sw)}"${dash}>${tip}</circle>`);
    } else {
      // stadium outline around p–q, drawn as one path so it can be dashed
      const u = unit(sub(mk.q, mk.p));
      const nrm = mul([-u[1], u[0]], mk.r);
      const a = add(mk.p, nrm), b = add(mk.q, nrm), c = sub(mk.q, nrm), d = sub(mk.p, nrm);
      const rr = r1(mk.r);
      o.push(`<path class="stn" data-lines="${dl}" d="M${fp(a)} L${fp(b)} A${rr} ${rr} 0 0 0 ${fp(c)} L${fp(d)} A${rr} ${rr} 0 0 0 ${fp(a)} Z" fill="${T.station}" stroke="${T.ink}" stroke-width="${r1(mk.sw)}"${dash}>${tip}</path>`);
    }
  }
  o.push('</g>');

  o.push('<g class="labels">');
  for (const st of scene.placed) {
    const L = st.label;
    if (!L) continue;
    const ax = L.anchor === 'start' ? L.box.x : L.anchor === 'end' ? L.box.x + L.box.w : L.box.x + L.box.w / 2;
    let yy = L.box.y;
    const spans = [];
    L.nameLines.forEach((t) => {
      yy += L.fs * 0.93;
      spans.push(`<tspan x="${r1(ax)}" y="${r1(yy)}"${L.bold ? ' class="b"' : ''}${L.fs !== FS ? ` font-size="${r1(L.fs)}"` : ''}>${esc(t)}</tspan>`);
      yy += L.fs * 0.27;
    });
    L.noteLines.forEach((t, i) => {
      yy += NFS * (i ? 1.25 : 1.12);
      spans.push(`<tspan class="nt" x="${r1(ax)}" y="${r1(yy)}">${esc(t)}</tspan>`);
    });
    o.push(`<text class="lbl" data-lines="${st.lines.join(' ')}" text-anchor="${L.anchor}">${spans.join('')}</text>`);
  }
  o.push('</g>');
  o.push('</g>');

  const { titleLines, subLines } = scene.head;
  if (titleLines.length || subLines.length) {
    o.push('<g class="head">');
    let yy = M;
    titleLines.forEach((t) => { yy += TFS * 0.95; o.push(`<text class="ttl" x="${M}" y="${r1(yy)}">${esc(t)}</text>`); yy += TFS * 0.17; });
    if (titleLines.length && subLines.length) yy += 10;
    subLines.forEach((t) => { yy += SFS * 1.15; o.push(`<text class="sub" x="${M}" y="${r1(yy)}">${esc(t)}</text>`); yy += SFS * 0.3; });
    o.push('</g>');
  }

  if (scene.legend.show) {
    const { swatch } = scene.legend;
    o.push('<g class="legend">');
    for (const it of scene.legend.items) {
      const cy = it.y + LFS * 0.62;
      const dash = it.dashed ? ` stroke-dasharray="${r1(LW * 0.9)} ${r1(LW * 2)}"` : '';
      o.push(`<g class="lgi" data-line="${it.li}"><line x1="${r1(it.x + LW / 2)}" y1="${r1(cy)}" x2="${r1(it.x + swatch - LW / 2)}" y2="${r1(cy)}" stroke="${it.hex}" stroke-width="${r1(LW)}" stroke-linecap="round"${dash}/><text class="lg" x="${r1(it.x + swatch + 10)}" y="${r1(it.y + LFS * 0.98)}">${esc(it.name)}</text>${it.desc ? `<text class="lgd" x="${r1(it.x + swatch + 10)}" y="${r1(it.y + LFS * 1.25 + NFS * 1.05)}">${esc(it.desc)}</text>` : ''}</g>`);
    }
    o.push('</g>');
  }

  const { credit, footnote, y: fy } = scene.foot;
  if (footnote) o.push(`<text class="ft" x="${M}" y="${r1(fy)}">${esc(footnote)}</text>`);
  if (credit) o.push(`<text class="ft" x="${W - M}" y="${r1(fy)}" text-anchor="end" opacity="0.8">${scene.lang === 'zh' ? '用 metro-anything 绘制' : 'drawn with metro-anything'}</text>`);
  o.push('</svg>');
  return o.join('\n');
}

/* ========================================================================== */
/* Interactive HTML                                                           */
/* ========================================================================== */

/** Wrap the SVG in a self-contained page with pan/zoom, line focus and export buttons. */
export function renderHTML(scene, svg) {
  const T = scene.theme;
  const title = scene.doc.title || 'Metro map';
  const btnBg = T.id === 'night' ? '#1C232D' : '#FFFFFF';
  const zh = scene.lang === 'zh';
  const ui = zh
    ? { lang: 'zh-CN', hint: '滚轮缩放 · 拖动平移 · 悬停或点击线路可高亮', fit: '适应', fitTitle: '重置视图 (0)' }
    : { lang: 'en', hint: 'Scroll to zoom · drag to pan · hover a line to focus it', fit: 'Fit', fitTitle: 'Reset view (0)' };
  return `<!doctype html>
<html lang="${ui.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="generator" content="metro-anything ${VERSION}">
<title>${esc(title)}</title>
<style>
  html,body{margin:0;height:100%;background:${T.bg};color:${T.ink};font-family:${T.font};}
  #stage{position:fixed;top:0;left:0;right:0;bottom:56px;overflow:hidden;cursor:grab;touch-action:none;}
  #stage.drag{cursor:grabbing;}
  #stage svg{width:100%;height:100%;display:block;}
  .metro-map .line,.metro-map .stn,.metro-map .lbl,.metro-map .lgi{transition:opacity .18s ease;}
  .metro-map.focus .line:not(.on),.metro-map.focus .lgi:not(.on){opacity:.12;}
  .metro-map.focus .stn:not(.on),.metro-map.focus .lbl:not(.on){opacity:.18;}
  .metro-map .lgi{cursor:pointer;}
  .bar{position:fixed;right:16px;bottom:16px;display:flex;gap:8px;z-index:2;}
  .bar button{font:600 12px/1 ${T.font};padding:9px 12px;border-radius:8px;border:1px solid ${T.grid};background:${btnBg};color:${T.ink};cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.08);}
  .bar button:hover{border-color:${T.muted};}
  .hint{position:fixed;left:16px;bottom:18px;font-size:12px;color:${T.muted};z-index:2;}
  @media (max-width:560px){.hint{display:none;}}
</style>
</head>
<body>
<div id="stage">${svg}</div>
<div class="hint">${ui.hint}</div>
<div class="bar"><button id="fit" title="${ui.fitTitle}">${ui.fit}</button><button id="dl-svg">SVG</button><button id="dl-png">PNG</button></div>
<script>
(() => {
  const stage = document.getElementById('stage');
  const svg = stage.querySelector('svg');
  svg.removeAttribute('width'); svg.removeAttribute('height');
  const base = svg.getAttribute('viewBox').split(/\\s+/).map(Number);
  let vb = base.slice();
  const apply = () => svg.setAttribute('viewBox', vb.map((v) => v.toFixed(2)).join(' '));
  const pt = (e) => { const r = svg.getBoundingClientRect(); const s = Math.max(vb[2] / r.width, vb[3] / r.height); const ox = (r.width * s - vb[2]) / 2, oy = (r.height * s - vb[3]) / 2; return [vb[0] - ox + (e.clientX - r.left) * s, vb[1] - oy + (e.clientY - r.top) * s, s]; };
  stage.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = pt(e); const k = Math.exp(Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 60) * 0.0025); const nw = Math.min(base[2] * 4, Math.max(base[2] / 12, vb[2] * k)); const f = nw / vb[2]; vb = [x - (x - vb[0]) * f, y - (y - vb[1]) * f, vb[2] * f, vb[3] * f]; apply(); }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vb: vb.slice(), s: pt(e)[2] }; stage.classList.add('drag'); stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (!drag) return; vb[0] = drag.vb[0] - (e.clientX - drag.x) * drag.s; vb[1] = drag.vb[1] - (e.clientY - drag.y) * drag.s; apply(); });
  const end = () => { drag = null; stage.classList.remove('drag'); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  const fit = () => { vb = base.slice(); apply(); };
  document.getElementById('fit').onclick = fit;
  addEventListener('keydown', (e) => { if (e.key === '0') fit(); });
  const focus = (li) => {
    svg.classList.toggle('focus', li != null);
    svg.querySelectorAll('.line,.lgi').forEach((n) => n.classList.toggle('on', n.dataset.line === String(li)));
    svg.querySelectorAll('.stn,.lbl').forEach((n) => n.classList.toggle('on', li != null && (n.dataset.lines || '').split(' ').includes(String(li))));
  };
  let pinned = null;
  svg.querySelectorAll('.line,.lgi').forEach((n) => {
    n.addEventListener('mouseenter', () => { if (pinned == null) focus(n.dataset.line); });
    n.addEventListener('mouseleave', () => { if (pinned == null) focus(null); });
    n.addEventListener('click', (e) => { e.stopPropagation(); pinned = pinned === n.dataset.line ? null : n.dataset.line; focus(pinned); });
  });
  stage.addEventListener('click', () => { if (pinned != null) { pinned = null; focus(null); } });
  const name = (document.title || 'metro-map').replace(/[^\\w\\u4e00-\\u9fff-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'metro-map';
  const source = () => { const c = svg.cloneNode(true); c.setAttribute('viewBox', base.join(' ')); c.setAttribute('width', base[2]); c.setAttribute('height', base[3]); c.classList.remove('focus'); c.querySelectorAll('.on').forEach((n) => n.classList.remove('on')); return new XMLSerializer().serializeToString(c); };
  const save = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.' + ext; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  document.getElementById('dl-svg').onclick = () => save(new Blob([source()], { type: 'image/svg+xml' }), 'svg');
  document.getElementById('dl-png').onclick = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = base[2] * 2; c.height = base[3] * 2; const g = c.getContext('2d'); g.scale(2, 2); g.drawImage(img, 0, 0); c.toBlob((b) => save(b, 'png')); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source()); };
})();
</script>
</body>
</html>
`;
}

/* ========================================================================== */
/* One-call API                                                               */
/* ========================================================================== */

const LEVEL_ORDER = { error: 0, warn: 1, info: 2 };

/** Parse + lay out + lint + render in one go. */
export function compile(src, opts = {}) {
  const doc = parse(src);
  const scene = layout(doc, opts);
  const { diagnostics: lintDiags, stats } = lint(scene);
  const diagnostics = [...doc.diagnostics, ...scene.diagnostics, ...lintDiags]
    .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || (a.line ?? 0) - (b.line ?? 0));
  const svg = renderSVG(scene, opts);
  return { doc, scene, svg, diagnostics, stats, ok: !diagnostics.some((d) => d.level === 'error') };
}
