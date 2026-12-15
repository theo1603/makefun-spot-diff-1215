// The paintings. Every scene is drawn from scratch on canvas in the 604x504 panel space, twice:
// once as the original (alt = false) and once with its differences applied (alt = true). The
// two passes share every brushstroke except the spots named in scenes.js, so the pictures are
// near-identical by construction. Seeded speckles (waves, grass, stars, cobbles) use the same
// seed in both passes and never move.

import { PANEL_W, PANEL_H } from './scenes.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rr = (c, x, y, w, h, r, fill) => {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
};
const circ = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); };
const ell = (c, x, y, rx, ry, fill, rot = 0) => {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fillStyle = fill; c.fill();
};
const poly = (c, pts, fill) => {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
};
const line = (c, x1, y1, x2, y2, stroke, w = 2) => {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
};
const grad = (c, y0, y1, stops) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
};
function cloud(c, x, y, s, fill = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 34 * s, 15 * s, fill); ell(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function bird(c, x, y, s, stroke = '#33506b') {
  c.beginPath(); c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function heart(c, x, y, s, fill) {
  c.beginPath();
  c.moveTo(x, y + 10 * s);
  c.bezierCurveTo(x - 16 * s, y - 4 * s, x - 8 * s, y - 14 * s, x, y - 5 * s);
  c.bezierCurveTo(x + 8 * s, y - 14 * s, x + 16 * s, y - 4 * s, x, y + 10 * s);
  c.fillStyle = fill; c.fill();
}
// A sitting cat in profile-ish three-quarter view; the harbour and market cats share the pose.
function cat(c, x, y, fur, stripe) {
  c.beginPath(); c.moveTo(x + 14, y + 16);
  c.quadraticCurveTo(x + 34, y + 14, x + 30, y - 6);
  c.strokeStyle = fur; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
  ell(c, x, y + 8, 17, 15, fur);
  circ(c, x - 3, y - 12, 12, fur);
  poly(c, [[x - 13, y - 18], [x - 11, y - 30], [x - 4, y - 21]], fur);
  poly(c, [[x + 2, y - 21], [x + 8, y - 30], [x + 9, y - 17]], fur);
  circ(c, x - 7, y - 13, 1.8, '#20303c'); circ(c, x + 2, y - 13, 1.8, '#20303c');
  line(c, x - 8, y + 2, x + 8, y + 2, stripe, 3); line(c, x - 9, y + 9, x + 9, y + 9, stripe, 3);
  ell(c, x - 8, y + 21, 8, 4, fur); ell(c, x + 8, y + 21, 8, 4, fur);
}
function windowPane(c, x, y, w, h, lit) {
  rr(c, x - 3, y - 3, w + 6, h + 6, 3, '#5b4632');
  rr(c, x, y, w, h, 2, lit ? '#ffd873' : '#37506b');
  line(c, x + w / 2, y, x + w / 2, y + h, '#5b4632', 2.5);
  line(c, x, y + h / 2, x + w, y + h / 2, '#5b4632', 2.5);
  if (lit) ell(c, x + w / 2, y + h / 2, w * 0.9, h * 0.9, 'rgba(255,205,90,.18)');
}

// ---------------------------------------------------------------- Harbor Dawn
function paintHarbor(c, alt) {
  c.fillStyle = grad(c, 0, 330, [[0, '#7fb8dd'], [0.55, '#cfe6ef'], [1, '#fde3b8']]);
  c.fillRect(0, 0, PANEL_W, 330);
  circ(c, 92, 78, 46, 'rgba(255,214,110,.35)'); circ(c, 92, 78, 32, '#ffd66e');
  cloud(c, 210, 62, 0.9); cloud(c, 420, 46, 0.7); cloud(c, 540, 118, 0.8, 'rgba(255,244,224,.9)');
  bird(c, 268, 118, 1); bird(c, 312, 138, 0.8); bird(c, 150, 140, 0.9);
  if (alt) bird(c, 330, 92, 1.05, '#27455e'); // diff: extra gull
  // Sea
  c.fillStyle = grad(c, 318, 448, [[0, '#4d9db5'], [1, '#2c6e8a']]);
  c.fillRect(0, 318, PANEL_W, 130);
  const r = rng(71);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = r() * 580 + 8, y = 330 + r() * 104, w = 12 + r() * 22;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke();
  }
  ell(c, 92, 352, 60, 7, 'rgba(255,214,110,.45)'); ell(c, 92, 384, 42, 5, 'rgba(255,214,110,.3)');
  // Distant sails on the horizon and a far headland
  poly(c, [[430, 320], [470, 296], [520, 308], [560, 320]], 'rgba(90,130,150,.55)');
  for (const [x, s2] of [[118, 0.55], [436, 0.62]]) {
    poly(c, [[x, 318], [x, 318 - 34 * s2], [x + 20 * s2, 318]], 'rgba(255,250,240,.9)');
    poly(c, [[x - 3, 318], [x - 3, 318 - 26 * s2], [x - 17 * s2, 318]], 'rgba(253,238,218,.9)');
    poly(c, [[x - 16 * s2, 320], [x + 22 * s2, 320], [x + 16 * s2, 326], [x - 10 * s2, 326]], '#7a5230');
  }
  // Cottage hill, left
  poly(c, [[0, 340], [0, 268], [70, 238], [160, 252], [224, 318], [224, 340]], '#6fae6a');
  poly(c, [[0, 340], [0, 300], [90, 282], [180, 306], [224, 340]], '#5d9c5c');
  rr(c, 52, 216, 88, 66, 3, '#fdf3df');
  poly(c, [[44, 218], [96, 182], [148, 218]], '#c2543e');
  rr(c, 118, 188, 12, 24, 2, '#9a8a7a');
  windowPane(c, 84, 228, 24, 24, !alt); // diff: window goes dark
  windowPane(c, 58, 252, 18, 20, true);
  rr(c, 116, 246, 20, 36, 3, '#7a4b2d'); circ(c, 131, 265, 2.4, '#ffd66e');
  rr(c, 152, 242, 62, 48, 3, '#f6e3c2');
  poly(c, [[146, 244], [183, 218], [220, 244]], '#8a5a3b');
  windowPane(c, 172, 254, 20, 20, true);
  for (const [x, y] of [[30, 292], [196, 300], [120, 306]]) {
    circ(c, x, y, 15, '#4e8a52'); circ(c, x - 11, y + 5, 11, '#5d9c5c'); circ(c, x + 11, y + 5, 11, '#457c49');
  }
  // Lighthouse on its rocks, right
  poly(c, [[448, 438], [470, 366], [520, 344], [568, 372], [592, 438]], '#6d7683');
  poly(c, [[470, 438], [496, 382], [540, 386], [566, 438]], '#59626f');
  ell(c, 500, 428, 34, 8, 'rgba(255,255,255,.55)'); ell(c, 566, 434, 26, 6, 'rgba(255,255,255,.45)');
  const tower = [[490, 348], [496, 118], [528, 118], [534, 348]];
  poly(c, tower, '#fdf6ea');
  c.save(); c.beginPath();
  c.moveTo(tower[0][0], tower[0][1]);
  for (const p of tower.slice(1)) c.lineTo(p[0], p[1]);
  c.closePath(); c.clip();
  c.fillStyle = '#d84f3d';
  for (const y of [150, 212, 274]) c.fillRect(486, y, 52, 30);
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(518, 110, 18, 244);
  c.restore();
  windowPane(c, 503, 196, 16, 20, true); windowPane(c, 503, 258, 16, 20, false);
  rr(c, 488, 106, 48, 12, 3, '#37424f');
  rr(c, 498, 76, 28, 32, 3, '#ffe9a8'); line(c, 512, 76, 512, 108, '#37424f', 3);
  circ(c, 512, 92, 9, '#fff3c4');
  poly(c, [[492, 78], [512, 58], [532, 78]], '#37424f');
  line(c, 512, 60, 512, 34, '#37424f', 3);
  poly(c, [[512, 36], [540, 44], [512, 54]], alt ? '#1f9e9a' : '#e04a3a'); // diff: flag colour
  // Sailboat, centre-left
  line(c, 214, 138, 214, 334, '#6b4a2f', 5);
  const sail = [[220, 150], [220, 316], [288, 316]];
  poly(c, sail, '#fffaf0');
  c.save(); c.beginPath();
  c.moveTo(sail[0][0], sail[0][1]);
  for (const p of sail.slice(1)) c.lineTo(p[0], p[1]);
  c.closePath(); c.clip();
  c.fillStyle = alt ? '#7c5cbf' : '#f2764f'; // diff: sail stripe colour
  c.fillRect(218, 208, 76, 27);
  c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(258, 140, 36, 182);
  c.restore();
  poly(c, [[208, 168], [208, 316], [158, 316]], '#fdeeda');
  line(c, 214, 140, 288, 318, 'rgba(70,50,30,.55)', 1.6);
  line(c, 214, 140, 160, 318, 'rgba(70,50,30,.55)', 1.6);
  poly(c, [[214, 140], [238, 147], [214, 156]], '#f2b04e');
  poly(c, [[162, 330], [294, 330], [272, 364], [184, 364]], '#8a5a3b');
  poly(c, [[162, 330], [294, 330], [288, 342], [168, 342]], '#a06a42');
  for (const x of [196, 224, 252]) circ(c, x, 350, 5, '#f6e3c2');
  ell(c, 228, 372, 66, 6, 'rgba(255,255,255,.4)');
  // Fishing boat
  poly(c, [[306, 372], [408, 372], [392, 400], [322, 400]], '#b04a3a');
  poly(c, [[306, 372], [408, 372], [404, 382], [310, 382]], '#f2b04e');
  rr(c, 338, 338, 44, 34, 3, '#fdf3df'); poly(c, [[334, 340], [360, 322], [386, 340]], '#c2543e');
  windowPane(c, 350, 346, 18, 16, true);
  line(c, 398, 372, 398, 316, '#6b4a2f', 4);
  line(c, 398, 320, 352, 370, 'rgba(70,50,30,.5)', 1.4);
  circ(c, 398, 312, 6, '#ffd66e');
  rr(c, 312, 352, 22, 18, 2, '#b07a45'); rr(c, 388, 354, 18, 16, 2, '#9a6a3e');
  ell(c, 356, 406, 54, 5, 'rgba(255,255,255,.35)');
  // Buoy
  ell(c, 428, 422, 24, 5, 'rgba(255,255,255,.5)');
  poly(c, [[414, 416], [442, 416], [436, 384], [420, 384]], alt ? '#3a6fd8' : '#e04a3a'); // diff: buoy
  c.fillStyle = '#fdf6ea'; c.fillRect(417, 396, 22, 9);
  circ(c, 428, 378, 7, '#ffd66e'); line(c, 428, 384, 428, 372, '#37424f', 3);
  // Dock foreground
  c.fillStyle = '#9a6a42'; c.fillRect(0, 438, PANEL_W, 66);
  for (let y = 450; y < 504; y += 16) line(c, 0, y, PANEL_W, y, 'rgba(80,50,25,.45)', 2);
  const r2 = rng(13);
  for (let i = 0; i < 26; i++) line(c, r2() * 604, 442 + r2() * 58, r2() * 604, 442 + r2() * 58, 'rgba(80,50,25,.18)', 1.4);
  for (const x of [36, 250, 452, 576]) rr(c, x, 424, 14, 44, 3, '#7a5230');
  // Crates and barrels, left
  rr(c, 22, 452, 52, 40, 3, '#b07a45'); line(c, 22, 452, 74, 492, '#8a5f34', 3); line(c, 74, 452, 22, 492, '#8a5f34', 3);
  rr(c, 34, 420, 44, 34, 3, '#c08a52'); line(c, 34, 420, 78, 454, '#96683a', 3); line(c, 78, 420, 34, 454, '#96683a', 3);
  ell(c, 96, 470, 17, 22, '#8a5a3b'); ell(c, 96, 452, 16, 6, '#a06a42');
  line(c, 80, 462, 112, 462, '#5f3d22', 3); line(c, 80, 480, 112, 480, '#5f3d22', 3);
  circ(c, 56, 414, 9, '#f2764f'); circ(c, 70, 410, 8, '#f2b04e'); circ(c, 44, 408, 7, '#e04a3a');
  // Fish sign
  line(c, 150, 470, 150, 398, '#6b4a2f', 6);
  rr(c, 110, 400, 82, 40, 6, '#fdf3df');
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 3; c.beginPath(); c.roundRect(110, 400, 82, 40, 6); c.stroke();
  const dir = alt ? -1 : 1; // diff: fish points the other way
  ell(c, 150, 420, 22, 10, '#3e7d8c');
  poly(c, [[150 - 20 * dir, 420], [150 - 34 * dir, 408], [150 - 34 * dir, 432]], '#2c6e8a');
  circ(c, 150 + 13 * dir, 417, 2.6, '#fff');
  poly(c, [[146, 412], [156, 402], [160, 414]], '#f2b04e');
  // Rope coil, bucket, lantern post
  ell(c, 286, 478, 26, 9, 'none'); c.strokeStyle = '#d9c49a'; c.lineWidth = 5;
  c.beginPath(); c.ellipse(286, 478, 24, 8, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(286, 476, 14, 5, 0, 0, 7); c.stroke();
  poly(c, [[336, 462], [362, 462], [358, 490], [340, 490]], '#7d8a96');
  ell(c, 349, 462, 13, 4, '#aeb9c2');
  line(c, 576, 438, 576, 386, '#37424f', 5); line(c, 576, 388, 552, 388, '#37424f', 4);
  rr(c, 542, 388, 18, 24, 3, '#ffe9a8'); circ(c, 551, 400, 6, '#fff3c4');
  if (!alt) cat(c, 520, 456, '#e8934c', '#c46a2a'); // diff: dock cat gone
  // Barrels and a crate waiting by the lantern post
  ell(c, 404, 472, 16, 21, '#8a5a3b'); ell(c, 404, 455, 15, 6, '#a06a42');
  line(c, 389, 464, 419, 464, '#5f3d22', 3); line(c, 389, 482, 419, 482, '#5f3d22', 3);
  rr(c, 428, 458, 40, 34, 3, '#b07a45'); line(c, 428, 458, 468, 492, '#8a5f34', 3); line(c, 468, 458, 428, 492, '#8a5f34', 3);
  // Gulls on posts
  ell(c, 250, 416, 11, 7, '#fdf6ea'); circ(c, 259, 410, 5.5, '#fdf6ea');
  poly(c, [[264, 410], [272, 413], [264, 415]], '#f2b04e'); circ(c, 260, 409, 1.4, '#20303c');
}

// ---------------------------------------------------------------- Market Lane
function awning(c, x, y, w, colA, colB) {
  const stripeW = w / 7;
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? colB : colA;
    c.beginPath();
    c.moveTo(x + i * stripeW, y);
    c.lineTo(x + (i + 1) * stripeW, y);
    c.lineTo(x + (i + 1) * stripeW + 7, y + 44);
    c.lineTo(x + i * stripeW - 7, y + 44);
    c.closePath(); c.fill();
    circ(c, x + (i + 0.5) * stripeW, y + 46, stripeW / 2, i % 2 ? colB : colA);
  }
  line(c, x - 8, y + 46, x + w + 8, y + 46, 'rgba(90,55,30,.35)', 2);
}
function paintMarket(c, alt) {
  c.fillStyle = grad(c, 0, 260, [[0, '#a8d4ea'], [1, '#fdf0d2']]);
  c.fillRect(0, 0, PANEL_W, 300);
  circ(c, 556, 52, 26, '#ffd66e'); circ(c, 556, 52, 38, 'rgba(255,214,110,.3)');
  cloud(c, 110, 44, 0.7); cloud(c, 330, 34, 0.55);
  // Town houses behind the stalls
  const houses = [
    [0, 92, 118, '#f6d9b8', '#c2543e'], [112, 70, 128, '#f9e8cf', '#8a5a3b'],
    [234, 96, 112, '#f3d3c0', '#b04a3a'], [340, 66, 130, '#f9e8cf', '#7d6a9e'],
    [464, 90, 140, '#f6d9b8', '#c2543e'],
  ];
  for (const [x, y, w, wall, roof] of houses) {
    rr(c, x, y + 44, w, 190, 2, wall);
    poly(c, [[x - 6, y + 48], [x + w / 2, y], [x + w + 6, y + 48]], roof);
    for (let i = 0; i < 3; i++) windowPane(c, x + 14 + i * (w / 3), y + 66, 20, 26, i === 1);
    rr(c, x + 8, y + 98, w - 16, 8, 3, '#7a9e5c');
    for (let i = 0; i < 6; i++) circ(c, x + 16 + i * ((w - 28) / 5), y + 96, 4, i % 2 ? '#e86a8a' : '#f2b04e');
  }
  bird(c, 84, 66, 0.8); bird(c, 420, 52, 0.7);
  // Lantern strings
  const lanterns = [
    [52, 96, '#e86a5a'], [118, 116, '#f2b04e'], [186, 124, '#5ab0a0'], [252, 116, '#e86a8a'],
    [300, 84, '#f2764f'], [356, 116, '#7c9ed8'], [424, 124, '#f2b04e'], [492, 112, '#5ab0a0'],
    [552, 92, '#e86a5a'],
  ];
  c.strokeStyle = 'rgba(70,50,30,.6)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 74); c.quadraticCurveTo(200, 150, 402, 96); c.stroke();
  c.beginPath(); c.moveTo(402, 96); c.quadraticCurveTo(520, 140, 604, 66); c.stroke();
  c.beginPath(); c.moveTo(210, 40); c.quadraticCurveTo(300, 104, 400, 44); c.stroke();
  for (const [x, y, col] of lanterns) {
    if (alt && x === 300) continue; // diff: a lantern is missing
    line(c, x, y - 20, x, y - 10, 'rgba(70,50,30,.7)', 2);
    ell(c, x, y, 13, 16, col);
    ell(c, x, y, 6, 15, 'rgba(255,255,255,.28)');
    line(c, x - 6, y - 14, x - 6, y + 14, 'rgba(0,0,0,.14)', 1.6);
    line(c, x + 6, y - 14, x + 6, y + 14, 'rgba(0,0,0,.14)', 1.6);
    rr(c, x - 5, y - 19, 10, 5, 2, '#8a5a3b'); rr(c, x - 5, y + 15, 10, 5, 2, '#8a5a3b');
  }
  // Hanging sign, right
  line(c, 486, 78, 452, 78, '#5b4632', 4); line(c, 452, 78, 452, 90, '#5b4632', 3);
  circ(c, 452, 108, 21, '#37506b');
  c.strokeStyle = '#f2b04e'; c.lineWidth = 3; c.beginPath(); c.arc(452, 108, 21, 0, 7); c.stroke();
  if (alt) { circ(c, 452, 108, 11, '#f6e3c2'); circ(c, 459, 103, 10, '#37506b'); } // diff: moon
  else star(c, 452, 108, 13, '#ffd66e'); // original: star
  // Cobbles
  c.fillStyle = '#cbb79b'; c.fillRect(0, 404, PANEL_W, 100);
  const r = rng(41);
  for (let row = 0; row < 4; row++) {
    for (let x = -10; x < 604; x += 46) {
      ell(c, x + (row % 2) * 23 + r() * 6, 424 + row * 24, 21, 10, row % 2 ? '#bfa888' : '#d6c2a4');
    }
  }
  // Stalls: posts, counters
  const stall = (x, w) => {
    line(c, x + 6, 196, x + 6, 446, '#7a5230', 7); line(c, x + w - 6, 196, x + w - 6, 446, '#7a5230', 7);
    rr(c, x, 336, w, 104, 4, '#a06a42');
    for (let i = 1; i < 5; i++) line(c, x + (w / 5) * i, 340, x + (w / 5) * i, 436, 'rgba(80,50,25,.4)', 2.5);
    rr(c, x - 6, 326, w + 12, 14, 4, '#8a5a3b');
  };
  stall(28, 184); stall(224, 178); stall(414, 166);
  awning(c, 28, 142, 184, '#d84f3d', '#fdf3df');
  awning(c, 224, 142, 178, alt ? '#3a6fd8' : '#f2b04e', '#fdf3df'); // diff: awning re-striped
  awning(c, 414, 142, 166, '#5d9c5c', '#fdf3df');
  // Left stall: fruit crates
  const fruitPile = (cx, cy, cols, n = 9) => {
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      circ(c, cx + col * 19 - row * 8, cy - row * 15, 10, cols[i % cols.length]);
      circ(c, cx + col * 19 - row * 8 - 3, cy - row * 15 - 3, 3, 'rgba(255,255,255,.45)');
    }
  };
  rr(c, 40, 316, 76, 16, 3, '#b07a45'); rr(c, 128, 316, 76, 16, 3, '#b07a45');
  fruitPile(56, 312, ['#e04a3a', '#d84f3d', '#e86a5a']);
  circ(c, 92, 318, 10, alt ? '#7fbf4d' : '#e04a3a'); // diff: one green apple
  circ(c, 89, 315, 3, 'rgba(255,255,255,.5)');
  line(c, 92, 309, 95, 302, '#5d7a3a', 2.4); ell(c, 100, 303, 6, 3, '#5d9c5c', -0.5);
  fruitPile(144, 312, ['#f2764f', '#f28c4f', '#f2b04e']);
  rr(c, 52, 258, 62, 14, 3, '#b07a45'); fruitPile(64, 254, ['#f2d04e', '#f2b04e'], 7);
  rr(c, 132, 258, 62, 14, 3, '#b07a45'); fruitPile(144, 254, ['#8a5aa8', '#7c4d9e'], 7);
  // Price tag
  line(c, 168, 340, 168, 348, '#5b4632', 2);
  c.save(); c.translate(168, 354); c.rotate(0.1);
  rr(c, -15, -11, 30, 22, 4, '#ffd66e');
  c.fillStyle = '#7a4b2d'; c.font = 'bold 16px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(alt ? '5' : '3', 0, 1); // diff: the price changed
  c.restore();
  // Centre stall: bread and jam jars
  for (let i = 0; i < 4; i++) {
    ell(c, 252 + i * 38, 316, 17, 10, '#e0a458');
    line(c, 244 + i * 38, 310, 252 + i * 38, 306, '#b07a45', 2.4);
    line(c, 254 + i * 38, 310, 262 + i * 38, 306, '#b07a45', 2.4);
  }
  const jarCols = ['#c23b4e', '#e86a3a', '#7c4d9e', '#c23b4e', '#e8a03a'];
  jarCols.forEach((col, i) => {
    const x = 262 + i * 30;
    rr(c, x - 11, 282, 22, 28, 5, col);
    ell(c, x - 4, 294, 4, 9, 'rgba(255,255,255,.35)');
    rr(c, x - 12, 274, 24, 9, 3, i === 0 && alt ? '#1f9e9a' : '#c23b4e'); // diff: teal lid (jar at 262... first jar x=248, lid centre 248)
  });
  rr(c, 336, 238, 54, 40, 4, '#37506b');
  c.fillStyle = '#fdf3df'; c.font = 'bold 13px Georgia, serif'; c.textAlign = 'center';
  c.fillText('JAM', 363, 256); c.font = '11px Georgia, serif'; c.fillText('today', 363, 272);
  for (let i = 0; i < 3; i++) { ell(c, 262 + i * 44, 246, 15, 9, '#e8b06a'); }
  // Right stall: flower buckets
  const bouquet = (cx, cy, petal, centre, tulip = false) => {
    for (const [dx, dy] of [[-14, 2], [0, -10], [14, 2], [-7, -16], [8, -15]]) {
      line(c, cx, cy + 34, cx + dx, cy + dy, '#4e8a52', 2.6);
      if (tulip) {
        poly(c, [[cx + dx - 7, cy + dy + 6], [cx + dx - 7, cy + dy - 8], [cx + dx - 2, cy + dy - 2],
          [cx + dx + 2, cy + dy - 9], [cx + dx + 7, cy + dy - 8], [cx + dx + 7, cy + dy + 6]], petal);
      } else {
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          ell(c, cx + dx + Math.cos(a) * 8, cy + dy + Math.sin(a) * 8, 6, 3.4, petal, a);
        }
        circ(c, cx + dx, cy + dy, 5.5, centre);
      }
    }
    poly(c, [[cx - 15, cy + 30], [cx + 15, cy + 30], [cx + 11, cy + 62], [cx - 11, cy + 62]], '#7d8a96');
    ell(c, cx, cy + 30, 15, 4, '#aeb9c2');
  };
  bouquet(452, 268, '#e86a8a', '#ffd66e');
  bouquet(512, 292, alt ? '#e86a8a' : '#f7b731', '#7a4b2d', alt); // diff: sunflowers -> tulips
  bouquet(556, 262, '#b48ae0', '#fdf3df');
  rr(c, 428, 386, 40, 34, 3, '#b07a45');
  for (let i = 0; i < 5; i++) circ(c, 438 + i * 6, 384, 6, i % 2 ? '#e86a8a' : '#f2b04e');
  // Sacks, scale, cat
  ell(c, 216, 452, 20, 24, '#d9c49a'); ell(c, 216, 432, 13, 7, '#c9b088');
  line(c, 408, 440, 408, 396, '#8a8f96', 4); circ(c, 408, 392, 11, '#fdf3df');
  c.strokeStyle = '#8a8f96'; c.lineWidth = 2.4; c.beginPath(); c.arc(408, 392, 11, 0, 7); c.stroke();
  line(c, 408, 392, 414, 386, '#c23b4e', 2.2);
  if (!alt) cat(c, 468, 444, '#5b6470', '#3e454f'); // diff: stall cat gone
  ell(c, 120, 470, 30, 8, 'rgba(120,90,55,.25)'); ell(c, 500, 478, 36, 8, 'rgba(120,90,55,.22)');
}

