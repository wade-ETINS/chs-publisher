// Pixel-art toolkit for Common Health Sense reels. Logical canvas 216x146, shown 5x (1080x730).
// Brand palette (teal / cream / yellow) extended with shades for outline + light + shadow, like hand-made pixel art.
const W = 216, H = 146, FLOOR = 118;
const P = {
  ink: '#123f3b', ink2: '#1d5550',
  t0: '#0a4a44', t1: '#0F766E', t2: '#2a9488', t3: '#5fc0b3', t4: '#a7e3da',
  c0: '#FEF9E7', c1: '#f6eecf', c2: '#ece0b6', c3: '#dccb94', c4: '#c4ae6e',
  y0: '#fff6c9', y1: '#FDE68A', y2: '#f5c84c', y3: '#d9a326',
  w: '#ffffff', g1: '#e3e9e8', g2: '#c3cecc', g3: '#93a1a0', g4: '#667574',
  b1: '#d9f1fb', b2: '#8fd3f0', b3: '#4aa9d6', b4: '#2a7fb0',
  r1: '#f7a29b', r2: '#e0574f', r3: '#a83832',
  o1: '#d8b27a', o2: '#b98a4e', o3: '#8a6232',
  k: '#000000'
};
let X = null;                       // current 2D context (low-res)
const R = (x, y, w, h, c) => { if (w <= 0 || h <= 0) return; X.fillStyle = P[c] || c; X.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const dot = (x, y, c) => R(x, y, 1, 1, c);
function line(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { dot(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
function disc(cx, cy, r, c) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.8)); R(cx - w, cy + y, w * 2 + 1, 1, c); } }
function ring(cx, cy, r, c) { disc(cx, cy, r, c); }
// outlined shaded box: fill + 1px ink outline + top highlight + bottom/right shadow
function box(x, y, w, h, f, hi, sh, ol = 'ink') { R(x, y, w, h, ol); R(x + 1, y + 1, w - 2, h - 2, f); if (hi) { R(x + 1, y + 1, w - 2, 1, hi); R(x + 1, y + 1, 1, h - 2, hi); } if (sh) { R(x + 1, y + h - 3, w - 2, 2, sh); R(x + w - 3, y + 1, 2, h - 2, sh); } }
function rbox(x, y, w, h, f, hi, sh) { box(x, y, w, h, f, hi, sh); dot(x, y, null); X.clearRect(x, y, 1, 1); X.clearRect(x + w - 1, y, 1, 1); X.clearRect(x, y + h - 1, 1, 1); X.clearRect(x + w - 1, y + h - 1, 1, 1); }
// pipes with flanges
function hpipe(x, y, w, c = 'g2', hi = 'g1', sh = 'g3') { R(x, y, w, 6, 'ink'); R(x, y + 1, w, 4, c); R(x, y + 1, w, 1, hi); R(x, y + 4, w, 1, sh); }
function vpipe(x, y, h, c = 'g2', hi = 'g1', sh = 'g3') { R(x, y, 6, h, 'ink'); R(x + 1, y, 4, h, c); R(x + 1, y, 1, h, hi); R(x + 4, y, 1, h, sh); }
function flange(x, y, vert) { if (vert) box(x - 1, y, 8, 3, 'g3', 'g2', null); else box(x, y - 1, 3, 8, 'g3', 'g2', null); }
// tiny 3x5 pixel font
const F = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', a: '000011101101011', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110', '!': '010010010000010', '?': '110001010000010', '$': '011110010011110', '-': '000000111000000', '+': '000010111010000', '.': '000000000000010', ' ': '000000000000000', '/': '001001010100100', ':': '000010000010000', 'x': '000101010101000', '=': '000111000111000' };
function txt(s, x, y, c, sc = 1) { [...s].forEach((ch, i) => { const g = F[ch] || F[' ']; for (let k = 0; k < 15; k++) if (g[k] === '1') R(x + i * 4 * sc + (k % 3) * sc, y + Math.floor(k / 3) * sc, sc, sc, c); }); }
// ---- shared props
function room(theme) { // side-view room: wall panels, skirting, floor tiles
  const d = theme === 'teal';
  const wall = d ? 't1' : 'c0', panel = d ? 't0' : 'c1', floor = d ? 't0' : 'c2', fl2 = d ? '#08413c' : 'c3';
  R(0, 0, W, H, wall);
  for (let x = 6; x < W; x += 54) { R(x, 8, 46, 92, panel); R(x + 1, 9, 44, 90, wall); }
  R(0, FLOOR - 4, W, 4, d ? 't0' : 'c3'); R(0, FLOOR - 4, W, 1, d ? 't2' : 'c1');
  R(0, FLOOR, W, H - FLOOR, floor); for (let x = 0; x < W; x += 18) R(x, FLOOR, 1, H - FLOOR, fl2); R(0, FLOOR + 13, W, 1, fl2);
}
function shadow(x, y, w) { X.globalAlpha = .25; R(x + 2, y, w - 4, 2, 'ink'); R(x, y + 1, w, 2, 'ink'); X.globalAlpha = 1; }
function glass(x, y, h, fill, water = 'b2') { // 16 wide
  R(x, y, 1, h, 'ink'); R(x + 15, y, 1, h, 'ink'); R(x + 1, y + h - 1, 14, 1, 'ink');
  R(x + 1, y, 14, h - 1, '#eef8fb'); const wl = Math.round((h - 2) * fill); R(x + 1, y + h - 1 - wl, 14, wl, water); R(x + 1, y + h - 1 - wl, 14, 1, 'b1'); R(x + 2, y + 2, 1, h - 5, 'w'); }
