// Ember Banner Tactics — input, animation and game flow.
import {
  createBattle, activeUnit, reachable, targetsFrom, applyMove, applyAttack,
  applyHeal, endActivation, chooseAction, unitAt, W, H,
} from './engine.js';
import { draw, VIEW, BUTTONS, tileXY } from './render.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;

const view = {
  state: createBattle(0, seed, 'normal'), screen: 'title', cursor: { x: 1, y: 3 },
  reachable: [], targets: [], path: null, focusUnit: null, forecastTarget: null,
  floaters: [], particles: [], animPos: {}, busy: false, canUndo: false,
  banner: null, muted: false, totalKills: 0, totalLosses: 0,
};
let undoSnap = null;
let movedThisTurn = false;

function fit() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.width = VIEW.w; canvas.height = VIEW.h;
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
addEventListener('resize', fit); fit();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function announce(s) { status.textContent = s; }

function refreshOptions() {
  const active = activeUnit(view.state);
  view.reachable = []; view.targets = []; view.path = null; view.forecastTarget = null;
  if (!active || view.state.over || active.side !== 'player') { view.focusUnit = active; return; }
  view.focusUnit = active;
  view.reachable = movedThisTurn ? [{ x: active.x, y: active.y, cost: 0, path: [{ x: active.x, y: active.y }] }] : reachable(view.state, active);
  view.targets = targetsFrom(view.state, active, active);
  view.cursor = { x: active.x, y: active.y };
  announce(`${active.name} to act. Round ${view.state.round}.`);
}

function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.2;
    view.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: 2 + Math.random() * 3, color, life: 1 });
  }
}

async function animatePath(unit, path) {
  if (!path || path.length < 2) return;
  sfx.move();
  for (let i = 1; i < path.length; i++) {
    const a = tileXY(path[i - 1].x, path[i - 1].y), b = tileXY(path[i].x, path[i].y);
    const t0 = performance.now();
    while (performance.now() - t0 < 150) {
      const k = (performance.now() - t0) / 150;
      view.animPos[unit.id] = { x: a.px + 28 + (b.px - a.px) * k, y: a.py + 26 + (b.py - a.py) * k - Math.sin(k * Math.PI) * 7 };
      await sleep(16);
    }
  }
  delete view.animPos[unit.id];
}

async function showEvents(events) {
  for (const ev of events) {
    const unit = view.state.units.find((u) => u.id === ev.unitId);
    if (!unit) continue;
    const { px, py } = tileXY(unit.x, unit.y);
    if (ev.type === 'damage') {
      const crit = (ev.label || '').includes('CRIT');
      view.floaters.push({ x: px + 28, y: py - 6, text: `${ev.label || ''}-${ev.amount}`, color: crit ? '#ffb84a' : '#ff7a5a', life: 1.3, big: crit });
      burst(px + 28, py + 24, crit ? '#ffb84a' : '#e04a3a', crit ? 26 : 15);
      if (crit) sfx.crit(); else sfx.hit();
      await sleep(340);
    } else if (ev.type === 'miss') {
      view.floaters.push({ x: px + 28, y: py - 6, text: 'MISS', color: '#cfd8e2', life: 1.1 });
      sfx.miss(); await sleep(300);
    } else if (ev.type === 'heal') {
      view.floaters.push({ x: px + 28, y: py - 6, text: `+${ev.amount}`, color: '#a8e686', life: 1.2 });
      burst(px + 28, py + 24, '#a8e686', 12); sfx.heal(); await sleep(300);
    } else if (ev.type === 'death') {
      view.floaters.push({ x: px + 28, y: py - 10, text: 'FALLEN', color: '#e8dcc0', life: 1.5, big: true });
      burst(px + 28, py + 26, '#c9b48a', 30); sfx.death(); await sleep(420);
    }
  }
}

async function lunge(unit, target) {
  const a = tileXY(unit.x, unit.y), b = tileXY(target.x, target.y);
  const dx = Math.sign(b.px - a.px) * 16, dy = Math.sign(b.py - a.py) * 12;
  view.animPos[unit.id] = { x: a.px + 28 + dx, y: a.py + 26 + dy };
  await sleep(150);
  view.animPos[unit.id] = { x: a.px + 28, y: a.py + 26 };
  await sleep(120);
  delete view.animPos[unit.id];
}