// ---------------------------------------------------------------- Garden Tea
function paintGarden(c, alt) {
  c.fillStyle = grad(c, 0, 300, [[0, '#8fd0ee'], [1, '#eaf7e2']]);
  c.fillRect(0, 0, PANEL_W, 320);
  circ(c, 548, 58, 28, '#ffd66e'); circ(c, 548, 58, 42, 'rgba(255,214,110,.3)');
  cloud(c, 300, 52, 0.8); cloud(c, 96, 40, 0.6);
  bird(c, 210, 96, 0.9); bird(c, 252, 76, 0.7);
  // Hedge and fence
  c.fillStyle = '#4e8a52'; c.fillRect(0, 216, PANEL_W, 92);
  const r = rng(23);
  for (let i = 0; i < 90; i++) circ(c, r() * 604, 220 + r() * 82, 9 + r() * 13, r() > 0.5 ? '#5d9c5c' : '#457c49');
  for (let i = 0; i < 26; i++) circ(c, r() * 604, 226 + r() * 70, 3.2, ['#e86a8a', '#ffd66e', '#fdf3df'][i % 3]);
  for (let x = 8; x < 604; x += 26) {
    if (alt && Math.abs(x - 294) < 13) continue; // diff: a picket is missing (spot x=300)
    poly(c, [[x, 308], [x, 252], [x + 8, 240], [x + 16, 252], [x + 16, 308]], '#f3e6cf');
    line(c, x + 8, 254, x + 8, 306, 'rgba(150,120,80,.35)', 2);
  }
  line(c, 0, 272, 604, 272, '#e2d2b2', 7); line(c, 0, 296, 604, 296, '#e2d2b2', 7);
  // Lawn with mow stripes
  c.fillStyle = grad(c, 308, 504, [[0, '#79b96a'], [1, '#4e8a52']]);
  c.fillRect(0, 308, PANEL_W, 196);
  for (let i = 0; i < 6; i++) {
    if (i % 2) continue;
    c.fillStyle = 'rgba(255,255,255,.07)';
    c.beginPath();
    c.moveTo(i * 110 - 30, 308); c.lineTo(i * 110 + 50, 308);
    c.lineTo(i * 110 + 90, 504); c.lineTo(i * 110 - 70, 504);
    c.closePath(); c.fill();
  }
  const r2 = rng(97);
  c.strokeStyle = 'rgba(40,90,45,.5)'; c.lineWidth = 1.8; c.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const x = r2() * 604, y = 322 + r2() * 174;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x, y); c.lineTo(x + 3, y - 8); c.stroke();
  }
  // Apple tree, left
  poly(c, [[116, 368], [124, 240], [138, 240], [148, 368]], '#7a5230');
  line(c, 130, 262, 88, 206, '#7a5230', 9); line(c, 132, 250, 176, 196, '#7a5230', 8);
  for (const [x, y, rad, col] of [
    [128, 138, 62, '#4e8a52'], [76, 168, 42, '#5d9c5c'], [182, 166, 44, '#457c49'],
    [104, 104, 40, '#5d9c5c'], [160, 106, 38, '#4e8a52'], [128, 186, 46, '#558f57'],
  ]) circ(c, x, y, rad, col);
  const apples = [[84, 140], [168, 132], [196, 180], [66, 196], [150, 196], [104, 84], [178, 92]];
  for (const [x, y] of apples) { circ(c, x, y, 7.5, '#e04a3a'); circ(c, x - 2, y - 2, 2.2, 'rgba(255,255,255,.55)'); }
  circ(c, 128, 148, 9, alt ? '#f2b04e' : '#e04a3a'); // diff: the golden apple
  circ(c, 125, 145, 2.6, 'rgba(255,255,255,.6)');
  line(c, 128, 140, 131, 133, '#5d7a3a', 2.4); ell(c, 137, 134, 6, 3, '#5d9c5c', -0.5);
  ell(c, 130, 378, 62, 10, 'rgba(40,80,40,.3)');
  // Swing hanging from a branch
  line(c, 176, 200, 196, 292, '#d9c49a', 3); line(c, 196, 200, 216, 292, '#d9c49a', 3);
  rr(c, 188, 290, 40, 8, 3, '#a06a42');
  // Butterfly
  const wing = alt ? '#5a8fe0' : '#f28c4f'; // diff: wing colour
  ell(c, 416, 108, 15, 10, wing, -0.6); ell(c, 444, 108, 15, 10, wing, 0.6);
  ell(c, 418, 126, 11, 8, wing, 0.5); ell(c, 442, 126, 11, 8, wing, -0.5);
  circ(c, 414, 106, 3.4, '#fdf3df'); circ(c, 446, 106, 3.4, '#fdf3df');
  ell(c, 430, 118, 4, 13, '#4a3a2a');
  line(c, 430, 106, 420, 94, '#4a3a2a', 2); line(c, 430, 106, 440, 94, '#4a3a2a', 2);
  // A second, smaller butterfly and bees
  ell(c, 268, 150, 9, 6, '#b48ae0', -0.6); ell(c, 284, 150, 9, 6, '#b48ae0', 0.6);
  ell(c, 276, 154, 3, 8, '#4a3a2a');
  for (const [x, y] of [[330, 196], [356, 178]]) {
    ell(c, x, y, 7, 5, '#f2d04e'); line(c, x - 2, y - 5, x - 2, y + 5, '#4a3a2a', 2.4);
    ell(c, x, y - 7, 6, 3, 'rgba(255,255,255,.75)', -0.4);
  }
  // Birdhouse on its pole
  line(c, 540, 226, 540, 368, '#7a5230', 7);
  rr(c, 514, 168, 52, 58, 4, '#5ab0a0');
  poly(c, [[506, 170], [540, 140], [574, 170]], '#c2543e');
  if (alt) heart(c, 540, 192, 1.1, '#37506b'); // diff: heart-shaped door
  else circ(c, 540, 192, 11, '#37506b');
  line(c, 528, 214, 552, 214, '#7a5230', 4);
  ell(c, 540, 216, 8, 5, '#f2b04e'); circ(c, 547, 211, 4.6, '#f2b04e');
  poly(c, [[551, 211], [558, 213], [551, 215]], '#e04a3a');
  // Tea table
  ell(c, 392, 452, 104, 12, 'rgba(40,80,40,.3)');
  line(c, 340, 368, 328, 446, '#8a8f96', 6); line(c, 444, 368, 456, 446, '#8a8f96', 6);
  line(c, 392, 372, 392, 448, '#8a8f96', 6);
  ell(c, 392, 360, 98, 22, '#fdf6ea');
  ell(c, 392, 356, 98, 22, '#fffdf6');
  c.strokeStyle = '#e8a0b4'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(392, 357, 84, 17, 0, 0, 7); c.stroke();
  // Teapot
  ell(c, 392, 332, 27, 20, '#fdf3df');
  c.save(); c.beginPath(); c.ellipse(392, 332, 27, 20, 0, 0, 7); c.clip();
  c.fillStyle = alt ? '#1f9e9a' : '#e86a8a'; c.fillRect(364, 326, 56, 11); // diff: teapot stripe
  c.restore();
  poly(c, [[368, 326], [348, 314], [352, 306], [372, 318]], '#fdf3df');
  c.beginPath(); c.arc(424, 330, 12, -1.2, 1.2);
  c.strokeStyle = '#e8dcc4'; c.lineWidth = 6; c.stroke();
  ell(c, 392, 314, 13, 6, '#fdf3df'); circ(c, 392, 307, 5, alt ? '#1f9e9a' : '#e86a8a');
  // Cups, cake stand, vase
  for (const x of [330, 452]) {
    poly(c, [[x - 13, 348], [x + 13, 348], [x + 9, 362], [x - 9, 362]], '#fdf3df');
    line(c, x - 12, 354, x + 12, 354, '#5a8fe0', 3);
    ell(c, x, 364, 16, 3.4, '#e8dcc4');
  }
  line(c, 300, 352, 300, 330, '#c9ccd2', 4); ell(c, 300, 330, 24, 5, '#e8eaee');
  poly(c, [[282, 328], [318, 328], [312, 312], [288, 312]], '#f6c6d4');
  circ(c, 300, 308, 6, '#e04a3a'); line(c, 300, 303, 303, 297, '#5d7a3a', 2);
  poly(c, [[476, 356], [490, 356], [486, 330], [480, 330]], '#5ab0a0');
  for (const [dx, dy, col] of [[-8, -16, '#e86a8a'], [2, -22, '#f2b04e'], [10, -14, '#b48ae0']]) {
    line(c, 483, 332, 483 + dx, 330 + dy, '#4e8a52', 2.4);
    circ(c, 483 + dx, 328 + dy, 7, col); circ(c, 483 + dx, 328 + dy, 2.6, '#fdf3df');
  }
  // Chair with the sun hat
  rr(c, 478, 318, 8, 84, 3, '#a06a42'); rr(c, 522, 318, 8, 84, 3, '#a06a42');
  for (const y of [330, 348]) rr(c, 478, y, 52, 8, 3, '#b07a45');
  rr(c, 472, 378, 64, 10, 4, '#b07a45');
  line(c, 480, 388, 476, 444, '#a06a42', 7); line(c, 528, 388, 532, 444, '#a06a42', 7);
  if (!alt) { // diff: the hat left the chair
    ell(c, 502, 372, 30, 8, '#f2d98c');
    ell(c, 502, 362, 16, 11, '#f6e3a8');
    c.fillStyle = '#e86a8a'; c.fillRect(487, 366, 30, 6);
  }
  // Watering can
  const canCol = alt ? '#c2543e' : '#6a9e7d'; // diff: repainted can
  ell(c, 96, 446, 34, 7, 'rgba(40,80,40,.3)');
  rr(c, 76, 420, 42, 34, 7, canCol);
  poly(c, [[78, 428], [52, 410], [46, 420], [74, 442]], canCol);
  ell(c, 48, 414, 9, 6, canCol, 0.7);
  c.beginPath(); c.arc(122, 434, 13, -1.3, 1.3);
  c.strokeStyle = canCol; c.lineWidth = 6; c.stroke();
  ell(c, 97, 420, 14, 5, 'rgba(255,255,255,.35)');
  // Flower beds along the bottom
  const bed = (x0, x1, seed) => {
    ell(c, (x0 + x1) / 2, 488, (x1 - x0) / 2, 24, '#5d4630');
    const rb = rng(seed);
    const cols = ['#e86a8a', '#f2b04e', '#b48ae0', '#e04a3a', '#fdf3df'];
    for (let i = 0; i < 16; i++) {
      const x = x0 + 12 + rb() * (x1 - x0 - 24), y = 452 + rb() * 30;
      line(c, x, y + 16, x, y, '#4e8a52', 2.4);
      circ(c, x, y - 3, 6, cols[i % cols.length]); circ(c, x, y - 3, 2.2, '#ffd66e');
    }
  };
  bed(150, 330, 5); bed(350, 560, 9);
  // The one tulip that changed (drawn over the left bed)
  line(c, 210, 466, 210, 444, '#4e8a52', 3.4);
  poly(c, [[200, 446], [200, 428], [206, 436], [210, 426], [214, 436], [220, 428], [220, 446]], alt ? '#fdf6ea' : '#e04a3a');
  // Stepping stones and a gnome
  for (const [x, y, rx] of [[268, 420, 22], [300, 448, 26], [262, 478, 30]]) ell(c, x, y, rx, 9, '#c9c2b2');
  poly(c, [[566, 452], [578, 416], [590, 452]], '#e04a3a');
  circ(c, 578, 456, 10, '#f6d9b8');
  poly(c, [[568, 460], [588, 460], [578, 486]], '#fdf6ea');
  circ(c, 578, 458, 3.4, '#e8a08a');
  rr(c, 566, 478, 24, 16, 4, '#3a6fd8');
}

