// Scenes: each SC[name](t, theme) draws one full 216x146 frame. t = seconds into the beat (quantised to 12 fps).
const SC = {};
// 1. salty glass: kitchen counter, salt crystals rain into a glass, drop mascot pulls a yuck face
SC.glass = (t, th) => {
  room(th); counter(84);
  faucet(70, 40); vpipe(74, 0, 36);
  const fill = Math.min(1, 0.35 + t * 0.25);
  if (fill < 1) R(87, 50, 2, 34 - 34 * fill + 6, 'b2');
  glass(80, 56, 28, fill);
  for (let i = 0; i < 9; i++) { const yy = 20 + ((t * 40 + i * 13) % 40); const xx = 82 + (i * 5) % 12; if (yy < 56 + 28 - 28 * fill) { R(xx, yy, 2, 2, 'w'); dot(xx, yy, 'y0'); } }
  for (let i = 0; i < 6; i++) dot(82 + i * 2, 80 - (i % 3), 'w');
  drop(126, 56 + bounce(t, 7, 3), 'yuck', t);
  if (Math.floor(t * 3) % 2) txt('SALTY?!', 124, 42, 'y1', 1);
  for (let i = 0; i < 3; i++) sparkle(40 + i * 60, 18 + (i % 2) * 10, t + i * .3, th === 'teal' ? 'y1' : 'y2');
};
// 2. softener: utility room. Ca/Mg balls in, Na balls out, resin swaps inside the tank
SC.tank = (t) => {
  room('cream');
  // pipes
  hpipe(0, 60, 82); hpipe(134, 60, 82); flange(30, 60); flange(176, 60);
  // softener tank (cylinder)
  box(86, 24, 44, 94, 't1', 't3', 't0'); R(86, 24, 44, 6, 'ink'); R(87, 25, 42, 4, 't2'); box(96, 14, 24, 12, 'g2', 'g1', 'g3');
  R(98, 17, 20, 6, 'ink'); R(99, 18, 18, 4, '#1b2b2a'); txt('SOFT', 100, 18, 't3');
  // window into resin bed
  R(94, 40, 28, 60, 'ink'); R(95, 41, 26, 58, 't0');
  for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const ph = (i + j + Math.floor(t * 4)) % 5 === 0; R(97 + i * 4, 43 + j * 6, 3, 3, ph ? 'y1' : 'g1'); }
  // brine tank
  box(150, 74, 34, 44, 'w', 'w', 'g2'); txt('SALT', 159, 84, 'g4'); for (let i = 0; i < 5; i++) R(155 + i * 5, 96 + (i % 2), 4, 3, 'g1');
  // flowing balls
  for (let i = 0; i < 6; i++) { const x = ((t * 34 + i * 14) % 84) - 4; ball(x, 61, i % 2 ? 'g3' : 'w'); }
  for (let i = 0; i < 6; i++) { const x = 134 + ((t * 34 + i * 14) % 84); ball(x, 61, 'y2', 'y0'); }
  txt('CA MG', 12, 50, 'g4'); txt('NA', 186, 50, 'y3');
  shadow(86, 117, 44); shadow(150, 117, 34);
  drop(22, 84 + bounce(t, 6, 3), 'happy', t);
};
// 3. bypass: softened line to laundry, bypass line to kitchen tap with check mark
SC.bypass = (t) => {
  room('cream');
  hpipe(0, 96, 216); flange(60, 96);
  vpipe(60, 30, 66); hpipe(60, 30, 50); faucet(104, 30); // kitchen tap from bypass
  box(156, 70, 40, 46, 'w', 'w', 'g2'); disc(176, 92, 12, 'ink'); disc(176, 92, 11, 'g1'); disc(176, 92, 9, 'b2'); R(160, 74, 12, 3, 'g2'); // washer
  vpipe(176, 54, 16); hpipe(130, 54, 52); txt('SOFT', 136, 46, 't2');
  txt('BYPASS', 22, 22, 't1');
  const k = Math.min(1, t / 1.2); R(120, 40, 2, 14, 'b2'); glass(113, 56, 24, 0.2 + 0.7 * k);
  for (let i = 0; i < 5; i++) { const x = ((t * 40 + i * 16) % 60); R(x, 98, 3, 2, 'b2'); }
  if (t > 1.1) { const j = bounce(t, 8, 2); box(92, 58 + j, 14, 14, 't1', 't3', 't0'); line(95, 65 + j, 98, 68 + j, 'w'); line(98, 68 + j, 103, 61 + j, 'w'); }
  shadow(156, 115, 40); drop(16, 66 + bounce(t, 6, 3), 'happy', t);
};
// 4. tune: control panel close-up with hardness bar dropping to the right level + water report
SC.dial = (t) => {
  room('cream');
  box(40, 18, 96, 92, 'g2', 'g1', 'g3'); box(50, 28, 76, 34, 'ink', null, null); R(52, 30, 72, 30, '#173a36');
  const lvl = Math.max(6, 22 - Math.floor(t * 8)); for (let i = 0; i < 16; i++) R(56 + i * 4, 56 - Math.min(24, (i < lvl ? i : lvl) * 1.5), 3, Math.min(24, (i < lvl ? i : lvl) * 1.5), i < lvl ? (lvl > 12 ? 'r2' : 't3') : '#173a36');
  txt('HARDNESS', 56, 32, 't4');
  for (let i = 0; i < 3; i++) box(54 + i * 24, 70, 18, 10, i === 1 ? 't1' : 'g1', 'w', 'g3');
  disc(88, 94, 9, 'ink'); disc(88, 94, 8, 'g1'); const a = -2.4 + Math.min(2, t) * 1.6; line(88, 94, 88 + Math.cos(a) * 7, 94 + Math.sin(a) * 7, 'r2');
  // water report sheet + magnifier
  box(150, 30, 40, 52, 'w', 'w', 'g1'); txt('REPORT', 156, 34, 't1'); for (let i = 0; i < 6; i++) R(155, 44 + i * 5, i === 3 ? 22 : 30, 1, 'g2'); R(155, 59, 30, 3, 'y1');
  const mx = 160 + Math.sin(t * 2) * 8; disc(mx + 6, 60, 8, 'ink'); disc(mx + 6, 60, 7, 'b1'); line(mx + 11, 66, mx + 18, 74, 'ink'); line(mx + 12, 66, mx + 19, 74, 'o2');
  drop(170, 86 + bounce(t, 6, 3), 'happy', t);
};
// 5. RO: under-sink cabinet with three filters, sodium blocked, clean water up; boiling kettle crossed out
SC.filter = (t) => {
  room('cream'); counter(30);
  box(30, 42, 120, 72, 'c3', 'c2', 'c4'); R(34, 46, 112, 64, '#5e4a26');
  for (let i = 0; i < 3; i++) { box(42 + i * 22, 58, 16, 40, i === 2 ? 't1' : 'w', i === 2 ? 't3' : 'w', i === 2 ? 't0' : 'g2'); box(40 + i * 22, 54, 20, 6, 'g2', 'g1', 'g3'); }
  box(112, 60, 26, 38, 'g2', 'g1', 'g3'); txt('RO', 120, 74, 'ink');
  hpipe(36, 48, 104, 'g2'); vpipe(132, 20, 34); faucet(112, 18);
  for (let i = 0; i < 6; i++) { const p = (t * 1.2 + i / 6) % 1; const x = 42 + p * 66; const blocked = x > 84; ball(blocked ? 84 : x, 64 + (i % 3) * 8, 'y2', 'y0'); }
  for (let i = 0; i < 4; i++) R(133, 50 - ((t * 30 + i * 9) % 30), 2, 3, 'b2');
  // kettle with X
  const kx = 170; box(kx, 6, 30, 22, 'g2', 'g1', 'g3'); R(kx + 8, 2, 14, 4, 'ink'); R(kx + 30, 10, 4, 6, 'ink');
  for (let i = 0; i < 3; i++) { X.globalAlpha = .6; R(kx + 10 + i * 4, -2 - ((t * 10 + i * 3) % 6), 2, 2, 'w'); X.globalAlpha = 1; }
  if (Math.floor(t * 3) % 2) { line(kx - 2, 2, kx + 32, 30, 'r2'); line(kx - 1, 2, kx + 33, 30, 'r2'); line(kx + 32, 2, kx - 2, 30, 'r2'); line(kx + 33, 2, kx - 1, 30, 'r2'); }
  drop(170, 86 + bounce(t, 6, 3), 'happy', t);
};
// 6. salt shelf: sodium bag vs potassium bag swap + blinking warning sign
SC.bags = (t) => {
  room('cream');
  R(10, 92, 196, 5, 'ink'); R(10, 93, 196, 3, 'o2'); R(10, 93, 196, 1, 'o1');
  const k = Math.min(1, Math.max(0, (t - 0.4) / 0.8));
  const bag = (x, y, c, c2, label) => { box(x, y, 40, 50, c, 'w', c2); R(x + 4, y + 2, 32, 3, 'ink'); box(x + 5, y + 14, 30, 16, 'w', 'w', 'g1'); txt(label, x + 20 - label.length * 2, y + 19, 'ink'); };
  bag(40, 42 - k * 10, 'g1', 'g2', 'NA'); bag(130, 42 - (1 - k) * 0 + bounce(t, 6, 2), 't4', 't3', 'K');
  txt('SALT', 52, 100, 'g4'); txt('POTASSIUM', 132, 100, 't0');
  if (k > 0) { R(86, 60, Math.round(36 * k), 3, 't1'); R(84 + 36 * k, 58, 3, 7, 't1'); }
  if (t > 1.2 && Math.floor(t * 3) % 2) { // warning triangle
    for (let j = 0; j < 22; j++) R(188 - j / 2 - 2, 20 + j, j + 4, 1, j === 21 ? 'ink' : 'y1'); line(188 - 1, 18, 177, 42, 'ink'); line(189, 18, 200, 42, 'ink'); R(187, 26, 2, 8, 'ink'); R(187, 36, 2, 2, 'ink'); }
  drop(10, 60 + bounce(t, 6, 3), 'happy', t);
};
// 7. save: bookmark bouncing, confetti, mascot waving
SC.save = (t, th) => {
  room(th);
  const j = bounce(t, 5, 6);
  const bx = 92, by = 26 + j; R(bx, by, 32, 50, 'ink'); R(bx + 1, by + 1, 30, 46, 'y1'); R(bx + 1, by + 1, 30, 3, 'y0'); R(bx + 26, by + 1, 4, 46, 'y2');
  for (let i = 0; i < 16; i++) { R(bx + 1 + i, by + 47 - Math.floor(i * 0.9), 1, Math.floor(i * 0.9) + 1, th === 'teal' ? 't1' : 'c0'); R(bx + 30 - i, by + 47 - Math.floor(i * 0.9), 1, Math.floor(i * 0.9) + 1, th === 'teal' ? 't1' : 'c0'); }
  const cols = ['y1', 'w', 't4', 'r1', 'y2'];
  for (let i = 0; i < 26; i++) { const x = (i * 37) % W, y = ((t * 50 + i * 23) % (FLOOR + 10)) - 10; R(x, y, 3, 2, cols[i % 5]); }
  drop(46, 84 + bounce(t, 7, 6), 'happy', t); drop(142, 84 + bounce(t + .3, 7, 6), 'happy', t);
};

