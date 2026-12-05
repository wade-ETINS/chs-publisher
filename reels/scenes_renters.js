// Renters 101 scenes. Loaded after px.js + scenes.js (reuses room, box, faucet, glass, drop, txt, ...).
F['<'] = '001010100010001'; F['>'] = '100010001010100'; F["'"] = '010010000000000';

function boxCrate(x, y, w, h, label) { // cardboard moving box with tape
  box(x, y, w, h, 'o1', '#e6c48e', 'o2'); R(x + Math.floor(w / 2) - 2, y + 1, 4, h - 2, 'y1'); R(x + 1, y + 6, w - 2, 1, 'o2');
  if (label) txt(label, x + 4, y + h - 9, 'o3');
}
function person(x, y, t, shirt = 't3') { // simple renter, faceless-friendly, 24x54
  disc(x + 12, y + 10, 10, 'ink'); disc(x + 12, y + 10, 9, 'o1'); R(x + 3, y, 19, 5, 'ink2');
  dot(x + 8, y + 10, 'ink'); dot(x + 16, y + 10, 'ink'); R(x + 9, y + 14, 6, 1, 'ink');
  box(x + 2, y + 20, 20, 22, shirt, 't4', 't2'); R(x + 4, y + 42, 6, 12, 'ink2'); R(x + 14, y + 42, 6, 12, 'ink2');
}

// 1. move-in day: door with key, box stack, kitchen tap with a "?" glass
SC.movein = (t, th) => {
  room(th);
  // door
  box(14, 22, 40, 96, 'o2', 'o1', 'o3'); R(20, 30, 28, 34, 'o3'); R(21, 31, 26, 32, 'o2'); R(20, 72, 28, 38, 'o3'); R(21, 73, 26, 36, 'o2');
  disc(48, 72, 2, 'y2');
  // key swinging
  const sw = Math.round(Math.sin(t * 6) * 3); R(46 + sw, 76, 2, 6, 'y2'); disc(47 + sw, 84, 3, 'y2'); disc(47 + sw, 84, 1, 'ink');
  // boxes
  boxCrate(62, 86, 34, 32, 'MOVE'); boxCrate(66, 62, 28, 24, ''); boxCrate(98, 94, 26, 24, '');
  // kitchen corner
  R(140, 84, 76, 5, 'ink'); R(140, 85, 76, 3, 'o1'); R(140, 89, 76, FLOOR - 89, 'c2'); box(146, 92, 30, 22, 'c1', 'c0', 'c3'); box(180, 92, 30, 22, 'c1', 'c0', 'c3');
  faucet(156, 54); vpipe(160, 0, 50); R(173, 64, 2, 8, 'b2'); glass(166, 70, 16, Math.min(1, 0.3 + t * 0.4));
  txt('?', 190, 46 + bounce(t, 5, 3), th === 'teal' ? 'y1' : 't1', 3);
  for (let i = 0; i < 3; i++) sparkle(60 + i * 50, 14 + (i % 2) * 8, t + i * .3, th === 'teal' ? 'y1' : 'y2');
  drop(104, 62 + bounce(t, 7, 4), 'happy', t);
};

// 2. kitchen test strip: dip in kitchen cold water, pads turn blue, pointer lands on SOFT
SC.kstrip = (t) => {
  room('cream'); counter(96);
  faucet(24, 40); vpipe(28, 0, 36); txt('COLD', 10, 54, 'b4');
  glass(40, 64, 32, 0.75);
  const dip = Math.min(1, t / 0.8), sy = 42 + dip * 26;
  R(49, sy - 30, 6, 44, 'ink'); R(50, sy - 29, 4, 42, 'w');
  const k = Math.min(1, Math.max(0, (t - 0.9) / 0.9));
  [0, 1, 2].forEach(i => R(50, sy + 2 + i * 4, 4, 3, k > i * 0.33 ? 'b2' : 'g1'));
  box(86, 24, 56, 62, 'w', 'w', 'g1'); txt('HARDNESS', 90, 28, 'ink');
  ['b2', 'b3', 'y2', 'o2', 'r2'].forEach((c, i) => { R(92, 38 + i * 9, 12, 7, c); });
  txt('0', 110, 39, 'ink'); txt('SOFT', 118, 39, 'b4'); txt('HARD', 110, 75, 'r3');
  if (k >= 1) { const j = bounce(t, 6, 2); R(84 - 6 + j, 40, 6, 3, 'r2'); R(84 + j, 39, 2, 5, 'r2'); }
  if (k >= 1 && Math.floor(t * 3) % 2) { box(148, 30, 62, 16, 't1', 't3', 't0'); txt('SOFTENED', 152, 35, 'y1'); }
  drop(168, 74 + bounce(t, 6, 3), 'happy', t);
};