function checkScreen() {
  const s = view.state;
  view.totalKills = view.baseKills + s.kills;
  view.totalLosses = view.baseLosses + s.losses;
  if (s.over) {
    view.screen = 'end';
    if (s.over === 'victory') sfx.win();
    else if (s.over === 'defeat') sfx.lose();
    else sfx.win();
    announce(s.over === 'victory' ? 'Victory! The banner stands.' : s.over === 'chapter' ? 'Chapter won.' : 'Defeat. The banner falls.');
    return true;
  }
  return false;
}
view.baseKills = 0; view.baseLosses = 0;

async function runEnemyTurns() {
  view.busy = true;
  while (!view.state.over) {
    const active = activeUnit(view.state);
    if (!active || active.side === 'player') break;
    view.focusUnit = active;
    view.banner = `${active.name} — ${active.title}`;
    await sleep(430);
    view.banner = null;
    const choice = chooseAction(view.state, active, 1);
    if (choice.tile && (choice.tile.x !== active.x || choice.tile.y !== active.y)) {
      const path = applyMove(view.state, active, choice.tile);
      await animatePath(active, path);
    }
    if (choice.target && choice.target.alive) {
      await lunge(active, choice.target);
      const events = choice.target.side === active.side
        ? applyHeal(view.state, active, choice.target)
        : applyAttack(view.state, active, choice.target);
      await showEvents(events);
    }
    await showEvents(endActivation(view.state));
    await sleep(180);
  }
  view.busy = false;
  movedThisTurn = false; undoSnap = null; view.canUndo = false;
  if (!checkScreen()) { refreshOptions(); sfx.turn(); }
}

async function finishPlayerAction(events) {
  view.busy = true;
  await showEvents(events);
  await showEvents(endActivation(view.state));
  view.busy = false;
  if (!checkScreen()) await runEnemyTurns();
}

function startGame(difficulty = 'normal') {
  view.baseKills = 0; view.baseLosses = 0;
  view.state = createBattle(0, seed, difficulty);
  view.screen = 'play'; movedThisTurn = false; undoSnap = null; view.canUndo = false;
  view.floaters = []; view.particles = [];
  refreshOptions();
  if (activeUnit(view.state)?.side === 'enemy') runEnemyTurns();
}

function nextChapter() {
  const s = view.state;
  view.baseKills += s.kills; view.baseLosses += s.losses;
  const carry = {};
  for (const u of s.units) if (u.side === 'player') carry[u.name] = u.alive ? u.hp : 0;
  view.state = createBattle(s.chapter + 1, seed, s.difficulty, carry);
  view.screen = 'play'; movedThisTurn = false; undoSnap = null; view.canUndo = false;
  refreshOptions();
  if (activeUnit(view.state)?.side === 'enemy') runEnemyTurns();
}

async function clickTile(x, y) {
  if (view.screen !== 'play' || view.busy || view.state.over) return;
  const active = activeUnit(view.state);
  if (!active || active.side !== 'player') return;
  view.cursor = { x, y };
  const clicked = unitAt(view.state, x, y);
  // Strike / mend a highlighted target.
  const target = view.targets.find((u) => u.x === x && u.y === y);
  if (target) {
    view.busy = true;
    await lunge(active, target);
    view.busy = false;
    const events = target.side === active.side ? applyHeal(view.state, active, target) : applyAttack(view.state, active, target);
    await finishPlayerAction(events);
    return;
  }
  if (clicked && clicked.id !== active.id) { view.focusUnit = clicked; sfx.select(); return; }
  // Move to a blue tile.
  const tile = view.reachable.find((t) => t.x === x && t.y === y);
  if (tile && (tile.x !== active.x || tile.y !== active.y) && !movedThisTurn) {
    undoSnap = { x: active.x, y: active.y, movedTiles: active.movedTiles };
    view.canUndo = true;
    const path = applyMove(view.state, active, tile);
    movedThisTurn = true;
    view.busy = true;
    await animatePath(active, path);
    view.busy = false;
    view.reachable = [{ x: active.x, y: active.y, cost: 0, path: [{ x: active.x, y: active.y }] }];
    view.targets = targetsFrom(view.state, active, active);
    view.cursor = { x: active.x, y: active.y };
    view.focusUnit = active;
    announce(view.targets.length ? `${active.name} moved. Choose a target or Wait.` : `${active.name} moved. Press Wait to end the turn.`);
    return;
  }
  if (clicked && clicked.id === active.id) { view.focusUnit = active; sfx.select(); }
}