// ===================== Episode 2-5 scenes (v2 style) =====================
function kettleSpr(x, y, t, boil) { // 40x34 kettle
  box(x, y + 8, 40, 26, 'g2', 'g1', 'g3'); R(x + 2, y + 30, 36, 2, 'g4');
  box(x + 12, y + 2, 16, 7, 'g2', 'g1', 'g3'); box(x + 17, y - 1, 6, 4, 'ink', null, null);
  R(x + 40, y + 12, 3, 14, 'ink'); R(x + 43, y + 12, 3, 2, 'ink'); R(x + 43, y + 24, 3, 2, 'ink'); // handle
  R(x - 8, y + 12, 9, 4, 'ink'); R(x - 7, y + 13, 8, 2, 'g2'); // spout
  R(x + 4, y + 14, 6, 10, 'g1');
  if (boil) for (let i = 0; i < 5; i++) { const k = (t * 1.4 + i / 5) % 1; X.globalAlpha = 1 - k; R(x - 12 - k * 8, y + 8 - k * 26, 4, 3, 'w'); X.globalAlpha = 1; }
}
function stove(x, y) { box(x, y, 60, 10, 'g3', 'g2', 'g4'); R(x + 14, y - 2, 32, 2, 'ink'); for (let i = 0; i < 3; i++) dot(x + 8 + i * 4, y + 4, 'r2'); }
SC.kettle = (t, th) => {
  room(th); counter(96);
  stove(78, 88); kettleSpr(88, 52 + Math.round(Math.sin(t * 20) * (t % 1 < .5 ? 1 : 0)), t, true);
  // flakes falling from the spout into a cup
  glass(150, 70, 26, 0.7); for (let i = 0; i < 6; i++) { const y = 74 + ((t * 18 + i * 7) % 20); R(153 + (i * 3) % 10, y, 2, 1, 'w'); }
  drop(28, 64 + bounce(t, 6, 3), Math.floor(t * 2) % 2 ? 'yuck' : 'happy', t);
  txt('?', 60, 52 + bounce(t, 5, 3), th === 'teal' ? 'y1' : 't1', 3);
};
SC.scale = (t) => { // cut-away kettle: minerals drift down and stack as crust
  room('cream');
  box(52, 20, 112, 92, 'g2', 'g1', 'g3'); R(58, 26, 100, 80, 'ink'); R(59, 27, 98, 78, 'b1');
  R(59, 40, 98, 65, 'b2'); R(59, 40, 98, 1, 'b1');
  for (let i = 0; i < 4; i++) { X.globalAlpha = .7; disc(70 + i * 24, 96 - ((t * 30 + i * 13) % 50), 2, 'w'); X.globalAlpha = 1; }
  const n = Math.min(40, Math.floor(t * 14));
  for (let i = 0; i < 14; i++) { const x = 62 + i * 7, y = 50 + ((t * 22 + i * 17) % 44); ball(x, y, i % 3 ? 'w' : 'g1', 'w'); }
  for (let i = 0; i < n; i++) R(59 + (i * 5) % 98, 102 - Math.floor(i / 20) * 2, 5, 3, i % 2 ? 'w' : 'g1');
  R(40, 112, 136, 4, 'r2'); R(40, 112, 136, 1, 'r1'); // heat
  for (let i = 0; i < 8; i++) if (Math.floor(t * 8 + i) % 2) R(46 + i * 16, 116, 6, 2, 'y2');
  box(172, 40, 38, 18, 'w', 'w', 'g1'); txt('CACO3', 176, 46, 't1');
  line(172, 50, 150, 98, 't1');
};
SC.pipe = (t) => { // cutaway pipe: scale builds, then a green shield badge says "not toxic"
  room('cream');
  R(10, 42, 196, 44, 'ink'); R(10, 43, 196, 42, 'g2'); R(10, 43, 196, 3, 'g1'); R(10, 81, 196, 4, 'g3');
  R(16, 48, 184, 32, 'ink'); R(17, 49, 182, 30, 'b2');
  const th = Math.min(8, Math.floor(t * 4)); R(17, 49, 182, th, 'w'); R(17, 79 - th, 182, th, 'w'); for (let i = 0; i < 30; i++) dot(17 + i * 6, 49 + th, 'g1');
  for (let i = 0; i < 6; i++) R(17 + ((t * 50 + i * 30) % 182), 62, 6, 2, 'b1');
  for (let i = 0; i < 5; i++) box(30 + i * 40, 39, 4, 50, 'g3', 'g2', 'g4');
  // shield badge
  const j = bounce(t, 5, 3); const sx = 96, sy = 88 + j;
  R(sx, sy, 24, 18, 'ink'); R(sx + 1, sy + 1, 22, 16, 't1'); R(sx + 3, sy + 18, 18, 3, 'ink'); R(sx + 4, sy + 17, 16, 3, 't1'); R(sx + 8, sy + 21, 8, 2, 'ink');
  line(sx + 6, sy + 9, sx + 10, sy + 13, 'w'); line(sx + 10, sy + 13, sx + 18, sy + 5, 'w');
  txt('SOAP', 160, 100, 'g4'); for (let i = 0; i < 4; i++) disc(170 + i * 6, 112 - (t * 6 + i * 3) % 8, 2, 'b1');
};
SC.doctor = (t) => { // clinic: health-care provider with clipboard, chat bubble, mascot
  room('cream');
  box(150, 30, 46, 34, 'w', 'w', 'g1'); R(170, 36, 6, 22, 'r2'); R(162, 44, 22, 6, 'r2'); // cross sign
  // person
  const x = 70, y = 40;
  disc(x + 14, y + 8, 9, 'ink'); disc(x + 14, y + 8, 8, 'o1'); R(x + 6, y - 1, 17, 5, 'ink2'); dot(x + 11, y + 8, 'ink'); dot(x + 17, y + 8, 'ink'); R(x + 12, y + 12, 5, 1, 'ink');
  box(x, y + 18, 28, 40, 'w', 'w', 'g1'); R(x + 12, y + 18, 4, 16, 't1'); R(x + 4, y + 30, 6, 2, 't3');
  R(x + 2, y + 58, 9, 20, 'ink2'); R(x + 17, y + 58, 9, 20, 'ink2');
  // stethoscope
  line(x + 8, y + 19, x + 6, y + 32, 'g4'); line(x + 20, y + 19, x + 22, y + 32, 'g4'); disc(x + 14, y + 36, 2, 'g4');
  // clipboard
  box(x + 26, y + 26, 16, 20, 'o2', 'o1', 'o3'); R(x + 28, y + 29, 12, 15, 'w'); for (let i = 0; i < 4; i++) R(x + 30, y + 32 + i * 3, 8, 1, 'g2');
  // speech bubble
  const bb = Math.floor(t * 2) % 2; box(108, 18 + bb, 36, 18, 'w', 'w', 'g1'); R(112, 36 + bb, 4, 3, 'ink'); txt('ASK!', 114, 24 + bb, 't1');
  drop(30, 86 + bounce(t, 6, 3), 'happy', t);
};
SC.vinegar = (t) => { // pour vinegar into kettle, scale melts, sparkles
  room('cream'); counter(96); stove(98, 88);
  const k = Math.min(1, t / 2.2);
  kettleSpr(108, 52, t, k > 0.4);
  // vinegar bottle tilted pouring
  const bx = 70, by = 28; box(bx, by, 16, 30, 'w', 'w', 'g1'); box(bx + 4, by - 8, 8, 9, 'w', 'w', 'g1'); R(bx + 5, by - 10, 6, 3, 't1');
  box(bx + 2, by + 10, 12, 12, 'y1', 'y0', 'y2'); txt('VIN', bx + 2, by + 14, 'ink');
  if (t < 1.6) for (let i = 0; i < 5; i++) R(bx + 18 + i * 3, by - 4 + i * 6 + ((t * 30) % 6), 2, 3, 'y0');
  // scale meter
  box(168, 26, 36, 60, 'w', 'w', 'g1'); txt('SCALE', 173, 30, 'g4'); const h = Math.round(40 * (1 - k)); R(176, 78 - h, 20, h, 'w'); R(176, 38, 20, 40, 'ink'); R(177, 39, 18, 38, 'c1'); R(177, 77 - h, 18, h, 'g2');
  if (k >= 1) { sparkle(118, 50, t); sparkle(150, 60, t + .4); sparkle(128, 40, t + .2); txt('$5', 20, 30, 't1', 3); }
  drop(22, 64 + bounce(t, 6, 3), 'happy', t);
};
SC.shower = (t, th) => { // bathroom: shower spray happy + kitchen glass with question mark
  room(th);
  R(0, 30, 100, 88, th === 'teal' ? 't0' : 'c1'); for (let y = 34; y < 114; y += 10) for (let x = 2; x < 100; x += 12) R(x, y, 10, 8, th === 'teal' ? 't1' : 'w');
  vpipe(30, 0, 24); hpipe(30, 18, 26); box(52, 16, 16, 10, 'g2', 'g1', 'g3');
  for (let i = 0; i < 10; i++) R(52 + (i * 7) % 16, 28 + ((t * 60 + i * 9) % 50), 1, 4, 'b2');
  drop(52, 84 + bounce(t, 7, 3), 'happy', t); for (let i = 0; i < 4; i++) disc(48 + i * 10, 80 - ((t * 8 + i * 4) % 14), 2, 'w');
  glass(150, 70, 28, 0.6); txt('?', 158, 46 + bounce(t, 5, 3), 'y1', 3);
};
SC.family = (t) => { // kid + baby bottle filled from bypass tap, sodium crossed out
  room('cream'); counter(92);
  faucet(30, 40); vpipe(34, 0, 36); R(47, 50, 2, 20, 'b2'); txt('UNSOFT', 54, 30, 't1');
  // baby bottle
  box(42, 70, 14, 22, 'w', 'w', 'g1'); R(43, 78, 12, 13, 'b2'); box(45, 64, 8, 7, 'y1', 'y0', 'y2'); R(47, 60, 4, 5, 'o1');
  // kid
  const x = 110, y = 34 + bounce(t, 5, 2);
  disc(x + 12, y + 10, 10, 'ink'); disc(x + 12, y + 10, 9, 'o1'); R(x + 3, y, 19, 5, 'o3'); dot(x + 8, y + 10, 'ink'); dot(x + 16, y + 10, 'ink'); R(x + 9, y + 14, 6, 1, 'ink'); dot(x + 6, y + 13, 'r1'); dot(x + 18, y + 13, 'r1');
  box(x + 2, y + 20, 20, 22, 't3', 't4', 't2'); R(x + 4, y + 42, 6, 12, 'ink2'); R(x + 14, y + 42, 6, 12, 'ink2');
  box(x + 30, y + 4, 22, 14, 'w', 'w', 'g1'); txt('<8', x + 34, y + 8, 't1');
  // sodium ball crossed out
  ball(170, 44, 'y2', 'y0'); ball(176, 50, 'y2', 'y0'); if (Math.floor(t * 3) % 2) { line(164, 38, 186, 60, 'r2'); line(165, 38, 187, 60, 'r2'); line(186, 38, 164, 60, 'r2'); line(187, 38, 165, 60, 'r2'); }
  txt('NA', 172, 64, 'y3');
};
SC.kidney = (t) => { // potassium bag + kidney icon with caution
  room('cream');
  box(28, 52, 40, 54, 't4', 'w', 't3'); R(32, 54, 32, 3, 'ink'); box(33, 68, 30, 16, 'w', 'w', 'g1'); txt('K', 46, 73, 'ink'); txt('POTASSIUM', 12, 110, 't0');
  // kidney bean shape
  const kx = 120, ky = 40, p = Math.floor(t * 4) % 2;
  disc(kx, ky + 10, 14 + p, 'ink'); disc(kx + 12, ky + 24, 14 + p, 'ink'); disc(kx, ky + 10, 13 + p, 'r2'); disc(kx + 12, ky + 24, 13 + p, 'r2'); disc(kx + 14, ky + 12, 6, 'c0');
  disc(kx - 3, ky + 8, 3, 'r1');
  // pill bottle
  box(166, 74, 20, 30, 'y1', 'y0', 'y2'); box(164, 68, 24, 7, 'w', 'w', 'g1'); R(170, 84, 12, 8, 'w');
  for (let j = 0; j < 22; j++) R(196 - j / 2 - 2, 22 + j, j + 4, 1, j === 21 ? 'ink' : 'y1'); R(195, 28, 2, 8, 'ink'); R(195, 38, 2, 2, 'ink');
  line(78, 76, 100, 60, 't1'); R(98, 58, 4, 4, 't1');
};
SC.well = (t, th) => { // countryside: house + stone well + bucket
  const d = th === 'teal';
  R(0, 0, W, H, d ? 't1' : 'b1'); disc(180, 24, 10, 'y1'); for (let i = 0; i < 3; i++) { const cx = ((t * 8 + i * 80) % 260) - 30; disc(cx, 20 + i * 8, 6, 'w'); disc(cx + 8, 18 + i * 8, 7, 'w'); }
  R(0, 96, W, 50, d ? 't0' : '#9dd18b'); R(0, 96, W, 2, d ? 't2' : '#c3e6b4');
  // house
  box(20, 58, 54, 40, 'c1', 'w', 'c3'); for (let j = 0; j < 22; j++) R(47 - j - 4, 36 + j, j * 2 + 8, 1, j === 21 ? 'ink' : 'r2'); box(40, 76, 12, 22, 'o2', 'o1', 'o3'); box(26, 66, 10, 10, 'b2', 'b1', 'b3'); box(58, 66, 10, 10, 'b2', 'b1', 'b3');
  // well
  const wx = 124, wy = 70; for (let j = 0; j < 14; j++) R(wx - 4 - j / 2 + 7, wy - 30 + j, 40 - 7 + j, 1, j === 13 ? 'ink' : 'r2');
  R(wx, wy - 16, 3, 18, 'o3'); R(wx + 30, wy - 16, 3, 18, 'o3'); R(wx, wy - 8, 33, 2, 'o2'); const by = wy - 6 + Math.round(Math.sin(t * 3) * 3); line(wx + 16, wy - 8, wx + 16, by, 'ink'); box(wx + 12, by, 9, 7, 'g2', 'g1', 'g3');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) box(wx - 4 + i * 8 + (j % 2) * 4, wy + 2 + j * 7, 9, 7, 'g2', 'g1', 'g3');
  drop(176, 92 + bounce(t, 6, 3), 'happy', t);
};
SC.bottle = (t) => { // sample bottle + FREE tag + PHO lab building
  room('cream');
  box(120, 28, 80, 80, 'w', 'w', 'g1'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(128 + i * 24, 44 + j * 24, 16, 14, 'b2', 'b1', 'b3'); box(150, 88, 20, 20, 't1', 't3', 't0'); R(120, 22, 80, 8, 'ink'); R(121, 23, 78, 6, 't1'); txt('PHO LAB', 142, 24, 'w');
  const k = Math.min(1, t / 1.6), x = 30 + k * 60;
  box(x, 58, 22, 40, 'w', 'w', 'g1'); R(x + 2, 72, 18, 24, 'b2'); box(x + 4, 50, 14, 9, 't1', 't3', 't0'); R(x, 66, 22, 2, 'r2');
  const j = bounce(t, 5, 3); box(20, 22 + j, 44, 18, 'y1', 'y0', 'y2'); txt('FREE!', 28, 28 + j, 'ink');
  txt('E.COLI', 14, 104, 't1'); txt('COLIFORM', 60, 104, 't1');
};
SC.dropoff = (t) => { // fridge-cool bottle + 48 hour clock + car driving
  room('cream');
  box(16, 24, 44, 90, 'w', 'w', 'g1'); R(18, 60, 40, 1, 'g2'); R(52, 40, 3, 12, 'g3'); R(52, 70, 3, 14, 'g3'); for (let i = 0; i < 3; i++) R(24 + i * 8, 30 + ((t * 10 + i * 5) % 20), 1, 2, 'b2'); txt('COOL', 28, 100, 'b3');
  // clock
  disc(108, 52, 22, 'ink'); disc(108, 52, 21, 'w'); disc(108, 52, 19, 'c0'); const a = t * 3; line(108, 52, 108 + Math.cos(a - 1.57) * 15, 52 + Math.sin(a - 1.57) * 15, 'r2'); line(108, 52, 108 + Math.cos(a / 12 - 1.57) * 10, 52 + Math.sin(a / 12 - 1.57) * 10, 'ink'); txt('48H', 98, 80, 't1', 2);
  // car
  const cx = 140 + ((t * 30) % 90) - 20; box(cx, 92, 50, 16, 't1', 't3', 't0'); box(cx + 10, 82, 28, 12, 't1', 't3', 't0'); R(cx + 14, 85, 9, 6, 'b1'); R(cx + 25, 85, 9, 6, 'b1'); disc(cx + 12, 110, 5, 'ink'); disc(cx + 38, 110, 5, 'ink'); disc(cx + 12, 110, 2, 'g2'); disc(cx + 38, 110, 2, 'g2');
};
SC.result = (t) => { // results sheet flips; E. coli -> red stop + phone call
  room('cream');
  const flip = Math.min(1, t / 0.8), w = Math.max(2, Math.round(70 * Math.abs(Math.cos(flip * Math.PI))));
  const x = 70 - w / 2 + 35;
  if (flip < 0.5) { box(x, 20, w, 90, 'w', 'w', 'g1'); }
  else { box(x, 20, w, 90, 'w', 'w', 'g1'); if (w > 30) { txt('RESULT', x + 10, 26, 'ink'); txt('E.COLI', x + 8, 44, 'ink'); box(x + 8, 54, w - 16, 16, 'r2', 'r1', 'r3'); txt('UNSAFE', x + 12, 59, 'w'); for (let i = 0; i < 4; i++) R(x + 8, 78 + i * 6, w - 20, 1, 'g2'); } }
  if (t > 1) { const j = bounce(t, 6, 3); disc(164, 46 + j, 20, 'ink'); disc(164, 46 + j, 19, 'r2'); R(152, 43 + j, 24, 6, 'w'); txt('STOP', 157, 72 + j, 'r3'); }
  if (t > 1.8) { box(150, 86, 30, 22, 'ink2', 't1', 'ink'); R(154, 90, 22, 12, 'b1'); if (Math.floor(t * 4) % 2) { txt('CALL', 154, 112, 't1'); } }
  drop(14, 86 + bounce(t, 6, 2), 'yuck', t);
};
SC.rain = (t) => { // seasons: rain + melting snow + nose/eye/tongue icons for taste colour smell
  R(0, 0, W, H, 'g1'); for (let i = 0; i < 3; i++) { disc(40 + i * 60, 18, 12, 'g3'); disc(56 + i * 60, 14, 14, 'g3'); disc(70 + i * 60, 20, 10, 'g3'); }
  for (let i = 0; i < 30; i++) { const x = (i * 29) % W, y = 28 + ((t * 70 + i * 17) % 70); R(x, y, 1, 4, 'b3'); }
  R(0, 98, W, 48, '#9dd18b'); R(0, 98, W, 2, '#c3e6b4');
  const melt = Math.min(1, t / 2); R(20, 92 + 6 * melt, 50, 8 - 6 * melt, 'w'); X.globalAlpha = .7; R(20, 100, 60 * melt + 10, 3, 'b2'); X.globalAlpha = 1;
  const ic = (x, lbl, c) => { box(x, 108, 40, 30, 'w', 'w', 'g1'); disc(x + 20, 120, 6, c); txt(lbl, x + 20 - lbl.length * 2, 130, 'ink'); };
  ic(88, 'TASTE', 'r1'); ic(130, 'COLOUR', 'b2'); ic(172, 'SMELL', 'y2');
  txt('SPRING MELT', 6, 80, 'ink');
};
SC.lab = (t) => { // accredited lab: flasks bubbling, microscope, price tag
  room('cream');
  R(10, 84, 196, 5, 'ink'); R(10, 85, 196, 3, 'g2'); R(14, 89, 4, 29, 'g3'); R(198, 89, 4, 29, 'g3');
  const flask = (x, c) => { box(x + 6, 46, 8, 14, 'w', 'w', 'g1'); for (let j = 0; j < 24; j++) R(x + 6 - j / 2, 60 + j, 8 + j, 1, j > 10 ? c : '#eef8fb'); R(x - 6, 84, 32, 1, 'ink'); for (let i = 0; i < 3; i++) { const y = 70 - ((t * 20 + i * 6) % 30); disc(x + 10 + i * 2, y, 1, 'w'); } };
  flask(30, 'b2'); flask(70, 'y2'); flask(110, 'r1');
  // microscope
  box(160, 70, 30, 14, 'g3', 'g2', 'g4'); R(172, 40, 6, 32, 'ink2'); box(166, 34, 14, 10, 'g2', 'g1', 'g3'); R(178, 58, 12, 4, 'ink2');
  txt('NA', 32, 100, 'b3'); txt('NO3', 70, 100, 'y3'); txt('METAL', 104, 100, 'r3');
  const j = bounce(t, 4, 2); box(140, 10 + j, 64, 16, 'y1', 'y0', 'y2'); txt('$50-300', 146, 15 + j, 'ink');
};
SC.doors = (t, th) => { // three doors: softener / RO filter / nothing, highlight cycles
  room(th);
  const opts = [['SOFTENER', 't3'], ['FILTER', 'y1'], ['NOTHING', 'w']];
  opts.forEach(([l, c], i) => { const x = 14 + i * 68, on = Math.floor(t * 1.5) % 3 === i, j = on ? bounce(t, 6, 3) : 0;
    box(x, 26 + j, 52, 86, c, 'w', 'g2'); R(x + 6, 32 + j, 40, 34, 'ink'); R(x + 7, 33 + j, 38, 32, on ? 'y0' : 'c1'); disc(x + 44, 74 + j, 2, 'ink'); txt(l, x + 26 - l.length * 2, 98 + j, 'ink');
    if (on) { sparkle(x + 4, 20, t); sparkle(x + 48, 22, t + .3); } });
  txt('?', 102, 6, 'y1', 3);
};
SC.coins = (t) => { // price tags over softener and RO unit, coin stacks grow
  room('cream');
  box(24, 34, 40, 80, 't1', 't3', 't0'); R(32, 42, 24, 30, 't0'); txt('SOFT', 36, 50, 't4');
  box(120, 70, 44, 44, 'g2', 'g1', 'g3'); for (let i = 0; i < 3; i++) box(124 + i * 13, 52, 10, 20, 'w', 'w', 'g2'); txt('RO', 136, 86, 'ink');
  const tag = (x, y, s) => { const j = bounce(t + x, 4, 2); box(x, y + j, s.length * 4 + 10, 14, 'y1', 'y0', 'y2'); txt(s, x + 5, y + 4 + j, 'ink'); };
  tag(10, 14, '$1000-3000'); tag(112, 34, '$300-900');
  const n = Math.min(8, Math.floor(t * 5)); for (let s = 0; s < 2; s++) for (let i = 0; i < (s ? Math.min(3, n) : n); i++) { const x = s ? 180 : 76; box(x, 110 - i * 4, 16, 5, 'y1', 'y0', 'y3'); }
};
SC.myth = (t) => { // MYTH stamp crossed, FACT stamp with check; pot boiling with salt still inside
  room('cream');
  const stamp = (x, y, w, lbl, c, mark) => { box(x, y, w, 26, 'w', 'w', 'g1'); R(x + 3, y + 3, w - 6, 20, c); txt(lbl, x + w / 2 - lbl.length * 4, y + 9, 'w', 2); };
  stamp(16, 20, 84, 'MYTH', 'r2'); if (t > 0.6) { line(16, 20, 100, 46, 'ink'); line(16, 21, 100, 47, 'ink'); line(100, 20, 16, 46, 'ink'); line(100, 21, 16, 47, 'ink'); }
  if (t > 1.1) { const j = bounce(t, 5, 3); stamp(116, 18 + j, 84, 'FACT', 't1'); line(186, 30 + j, 190, 34 + j, 'w'); line(190, 34 + j, 196, 26 + j, 'w'); }
  // pot with salt that stays
  box(40, 70, 60, 34, 'g2', 'g1', 'g3'); R(44, 74, 52, 8, 'b2'); for (let i = 0; i < 6; i++) ball(46 + i * 8, 84 + (i % 2) * 6, 'y2', 'y0'); R(34, 104, 72, 6, 'g3');
  for (let i = 0; i < 4; i++) { X.globalAlpha = .6; R(50 + i * 12, 64 - ((t * 12 + i * 5) % 16), 3, 3, 'w'); X.globalAlpha = 1; }
  txt('SALT STAYS', 124, 84, 'ink'); drop(150, 92 + bounce(t, 6, 3), 'happy', t);
};
SC.door = (t) => { // front door, salesman with softener box, STOP sign + 10-day calendar
  room('cream');
  box(24, 20, 50, 98, 'o2', 'o1', 'o3'); box(30, 28, 38, 36, 'o1', '#ead0a0', 'o2'); disc(64, 74, 2, 'y2'); txt('HOME', 36, 10, 't1');
  // salesman walks in
  const x = 150 - Math.min(1, t / 1) * 50, y = 42;
  disc(x + 12, y + 8, 8, 'ink'); disc(x + 12, y + 8, 7, 'o1'); R(x + 5, y, 15, 4, 'ink2'); dot(x + 9, y + 8, 'ink'); dot(x + 15, y + 8, 'ink');
  box(x + 2, y + 16, 20, 30, 'g4', 'g3', 'ink2'); R(x + 11, y + 16, 2, 14, 'r2'); R(x + 4, y + 46, 6, 20, 'ink2'); R(x + 14, y + 46, 6, 20, 'ink2');
  box(x + 20, y + 26, 22, 20, 't1', 't3', 't0'); txt('SOFT', x + 23, y + 32, 'w');
  if (t > 1) { const j = bounce(t, 6, 2); for (let k2 = 0; k2 < 8; k2++) disc(98, 26 + j, 15, 'ink'); disc(98, 26 + j, 14, 'r2'); txt('STOP', 90, 23 + j, 'w'); }
  if (t > 1.6) { box(164, 72, 40, 40, 'w', 'w', 'g1'); R(164, 72, 40, 9, 'r2'); txt('10', 174, 86, 't1', 2); txt('DAYS', 176, 100, 'g4'); }
};
// ---- Episode 5 v3: where to find your number + what it means
SC.report = (t) => { // laptop on town website: yearly water report, HARDNESS row highlighted; phone to call water dept
  room('cream');
  R(0, 96, W, 5, 'ink'); R(0, 97, W, 3, 'o1'); R(0, 97, W, 1, '#ead0a0'); R(0, 101, W, FLOOR - 101, 'c2');
  box(30, 14, 112, 76, 'g4', 'g3', 'ink2'); R(36, 20, 100, 64, 'w'); // laptop screen
  R(36, 20, 100, 10, 't1'); txt('MY TOWN', 40, 23, 'w'); R(18, 90, 136, 6, 'ink'); R(19, 91, 134, 4, 'g2');
  txt('WATER REPORT', 40, 34, 't1'); txt('2026', 92, 34, 'g4');
  const rows = [['SODIUM', '18'], ['HARDNESS', '250'], ['IRON', '0.1'], ['LEAD', '0']];
  const scroll = Math.min(1, t / 1.0);
  rows.forEach(([a, b], i) => { const y = 44 + i * 9; const hi = i === 1 && scroll >= 1; if (hi) { R(38, y - 2, 96, 9, 'y1'); }
    txt(a, 40, y, hi ? 'ink' : 'g4'); txt(b, 104, y, hi ? 'r3' : 'g4'); });
  if (scroll >= 1) { txt('MG/L', 118, 53, 'ink'); }
  // cursor arrow moving to the row
  const cx = 120 - scroll * 40, cy = 76 - scroll * 22; for (let i = 0; i < 6; i++) R(cx, cy + i, i + 1, 1, 'ink'); R(cx + 2, cy + 6, 2, 3, 'ink');
  // phone: call water department
  const j = bounce(t, 5, 2); box(166, 30 + j, 26, 46, 'ink2', 'g4', 'ink'); R(169, 35 + j, 20, 32, 'b1'); txt('CALL', 171, 44 + j, 't1');
  if (Math.floor(t * 4) % 2) { line(196, 34 + j, 202, 30 + j, 't1'); line(197, 40 + j, 205, 40 + j, 't1'); }
  drop(176, 82 + bounce(t, 6, 3), 'happy', t);
};
SC.strip = (t) => { // well owner: test strip dipped in glass changes colour; lab flask + LAB badge for an exact number
  room('cream'); counter(96);
  glass(36, 62, 34, 0.75);
  const dip = Math.min(1, t / 0.8), sy = 40 + dip * 26; // strip goes in
  R(45, sy - 30, 6, 44, 'ink'); R(46, sy - 29, 4, 42, 'w');
  const k = Math.min(1, Math.max(0, (t - 0.9) / 1.0));
  ['b3', 'y2', 'r2'].forEach((c, i) => R(46, sy + 2 + i * 4, 4, 3, k > i * 0.33 ? c : 'g1'));
  // colour chart
  box(76, 30, 44, 50, 'w', 'w', 'g1'); txt('SOFT', 80, 34, 'b3'); txt('HARD', 80, 52, 'r2');
  ['b2', 'b3', 'y2', 'o2', 'r2'].forEach((c, i) => R(106, 34 + i * 8, 10, 6, c));
  if (k >= 1) { const j = bounce(t, 6, 2); R(102, 64 + j, 3, 3, 'ink'); txt('ROUGH', 78, 84, 'g4'); }
  // lab for exact number
  const fx = 152; box(fx + 6, 34, 10, 14, 'w', 'w', 'g1'); for (let j2 = 0; j2 < 30; j2++) R(fx + 6 - j2 / 2, 48 + j2, 10 + j2, 1, j2 > 12 ? 't3' : '#eef8fb');
  for (let i = 0; i < 3; i++) { const y = 70 - ((t * 20 + i * 6) % 24); disc(fx + 11 + i * 2, y, 1, 'w'); }
  const j3 = bounce(t, 4, 2); box(140, 10 + j3, 54, 16, 't1', 't3', 't0'); txt('LAB', 146, 15 + j3, 'w'); txt('EXACT', 162, 15 + j3, 'y1');
  drop(4, 64 + bounce(t, 6, 3), 'happy', t);
};
SC.meter = (t) => { // big hardness gauge 0..600 mg/L with zones; needle sweeps across and pauses on each zone
  room('cream');
  const x0 = 14, x1 = 202, y = 52, h = 22, max = 600, X0 = v => x0 + (x1 - x0) * Math.min(v, max) / max;
  const zones = [[0, 80, 'b2', 'SOFT'], [80, 100, 't3', ''], [100, 200, 'y1', 'FAIR'], [200, 500, 'o1', 'POOR'], [500, 600, 'r2', '500+']];
  R(x0 - 2, y - 2, x1 - x0 + 4, h + 4, 'ink');
  zones.forEach(([a, b, c, l]) => { R(X0(a), y, X0(b) - X0(a), h, c); R(X0(a), y, X0(b) - X0(a), 2, 'w'); if (l) txt(l, (X0(a) + X0(b)) / 2 - l.length * 2, y + 8, 'ink'); });
  // balanced band 80-100 highlighted
  const pulse = Math.floor(t * 4) % 2; if (pulse) { R(X0(80), y - 8, X0(100) - X0(80), 5, 'y2'); }
  txt('80-100 BALANCED', X0(80) - 20, y - 18, 't1');
  [0, 100, 200, 300, 400, 500].forEach(v => { R(X0(v), y + h + 2, 1, 4, 'ink'); txt(String(v), X0(v) - String(v).length * 2, y + h + 8, 'g4'); });
  txt('MG/L', 186, y + h + 8, 'ink');
  // needle path: 90 -> 250 -> 550, holds on each
  const stops = [90, 250, 550], seg = Math.min(2, Math.floor(t / 1.6)), f = Math.min(1, (t - seg * 1.6) / 0.6);
  const from = seg ? stops[seg - 1] : 0, v = from + (stops[seg] - from) * f, nx = X0(v);
  for (let i = 0; i < 6; i++) R(nx - i, y - 4 - i * 2 + 2 * 6 - 12, i * 2 + 1, 2, 'ink');
  R(nx - 1, y - 2, 3, h + 4, 'ink'); R(nx, y - 1, 1, h + 2, 'w');
  // tip box: grains per gallon x 17.1
  box(120, 102, 90, 14, 'w', 'w', 'g1'); txt('GPG x 17.1 = MG/L', 124, 106, 't1');
  drop(60, 90 + bounce(t, 6, 2), v > 500 ? 'yuck' : 'happy', t);
};
SC.plan = (t) => { // three zone cards: <200 descale kettle, 200-500 softener + drinking tap, 500+ softener + pro advice
  room('cream');
  const cards = [['UNDER 200', 'y1'], ['200-500', 'o1'], ['500+', 'r1']];
  const on = Math.min(2, Math.floor(t / 1.8));
  cards.forEach(([l, c], i) => { const x = 8 + i * 70, lit = i <= on, j = i === on ? bounce(t, 6, 3) : 0;
    box(x, 14 + j, 62, 98, lit ? 'c0' : 'c2', lit ? 'w' : 'c1', lit ? 'c3' : 'c3'); R(x + 3, 17 + j, 56, 11, lit ? c : 'g2'); txt(l, x + 31 - l.length * 2, 20 + j, 'ink');
    const ox = x + 10, oy = 36 + j;
    if (i === 0) { box(ox + 6, oy + 10, 30, 26, 'g2', 'g1', 'g3'); R(ox + 36, oy + 16, 6, 4, 'g3'); R(ox + 14, oy + 6, 14, 4, 'ink'); txt('VIN', ox + 10, oy + 20, 'ink'); if (lit) sparkle(ox + 40, oy + 6, t); txt('DESCALE', x + 4, 86 + j, 't1'); }
    if (i === 1) { box(ox + 2, oy + 2, 18, 38, 't1', 't3', 't0'); txt('S', ox + 8, oy + 14, 'w'); faucet(ox + 22, oy + 12); R(ox + 37, oy + 22, 2, 6, 'b2'); txt('SOFTEN', x + 7, 86 + j, 't1'); txt('+ TAP', x + 11, 94 + j, 't1'); }
    if (i === 2) { box(ox + 2, oy + 2, 18, 38, 't1', 't3', 't0'); txt('S', ox + 8, oy + 14, 'w'); disc(ox + 32, oy + 12, 7, 'o1'); R(ox + 25, oy + 20, 14, 18, 't2'); txt('PRO', ox + 26, oy + 26, 'w'); txt('SOFTEN', x + 7, 86 + j, 't1'); txt('+ ADVICE', x + 7, 94 + j, 't1'); }
    if (!lit) { X.globalAlpha = .35; R(x, 14, 62, 98, 'ink'); X.globalAlpha = 1; } });
};
