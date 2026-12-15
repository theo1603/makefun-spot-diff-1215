// Double Berth — boot, game state, input and the loop. Six canvas-painted scenes, each shown as
// two near-identical panels: click (or steer the magnifier with the arrow keys and press Enter)
// on every spot that differs before the clock runs out. Wrong clicks cost time and a mistake
// cross, hints ring one hiding spot, and finds in quick succession build a combo multiplier.
//
// ?shot=play|market|fair|complete stages a screenshot scene (see shots.js), paints it and sets
// window.__shotReady. ?level=N opens straight into scene N.

import { VIEW_W, VIEW_H, PANEL_POS, COMBO_WINDOW, SAVE_KEY } from './config.js';
import { PANEL_W, PANEL_H, SCENES } from './scenes.js';
import { drawGame, buttonRects } from './render.js';
import { SHOT_PLANS } from './shots.js';
import {
  ensureAudio, toggleMute, playClick, playFound, playWrong, playHint, playTick, playWin, playLose,
} from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);

const state = {
  screen: 'title', level: 0, found: new Set(), foundAt: {}, mistakes: 0, hintsLeft: 3,
  timeLeft: SCENES[0].seconds, score: 0, voyageScore: 0, combo: 0, comboTimer: 0,
  message: '', cursor: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  rings: [], wrongMarks: [], hintRing: null, shake: 0, confetti: [],
  unlocked: 0, stars: {}, bestScore: 0, lastStars: 0, timeBonus: 0,
  overReason: 'time', screenAt: 0, hoverButton: null, lastTick: -1,
};

function loadProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || 'null');
    if (saved) {
      state.unlocked = Math.min(SCENES.length - 1, saved.unlocked || 0);
      state.stars = saved.stars || {};
      state.bestScore = saved.bestScore || 0;
    }
  } catch { /* storage off: progress lasts this visit only */ }
}
function saveProgress() {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify({
      unlocked: state.unlocked, stars: state.stars, bestScore: state.bestScore,
    }));
  } catch { /* see above */ }
}

function announce(msg) { status.textContent = msg; }

function startLevel(index, keepVoyage = false) {
  state.level = Math.max(0, Math.min(SCENES.length - 1, index));
  const scene = SCENES[state.level];
  state.screen = 'play';
  state.found = new Set();
  state.foundAt = {};
  state.mistakes = 0;
  state.hintsLeft = scene.hints;
  state.timeLeft = scene.seconds;
  state.combo = 0; state.comboTimer = 0;
  state.rings = []; state.wrongMarks = []; state.hintRing = null; state.shake = 0;
  state.timeBonus = 0; state.lastTick = -1;
  if (!keepVoyage) { state.score = 0; state.voyageScore = 0; }
  state.cursor = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  state.message = `${scene.name}: ${scene.diffs.length} differences hide in ${scene.place}. Find them all!`;
  announce(state.message);
}

function finishLevel() {
  const scene = SCENES[state.level];
  state.timeBonus = Math.floor(state.timeLeft) * 5;
  state.score += state.timeBonus;
  const hintsUsed = scene.hints - state.hintsLeft;
  state.lastStars = state.mistakes === 0 && hintsUsed === 0 ? 3
    : state.mistakes <= 1 && hintsUsed <= 1 ? 2 : 1;
  state.stars[state.level] = Math.max(state.stars[state.level] || 0, state.lastStars);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length - 1, state.level + 1));
  state.voyageScore = state.score;
  if (state.level === SCENES.length - 1) {
    state.bestScore = Math.max(state.bestScore, state.score);
    state.screen = 'victory';
  } else {
    state.screen = 'complete';
  }
  state.screenAt = performance.now() / 1000;
  state.confetti = Array.from({ length: 90 }, () => ({
    x: Math.random() * VIEW_W, y: -20 - Math.random() * 300,
    vy: 90 + Math.random() * 130, vx: -30 + Math.random() * 60,
    rot: Math.random() * 6.3, vr: -3 + Math.random() * 6,
    col: ['#f2b04e', '#57d977', '#e86a8a', '#5a8fe0', '#fdf3df'][Math.floor(Math.random() * 5)],
  }));
  state.message = 'Scene cleared — every difference found!';
  announce(state.message);
  saveProgress();
  playWin();
}

function gameOver(reason) {
  state.screen = 'over';
  state.overReason = reason;
  state.screenAt = performance.now() / 1000;
  state.message = reason === 'time' ? 'Out of time.' : 'Too many wrong clicks.';
  announce(state.message);
  playLose();
}