function doWait() {
  if (view.screen !== 'play' || view.busy) return;
  const active = activeUnit(view.state);
  if (!active || active.side !== 'player') return;
  view.state.log.push(`${active.name} waits.`);
  finishPlayerAction([]);
}
function doUndo() {
  if (!undoSnap || view.busy || view.screen !== 'play') return;
  const active = activeUnit(view.state);
  active.x = undoSnap.x; active.y = undoSnap.y; active.movedTiles = undoSnap.movedTiles;
  undoSnap = null; view.canUndo = false; movedThisTurn = false;
  sfx.select(); refreshOptions();
}

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * VIEW.w / r.width, y: (ev.clientY - r.top) * VIEW.h / r.height };
}
canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPos(ev);
  const tx = Math.floor((p.x - VIEW.bx) / VIEW.tile), ty = Math.floor((p.y - VIEW.by) / VIEW.tile);
  if (tx < 0 || ty < 0 || tx >= W || ty >= H || view.screen !== 'play' || view.busy) return;
  view.cursor = { x: tx, y: ty };
  const hovered = unitAt(view.state, tx, ty);
  const active = activeUnit(view.state);
  view.focusUnit = hovered || active;
  view.forecastTarget = view.targets.find((u) => u.x === tx && u.y === ty) || null;
  const tile = view.reachable.find((t) => t.x === tx && t.y === ty);
  view.path = tile && !movedThisTurn ? tile.path : null;
});
canvas.addEventListener('click', (ev) => {
  const p = canvasPos(ev);
  if (view.screen === 'title') { startGame('normal'); return; }
  if (view.screen === 'help') { view.screen = 'play'; return; }
  if (view.screen === 'end') {
    if (view.state.over === 'chapter') nextChapter(); else startGame(view.state.difficulty);
    return;
  }
  const btn = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) {
    if (btn.id === 'wait') doWait();
    else if (btn.id === 'undo') doUndo();
    else if (btn.id === 'help') view.screen = 'help';
    else if (btn.id === 'mute') view.muted = toggleMute();
    return;
  }
  const tx = Math.floor((p.x - VIEW.bx) / VIEW.tile), ty = Math.floor((p.y - VIEW.by) / VIEW.tile);
  if (tx >= 0 && ty >= 0 && tx < W && ty < H) clickTile(tx, ty);
});

addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (view.screen === 'title') {
    if (k === '1') startGame('easy');
    else if (k === '2' || k === 'enter' || k === ' ') startGame('normal');
    else if (k === '3') startGame('hard');
    return;
  }
  if (view.screen === 'help') { if (k === 'h' || k === 'escape' || k === 'enter') view.screen = 'play'; return; }
  if (view.screen === 'end') {
    if (view.state.over === 'chapter' && (k === 'enter' || k === ' ')) nextChapter();
    else if (k === 'r' || k === 'enter') startGame(view.state.difficulty);
    return;
  }
  if (k === 'h') { view.screen = 'help'; return; }
  if (k === 'm') { view.muted = toggleMute(); return; }
  if (k === 'u') { doUndo(); return; }
  if (k === ' ') { ev.preventDefault(); doWait(); return; }
  if (k === 'escape') { if (undoSnap) doUndo(); return; }
  if (k === 'tab') {
    ev.preventDefault();
    if (view.targets.length) {
      const cur = view.targets.findIndex((u) => u.x === view.cursor.x && u.y === view.cursor.y);
      const next = view.targets[(cur + 1) % view.targets.length];
      view.cursor = { x: next.x, y: next.y };
      view.forecastTarget = next; view.focusUnit = activeUnit(view.state);
      sfx.select();
    }
    return;
  }
  const dirs = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
  if (dirs[k]) {
    ev.preventDefault();
    view.cursor.x = Math.max(0, Math.min(W - 1, view.cursor.x + dirs[k][0]));
    view.cursor.y = Math.max(0, Math.min(H - 1, view.cursor.y + dirs[k][1]));
    const hovered = unitAt(view.state, view.cursor.x, view.cursor.y);
    view.focusUnit = hovered || activeUnit(view.state);
    view.forecastTarget = view.targets.find((u) => u.x === view.cursor.x && u.y === view.cursor.y) || null;
    const tile = view.reachable.find((t) => t.x === view.cursor.x && t.y === view.cursor.y);
    view.path = tile && !movedThisTurn ? tile.path : null;
    return;
  }
  if (k === 'enter') clickTile(view.cursor.x, view.cursor.y);
});