// 3. rule book: open law book, magnifier scans pages, NOT FOUND stamp
SC.law = (t) => {
  room('cream');
  // lectern
  box(70, 84, 76, 34, 'o2', 'o1', 'o3');
  // open book
  R(56, 30, 104, 56, 'ink'); R(57, 31, 50, 54, 'w'); R(109, 31, 50, 54, 'w'); R(107, 31, 2, 54, 'g2');
  txt('RULES', 66, 35, 't1'); txt('ONTARIO', 114, 35, 't1');
  for (let i = 0; i < 7; i++) { R(62, 45 + i * 5, i === 3 ? 30 : 40, 1, 'g2'); R(114, 45 + i * 5, i === 5 ? 26 : 40, 1, 'g2'); }
  const p = (t * 0.7) % 1, mx = 64 + p * 84, my = 48 + Math.sin(t * 4) * 6;
  disc(mx, my, 8, 'ink'); disc(mx, my, 7, 'b1'); line(mx + 5, my + 6, mx + 12, my + 13, 'ink'); line(mx + 6, my + 6, mx + 13, my + 13, 'o2');
  if (t > 1.4) { // stamp
    const j = Math.max(0, 6 - (t - 1.4) * 30);
    X.globalAlpha = .92; box(150, 14 - j, 58, 18, 'r2', 'r1', 'r3'); txt('NOT FOUND', 152, 20 - j, 'w'); X.globalAlpha = 1;
  }
  txt('KITCHEN BYPASS?', 6, 10, 't0');
  drop(12, 84 + bounce(t, 6, 3), 'happy', t);
};

// 4. email: laptop with envelope that flies to a house; copy stack with check
SC.email = (t) => {
  room('cream');
  R(20, 96, 120, 4, 'ink'); R(20, 97, 120, 2, 'o1'); // desk
  box(40, 46, 74, 48, 'g3', 'g2', 'g4'); R(44, 50, 66, 40, 'ink'); R(45, 51, 64, 38, 'b1'); box(30, 92, 94, 6, 'g2', 'g1', 'g3');
  txt('TO: LANDLORD', 48, 55, 't0'); for (let i = 0; i < 4; i++) R(48, 64 + i * 5, i === 3 ? 30 : 54, 1, 'g3');
  // flying envelope
  const p = Math.min(1, Math.max(0, (t - 0.5) / 1.2)); const ex = 80 + p * 96, ey = 60 - Math.sin(p * Math.PI) * 40;
  if (p < 1) { box(ex, ey, 22, 14, 'w', 'w', 'g1'); line(ex + 1, ey + 1, ex + 11, ey + 8, 'g3'); line(ex + 21, ey + 1, ex + 11, ey + 8, 'g3'); }
  // house
  R(170, 54, 40, 4, 'ink'); for (let j = 0; j < 18; j++) R(190 - j, 36 + j, j * 2 + 1, 1, j === 17 ? 'ink' : 'r2');
  box(174, 56, 32, 30, 'c1', 'c0', 'c3'); box(185, 68, 10, 18, 'o2', 'o1', 'o3');
  if (p >= 1) { const j = bounce(t, 6, 2); box(196, 24 + j, 16, 16, 't1', 't3', 't0'); line(199, 32 + j, 202, 35 + j, 'w'); line(202, 35 + j, 208, 28 + j, 'w'); }
  // copy stack
  box(150, 92, 26, 22, 'w', 'w', 'g2'); box(146, 96, 26, 22, 'w', 'w', 'g2'); txt('COPY', 150, 104, 't1');
  drop(4, 84 + bounce(t, 6, 3), 'happy', t);
};

// 5. clinic: community legal clinic building with FREE sign, phone ringing
SC.clinic = (t, th) => {
  room(th);
  box(58, 20, 100, 98, 'c1', 'c0', 'c3'); R(58, 20, 100, 6, 'ink'); R(59, 21, 98, 4, 't1');
  box(66, 30, 84, 14, 't1', 't3', 't0'); txt('LEGAL CLINIC', 74, 35, 'w');
  for (let i = 0; i < 3; i++) box(68 + i * 28, 52, 20, 18, 'b1', 'w', 'b2');
  box(96, 80, 24, 38, 'o2', 'o1', 'o3'); disc(115, 100, 1, 'y2');
  const j = bounce(t, 5, 4); box(164, 30 + j, 40, 18, 'y1', 'y0', 'y2'); txt('FREE', 176, 36 + j, 't0');
  txt('IF YOU QUALIFY', 150, 54, th === 'teal' ? 'y1' : 't0');
  const ring = Math.floor(t * 6) % 2; box(170, 80 + (ring ? -1 : 1), 26, 14, 'ink', null, null); R(172, 82 + (ring ? -1 : 1), 22, 10, 'g2'); txt('CALL', 174, 84 + (ring ? -1 : 1), 'ink');
  drop(14, 84 + bounce(t, 7, 5), 'happy', t);
};
