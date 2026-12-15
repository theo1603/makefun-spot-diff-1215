// Everything drawn on the 1280x720 stage: the HUD (remaining counter, timer, score, mistakes,
// hints), the two picture panels with their found markers, hint ring and magnifier lens, and
// the title / pause / cleared / game-over cards. Panels are painted once per scene into
// offscreen canvases (art.js) and blitted each frame; markers and the lens ride on top.

import { PANEL_POS, VIEW_W, VIEW_H } from './config.js';
import { PANEL_W, PANEL_H, SCENES } from './scenes.js';
import { paintScene } from './art.js';
import { isMuted } from './audio.js';

const INK = '#f4ead8';
const DIM = '#b8c2d4';
const GOLD = '#f2b04e';
const GREEN = '#57d977';
const RED = '#ff6a5e';
const panelCache = new Map();

function panelCanvas(sceneId, alt) {
  const key = `${sceneId}:${alt ? 1 : 0}`;
  if (!panelCache.has(key)) {
    const cv = document.createElement('canvas');
    cv.width = PANEL_W; cv.height = PANEL_H;
    paintScene(cv.getContext('2d'), sceneId, alt);
    panelCache.set(key, cv);
  }
  return panelCache.get(key);
}

const rr = (c, x, y, w, h, r, fill) => {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
};
function text(c, str, x, y, size, fill = INK, align = 'left', weight = '700') {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
const clock = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

// Buttons the current screen offers; main.js hit-tests clicks against this same list.
export function buttonRects(state) {
  const btns = [];
  if (state.screen === 'play' || state.screen === 'pause') {
    btns.push({ id: 'hint', x: 1052, y: 22, w: 96, h: 44, label: `Hint ×${state.hintsLeft}` });
    btns.push({ id: 'pause', x: 1158, y: 22, w: 44, h: 44, label: state.screen === 'pause' ? '▶' : '❚❚' });
    btns.push({ id: 'sound', x: 1210, y: 22, w: 44, h: 44, label: isMuted() ? '✕♪' : '♪' });
  }
  if (state.screen === 'title') {
    btns.push({ id: 'play', x: 490, y: 470, w: 300, h: 62, label: '▶  Start hunting' });
    SCENES.forEach((s, i) => {
      btns.push({ id: `level:${i}`, x: 190 + i * 154, y: 556, w: 140, h: 84, label: s.name, level: i });
    });
  }
  if (state.screen === 'pause') {
    btns.push({ id: 'resume', x: 515, y: 356, w: 250, h: 54, label: 'Resume' });
    btns.push({ id: 'restart', x: 515, y: 424, w: 250, h: 54, label: 'Restart scene' });
    btns.push({ id: 'menu', x: 515, y: 492, w: 250, h: 54, label: 'All scenes' });
  }
  if (state.screen === 'complete') {
    btns.push({ id: 'next', x: 440, y: 492, w: 190, h: 56, label: 'Next scene ▶' });
    btns.push({ id: 'replay', x: 650, y: 492, w: 190, h: 56, label: 'Replay' });
    btns.push({ id: 'menu', x: 545, y: 562, w: 190, h: 48, label: 'All scenes' });
  }
  if (state.screen === 'over') {
    btns.push({ id: 'restart', x: 450, y: 470, w: 180, h: 56, label: 'Try again' });
    btns.push({ id: 'menu', x: 650, y: 470, w: 180, h: 56, label: 'All scenes' });
  }
  if (state.screen === 'victory') {
    btns.push({ id: 'play', x: 450, y: 486, w: 180, h: 56, label: 'Play again' });
    btns.push({ id: 'menu', x: 650, y: 486, w: 180, h: 56, label: 'All scenes' });
  }
  return btns;
}

function drawButton(c, b, state, now) {
  const hover = state.hoverButton === b.id;
  if (b.level !== undefined) {
    const locked = b.level > state.unlocked;
    const stars = state.stars[b.level] || 0;
    rr(c, b.x, b.y, b.w, b.h, 12, locked ? 'rgba(30,40,60,.85)' : hover ? '#2c4a6e' : 'rgba(38,58,86,.92)');
    c.strokeStyle = locked ? '#46536b' : GOLD; c.lineWidth = 2;
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 12); c.stroke();
    text(c, locked ? '🔒' : `${b.level + 1}`, b.x + b.w / 2, b.y + 20, 17, locked ? DIM : GOLD, 'center');
    text(c, b.label, b.x + b.w / 2, b.y + 44, 15.5, locked ? DIM : INK, 'center');
    text(c, `${SCENES[b.level].diffs.length} differences`, b.x + b.w / 2, b.y + 63, 12, DIM, 'center', '400');
    if (stars) text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), b.x + b.w / 2, b.y + 77, 12, GOLD, 'center');
    return;
  }
  const primary = ['play', 'next', 'resume', 'restart'].includes(b.id) && b.w > 100;
  rr(c, b.x, b.y, b.w, b.h, 12, primary ? (hover ? '#ffc46b' : GOLD) : hover ? '#2c4a6e' : 'rgba(38,58,86,.92)');
  if (!primary) {
    c.strokeStyle = '#5a7296'; c.lineWidth = 1.6;
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 12); c.stroke();
  }
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.h > 50 ? 21 : 17, primary ? '#3a2a12' : INK, 'center');
}