// The one marking path, shared by mouse clicks, Enter and the screenshot plans.
function markSpot(panel, x, y, now) {
  if (state.screen !== 'play') return;
  const scene = SCENES[state.level];
  let nearest = null, nearestDist = Infinity;
  for (const diff of scene.diffs) {
    if (state.found.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist < nearestDist) { nearest = diff; nearestDist = dist; }
  }
  const already = scene.diffs.find((dd) => state.found.has(dd.id)
    && Math.hypot(dd.x - x, dd.y - y) <= Math.max(dd.r, 34));
  if (already && (!nearest || nearestDist > Math.max(nearest.r, 34))) {
    state.message = `Already found — ${already.label}. ${scene.diffs.length - state.found.size} still hiding!`;
    announce(state.message);
    return;
  }
  if (nearest && nearestDist <= Math.max(nearest.r, 34)) {
    state.found.add(nearest.id);
    state.foundAt[nearest.id] = now;
    state.rings.push({ x: nearest.x, y: nearest.y, t: 0 });
    state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
    state.comboTimer = COMBO_WINDOW;
    const gained = 100 + 25 * (state.combo - 1);
    state.score += gained;
    if (state.hintRing && state.hintRing.id === nearest.id) state.hintRing = null;
    const left = scene.diffs.length - state.found.size;
    state.message = left > 0
      ? `Found — ${nearest.label}. +${gained}${state.combo > 1 ? ` (combo ×${state.combo})` : ''} · ${left} to go!`
      : `Found — ${nearest.label}. That was the last one!`;
    announce(state.message);
    playFound(state.combo);
    if (left === 0) finishLevel();
    return;
  }
  // A wrong click: a mistake cross, four seconds gone, combo broken.
  state.mistakes += 1;
  state.combo = 0; state.comboTimer = 0;
  state.score = Math.max(0, state.score - 75);
  state.timeLeft = Math.max(0, state.timeLeft - 4);
  state.shake = 1;
  state.wrongMarks.push({ panel, x, y, t: 0 });
  const crossesLeft = scene.mistakes - state.mistakes;
  state.message = crossesLeft > 0
    ? `Not there — that spot matches. −4s, ${crossesLeft} mistake${crossesLeft === 1 ? '' : 's'} left.`
    : 'Not there — that was the last mistake.';
  announce(state.message);
  playWrong();
  if (state.mistakes >= scene.mistakes) gameOver('mistakes');
  else if (state.timeLeft <= 0) gameOver('time');
}

function useHint() {
  if (state.screen !== 'play') return;
  const scene = SCENES[state.level];
  const hiding = scene.diffs.filter((dd) => !state.found.has(dd.id));
  if (!hiding.length) return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left in this scene — trust your eyes!';
    announce(state.message);
    return;
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  const pick = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintRing = { id: pick.id, t: 0 };
  state.message = `Hint — something changed inside the amber ring… (${state.hintsLeft} left, −50)`;
  announce(state.message);
  playHint();
}

function pressButton(id) {
  ensureAudio();
  if (id === 'sound') { toggleMute(); playClick(); return; }
  playClick();
  if (id === 'play') startLevel(state.screen === 'victory' ? 0 : Math.min(state.unlocked, SCENES.length - 1));
  else if (id.startsWith('level:')) {
    const index = Number(id.slice(6));
    if (index <= state.unlocked) startLevel(index);
    else { state.message = 'Clear the scene before this one to unlock it.'; announce(state.message); }
  } else if (id === 'hint') useHint();
  else if (id === 'pause') {
    if (state.screen === 'play') { state.screen = 'pause'; state.screenAt = performance.now() / 1000; }
    else if (state.screen === 'pause') state.screen = 'play';
  } else if (id === 'resume') state.screen = 'play';
  else if (id === 'restart') startLevel(state.level, state.voyageScore > 0);
  else if (id === 'replay') startLevel(state.level, true);
  else if (id === 'next') startLevel(state.level + 1, true);
  else if (id === 'menu') { state.screen = 'title'; state.message = ''; }
}

// ---- canvas sizing: fit the 1280x720 stage into the window, letterboxed ----
let scale = 1, offsetX = 0, offsetY = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  offsetX = (canvas.width - VIEW_W * scale) / 2;
  offsetY = (canvas.height - VIEW_H * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}