// ---------------------------------------------------------------- Night Fair
function paintFair(c, alt) {
  c.fillStyle = grad(c, 0, 420, [[0, '#141d3d'], [0.6, '#26325e'], [1, '#3d3468']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const r = rng(61);
  for (let i = 0; i < 90; i++) {
    const x = r() * 604, y = r() * 300;
    circ(c, x, y, r() * 1.7 + 0.6, `rgba(255,246,220,${0.35 + r() * 0.6})`);
  }
  if (alt) star(c, 392, 82, 9, '#fff3c4'); // diff: a new star
  // Moon
  circ(c, 528, 68, 34, 'rgba(246,227,194,.18)');
  circ(c, 528, 68, 25, '#f6e3c2');
  if (!alt) circ(c, 541, 59, 22, '#1b2547'); // original: crescent; diff: full moon
  else { circ(c, 518, 60, 5, '#e2cda4'); circ(c, 536, 78, 4, '#e2cda4'); circ(c, 530, 56, 3, '#e2cda4'); }
  // Ferris wheel, left
  const wx = 168, wy = 216, wr = 128;
  line(c, wx, wy, wx - 62, 452, '#8a93b8', 7); line(c, wx, wy, wx + 62, 452, '#8a93b8', 7);
  line(c, wx - 62, 452, wx + 62, 452, '#8a93b8', 6);
  c.strokeStyle = '#aeb9dd'; c.lineWidth = 5;
  c.beginPath(); c.arc(wx, wy, wr, 0, 7); c.stroke();
  c.lineWidth = 2.6; c.beginPath(); c.arc(wx, wy, wr - 26, 0, 7); c.stroke();
  const cabinCols = ['#e86a8a', '#f2b04e', '#5ab0a0', '#b48ae0', '#e86a5a', '#5a8fe0', '#7fbf4d', '#e86a8a'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const x = wx + Math.cos(a) * wr, y = wy + Math.sin(a) * wr;
    line(c, wx, wy, x, y, 'rgba(174,185,221,.75)', 3);
    circ(c, wx + Math.cos(a) * (wr - 13), wy + Math.sin(a) * (wr - 13), 3.4, i % 2 ? '#ffd66e' : '#e86a8a');
    // Cabin i=0 rides at the very top, on the diff spot (168,112).
    const col = i === 0 && alt ? '#1f9e9a' : cabinCols[i]; // diff: cabin colour
    line(c, x, y, x, y + 10, '#aeb9dd', 3);
    rr(c, x - 17, y + 10, 34, 26, 8, col);
    rr(c, x - 17, y + 10, 34, 9, 4, 'rgba(255,255,255,.35)');
    circ(c, x - 6, y + 26, 3.4, '#fdf3df'); circ(c, x + 6, y + 26, 3.4, '#fdf3df');
  }
  circ(c, wx, wy, 15, '#f2b04e'); circ(c, wx, wy, 8, '#ffd66e');
  star(c, wx, wy, 6, '#b04a3a');
  // String lights sweeping across
  const bulbs = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    bulbs.push([20 + t * 564, 108 + Math.sin(t * Math.PI) * 52 + t * 26]);
  }
  c.strokeStyle = 'rgba(20,16,40,.8)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(20, 108);
  for (const [x, y] of bulbs) c.lineTo(x, y);
  c.stroke();
  bulbs.forEach(([x, y], i) => {
    const isDiff = Math.abs(x - 349) < 10; // the bulb at (349,180), the diff spot
    if (alt && isDiff) { circ(c, x, y + 7, 5, '#4a4a63'); return; } // diff: bulb out
    circ(c, x, y + 7, 11, 'rgba(255,214,110,.22)');
    circ(c, x, y + 7, 5.4, ['#ffd66e', '#e86a8a', '#5ab0a0', '#f28c4f'][i % 4]);
  });
  // Big tent, right
  poly(c, [[382, 452], [382, 330], [558, 330], [558, 452]], '#fdf3df');
  c.save(); c.beginPath(); c.rect(382, 330, 176, 122); c.clip();
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#fdf3df' : (alt ? '#7c5cbf' : '#d84f3d'); // diff: tent stripes
    c.fillRect(382 + i * 30, 330, 30, 122);
  }
  c.restore();
  poly(c, [[368, 332], [470, 222], [572, 332]], alt ? '#7c5cbf' : '#d84f3d');
  c.save();
  c.beginPath(); c.moveTo(368, 332); c.lineTo(470, 222); c.lineTo(572, 332); c.closePath(); c.clip();
  for (let i = 0; i < 7; i++) {
    if (i % 2) continue;
    c.fillStyle = '#fdf3df';
    c.beginPath();
    c.moveTo(470, 222); c.lineTo(368 + i * 30, 332); c.lineTo(368 + (i + 1) * 30, 332);
    c.closePath(); c.fill();
  }
  c.restore();
  line(c, 470, 222, 470, 192, '#aeb9dd', 4);
  if (!alt) poly(c, [[470, 192], [498, 200], [470, 210]], '#f2b04e'); // diff: tent flag down
  circ(c, 470, 190, 4.4, '#ffd66e');
  // Tent doorway with warm light and a queue rope
  poly(c, [[442, 452], [442, 388], [470, 366], [498, 388], [498, 452]], '#5b3a4a');
  poly(c, [[452, 452], [452, 394], [470, 378], [488, 394], [488, 452]], '#ffd98a');
  for (const x of [404, 536]) {
    line(c, x, 452, x, 420, '#8a93b8', 4); circ(c, x, 417, 5, '#f2b04e');
  }
  c.strokeStyle = '#c23b4e'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(404, 424); c.quadraticCurveTo(470, 444, 536, 424); c.stroke();
  // Ground
  c.fillStyle = '#2c2a4a'; c.fillRect(0, 452, PANEL_W, 52);
  const r2 = rng(17);
  for (let i = 0; i < 40; i++) ell(c, r2() * 604, 458 + r2() * 42, 9 + r2() * 14, 3.4, 'rgba(255,255,255,.06)');
  ell(c, 470, 470, 96, 10, 'rgba(255,180,90,.13)');
  ell(c, 168, 472, 90, 10, 'rgba(120,150,255,.12)');
  // Prize booth, centre-bottom, with the bear
  rr(c, 238, 372, 124, 80, 5, '#6a4a7d');
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#fdf3df' : '#b48ae0';
    c.beginPath();
    c.moveTo(232 + i * 27, 372); c.lineTo(259 + i * 27, 372);
    c.lineTo(252 + i * 27, 346); c.lineTo(239 + i * 27, 346);
    c.closePath(); c.fill();
    circ(c, 245 + i * 27, 374, 13, i % 2 ? '#fdf3df' : '#b48ae0');
  }
  rr(c, 252, 392, 96, 44, 4, '#3d2c52');
  circ(c, 300, 392, 17, '#37506b');
  c.strokeStyle = '#f2b04e'; c.lineWidth = 2.6;
  c.beginPath(); c.arc(300, 392, 17, 0, 7); c.stroke();
  if (alt) heart(c, 300, 392, 0.95, '#e86a8a'); // diff: booth sign heart
  else star(c, 300, 392, 11, '#ffd66e');
  // Shelves of prizes either side of the sign
  for (const [x, col] of [[266, '#e86a8a'], [334, '#5ab0a0']]) {
    circ(c, x, 420, 9, col); circ(c, x - 7, 412, 5, col); circ(c, x + 7, 412, 5, col);
    circ(c, x - 3, 419, 1.7, '#20303c'); circ(c, x + 3, 419, 1.7, '#20303c');
  }
  // The big prize bear on a stool, right of the booth
  rr(c, 506, 452, 44, 8, 3, '#8a5a3b'); line(c, 514, 460, 510, 486, '#8a5a3b', 5);
  line(c, 542, 460, 546, 486, '#8a5a3b', 5);
  ell(c, 528, 428, 20, 22, '#c98d5a');
  circ(c, 528, 400, 16, '#d9a06a');
  circ(c, 515, 388, 7, '#c98d5a'); circ(c, 541, 388, 7, '#c98d5a');
  circ(c, 515, 388, 3.4, '#f0c9a0'); circ(c, 541, 388, 3.4, '#f0c9a0');
  ell(c, 528, 406, 8, 6, '#f0c9a0'); circ(c, 528, 402, 3, '#5b3a2a');
  circ(c, 521, 397, 2, '#20303c'); circ(c, 535, 397, 2, '#20303c');
  ell(c, 528, 434, 11, 13, '#f0c9a0');
  ell(c, 506, 424, 8, 13, '#c98d5a', 0.5); ell(c, 550, 424, 8, 13, '#c98d5a', -0.5);
  // Bow at the neck — the diff spot
  const bow = alt ? '#3a6fd8' : '#e04a3a';
  poly(c, [[528, 422], [514, 414], [514, 430]], bow);
  poly(c, [[528, 422], [542, 414], [542, 430]], bow);
  circ(c, 528, 422, 4.6, bow);
  // Balloon bunch, left foreground
  const balloons = [[70, 340, '#e86a5a'], [96, 328, '#f2b04e'], [84, 362, '#5ab0a0'], [112, 352, '#b48ae0']];
  if (alt) balloons.push([58, 368, '#5a8fe0']); // diff: an extra balloon
  for (const [x, y, col] of balloons) {
    c.strokeStyle = 'rgba(240,240,255,.65)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(x, y + 24); c.quadraticCurveTo(x + 6, y + 60, 92, 452); c.stroke();
    ell(c, x, y, 17, 21, col);
    ell(c, x - 6, y - 8, 5, 8, 'rgba(255,255,255,.45)', -0.4);
    poly(c, [[x - 4, y + 20], [x + 4, y + 20], [x, y + 27]], col);
  }
  rr(c, 80, 450, 24, 30, 4, '#8a5a3b');
  // Ticket kiosk, far left
  rr(c, 14, 388, 62, 64, 4, '#4a5a8a');
  poly(c, [[8, 390], [45, 362], [82, 390]], '#c2543e');
  rr(c, 26, 404, 38, 30, 3, '#ffe9a8');
  textSign(c, 'TIX', 45, 398, '#fdf3df');
  circ(c, 45, 424, 7, '#f6d9b8');
}