function drawHud(c, state, now) {
  const scene = SCENES[state.level];
  const total = scene.diffs.length;
  const found = state.found.size;
  const left = total - found;
  // Timer bar across the very top; it reddens and pulses as time runs out.
  const frac = Math.max(0, state.timeLeft / scene.seconds);
  c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 0, VIEW_W, 7);
  const urgent = state.timeLeft <= 15 && state.screen === 'play';
  c.fillStyle = urgent ? (Math.sin(now * 9) > 0 ? RED : '#c23b4e') : frac < 0.3 ? '#f28c4f' : GREEN;
  c.fillRect(0, 0, VIEW_W * frac, 7);
  // Logo mark: two overlapping picture frames.
  rr(c, 26, 24, 34, 40, 6, '#2c6e8a'); rr(c, 46, 24, 34, 40, 6, '#c2543e');
  c.strokeStyle = INK; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(26, 24, 34, 40, 6); c.stroke();
  c.beginPath(); c.roundRect(46, 24, 34, 40, 6); c.stroke();
  text(c, 'DOUBLE BERTH', 94, 34, 21, INK);
  text(c, `Scene ${state.level + 1} of ${SCENES.length} · ${scene.name}`, 94, 58, 15, DIM, 'left', '400');
  // The remaining counter: the heart of the HUD.
  rr(c, 448, 16, 384, 62, 16, 'rgba(24,36,56,.92)');
  c.strokeStyle = GOLD; c.lineWidth = 2.2;
  c.beginPath(); c.roundRect(448, 16, 384, 62, 16); c.stroke();
  text(c, `${left}`, 512, 48, 40, left === 0 ? GREEN : GOLD, 'center');
  text(c, left === 1 ? 'difference' : 'differences', 548, 38, 15, INK, 'left');
  text(c, 'left to find', 548, 58, 15, DIM, 'left', '400');
  const pipStep = total > 1 ? Math.min(21, 148 / (total - 1)) : 0;
  for (let i = 0; i < total; i++) {
    const x = 668 + i * pipStep;
    c.beginPath(); c.arc(x, 47, Math.min(8, pipStep / 2 - 1.5), 0, 7);
    if (i < found) { c.fillStyle = GREEN; c.fill(); }
    c.strokeStyle = i < found ? GREEN : '#7d8fae'; c.lineWidth = 2; c.stroke();
    if (i < found) text(c, '✓', x, 48, 11, '#12351d', 'center');
  }
  // Clock, score, mistakes.
  text(c, '⏱', 862, 36, 20, DIM, 'center');
  text(c, clock(state.timeLeft), 900, 36, 26, urgent ? RED : INK, 'left');
  text(c, `Score ${state.score}`, 862, 64, 16, GOLD, 'left');
  if (state.combo > 1 && state.screen === 'play') {
    text(c, `combo ×${state.combo}`, 972, 64, 15, '#7fe0a8', 'left');
  }
  for (let i = 0; i < scene.mistakes; i++) {
    const x = 1006 + i * 13;
    text(c, '✕', x, 36, 16, i < state.mistakes ? RED : 'rgba(184,194,212,.35)', 'center');
  }
  for (const b of buttonRects(state)) {
    if (b.y < 100) drawButton(c, b, state, now);
  }
}