function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    const pos = PANEL_POS[i];
    if (x >= pos.x && x <= pos.x + PANEL_W && y >= pos.y && y <= pos.y + PANEL_H) {
      return { panel: i, x: x - pos.x, y: y - pos.y };
    }
  }
  return null;
}
function buttonAt(x, y) {
  return buttonRects(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toStage(event);
  const hit = panelAt(x, y);
  if (hit && state.screen === 'play') {
    state.cursor = { ...hit, visible: true };
  } else if (state.cursor.visible && event.pointerType === 'mouse') {
    state.cursor.visible = false;
  }
  const b = buttonAt(x, y);
  state.hoverButton = b ? b.id : null;
  canvas.style.cursor = b ? 'pointer' : 'crosshair';
});
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const { x, y } = toStage(event);
  const b = buttonAt(x, y);
  if (b) { pressButton(b.id); return; }
  const hit = panelAt(x, y);
  if (hit && state.screen === 'play') {
    state.cursor = { ...hit, visible: true };
    markSpot(hit.panel, hit.x, hit.y, performance.now() / 1000);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const lower = key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(lower)) event.preventDefault();
  ensureAudio();
  if (lower === 'm') { toggleMute(); return; }
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') pressButton('play');
    const n = Number(key);
    if (n >= 1 && n <= SCENES.length) pressButton(`level:${n - 1}`);
    return;
  }
  if (lower === 'p' || key === 'Escape') { pressButton('pause'); return; }
  if (state.screen === 'pause') {
    if (key === 'Enter') pressButton('resume');
    return;
  }
  if (state.screen === 'complete') {
    if (key === 'Enter' || lower === 'n') pressButton('next');
    return;
  }
  if (state.screen === 'over' || state.screen === 'victory') {
    if (key === 'Enter' || lower === 'r') pressButton(state.screen === 'over' ? 'restart' : 'play');
    return;
  }
  if (state.screen !== 'play') return;
  const step = event.shiftKey ? 44 : 15;
  const cur = state.cursor;
  cur.visible = true;
  if (key === 'ArrowLeft' || lower === 'a') cur.x = Math.max(8, cur.x - step);
  else if (key === 'ArrowRight' || lower === 'd') cur.x = Math.min(PANEL_W - 8, cur.x + step);
  else if (key === 'ArrowUp' || lower === 'w') cur.y = Math.max(8, cur.y - step);
  else if (key === 'ArrowDown' || lower === 's') cur.y = Math.min(PANEL_H - 8, cur.y + step);
  else if (key === 'Tab') { event.preventDefault(); cur.panel = 1 - cur.panel; }
  else if (key === 'Enter' || key === ' ') markSpot(cur.panel, cur.x, cur.y, performance.now() / 1000);
  else if (lower === 'h') useHint();
  else if (lower === 'r') startLevel(state.level, state.voyageScore > 0);
});

// ---- simulation tick ----
function update(dt, now) {
  state.shake = Math.max(0, state.shake - dt * 2.4);
  for (const ring of state.rings) ring.t += dt;
  state.rings = state.rings.filter((r) => r.t < 0.7);
  for (const m of state.wrongMarks) m.t += dt;
  state.wrongMarks = state.wrongMarks.filter((m) => m.t < 0.9);
  if (state.hintRing) {
    state.hintRing.t += dt;
    if (state.hintRing.t > 3.2) state.hintRing = null;
  }
  if (state.screen === 'play') {
    state.timeLeft -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTick) {
      state.lastTick = whole;
      playTick();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver('time'); }
  }
  if (state.screen === 'complete' || state.screen === 'victory') {
    for (const p of state.confetti) {
      p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt;
      if (p.y > VIEW_H + 24) { p.y = -24; p.x = Math.random() * VIEW_W; }
    }
  }
}

function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, frame.last ? now - frame.last : 0.016);
  frame.last = now;
  update(dt, now);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawGame(ctx, state, now);
  requestAnimationFrame(frame);
}

// ---- boot ----
loadProgress();
const shotName = params.get('shot');
if (shotName && SHOT_PLANS[shotName]) {
  const plan = SHOT_PLANS[shotName];
  startLevel(plan.level);
  state.unlocked = SCENES.length - 1;
  const scene = SCENES[plan.level];
  const now = performance.now() / 1000;
  for (const id of plan.found) {
    const diff = scene.diffs.find((dd) => dd.id === id);
    if (diff) markSpot(1, diff.x, diff.y, now - 2); // settled markers, no ripple mid-shot
  }
  state.rings = [];
  state.timeLeft = plan.timeLeft;
  state.score = plan.score;
  state.combo = plan.combo;
  state.comboTimer = COMBO_WINDOW;
  state.mistakes = plan.mistakes || 0;
  state.message = plan.message;
  state.cursor = { ...plan.cursor, visible: true };
  if (plan.hintOn) {
    state.hintRing = { id: plan.hintOn, t: 0.6 };
    state.hintsLeft = scene.hints - 1;
  }
  if (plan.complete) {
    // markSpot already finished the level; restore the staged numbers for the card.
    state.timeLeft = plan.timeLeft;
    state.score = plan.score;
    state.timeBonus = plan.timeLeft * 5;
    state.lastStars = 3;
    state.screenAt = now - 2;
    state.confetti = state.confetti.map((p, i) => ({ ...p, y: (i * 53) % 640, x: (i * 137) % VIEW_W }));
  }
  // Paint twice so fonts/layout settle, then flag readiness for the screenshotter.
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawGame(ctx, state, now);
  requestAnimationFrame(() => {
    drawGame(ctx, state, performance.now() / 1000);
    window.__shotReady = true;
  });
} else {
  const levelParam = Number.parseInt(params.get('level') ?? '', 10);
  if (Number.isInteger(levelParam) && levelParam >= 1 && levelParam <= SCENES.length) {
    state.unlocked = Math.max(state.unlocked, levelParam - 1);
    startLevel(levelParam - 1);
  }
  requestAnimationFrame(frame);
}