// Small painted sign text, shared by the fair and observatory scenes.
function textSign(c, str, x, y, fill) {
  c.fillStyle = fill;
  c.font = 'bold 13px Georgia, serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

// ---------------------------------------------------------------- Alpine Village
function pine(c, x, y, s, snow = true) {
  poly(c, [[x - 5 * s, y], [x + 5 * s, y], [x + 4 * s, y - 18 * s], [x - 4 * s, y - 18 * s]], '#6b4a2f');
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s, top = y - (18 + i * 26) * s, bot = y - (2 + i * 24) * s;
    poly(c, [[x - w, bot], [x, top], [x + w, bot]], i % 2 ? '#35654a' : '#2c5a40');
    if (snow) {
      poly(c, [[x - w * 0.55, bot - 12 * s], [x, top], [x + w * 0.55, bot - 12 * s],
        [x + w * 0.3, bot - 16 * s], [x, bot - 10 * s], [x - w * 0.3, bot - 16 * s]], 'rgba(244,248,252,.9)');
    }
  }
}
function paintAlpine(c, alt) {
  c.fillStyle = grad(c, 0, 320, [[0, '#9fc8e8'], [1, '#e8f2f8']]);
  c.fillRect(0, 0, PANEL_W, 340);
  circ(c, 72, 62, 26, '#ffe9a8'); circ(c, 72, 62, 40, 'rgba(255,233,168,.35)');
  cloud(c, 250, 52, 0.8); cloud(c, 500, 40, 0.65);
  bird(c, 330, 92, 0.8, '#4a6a86');
  const rs = rng(19);
  for (let i = 0; i < 70; i++) circ(c, rs() * 604, rs() * 330, 1.4 + rs() * 1.6, 'rgba(255,255,255,.85)');
  // Mountains with snow caps; the summit flag is a diff
  poly(c, [[-20, 330], [150, 130], [320, 330]], '#7d94b0');
  poly(c, [[150, 130], [196, 196], [172, 186], [150, 204], [128, 184], [104, 198]], '#f4f8fc');
  poly(c, [[240, 330], [452, 96], [640, 330]], '#6d86a4');
  poly(c, [[452, 96], [512, 176], [482, 162], [452, 186], [424, 160], [392, 178]], '#f4f8fc');
  poly(c, [[452, 96], [452, 186], [424, 160], [392, 178], [330, 250], [240, 330], [452, 330]], 'rgba(60,90,120,.25)');
  line(c, 452, 96, 452, 70, '#5b4632', 3.4);
  poly(c, [[452, 70], [478, 77], [452, 86]], alt ? '#3a6fd8' : '#e04a3a'); // diff: summit flag
  // Snowfield
  c.fillStyle = grad(c, 320, 504, [[0, '#eef4fa'], [1, '#d4e4f2']]);
  c.fillRect(0, 320, PANEL_W, 184);
  ell(c, 120, 392, 150, 26, 'rgba(255,255,255,.7)');
  ell(c, 500, 430, 170, 30, 'rgba(255,255,255,.6)');
  const r = rng(31);
  for (let i = 0; i < 60; i++) circ(c, r() * 604, 330 + r() * 168, 1.6, 'rgba(255,255,255,.95)');
  // Frozen pond with skate marks
  ell(c, 452, 466, 104, 26, '#bcdcf0');
  ell(c, 452, 466, 104, 26, 'rgba(255,255,255,.25)');
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(452, 466, 66, 15, 0, 0.3, 4.6); c.stroke();
  c.beginPath(); c.ellipse(470, 470, 38, 9, 0, 2.4, 6.4); c.stroke();
  // Chalets
  const chalet = (x, y, w, wall, roof, litWindow) => {
    rr(c, x, y, w, 86, 3, wall);
    for (let i = 1; i < 4; i++) line(c, x, y + i * 21, x + w, y + i * 21, 'rgba(90,60,35,.3)', 2.4);
    poly(c, [[x - 14, y + 4], [x + w / 2, y - 46], [x + w + 14, y + 4]], roof);
    poly(c, [[x - 14, y + 4], [x + w / 2, y - 46], [x + w + 14, y + 4],
      [x + w + 2, y - 2], [x + w / 2, y - 36], [x - 2, y - 2]], '#f4f8fc');
    rr(c, x + w - 26, y - 40, 14, 30, 2, '#9a8a7a');
    windowPane(c, x + 14, y + 22, 22, 24, litWindow);
    windowPane(c, x + w - 38, y + 22, 22, 24, true);
    rr(c, x + w / 2 - 13, y + 38, 26, 48, 4, '#6b4a2f');
    circ(c, x + w / 2 + 7, y + 63, 2.6, '#ffd66e');
    // Icicles along the eaves
    for (let i = 0; i < 7; i++) {
      const ix = x + 4 + i * (w / 6.4);
      poly(c, [[ix - 3, y + 6], [ix + 3, y + 6], [ix, y + 20 + (i % 3) * 5]], 'rgba(210,235,250,.95)');
    }
  };
  chalet(96, 282, 118, '#a06a42', '#7a4b2d', !alt); // diff: window dark (spot 150,300 is its left window)
  chalet(252, 296, 104, '#b07a45', '#6b4230', true);
  // Chimney smoke from the second chalet; an extra puff is a diff
  const puffs = [[338, 252, 11], [330, 232, 14], [338, 210, 17]];
  if (alt) puffs.push([352, 190, 20]);
  for (const [x, y, rad] of puffs) {
    circ(c, x, y, rad, 'rgba(255,255,255,.88)');
    circ(c, x - rad * 0.5, y + 3, rad * 0.65, 'rgba(240,246,252,.8)');
  }
  // The long icicle on the second chalet's eave (diff spot 394,320)
  if (alt) poly(c, [[390, 300], [398, 300], [394, 336]], 'rgba(190,228,250,.98)');
  else poly(c, [[390, 300], [398, 300], [394, 318]], 'rgba(210,235,250,.95)');
  // Wreath on the second chalet's door (diff spot 302,342)
  if (!alt) {
    c.strokeStyle = '#35654a'; c.lineWidth = 7;
    c.beginPath(); c.arc(304, 340, 11, 0, 7); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, 304 + Math.cos(a) * 11, 340 + Math.sin(a) * 11, 2.8, '#e04a3a');
    }
    poly(c, [[304, 352], [296, 360], [304, 358]], '#e04a3a');
    poly(c, [[304, 352], [312, 360], [304, 358]], '#e04a3a');
  }
  // Pines, one wearing a star (diff spot 84,282)
  pine(c, 44, 420, 1.15); pine(c, 84, 392, 1.5); pine(c, 560, 410, 1.3);
  pine(c, 392, 396, 0.95); pine(c, 516, 372, 0.8); pine(c, 222, 400, 0.85);
  if (!alt) star(c, 84, 282, 13, '#ffd66e');
  // Snowman with scarf, carrot, twig arms and a robin
  ell(c, 470, 448, 40, 9, 'rgba(150,180,210,.5)');
  circ(c, 470, 420, 30, '#f8fbfe'); circ(c, 470, 376, 21, '#f8fbfe'); circ(c, 470, 342, 15, '#f8fbfe');
  c.strokeStyle = 'rgba(160,190,220,.7)'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(470, 420, 30, 0.4, 2.4); c.stroke();
  circ(c, 464, 338, 2.2, '#20303c'); circ(c, 476, 338, 2.2, '#20303c');
  poly(c, [[470, 342], [492, 346], [470, 348]], '#f2764f');
  for (const [x, y] of [[462, 350], [470, 353], [478, 350]]) circ(c, x, y, 1.8, '#20303c');
  const scarf = alt ? '#3f9e5f' : '#d84f3d'; // diff: scarf colour (spot 470,374)
  rr(c, 450, 356, 40, 13, 6, scarf);
  rr(c, 482, 364, 12, 34, 5, scarf);
  line(c, 482, 392, 494, 392, 'rgba(0,0,0,.2)', 2.4); line(c, 482, 384, 494, 384, 'rgba(0,0,0,.2)', 2.4);
  for (const y of [402, 420, 438]) circ(c, 470, y, 3.2, '#37506b');
  line(c, 446, 386, 414, 362, '#6b4a2f', 4.4);
  line(c, 422, 370, 410, 356, '#6b4a2f', 3.2); line(c, 428, 376, 420, 360, '#6b4a2f', 3.2);
  line(c, 494, 386, 524, 366, '#6b4a2f', 4.4);
  line(c, 516, 372, 526, 356, '#6b4a2f', 3.2);
  ell(c, 416, 352, 9, 7, '#8a93a8'); circ(c, 423, 346, 5.4, '#8a93a8');
  ell(c, 420, 350, 5, 5, '#e04a3a'); poly(c, [[428, 346], [434, 348], [428, 350]], '#f2b04e');
  // Sled (diff spot 330,448)
  const sled = alt ? '#3a6fd8' : '#d84f3d';
  c.strokeStyle = '#8a8f96'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(288, 466); c.lineTo(368, 466); c.quadraticCurveTo(386, 466, 384, 450); c.stroke();
  c.beginPath(); c.moveTo(296, 474); c.lineTo(372, 474); c.stroke();
  for (const x of [306, 330, 354]) line(c, x, 452, x, 466, '#8a5a3b', 4);
  for (let i = 0; i < 3; i++) rr(c, 292, 436 + i * 7, 84, 6, 3, sled);
  line(c, 292, 440, 262, 452, '#d9c49a', 3);
  // Presents and a lantern by the path
  rr(c, 196, 446, 30, 26, 3, '#c23b4e'); line(c, 211, 446, 211, 472, '#ffd66e', 5);
  line(c, 196, 459, 226, 459, '#ffd66e', 5);
  rr(c, 228, 456, 22, 18, 3, '#3a6fd8'); line(c, 239, 456, 239, 474, '#fdf3df', 4);
  line(c, 404, 470, 404, 424, '#5b4632', 5);
  rr(c, 394, 404, 20, 24, 3, '#ffe9a8'); circ(c, 404, 416, 6, '#fff3c4');
  poly(c, [[390, 406], [404, 392], [418, 406]], '#7a4b2d');
  // Footprints wandering to the pond
  const r3 = rng(7);
  for (let i = 0; i < 9; i++) {
    ell(c, 250 + i * 22 + (i % 2) * 8, 486 - i * 2 + r3() * 4, 6, 3, 'rgba(160,190,220,.65)', 0.4);
  }
  // The snow rabbit (diff spot 140,448)
  if (alt) {
    ell(c, 140, 458, 17, 12, '#f8fbfe');
    circ(c, 156, 448, 9, '#f8fbfe');
    ell(c, 152, 430, 4, 12, '#f8fbfe', -0.25); ell(c, 160, 431, 4, 11, '#f8fbfe', 0.2);
    ell(c, 152, 431, 2, 8, '#f6c6d4', -0.25);
    circ(c, 159, 447, 1.8, '#20303c'); circ(c, 164, 450, 1.8, '#e86a8a');
    circ(c, 124, 454, 6, '#ffffff');
    ell(c, 146, 468, 9, 4, '#eef4fa');
  }
}