function drawMarkers(c, state, now) {
  const scene = SCENES[state.level];
  for (const pos of PANEL_POS) {
    for (const diff of scene.diffs) {
      if (!state.found.has(diff.id)) continue;
      const at = state.foundAt[diff.id] ?? 0;
      const age = Math.min(1, Math.max(0, (now - at) / 0.45));
      const ease = 1 - Math.pow(1 - age, 3);
      const rad = Math.min(diff.r + 6, 36) * (0.4 + 0.6 * ease) + Math.sin(age * Math.PI) * 7;
      const x = pos.x + diff.x, y = pos.y + diff.y;
      c.beginPath(); c.arc(x, y, rad + 3.5, 0, 7);
      c.strokeStyle = 'rgba(18,30,20,.55)'; c.lineWidth = 7; c.stroke();
      c.beginPath(); c.arc(x, y, rad, 0, 7);
      c.strokeStyle = GREEN; c.lineWidth = 4.5; c.stroke();
      c.beginPath(); c.arc(x, y, rad - 6, 0, 7);
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.stroke();
      const bx = x + rad * 0.72, by = y - rad * 0.72;
      c.beginPath(); c.arc(bx, by, 11, 0, 7); c.fillStyle = GREEN; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
      text(c, '✓', bx, by + 1, 13, '#12351d', 'center');
    }
    // Hint ring: a pulsing dashed amber circle around one hiding spot.
    if (state.hintRing && state.screen === 'play') {
      const diff = scene.diffs.find((dd) => dd.id === state.hintRing.id);
      if (diff && !state.found.has(diff.id)) {
        const t = state.hintRing.t;
        const rad = 54 - Math.min(16, t * 8) + Math.sin(now * 6) * 4;
        c.save();
        c.setLineDash([10, 8]); c.lineDashOffset = -now * 30;
        c.beginPath(); c.arc(pos.x + diff.x, pos.y + diff.y, rad, 0, 7);
        c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke();
        c.restore();
      }
    }
    // Wrong clicks leave a fading red cross.
    for (const m of state.wrongMarks) {
      if (m.panel !== PANEL_POS.indexOf(pos)) continue;
      const a = Math.max(0, 1 - m.t / 0.9);
      const x = pos.x + m.x, y = pos.y + m.y, s = 13;
      c.strokeStyle = `rgba(255,80,70,${a})`; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x - s, y - s); c.lineTo(x + s, y + s);
      c.moveTo(x + s, y - s); c.lineTo(x - s, y + s);
      c.stroke();
    }
    // Expanding ripple on each find.
    for (const ring of state.rings) {
      const a = Math.max(0, 1 - ring.t / 0.7);
      c.beginPath(); c.arc(pos.x + ring.x, pos.y + ring.y, 14 + ring.t * 90, 0, 7);
      c.strokeStyle = `rgba(87,217,119,${a * 0.8})`; c.lineWidth = 3.5; c.stroke();
    }
  }
}