function drop(x, y, mood, t, S = 2) { // water-drop mascot, 14x14 art drawn at S x (28x28 by default)
  const D = (a, b, c) => R(x + a * S, y + b * S, S, S, c); const L = (a, b, c, d) => line(x + a * S, y + b * S, x + c * S, y + d * S, 'ink');
  const rows = ['......XX......', '.....XbbX.....', '....XbbbbX....', '...XbbbbbbX...', '..XbbbbbbbbX..', '.XbbbbbbbbbbX.', 'XbwbbbbbbbbbbX', 'XbwbbbbbbbbbbX', 'XbbbbbbbbbbbbX', 'XbbbbbbbbbbbbX', 'XbbbbbbbbbbbBX', '.XbbbbbbbbbBX.', '..XXbbbbbBXX..', '....XXXXXX....'];
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') D(i, j, ch === 'X' ? 'ink' : ch === 'b' ? 'b2' : ch === 'B' ? 'b3' : 'w'); }));
  const blink = Math.floor(t * 2.5) % 7 === 0;
  if (mood === 'yuck') { D(4, 7, 'ink'); D(5, 8, 'ink'); D(5, 7, 'ink'); D(4, 8, 'ink'); D(9, 7, 'ink'); D(10, 8, 'ink'); D(10, 7, 'ink'); D(9, 8, 'ink'); for (let i = 5; i < 9; i++) D(i, 10, 'ink'); D(6, 11, 'r2'); D(7, 11, 'r2'); D(6, 12, 'r2'); D(7, 12, 'r2'); }
  else { D(4, 7, 'ink'); D(9, 7, 'ink'); if (!blink) { D(4, 6, 'ink'); D(9, 6, 'ink'); } D(4, 9, 'ink'); for (let i = 5; i < 9; i++) D(i, 10, 'ink'); D(9, 9, 'ink'); D(3, 9, 'r1'); D(10, 9, 'r1'); }
}
function sparkle(x, y, t, c = 'y1') { const k = Math.floor(t * 6) % 4; if (k === 3) return; const r = k + 1; R(x - r, y, r * 2 + 1, 1, c); R(x, y - r, 1, r * 2 + 1, c); dot(x, y, 'w'); }
function ball(x, y, c, hi = 'w') { R(x + 1, y, 3, 5, 'ink'); R(x, y + 1, 5, 3, 'ink'); R(x + 1, y + 1, 3, 3, c); dot(x + 1, y + 1, hi); }
function faucet(x, y, c = 'g2') { box(x, y, 20, 5, c, 'g1', 'g3'); box(x + 15, y + 4, 5, 6, c, 'g1', 'g3'); box(x + 4, y - 5, 8, 5, c, 'g1', 'g3'); }
function counter(y) { R(0, y, W, 5, 'ink'); R(0, y + 1, W, 3, 'o1'); R(0, y + 1, W, 1, '#ead0a0'); R(0, y + 5, W, FLOOR - y - 5, 'c2'); for (let x = 4; x < W; x += 36) { box(x, y + 8, 32, FLOOR - y - 12, 'c1', 'c0', 'c3'); R(x + 13, y + 13, 6, 2, 'g3'); } }
function bounce(t, f = 6, a = 2) { return -Math.abs(Math.sin(t * f)) * a; }