// ---------------------------------------------------------------- Observatory Hill
function paintObservatory(c, alt) {
  c.fillStyle = grad(c, 0, 400, [[0, '#0d1531'], [0.65, '#1c2a52'], [1, '#2c3a63']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const r = rng(83);
  for (let i = 0; i < 130; i++) {
    circ(c, r() * 604, r() * 340, r() * 1.6 + 0.5, `rgba(255,246,220,${0.3 + r() * 0.65})`);
  }
  // Milky way smudge
  for (let i = 0; i < 40; i++) {
    const t = i / 40;
    ell(c, 90 + t * 430, 300 - t * 250 + (r() - 0.5) * 46, 26, 9, 'rgba(200,215,255,.05)', -0.55);
  }
  // Constellation; one star missing is a diff (spot 330,118)
  const con = [[286, 150], [330, 118], [366, 140], [398, 104], [434, 128]];
  c.strokeStyle = 'rgba(190,210,255,.55)'; c.lineWidth = 1.8;
  c.beginPath();
  con.forEach(([x, y], i) => { if (i === 0) c.moveTo(x, y); else c.lineTo(x, y); });
  c.stroke();
  con.forEach(([x, y], i) => {
    if (alt && i === 1) return;
    star(c, x, y, 7, '#fff3c4');
  });
  // Ringed planet (diff spot 470,90)
  circ(c, 470, 90, 30, 'rgba(232,176,106,.16)');
  circ(c, 470, 90, 19, '#e8b06a');
  c.save(); c.beginPath(); c.arc(470, 90, 19, 0, 7); c.clip();
  c.fillStyle = '#d99a52'; c.fillRect(448, 82, 44, 6); c.fillRect(448, 96, 44, 5);
  c.fillStyle = 'rgba(120,70,30,.35)'; c.fillRect(482, 68, 10, 44);
  c.restore();
  if (!alt) {
    c.strokeStyle = '#f6d9a8'; c.lineWidth = 5;
    c.beginPath(); c.ellipse(470, 94, 36, 10, -0.28, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(246,217,168,.5)'; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(470, 94, 43, 12.5, -0.28, 0, 7); c.stroke();
  }
  // Shooting star and crescent moon
  line(c, 120, 66, 176, 40, 'rgba(255,246,220,.85)', 3);
  line(c, 132, 74, 178, 50, 'rgba(255,246,220,.4)', 2);
  star(c, 118, 68, 6, '#fff3c4');
  circ(c, 566, 170, 17, '#f6e3c2'); circ(c, 575, 163, 15, '#16224a');
  // Hills
  poly(c, [[0, 504], [0, 372], [150, 330], [320, 362], [470, 336], [604, 378], [604, 504]], '#233a33');
  poly(c, [[0, 504], [0, 430], [200, 398], [420, 424], [604, 442], [604, 504]], '#1a2f2a');
  const r2 = rng(43);
  c.strokeStyle = 'rgba(90,150,110,.5)'; c.lineWidth = 1.8; c.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const x = r2() * 604, y = 410 + r2() * 88;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x, y); c.lineTo(x + 3, y - 8); c.stroke();
  }
  // Pines silhouettes
  pine(c, 36, 452, 1.25, false); pine(c, 574, 462, 1.4, false); pine(c, 540, 430, 0.9, false);
  // Observatory: stone tower, dome, telescope (diff spot 172,148)
  rr(c, 96, 252, 152, 150, 6, '#8a93a8');
  for (let row = 0; row < 6; row++) {
    line(c, 96, 276 + row * 22, 248, 276 + row * 22, 'rgba(60,70,90,.45)', 2.4);
    for (let i = 0; i < 4; i++) {
      const x = 118 + i * 36 + (row % 2) * 18;
      line(c, x, 254 + row * 22, x, 276 + row * 22, 'rgba(60,70,90,.35)', 2.2);
    }
  }
  windowPane(c, 118, 300, 24, 30, true);
  windowPane(c, 204, 300, 24, 30, false);
  rr(c, 158, 344, 30, 58, 12, '#5b4632'); circ(c, 181, 374, 3, '#ffd66e');
  ell(c, 173, 404, 88, 10, 'rgba(0,0,0,.3)');
  // Dome with its slit; the telescope pokes out at one of two angles
  c.beginPath(); c.arc(172, 254, 82, Math.PI, 0); c.closePath();
  c.fillStyle = '#b9c4d6'; c.fill();
  c.save();
  c.beginPath(); c.arc(172, 254, 82, Math.PI, 0); c.closePath(); c.clip();
  c.fillStyle = 'rgba(90,110,140,.35)'; c.fillRect(196, 168, 62, 90);
  for (let i = 0; i < 5; i++) line(c, 104 + i * 34, 254, 128 + i * 22, 176, 'rgba(90,110,140,.4)', 2.4);
  c.restore();
  rr(c, 86, 248, 172, 12, 5, '#7d8aa0');
  const ang = alt ? -0.62 : -1.02; // diff: telescope swung
  c.save(); c.translate(172, 206); c.rotate(ang);
  rr(c, -14, -86, 28, 92, 9, '#c2543e');
  rr(c, -17, -92, 34, 16, 6, '#8a3a2c');
  rr(c, -14, -52, 28, 10, 3, '#f2b04e');
  rr(c, -9, 2, 18, 22, 5, '#37424f');
  circ(c, 0, -84, 8, '#bfe3f2');
  c.restore();
  circ(c, 172, 206, 11, '#5b6470');
  // Pennant on its pole beside the dome (diff spot 266,106)
  line(c, 252, 252, 252, 96, '#aeb9c2', 3.4);
  poly(c, [[252, 96], [284, 105], [252, 116]], alt ? '#f2b04e' : '#e86a8a');
  circ(c, 252, 94, 4, '#ffd66e');
  // Annex shed with a star chart board
  rr(c, 248, 330, 64, 72, 4, '#6d7a8c');
  poly(c, [[242, 332], [280, 306], [318, 332]], '#4a5a6e');
  rr(c, 260, 344, 40, 34, 3, '#1c2a52');
  star(c, 272, 356, 4.4, '#fff3c4'); star(c, 288, 366, 3.6, '#fff3c4'); star(c, 280, 350, 3, '#ffd66e');
  line(c, 272, 356, 288, 366, 'rgba(190,210,255,.6)', 1.4);
  // Owl on a branch (diff spot 512,240)
  line(c, 604, 268, 470, 246, '#4a3a2a', 9);
  line(c, 520, 254, 492, 228, '#4a3a2a', 5);
  for (const [x, y] of [[560, 246], [588, 256], [496, 232]]) {
    ell(c, x, y, 13, 7, '#2c5a40', 0.5); ell(c, x + 8, y - 6, 11, 6, '#35654a', -0.4);
  }
  ell(c, 512, 246, 17, 20, '#8a6a4a');
  circ(c, 512, 224, 15, '#9a7a56');
  poly(c, [[500, 214], [503, 202], [508, 212]], '#8a6a4a');
  poly(c, [[524, 214], [521, 202], [516, 212]], '#8a6a4a');
  ell(c, 512, 252, 10, 13, '#d9c4a4');
  if (alt) { // asleep: closed crescent eyes
    c.strokeStyle = '#3a2c1e'; c.lineWidth = 2.6; c.lineCap = 'round';
    c.beginPath(); c.arc(505, 222, 4.6, 0.25, Math.PI - 0.25); c.stroke();
    c.beginPath(); c.arc(519, 222, 4.6, 0.25, Math.PI - 0.25); c.stroke();
    textSign(c, 'z', 534, 206, '#b8c2d4'); textSign(c, 'Z', 544, 192, '#b8c2d4');
  } else {
    circ(c, 505, 223, 6.4, '#fdf3df'); circ(c, 519, 223, 6.4, '#fdf3df');
    circ(c, 505, 223, 3.2, '#20303c'); circ(c, 519, 223, 3.2, '#20303c');
    circ(c, 506, 222, 1.1, '#fff'); circ(c, 520, 222, 1.1, '#fff');
  }
  poly(c, [[512, 230], [507, 234], [517, 234]], '#f2b04e');
  line(c, 504, 266, 504, 272, '#f2b04e', 3.4); line(c, 520, 266, 520, 272, '#f2b04e', 3.4);
  // Tent (diff spot 300,400)
  poly(c, [[246, 448], [300, 356], [354, 448]], '#e86a3a');
  poly(c, [[300, 356], [354, 448], [322, 448], [300, 392]], '#d85a2e');
  line(c, 300, 356, 300, 344, '#aeb9c2', 3.4);
  poly(c, [[300, 344], [322, 350], [300, 357]], '#5ab0a0');
  if (alt) { // flap open, lamplit
    poly(c, [[282, 448], [300, 398], [318, 448]], '#ffd98a');
    poly(c, [[282, 448], [300, 398], [292, 448]], '#b04a2a');
    ell(c, 300, 452, 30, 6, 'rgba(255,200,110,.4)');
  } else {
    poly(c, [[282, 448], [300, 398], [318, 448]], '#8a3a22');
    line(c, 300, 398, 300, 448, '#6d2c18', 3);
  }
  line(c, 252, 440, 232, 458, '#d9c49a', 2.4); line(c, 348, 440, 368, 458, '#d9c49a', 2.4);
  // Campfire (diff spot 420,412)
  ell(c, 420, 452, 44, 9, 'rgba(255,150,70,.2)');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI;
    circ(c, 420 + Math.cos(a) * 34, 446 - Math.sin(a) * 6, 7, '#6d7683');
  }
  line(c, 398, 446, 442, 434, '#6b4a2f', 8); line(c, 442, 446, 398, 434, '#7a5230', 8);
  const flame = (x, y, s, col) => {
    c.beginPath();
    c.moveTo(x - 13 * s, y);
    c.quadraticCurveTo(x - 12 * s, y - 26 * s, x, y - 44 * s);
    c.quadraticCurveTo(x + 12 * s, y - 26 * s, x + 13 * s, y);
    c.quadraticCurveTo(x, y + 7 * s, x - 13 * s, y);
    c.fillStyle = col; c.fill();
  };
  flame(420, 440, 1.15, '#f2764f');
  flame(420, 440, 0.78, '#f2b04e');
  flame(420, 440, 0.44, alt ? '#5ab0e0' : '#ffe9a8'); // diff: blue heart of the fire
  for (const [x, y] of [[404, 392], [432, 380], [420, 366]]) circ(c, x, y, 2.2, '#ffb060');
  // Log bench and cocoa mug (diff spot 488,443)
  rr(c, 462, 452, 62, 15, 7, '#7a5230');
  ell(c, 462, 459, 7, 7, '#a06a42'); ell(c, 524, 459, 7, 7, '#a06a42');
  rr(c, 480, 434, 17, 18, 3, alt ? '#5ab0a0' : '#e04a3a');
  c.beginPath(); c.arc(500, 443, 6, -1.2, 1.2);
  c.strokeStyle = alt ? '#5ab0a0' : '#e04a3a'; c.lineWidth = 3.6; c.stroke();
  ell(c, 488, 435, 8, 2.6, '#6b4230');
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(484, 428); c.quadraticCurveTo(480, 420, 485, 414); c.stroke();
  c.beginPath(); c.moveTo(492, 428); c.quadraticCurveTo(488, 420, 493, 414); c.stroke();
  // Path lantern (diff spot 210,430)
  line(c, 210, 486, 210, 440, '#37424f', 5);
  rr(c, 198, 416, 24, 28, 4, alt ? '#4a5568' : '#ffe9a8');
  if (!alt) { circ(c, 210, 430, 7, '#fff3c4'); ell(c, 210, 452, 30, 7, 'rgba(255,220,140,.28)'); }
  poly(c, [[194, 418], [210, 404], [226, 418]], '#37424f');
  // Stepping-stone path from the observatory door
  for (const [x, y, rx] of [[186, 428, 20], [222, 456, 24], [268, 478, 28], [330, 490, 30]]) {
    ell(c, x, y, rx, 8, '#5a6a7d');
  }
  // Fireflies (diff spot 96,330: a denser cluster when alt)
  const flies = [[70, 318], [96, 344], [122, 322], [84, 362], [560, 340], [386, 322]];
  if (alt) flies.push([96, 330], [110, 348], [80, 336], [104, 312]);
  for (const [x, y] of flies) {
    circ(c, x, y, 7, 'rgba(255,240,160,.22)');
    circ(c, x, y, 2.6, '#fff0a0');
  }
  // A second small telescope on a tripod by the fire
  line(c, 356, 452, 368, 420, '#8a93a8', 4); line(c, 380, 452, 368, 420, '#8a93a8', 4);
  c.save(); c.translate(368, 416); c.rotate(-0.7);
  rr(c, -7, -34, 14, 40, 5, '#5ab0a0'); rr(c, -9, -38, 18, 9, 4, '#3a7d72');
  c.restore();
}

const PAINTERS = {
  harbor: paintHarbor, market: paintMarket, garden: paintGarden,
  fair: paintFair, alpine: paintAlpine, observatory: paintObservatory,
};

export function paintScene(c, sceneId, alt) {
  c.save();
  c.beginPath(); c.rect(0, 0, PANEL_W, PANEL_H); c.clip();
  (PAINTERS[sceneId] || paintHarbor)(c, alt);
  c.restore();
}