function drawLens(c, state) {
  if (state.screen !== 'play' || !state.cursor.visible) return;
  const { panel, x, y } = state.cursor;
  const pos = PANEL_POS[panel];
  const cx = pos.x + x, cy = pos.y + y, R = 50, zoom = 1.8;
  c.save();
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  const src = panelCanvas(SCENES[state.level].id, panel === 1);
  const sw = (R * 2) / zoom;
  c.drawImage(src, x - sw / 2, y - sw / 2, sw, sw, cx - R, cy - R, R * 2, R * 2);
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(cx - R, cy - R, R * 2, R);
  c.restore();
  c.beginPath(); c.arc(cx, cy, R, 0, 7);
  c.strokeStyle = '#d9a84e'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(cx, cy, R + 4, 0, 7);
  c.strokeStyle = 'rgba(20,26,40,.65)'; c.lineWidth = 2; c.stroke();
  // Handle and centre tick.
  c.beginPath(); c.moveTo(cx + R * 0.72, cy + R * 0.72); c.lineTo(cx + R * 1.18, cy + R * 1.18);
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 11; c.lineCap = 'round'; c.stroke();
  text(c, '+', cx, cy, 22, 'rgba(255,255,255,.9)', 'center');
}

function drawPanels(c, state, now) {
  const scene = SCENES[state.level];
  const shakeX = state.shake > 0 ? Math.sin(now * 70) * 5 * state.shake : 0;
  PANEL_POS.forEach((pos, i) => {
    const x = pos.x + shakeX;
    rr(c, x - 5, pos.y - 5, PANEL_W + 10, PANEL_H + 10, 14, '#1c2942');
    c.save();
    c.beginPath(); c.roundRect(x, pos.y, PANEL_W, PANEL_H, 10); c.clip();
    c.drawImage(panelCanvas(scene.id, i === 1), x, pos.y);
    c.restore();
    c.strokeStyle = i === 0 ? '#5a7296' : GOLD; c.lineWidth = 2.4;
    c.beginPath(); c.roundRect(x, pos.y, PANEL_W, PANEL_H, 10); c.stroke();
    rr(c, x + 12, pos.y + 10, i === 0 ? 96 : 118, 26, 13, 'rgba(16,22,38,.72)');
    text(c, i === 0 ? 'ORIGINAL' : 'CHANGED ONE', x + 24, pos.y + 24, 13.5, i === 0 ? DIM : GOLD);
  });
  drawMarkers(c, state, now);
  drawLens(c, state);
  // Urgency vignette in the last seconds.
  if (state.screen === 'play' && state.timeLeft <= 15) {
    const a = 0.16 + 0.12 * Math.sin(now * 6);
    c.strokeStyle = `rgba(255,80,70,${a + 0.25})`; c.lineWidth = 10;
    c.strokeRect(5, 5, VIEW_W - 10, VIEW_H - 10);
  }
}

function drawBottom(c, state) {
  rr(c, 24, 624, VIEW_W - 48, 78, 14, 'rgba(24,36,56,.92)');
  c.strokeStyle = '#3c5172'; c.lineWidth = 1.6;
  c.beginPath(); c.roundRect(24, 624, VIEW_W - 48, 78, 14); c.stroke();
  text(c, state.message || 'Click a spot that differs between the two pictures.', 48, 650, 19, INK);
  text(c, 'Mouse / arrows + Enter to mark · H hint · P pause · M mute · R restart', 48, 680, 14.5, DIM, 'left', '400');
  // Scene progress dots.
  SCENES.forEach((s, i) => {
    const x = 1010 + i * 38, y = 663;
    c.beginPath(); c.arc(x, y, 13, 0, 7);
    c.fillStyle = i === state.level ? GOLD : (state.stars[i] ? GREEN : '#33455f');
    c.fill();
    text(c, `${i + 1}`, x, y + 1, 13, i === state.level ? '#3a2a12' : INK, 'center');
  });
}

function card(c, x, y, w, h) {
  c.fillStyle = 'rgba(10,16,30,.62)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(c, x, y, w, h, 22, 'rgba(24,36,58,.97)');
  c.strokeStyle = GOLD; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(x, y, w, h, 22); c.stroke();
}

