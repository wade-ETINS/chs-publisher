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
