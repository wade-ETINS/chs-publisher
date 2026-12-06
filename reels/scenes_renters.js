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
  const ring = Math.floor(t * 6) % 2; box(170, 80 + (ring ? -1 : 1), 26, 14, 'ink', null, null); R(172, 82 + (ring ? -1 : 1), 22, 10, 'g2'); txt('CALL', 174, 84 + (ring ? -1 : 1), 'ink');
  drop(14, 84 + bounce(t, 7, 5), 'happy', t);
};

// ===================== Episode 2: window condensation + mould =====================
F['%'] = '101001010100101';
function winSpr(x, y, w, h, t, wet = 1, curtains = 0) { // window: frame, night/snow outside, condensation drops
  box(x - 3, y - 3, w + 6, h + 6, 'w', 'w', 'g2');
  R(x, y, w, h, '#1f4f6e'); for (let i = 0; i < 12; i++) { const sx = x + (i * 37) % w, sy = y + ((t * 12 + i * 23) % h); R(sx, sy, 1, 1, 'w'); }
  R(x, y + h - 6, w, 6, 'w'); // snow outside
  X.globalAlpha = 0.35 * wet; R(x, y, w, h, 'g1'); X.globalAlpha = 1; // fog
  R(x + Math.floor(w / 2) - 1, y, 3, h, 'w');
  if (wet > 0) for (let i = 0; i < 10; i++) { const dx = x + 3 + (i * 11) % (w - 6), p = ((t * 0.6 + i * 0.13) % 1); const dy = y + 2 + p * (h - 6); R(dx, dy, 2, 3, 'b1'); R(dx, dy - 3 * p, 1, 3 * p, 'b2'); }
  box(x - 6, y + h + 3, w + 12, 5, 'w', 'w', 'g2'); // sill
  if (curtains) { const o = Math.min(1, curtains); R(x - 10, y - 8, Math.max(4, 22 - 16 * o), h + 14, 'r2'); R(x + w + 10 - Math.max(4, 22 - 16 * o), y - 8, Math.max(4, 22 - 16 * o), h + 14, 'r2'); R(x - 12, y - 10, w + 24, 3, 'g4'); }
}
SC.wetwin = (t, th) => {
  room(th); winSpr(60, 20, 96, 64, t, 1);
  for (let i = 0; i < 4; i++) { const p = (t * 0.5 + i * 0.25) % 1; R(66 + i * 22, 96 + p * 4, 2, 2, 'b2'); } // puddle drips on sill
  X.globalAlpha = .8; R(58, 94, 100, 2, 'b2'); X.globalAlpha = 1;
  drop(170, 84 + bounce(t, 6, 3), Math.floor(t * 2) % 2 ? 'yuck' : 'happy', t);
  txt('?', 26, 40 + bounce(t, 5, 3), th === 'teal' ? 'y1' : 't1', 3);
};
SC.steam = (t) => { // pot + shower steam drifting to the cold window, drops form
  room('cream'); counter(92);
  stove(14, 84); box(24, 66, 36, 20, 'g3', 'g2', 'g4'); R(22, 64, 40, 3, 'ink');
  winSpr(150, 18, 54, 50, t, Math.min(1, t / 1.5));
  for (let i = 0; i < 8; i++) { const p = (t * 0.45 + i / 8) % 1; X.globalAlpha = 1 - p * 0.7; disc(40 + p * 110, 60 - p * 30 + Math.sin(p * 9 + i) * 4, 3 + p * 3, 'w'); X.globalAlpha = 1; }
  // laundry rack
  R(86, 50, 2, 42, 'g4'); R(122, 50, 2, 42, 'g4'); R(84, 50, 42, 2, 'g4');
  ['b2', 'y1', 'r1'].forEach((c, i) => { box(90 + i * 11, 52, 9, 18, c, 'w', null); dot(94 + i * 11, 72 + ((t * 8 + i * 3) % 8), 'b2'); });
  txt('COLD', 166, 6, 'b4');
};
SC.mouldsill = (t) => { // close-up sill: black/green mould spots grow; warning; drop coughs
  room('cream'); winSpr(40, 14, 110, 60, t, 1, 0);
  const n = Math.min(26, Math.floor(t * 12));
  for (let i = 0; i < n; i++) { const mx = 36 + (i * 17) % 118, my = 77 + (i * 7) % 6; R(mx, my, 3 + (i % 3), 2 + (i % 2), i % 3 ? '#3b4a3a' : '#5d7a4a'); }
  for (let i = 0; i < Math.min(10, n / 2); i++) R(42 + (i * 23) % 100, 60 + (i * 5) % 12, 3, 2, '#3b4a3a');
  drop(168, 84 + bounce(t, 6, 3), 'yuck', t);
  if (Math.floor(t * 3) % 2) txt('COUGH!', 160, 72, 'r2');
  if (t > 1) { for (let j = 0; j < 22; j++) R(190 - j / 2 - 2, 20 + j, j + 4, 1, j === 21 ? 'ink' : 'y1'); line(189, 18, 178, 42, 'ink'); line(190, 18, 201, 42, 'ink'); R(188, 26, 2, 8, 'ink'); R(188, 36, 2, 2, 'ink'); }
};
SC.hygro = (t) => { // humidity meter needle settles in 30-50% green zone; bathroom fan spins
  room('cream');
  box(24, 20, 90, 70, 'w', 'w', 'g1'); txt('HUMIDITY', 44, 26, 'ink');
  for (let i = 0; i < 60; i++) { const a = Math.PI + i / 59 * Math.PI, c = i >= 18 && i <= 30 ? 't2' : i > 30 ? 'r2' : 'y2'; const cx = 69 + Math.cos(a) * 30, cy = 78 + Math.sin(a) * 30; R(cx, cy, 3, 3, c); }
  const v = 0.75 - Math.min(1, t / 1.6) * 0.35 + Math.sin(t * 6) * 0.01, a = Math.PI + v * Math.PI;
  line(69, 78, 69 + Math.cos(a) * 24, 78 + Math.sin(a) * 24, 'ink'); disc(69, 78, 2, 'ink');
  txt('30-50%', 56, 84 - 0, 't0');
  // exhaust fan
  box(140, 22, 52, 52, 'g2', 'g1', 'g3'); disc(166, 48, 20, 'ink'); disc(166, 48, 19, 'g4');
  for (let k = 0; k < 4; k++) { const b = t * 12 + k * Math.PI / 2; line(166, 48, 166 + Math.cos(b) * 17, 48 + Math.sin(b) * 17, 'g1'); line(167, 48, 167 + Math.cos(b + .2) * 17, 48 + Math.sin(b + .2) * 17, 'g1'); }
  txt('FAN ON', 150, 80, 't1');
  for (let i = 0; i < 4; i++) { const p = (t * 0.8 + i / 4) % 1; X.globalAlpha = 1 - p; disc(166, 100 - p * 40, 3, 'w'); X.globalAlpha = 1; }
  drop(110, 88 + bounce(t, 6, 3), 'happy', t);
};
SC.wipe = (t) => { // curtains open, cloth wipes the window dry, sofa slides away from outside wall
  room('cream'); const o = Math.min(1, t / 0.8);
  const k = Math.min(1, Math.max(0, (t - 0.6) / 1.4));
  winSpr(70, 18, 76, 56, t, 1 - k, o);
  const cx = 72 + Math.abs(Math.sin(t * 5)) * 60, cy = 30 + k * 30; box(cx, cy, 14, 10, 'y1', 'y0', 'y2');
  const sx = 8 + Math.min(1, t / 1.5) * 0; const sofaX = 150 + Math.min(14, t * 10);
  box(sofaX, 86, 58, 26, 't2', 't3', 't1'); box(sofaX, 78, 58, 12, 't2', 't3', 't1'); R(sofaX + 2, 112, 4, 5, 'ink'); R(sofaX + 52, 112, 4, 5, 'ink');
  if (Math.floor(t * 3) % 2) { R(sofaX - 12, 98, 8, 2, 't0'); R(sofaX - 6, 96, 2, 6, 't0'); }
  drop(14, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.scrub = (t) => { // bucket + soapy sponge scrubs small spot away; bleach bottle crossed; gloves/mask
  room('cream');
  box(30, 22, 80, 60, 'c1', 'c0', 'c3'); // wall panel
  const k = Math.min(1, t / 1.8); const spots = Math.round(12 * (1 - k));
  for (let i = 0; i < spots; i++) R(50 + (i * 13) % 40, 40 + (i * 7) % 24, 4, 3, '#3b4a3a');
  const sx = 48 + Math.sin(t * 9) * 16, sy = 46 + Math.cos(t * 7) * 8; box(sx, sy, 16, 10, 'y1', 'y0', 'y2'); for (let i = 0; i < 4; i++) disc(sx + 2 + i * 4, sy - 2 - (i % 2) * 2, 2, 'w');
  // bucket
  box(40, 92, 30, 24, 'b3', 'b2', 'b4'); for (let i = 0; i < 5; i++) disc(44 + i * 5, 92, 3, 'w'); txt('SOAP', 46, 104, 'w');
  // bleach crossed
  box(130, 64, 20, 36, 'w', 'w', 'g2'); box(134, 58, 12, 7, 'r2', 'r1', 'r3'); txt('BLEACH', 122, 104, 'g4');
  if (Math.floor(t * 3) % 2) { line(124, 60, 156, 100, 'r2'); line(125, 60, 157, 100, 'r2'); line(156, 60, 124, 100, 'r2'); line(157, 60, 125, 100, 'r2'); }
  // ppe tags
  box(168, 26, 40, 14, 't1', 't3', 't0'); txt('GLOVES', 172, 30, 'w'); box(168, 44, 40, 14, 't1', 't3', 't0'); txt('N95', 180, 48, 'w'); box(168, 62, 40, 14, 't1', 't3', 't0'); txt('GOGGLES', 170, 66, 'w');
  drop(176, 86 + bounce(t, 6, 3), 'happy', t);
};
SC.cityhall = (t, th) => { // city hall + phone; calendar photos; no rent withholding
  room(th);
  for (let j = 0; j < 16; j++) R(70 - j * 2, 18 + j, 40 + j * 4, 1, j === 15 ? 'ink' : 'c3');
  box(42, 34, 96, 84, 'c1', 'c0', 'c3'); box(58, 38, 64, 12, 't1', 't3', 't0'); txt('CITY', 82, 41, 'w');
  for (let i = 0; i < 4; i++) box(50 + i * 22, 56, 8, 40, 'w', 'w', 'g2');
  box(80, 98, 20, 20, 'o2', 'o1', 'o3');
  const j = bounce(t, 5, 3); box(150, 26 + j, 54, 16, 'y1', 'y0', 'y2'); txt('BY-LAW', 160, 31 + j, 't0');
  const ring = Math.floor(t * 6) % 2; box(160, 60 + ring, 30, 18, 'ink', null, null); R(162, 62 + ring, 26, 14, 'g2'); txt('CALL', 167, 66 + ring, 'ink');
  drop(170, 86 + bounce(t, 7, 4), 'happy', t);
};

// ===================== Episode 3: too cold =====================
F['°'] = '010101010000000';
function thermoSpr(x, y, v, c = 'r2') { // 12x70 thermometer, v 0..1
  box(x, y, 12, 62, 'w', 'w', 'g1'); disc(x + 6, y + 64, 7, 'ink'); disc(x + 6, y + 64, 6, c);
  const h = Math.round(56 * v); R(x + 4, y + 60 - h, 4, h + 2, c);
  for (let i = 0; i < 6; i++) R(x + 9, y + 6 + i * 9, 2, 1, 'g3');
}
SC.coldroom = (t, th) => { // frosty window, shivering drop with scarf, thermometer low, breath puffs
  room(th); winSpr(120, 18, 76, 56, t, 0);
  for (let i = 0; i < 14; i++) R(120 + (i * 13) % 76, 18 + (i * 7) % 10, 4, 2, 'w'); // frost
  thermoSpr(36, 26, 0.25 + Math.sin(t * 2) * 0.02, 'b3'); txt('16°C', 26, 98, th === 'teal' ? 'y1' : 'b4');
  const sh = Math.round(Math.sin(t * 40)); drop(70 + sh, 84, 'happy', t); R(70 + sh, 104, 28, 4, 'r2'); R(90 + sh, 104, 4, 10, 'r2');
  for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; X.globalAlpha = 1 - p; disc(100 + p * 14, 96 - p * 10, 2 + p * 3, 'w'); X.globalAlpha = 1; }
  for (let i = 0; i < 12; i++) { const x = 122 + (i * 19) % 72, y = 18 + ((t * 20 + i * 9) % 54); R(x, y, 1, 1, 'w'); }
};
SC.thermo = (t) => { // big thermometer rises to 20; ON 20°C card, TORONTO 21°C card
  room('cream');
  const v = Math.min(0.62, 0.2 + t * 0.3); thermoSpr(60, 20, v);
  for (let i = 0; i < 5; i++) txt(String(10 + i * 5), 40, 76 - i * 12, 'g4');
  const k = t > 1.3; R(74, 80 - Math.round(56 * 0.62), 20, 1, 'r3');
  box(110, 24, 90, 24, 't1', 't3', 't0'); txt('ONTARIO', 116, 28, 'y1'); txt('20°C', 168, 28, 'w', 1); txt('MIN', 116, 38, 't4');
  if (k) { box(110, 56, 90, 24, 'y1', 'y0', 'y2'); txt('TORONTO', 116, 60, 't0'); txt('21°C', 168, 60, 't0'); txt('OCT-MAY', 116, 70, 'o3'); }
  drop(150, 88 + bounce(t, 6, 3), 'happy', t);
};
SC.log = (t) => { // notebook log with date/time/temp lines appearing; small thermometer on a wall at 1.5m mark
  room('cream');
  box(30, 18, 86, 92, 'w', 'w', 'g1'); for (let i = 0; i < 8; i++) R(34, 30 + i * 9, 78, 1, 'b2'); R(42, 18, 1, 92, 'r1');
  txt('DATE', 46, 22, 'ink'); txt('TIME', 70, 22, 'ink'); txt('TEMP', 94, 22, 'ink');
  const n = Math.min(7, Math.floor(t * 4));
  for (let i = 0; i < n; i++) { txt('12/' + (6 + (i >> 1)), 46, 32 + i * 9, 'g4'); txt(['7AM','9PM','7AM','9PM','7AM','9PM','7AM'][i], 70, 32 + i * 9, 'g4'); txt(String(16 + (i % 3)), 96, 32 + i * 9, 'r2'); }
  const px = 108 + Math.min(n, 7) * 0; box(px + 10, 26 + n * 9 - 9, 3, 10, 'y2', 'y1', 'y3');
  thermoSpr(150, 26, 0.32, 'b3'); R(140, 60, 34, 1, 't1'); txt('1.5M', 176, 58, 't1');
  drop(170, 88 + bounce(t, 6, 3), 'happy', t);
};
SC.heater = (t) => { // space heater glowing, 1 m dashed ring clear zone, wall plug, OFF at night moon
  room('cream');
  const hx = 96, hy = 76; box(hx, hy, 30, 40, 'g2', 'g1', 'g3'); for (let i = 0; i < 4; i++) R(hx + 4, hy + 6 + i * 7, 22, 3, Math.floor(t * 6 + i) % 2 ? 'r2' : 'y2');
  for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; X.globalAlpha = 1 - p; R(hx + 6 + i * 8, hy - 4 - p * 16, 3, 3, 'y1'); X.globalAlpha = 1; }
  // 1 m clear zone
  for (let a = 0; a < 40; a++) if (a % 2) { const ang = a / 40 * Math.PI; R(111 + Math.cos(ang) * 56, 116 - Math.sin(ang) * 46, 2, 2, 't1'); }
  txt('1 METRE', 92, 56, 't0');
  // cord to wall plug
  R(hx + 30, 110, 46, 1, 'ink'); box(174, 100, 12, 16, 'w', 'w', 'g2'); R(178, 104, 1, 3, 'ink'); R(181, 104, 1, 3, 'ink'); txt('WALL', 170, 90, 'g4');
  // curtain kept away
  R(14, 10, 20, 106, 'r2'); R(14, 10, 20, 2, 'r3');
  drop(40, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.ovenx = (t) => { // oven with open door + BBQ + propane tank, red X, CO cloud
  room('cream');
  box(20, 54, 54, 62, 'g2', 'g1', 'g3'); R(26, 62, 42, 2, 'ink'); box(26, 70, 42, 36, 'ink', null, null); R(28, 72, 38, 32, 'r3');
  disc(130, 64, 18, 'ink'); disc(130, 64, 17, '#333'); R(112, 62, 36, 3, 'g3'); R(126, 80, 3, 30, 'ink'); R(116, 108, 24, 3, 'ink');
  box(166, 70, 22, 40, 'w', 'w', 'g2'); R(172, 64, 10, 7, 'g3');
  for (let i = 0; i < 5; i++) { const p = (t * 0.5 + i / 5) % 1; X.globalAlpha = 0.6 * (1 - p); disc(60 + i * 26, 40 - p * 24, 6 + p * 6, 'g3'); X.globalAlpha = 1; }
  if (t > 0.6) { box(84, 12, 40, 18, 'r2', 'r1', 'r3'); txt('CO!', 96, 18, 'w'); }
  if (Math.floor(t * 3) % 2) { line(14, 50, 196, 116, 'r2'); line(15, 50, 197, 116, 'r2'); line(196, 50, 14, 116, 'r2'); line(197, 50, 15, 116, 'r2'); }
};

// ===================== Episode 4: smoke + CO alarms =====================
F['#'] = '101111101111101';
function alarmSpr(x, y, label, on, c = 'w') { // ceiling alarm 24x12 with blinking LED
  R(x + 4, y - 4, 16, 4, 'g3'); box(x, y, 24, 10, c, 'w', 'g2'); disc(x + 12, y + 5, 2, on ? 'r2' : 'g3');
  if (label) txt(label, x + 12 - label.length * 2, y + 13, 'ink');
}
function car(x, y) { box(x + 6, y, 30, 12, 'b3', 'b2', 'b4'); box(x, y + 10, 44, 14, 'b3', 'b2', 'b4'); disc(x + 10, y + 25, 5, 'ink'); disc(x + 34, y + 25, 5, 'ink'); R(x + 10, y + 3, 10, 7, 'b1'); R(x + 22, y + 3, 10, 7, 'b1'); }
SC.alarms = (t, th) => {
  room(th); R(0, 0, W, 6, th === 'teal' ? 't0' : 'c3');
  const on = Math.floor(t * 3) % 2;
  alarmSpr(40, 8, 'SMOKE', on); alarmSpr(150, 8, 'CO', !on, 'y0');
  for (let i = 0; i < 3; i++) { if (on) { R(52 - 10 - i * 4, 30 + i * 4, 3, 1, 'y1'); R(52 + 10 + i * 4, 30 + i * 4, 3, 1, 'y1'); } }
  drop(94, 84 + bounce(t, 6, 3), 'happy', t);
  txt('?', 130, 50 + bounce(t, 5, 3), th === 'teal' ? 'y1' : 't1', 3);
};
SC.cosource = (t) => { // furnace, gas stove, car in garage; invisible grey CO puffs drift; mascot can't see them
  room('cream');
  box(10, 40, 40, 76, 'g2', 'g1', 'g3'); R(16, 80, 28, 10, 'ink'); for (let i = 0; i < 4; i++) R(18 + i * 7, 82, 4, 6, Math.floor(t * 6 + i) % 2 ? 'r2' : 'y2'); txt('FURNACE', 4, 30, 'g4');
  box(64, 76, 40, 40, 'w', 'w', 'g2'); R(68, 72, 32, 4, 'ink'); for (let i = 0; i < 2; i++) { disc(76 + i * 16, 70, 4, 'b3'); disc(76 + i * 16, 70, 2, 'b2'); }
  R(124, 46, 90, 2, 'g4'); R(124, 46, 2, 70, 'g4'); car(140, 88); txt('GARAGE', 150, 50, 'g4');
  for (let i = 0; i < 10; i++) { const p = (t * 0.4 + i / 10) % 1; X.globalAlpha = 0.25 * (1 - p); disc(20 + (i * 23) % 190, 70 - p * 50, 5 + p * 5, 'g4'); X.globalAlpha = 1; }
  if (t > 1) { box(70, 14, 76, 16, 'ink2', 't1', 'ink'); txt('NO SMELL', 78, 19, 'y1'); }
};
SC.dizzy = (t) => { // mascot wobbling with spinning stars, headache bolt
  room('cream');
  const w = Math.sin(t * 4) * 4; drop(94 + w, 70, 'yuck', t, 3);
  for (let i = 0; i < 4; i++) { const a = t * 4 + i * Math.PI / 2; sparkle(115 + Math.cos(a) * 26, 58 + Math.sin(a) * 8, t + i * .2, 'y2'); }
  const lbl = ['HEADACHE', 'NAUSEA', 'DIZZY', 'CONFUSED']; lbl.forEach((s, i) => { if (t > i * 0.4) { box(i % 2 ? 150 : 8, 20 + i * 20, 52, 14, 'w', 'w', 'g1'); txt(s, (i % 2 ? 150 : 8) + 4, 24 + i * 20, 'r3'); } });
};
SC.floors = (t) => { // 3-storey cutaway house, alarms appear on each floor and outside bedrooms
  room('cream');
  for (let j = 0; j < 20; j++) R(108 - j * 3, 6 + j, j * 6 + 1, 1, j === 19 ? 'ink' : 'r2');
  box(52, 26, 112, 92, 'c1', 'c0', 'c3'); R(53, 56, 110, 2, 'ink'); R(53, 86, 110, 2, 'ink');
  txt('BEDROOM', 60, 44, 'g4'); txt('KITCHEN', 60, 74, 'g4'); txt('BASEMENT', 60, 104, 'g4');
  const n = Math.min(3, Math.floor(t * 2));
  for (let i = 0; i < n; i++) { const on = Math.floor(t * 3 + i) % 2; alarmSpr(124, 30 + i * 30, '', on); alarmSpr(140, 30 + i * 30, '', !on, 'y0'); }
  if (n >= 3) { box(170, 40, 40, 16, 't1', 't3', 't0'); txt('EVERY', 176, 42, 'w'); txt('FLOOR', 176, 48, 'y1'); }
  drop(10, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.battery = (t) => { // hand pulling battery from alarm -> big red X + fine tag
  room('cream'); R(0, 0, W, 6, 'c3');
  alarmSpr(90, 8, '', 1);
  const p = Math.min(1, t / 0.8); box(98, 24 + p * 26, 8, 16, 'y2', 'y1', 'y3'); R(100, 22 + p * 26, 4, 2, 'ink');
  if (t > 0.8 && Math.floor(t * 3) % 2) { line(80, 20, 130, 80, 'r2'); line(81, 20, 131, 80, 'r2'); line(130, 20, 80, 80, 'r2'); line(131, 20, 81, 80, 'r2'); }
  if (t > 1.1) { box(140, 30, 66, 18, 'r2', 'r1', 'r3'); txt('$50 000', 148, 36, 'w'); }
  if (t > 1.6) { box(140, 56, 66, 18, 't1', 't3', 't0'); txt('TELL LANDLORD', 142, 62, 'w'); }
  drop(30, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.testbtn = (t) => { // finger presses test button, sound waves, calendar 1x month, beep legend
  room('cream'); R(0, 0, W, 6, 'c3');
  alarmSpr(40, 8, '', 1);
  const press = Math.floor(t * 2) % 2; R(50, 22 + (press ? 0 : 4), 4, 14, 'o1'); R(49, 34, 6, 8, 'o1');
  if (press) for (let i = 0; i < 3; i++) { R(68 + i * 6, 10 - i, 1, 6 + i * 2, 't1'); R(30 - i * 6, 10 - i, 1, 6 + i * 2, 't1'); }
  box(30, 56, 52, 50, 'w', 'w', 'g1'); R(30, 56, 52, 10, 'r2'); txt('MONTHLY', 34, 58, 'w'); for (let i = 0; i < 12; i++) R(36 + (i % 4) * 11, 72 + Math.floor(i / 4) * 10, 8, 7, i === Math.floor(t * 3) % 12 ? 't1' : 'g1');
  [['LOW BATTERY', 'y2'], ['END OF LIFE', 'o2'], ['EMERGENCY', 'r2']].forEach(([s, c], i) => { box(110, 26 + i * 22, 92, 16, 'w', 'w', 'g1'); R(112, 28 + i * 22, 6, 12, c); txt(s, 122, 31 + i * 22, 'ink'); });
  drop(150, 88 + bounce(t, 6, 3), 'happy', t);
};
SC.exit = (t, th) => { // open front door, mascots run outside, phone 911
  room(th);
  box(20, 24, 44, 94, 'o2', 'o1', 'o3'); R(24, 28, 36, 90, '#cfe9f5'); R(24, 90, 36, 28, '#9dd18b');
  alarmSpr(90, 8, 'CO', Math.floor(t * 6) % 2, 'y0');
  for (let i = 0; i < 2; i++) { const p = Math.min(1, Math.max(0, t * 0.8 - i * 0.3)); drop(150 - p * 110 + i * 14, 84 + bounce(t + i, 9, 3), 'happy', t); }
  if (t > 1.2) { box(150, 40, 46, 30, 'ink2', 't1', 'ink'); R(154, 44, 38, 16, 'b1'); txt('911', 164, 49, 'r2'); txt('OUTSIDE', 152, 74, 't0'); }
};

// ===================== Newcomer 101 Episode 2: school vaccine records =====================
function syringe(x, y, c = 't3') { R(x, y + 2, 18, 5, 'ink'); R(x + 1, y + 3, 16, 3, 'w'); R(x + 1, y + 3, 9, 3, c); R(x + 18, y + 4, 6, 1, 'g4'); R(x - 3, y, 2, 9, 'ink'); }
SC.school = (t, th) => { // school building + yellow bus + letter flying to mascot
  room(th);
  for (let j = 0; j < 14; j++) R(60 - j * 3, 14 + j, j * 6 + 1, 1, j === 13 ? 'ink' : 'r2');
  box(20, 28, 84, 90, 'o1', '#e6c48e', 'o2'); box(40, 36, 44, 12, 't1', 't3', 't0'); txt('SCHOOL', 50, 39, 'w');
  for (let i = 0; i < 3; i++) box(28 + i * 26, 56, 18, 16, 'b1', 'w', 'b2'); box(52, 90, 20, 28, 'o3', 'o2', 'ink');
  const bx = 112 + Math.min(0, -20 + t * 20); box(bx, 82, 70, 30, 'y2', 'y1', 'y3'); for (let i = 0; i < 4; i++) R(bx + 6 + i * 15, 88, 11, 9, 'b1'); disc(bx + 14, 113, 5, 'ink'); disc(bx + 56, 113, 5, 'ink');
  const p = Math.min(1, Math.max(0, (t - 0.5) / 1)); if (p > 0) { const ex = 80 + p * 100, ey = 40 - Math.sin(p * Math.PI) * 26; box(ex, ey, 22, 14, 'w', 'w', 'g1'); line(ex + 1, ey + 1, ex + 11, ey + 8, 'r2'); line(ex + 21, ey + 1, ex + 11, ey + 8, 'r2'); }
  drop(186, 48 + bounce(t, 6, 3), p >= 1 ? 'yuck' : 'happy', t);
};
SC.vaxlist = (t) => { // clipboard checklist with vaccines ticking off; syringe
  room('cream');
  box(40, 10, 96, 108, 'o2', 'o1', 'o3'); box(46, 18, 84, 96, 'w', 'w', 'g1'); box(74, 6, 28, 10, 'g3', 'g2', 'g4');
  const items = ['DIPHTHERIA', 'TETANUS', 'POLIO', 'PERTUSSIS', 'MEASLES', 'MUMPS', 'RUBELLA', 'MENINGOCOCCAL', 'CHICKENPOX'];
  const n = Math.min(items.length, Math.floor(t * 5));
  items.forEach((s, i) => { box(50, 22 + i * 10, 7, 7, 'w', 'w', 'g2'); if (i < n) { line(51, 25 + i * 10, 53, 27 + i * 10, 't1'); line(53, 27 + i * 10, 56, 22 + i * 10, 't1'); } txt(s, 60, 23 + i * 10, i < n ? 'ink' : 'g3'); });
  syringe(150, 40 + bounce(t, 5, 3)); drop(160, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.upload = (t) => { // phone photo of yellow vaccine card -> arrow -> PUBLIC HEALTH building; doctor shrugs (crossed arrow)
  room('cream');
  box(16, 30, 40, 70, 'ink2', 't1', 'ink'); R(20, 36, 32, 54, 'b1'); box(24, 46, 24, 30, 'y1', 'y0', 'y2'); for (let i = 0; i < 4; i++) R(27, 52 + i * 5, 18, 1, 'o2');
  const p = (t * 0.8) % 1; for (let i = 0; i < 5; i++) R(64 + i * 14, 62, 8, 3, i / 5 < p ? 't1' : 'g2'); R(132, 58, 3, 11, 't1');
  box(140, 28, 66, 70, 'w', 'w', 'g1'); R(170, 36, 6, 20, 'r2'); R(163, 43, 20, 6, 'r2'); txt('PUBLIC', 160, 64, 't1'); txt('HEALTH', 160, 72, 't1');
  box(150, 102, 50, 14, 't1', 't3', 't0'); txt('YOU REPORT', 152, 106, 'y1');
  drop(70, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.translate = (t) => { // card in another script -> arrow -> English card with vaccine name + full date
  room('cream');
  box(14, 28, 70, 56, 'y1', 'y0', 'y2'); for (let i = 0; i < 5; i++) { for (let k = 0; k < 6; k++) if ((i * 7 + k * 3) % 4) R(20 + k * 9, 36 + i * 9, 6, 5, 'o3'); }
  const a = Math.min(1, t / 0.8); R(90, 54, Math.round(30 * a), 3, 't1'); if (a >= 1) { line(118, 50, 122, 55, 't1'); line(118, 60, 122, 56, 't1'); }
  if (t > 0.9) { box(128, 28, 80, 56, 'w', 'w', 'g1'); txt('ENGLISH', 136, 32, 't1'); txt('MEASLES', 136, 44, 'ink'); txt('2019-05-14', 136, 54, 'ink'); txt('POLIO', 136, 66, 'ink'); }
  drop(94, 88 + bounce(t, 6, 3), 'happy', t);
};
SC.letter = (t) => { // envelope opens, 4 WEEKS then calendar with 20 days marked
  room('cream');
  box(20, 30, 70, 46, 'w', 'w', 'g1'); line(21, 31, 55, 56, 'r2'); line(89, 31, 55, 56, 'r2'); box(34, 80, 50, 14, 't1', 't3', 't0'); txt('4+ WEEKS', 38, 84, 'y1');
  box(110, 14, 96, 96, 'w', 'w', 'g1'); R(110, 14, 96, 12, 'r2'); txt('SUSPENSION', 118, 17, 'w');
  const n = Math.min(20, Math.floor(t * 12));
  for (let i = 0; i < 20; i++) { const x = 116 + (i % 5) * 18, y = 30 + Math.floor(i / 5) * 15; R(x, y, 15, 12, i < n ? 'r1' : 'g1'); }
  txt('UP TO 20 DAYS', 124, 96, 'r3');
  drop(4, 88 + bounce(t, 6, 3), 'yuck', t);
};

// ===================== Newcomer 101 Episode 3: where to go for care =====================
function door(x, y, label, c, hi, sh, lit) { box(x, y, 40, 70, c, hi, sh); R(x + 6, y + 8, 28, 22, sh); R(x + 7, y + 9, 26, 20, lit ? 'y0' : hi); disc(x + 33, y + 44, 2, 'y2'); box(x - 2, y - 14, 44, 12, 'w', 'w', 'g1'); txt(label, x + 20 - label.length * 2, y - 11, 'ink'); }
SC.doors4 = (t, th) => {
  room(th); const k = Math.floor(t * 2) % 4;
  door(10, 46, 'PHARMACY', 't2', 't3', 't1', k === 0); door(62, 46, '811', 'b3', 'b2', 'b4', k === 1); door(114, 46, 'CLINIC', 'o2', 'o1', 'o3', k === 2); door(166, 46, 'HOSPITAL', 'r2', 'r1', 'r3', k === 3);
  drop(20 + k * 52, 100 + bounce(t, 8, 3), 'happy', t, 1);
  txt('?', 100, 10 + bounce(t, 5, 3), th === 'teal' ? 'y1' : 't1', 3);
};
SC.pharmacy = (t) => { // counter with pharmacist, Rx pad, pill bottle, eye drop (pink eye), health card
  room('cream');
  box(70, 10, 80, 14, 't1', 't3', 't0'); txt('PHARMACY', 94, 14, 'w');
  for (let i = 0; i < 3; i++) { R(30, 30 + i * 16, 156, 2, 'o2'); for (let k = 0; k < 12; k++) box(34 + k * 13, 20 + i * 16, 8, 10, ['w', 'y1', 't4', 'r1'][(i + k) % 4], 'w', 'g2'); }
  disc(110, 72, 8, 'ink'); disc(110, 72, 7, 'o1'); R(103, 65, 15, 3, 'ink2'); box(98, 80, 24, 24, 'w', 'w', 'g1'); R(108, 80, 4, 10, 't1');
  R(0, 96, W, 22, 'ink'); R(0, 97, W, 20, 'c3'); R(0, 97, W, 2, 'c1');
  const j = bounce(t, 6, 2); box(140, 74 + j, 30, 20, 'w', 'w', 'g1'); txt('MEDS', 146, 80 + j, 'r2');
  box(36, 80, 34, 20, 'b2', 'b1', 'b3'); txt('ONTARIO', 38, 84, 'ink'); R(40, 92, 22, 2, 'ink');
  box(180, 18, 32, 16, 'y1', 'y0', 'y2'); txt('28', 190, 22, 't0');
  drop(8, 100 + bounce(t, 6, 3), 'happy', t, 1);
};
SC.phone811 = (t) => { // night window with moon, phone shows 811, nurse headset bubble
  room('cream'); winSpr(14, 16, 60, 46, t, 0); disc(56, 28, 6, 'y0');
  box(90, 30, 40, 70, 'ink2', 't1', 'ink'); R(94, 36, 32, 54, 'b1'); txt('811', 102, 56, 't0', 1); const ring = Math.floor(t * 6) % 2; if (ring) { R(84, 40, 2, 10, 't1'); R(134, 40, 2, 10, 't1'); }
  box(146, 24, 64, 46, 'w', 'w', 'g1'); disc(168, 42, 8, 'ink'); disc(168, 42, 7, 'o1'); R(160, 34, 16, 4, 'w'); R(162, 36, 12, 2, 'r2'); line(158, 40, 158, 48, 'ink'); R(158, 48, 4, 2, 'ink');
  txt('NURSE', 182, 34, 't1'); txt('24/7', 182, 44, 't1'); txt('FREE', 182, 54, 'r2');
  drop(30, 84 + bounce(t, 6, 3), 'happy', t);
};
SC.urgent = (t) => { // urgent care sign, bandaged arm, crutch, clock "today"
  room('cream');
  box(46, 12, 124, 16, 'o2', 'o1', 'o3'); txt('URGENT CARE', 82, 16, 'w');
  drop(30, 70 + bounce(t, 6, 2), 'happy', t, 3); R(44, 76 + bounce(t, 6, 2), 16, 5, 'w'); R(44, 76 + bounce(t, 6, 2), 16, 1, 'g2'); R(51, 76 + bounce(t, 6, 2), 2, 5, 'r1');
  R(90, 50, 3, 66, 'o3'); R(84, 50, 14, 3, 'o3'); R(84, 80, 12, 2, 'o3');
  disc(160, 74, 22, 'ink'); disc(160, 74, 21, 'w'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; dot(160 + Math.cos(a) * 18, 74 + Math.sin(a) * 18, 'ink'); }
  const a = t * 2; line(160, 74, 160 + Math.cos(a) * 14, 74 + Math.sin(a) * 14, 'ink'); line(160, 74, 160, 62, 'ink'); txt('TODAY', 148, 100, 't1');
};
SC.ambulance = (t, th) => { // ambulance with flashing lights + phone 911
  room(th); const fl = Math.floor(t * 6) % 2;
  const ax = 160 - Math.min(110, t * 80);
  box(ax, 70, 80, 40, 'w', 'w', 'g2'); box(ax + 60, 80, 24, 30, 'w', 'w', 'g2'); R(ax + 64, 84, 16, 10, 'b1');
  R(ax + 30, 78, 6, 18, 'r2'); R(ax + 24, 84, 18, 6, 'r2'); R(ax, 96, 84, 3, 'r2');
  R(ax + 10, 64, 8, 6, fl ? 'r2' : 'b3'); R(ax + 22, 64, 8, 6, fl ? 'b3' : 'r2');
  disc(ax + 16, 112, 6, 'ink'); disc(ax + 66, 112, 6, 'ink');
  box(170, 14, 40, 26, 'r2', 'r1', 'r3'); txt('911', 182, 22, 'w');
};