function drawOverlays(c, state, now) {
  const scene = SCENES[state.level];
  if (state.screen === 'title') {
    c.fillStyle = 'rgba(10,16,30,.55)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
    text(c, 'DOUBLE BERTH', 640, 196, 76, INK, 'center');
    text(c, 'a spot-the-difference voyage in six scenes', 640, 248, 23, GOLD, 'center', '400');
    text(c, 'Two near-identical pictures. A handful of quiet changes.', 640, 302, 20, INK, 'center', '400');
    text(c, 'Click each difference before the clock runs out — wrong clicks cost time,', 640, 332, 18, DIM, 'center', '400');
    text(c, 'hints ring the hiding spot, and quick finds build your combo.', 640, 358, 18, DIM, 'center', '400');
    text(c, 'Mouse or arrow keys + Enter · H hint · P pause', 640, 402, 16, DIM, 'center', '400');
    if (state.bestScore > 0) text(c, `Best voyage score: ${state.bestScore}`, 640, 434, 17, GOLD, 'center');
    for (const b of buttonRects(state)) drawButton(c, b, state, now);
    return;
  }
  if (state.screen === 'pause') {
    card(c, 440, 216, 400, 380);
    text(c, 'Paused', 640, 282, 44, INK, 'center');
    text(c, `${scene.name} — ${scene.diffs.length - state.found.size} differences still hiding`, 640, 326, 17, DIM, 'center', '400');
    for (const b of buttonRects(state)) if (b.y > 100) drawButton(c, b, state, now);
    return;
  }
  if (state.screen === 'complete' || state.screen === 'victory') {
    // Confetti rain behind the card.
    for (const p of state.confetti) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
      c.fillStyle = p.col; c.fillRect(-5, -3, 10, 6); c.restore();
    }
    card(c, 370, 176, 540, 452);
    const victory = state.screen === 'victory';
    text(c, victory ? 'Voyage complete!' : 'Scene cleared!', 640, 238, 46, INK, 'center');
    text(c, victory ? 'All six scenes, every difference found.' : `${scene.name} — every difference found.`,
      640, 282, 18, DIM, 'center', '400');
    const stars = state.lastStars || 1;
    for (let i = 0; i < 3; i++) {
      const pop = Math.min(1, Math.max(0, (now - state.screenAt - i * 0.22) / 0.3));
      const size = 54 * (0.3 + 0.7 * pop);
      text(c, i < stars ? '★' : '☆', 640 + (i - 1) * 74, 348, size, i < stars ? GOLD : '#5a7296', 'center');
    }
    text(c, `Time left ${clock(state.timeLeft)}   ·   Mistakes ${state.mistakes}   ·   Hints used ${scene.hints - state.hintsLeft}`,
      640, 404, 17, INK, 'center', '400');
    text(c, `Score ${state.score}${state.timeBonus ? `  (includes +${state.timeBonus} time bonus)` : ''}`,
      640, 436, 20, GOLD, 'center');
    if (victory && state.bestScore > 0) text(c, `Best voyage score: ${state.bestScore}`, 640, 464, 16, DIM, 'center', '400');
    for (const b of buttonRects(state)) drawButton(c, b, state, now);
    return;
  }
  if (state.screen === 'over') {
    card(c, 390, 216, 500, 356);
    text(c, state.overReason === 'time' ? 'Out of time' : 'Too many wrong clicks', 640, 290, 44, INK, 'center');
    text(c, `${scene.name}: ${state.found.size} of ${scene.diffs.length} differences found.`,
      640, 340, 18, DIM, 'center', '400');
    text(c, `${scene.diffs.length - state.found.size} were still hiding in ${scene.place}.`,
      640, 370, 16, DIM, 'center', '400');
    text(c, `Score ${state.score}`, 640, 420, 22, GOLD, 'center');
    for (const b of buttonRects(state)) drawButton(c, b, state, now);
  }
}

export function drawGame(c, state, now) {
  const bg = c.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#16233c'); bg.addColorStop(1, '#0e1626');
  c.fillStyle = bg; c.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHud(c, state, now);
  drawPanels(c, state, now);
  drawBottom(c, state);
  drawOverlays(c, state, now);
}