// Screenshot staging: ?shot=start|play|end plays the real rules forward.
function stageShot(name) {
  if (name === 'play') {
    view.state = createBattle(0, seed, 'normal');
    view.screen = 'play';
    for (let i = 0; i < 60; i++) {
      const active = activeUnit(view.state);
      if (view.state.round >= 2 && active && active.side === 'player') {
        const choice = chooseAction(view.state, active, 1.05);
        if (choice.target && choice.target.side === 'enemy') break;
      }
      const unit = activeUnit(view.state);
      const choice = chooseAction(view.state, unit, 1);
      if (choice.tile) applyMove(view.state, unit, choice.tile);
      if (choice.target) {
        if (choice.target.side === unit.side) applyHeal(view.state, unit, choice.target);
        else applyAttack(view.state, unit, choice.target);
      }
      endActivation(view.state);
      if (view.state.over) break;
    }
    const active = activeUnit(view.state);
    if (active && active.side === 'player') {
      const choice = chooseAction(view.state, active, 1.05);
      if (choice.tile && (choice.tile.x !== active.x || choice.tile.y !== active.y)) {
        applyMove(view.state, active, choice.tile);
        movedThisTurn = true;
      }
    }
    refreshOptionsKeepMoved();
    if (view.targets.length) {
      const t = view.targets[0];
      view.cursor = { x: t.x, y: t.y };
      view.forecastTarget = t;
    }
    view.focusUnit = activeUnit(view.state);
  } else if (name === 'end') {
    view.state = createBattle(2, seed, 'normal');
    for (const u of view.state.units) if (u.side === 'enemy') u.hp = Math.min(u.hp, 4);
    view.baseKills = 13; view.baseLosses = 0;
    for (let i = 0; i < 300 && !view.state.over; i++) {
      const unit = activeUnit(view.state);
      if (unit.side === 'player') {
        const choice = chooseAction(view.state, unit, 1.2);
        if (choice.tile) applyMove(view.state, unit, choice.tile);
        if (choice.target && choice.target.side !== unit.side) applyAttack(view.state, unit, choice.target);
        else if (choice.target) applyHeal(view.state, unit, choice.target);
      }
      endActivation(view.state);
    }
    view.screen = 'end';
    checkScreen();
  }
}
function refreshOptionsKeepMoved() {
  const keep = movedThisTurn;
  refreshOptions();
  if (keep) {
    const active = activeUnit(view.state);
    view.reachable = reachable(view.state, active); // show the full move range for the shot
    view.targets = targetsFrom(view.state, active, active);
  }
}
if (params.get('shot')) stageShot(params.get('shot'));
else if (params.get('autostart')) { view.screen = 'play'; refreshOptions(); }

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  for (const f of view.floaters) { f.y -= dt * 0.035; f.life -= dt / 1000; }
  view.floaters = view.floaters.filter((f) => f.life > 0);
  for (const p of view.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= dt / 700; }
  view.particles = view.particles.filter((p) => p.life > 0);
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  draw(ctx, view, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__game = view;
