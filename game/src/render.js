// Canvas rendering for Ember Banner Tactics. All art is drawn in code.
import { W, H, activeUnit, terrainAt, unitById, forecast } from './engine.js';

export const VIEW = { w: 1280, h: 720, bx: 28, by: 104, tile: 56 };
export const tileXY = (x, y) => ({ px: VIEW.bx + x * VIEW.tile, py: VIEW.by + y * VIEW.tile });
export const BUTTONS = [
  { id: 'wait', label: 'Wait  [Space]', x: 728, y: 600, w: 150, h: 44 },
  { id: 'undo', label: 'Undo move  [U]', x: 890, y: 600, w: 170, h: 44 },
  { id: 'help', label: 'Help  [H]', x: 1072, y: 600, w: 84, h: 44 },
  { id: 'mute', label: 'Sound  [M]', x: 1166, y: 600, w: 86, h: 44 },
];

const TERRAIN_COLORS = {
  '.': ['#7a8f4e', '#718547'], 'f': ['#4d6b3a', '#466335'], 'h': ['#9a7d4f', '#8f7347'],
  '~': ['#2e6f8e', '#2a6582'], '=': ['#8d8574', '#837b6a'], 'F': ['#a08b62', '#968258'],
  '#': ['#4a4442', '#423d3b'],
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size = 16, color = '#f3ead8', align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
// Deterministic per-tile decoration hash (no flicker between frames).
const hash = (x, y, n) => { let v = (x * 374761393 + y * 668265263 + n * 2246822519) >>> 0; v = (v ^ (v >> 13)) >>> 0; return (v % 1000) / 1000; };

function drawTerrain(ctx, state, t) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = state.map.rows[y][x];
    const { px, py } = tileXY(x, y), s = VIEW.tile;
    const [a, b] = TERRAIN_COLORS[ch];
    ctx.fillStyle = (x + y) % 2 ? a : b;
    ctx.fillRect(px, py, s, s);
    if (ch === '.') {
      ctx.strokeStyle = 'rgba(46,64,28,.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const gx = px + 8 + hash(x, y, i) * 40, gy = py + 12 + hash(y, x, i + 5) * 34;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 8); ctx.moveTo(gx + 4, gy); ctx.lineTo(gx + 6, gy - 9); ctx.stroke();
      }
      if (hash(x, y, 9) > 0.82) { ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(px + 14 + hash(x, y, 3) * 28, py + 14 + hash(y, x, 3) * 28, 3, 0, 7); ctx.fill(); }
    } else if (ch === 'f') {
      for (const [ox, oy, r] of [[16, 34, 13], [34, 26, 15], [26, 42, 12]]) {
        ctx.fillStyle = '#5a3d24'; ctx.fillRect(px + ox - 2, py + oy, 4, 10);
        ctx.fillStyle = '#2f5226'; ctx.beginPath(); ctx.arc(px + ox, py + oy - 6, r, 0, 7); ctx.fill();
        ctx.fillStyle = '#3c6a30'; ctx.beginPath(); ctx.arc(px + ox - 4, py + oy - 11, r * 0.62, 0, 7); ctx.fill();
      }
    } else if (ch === 'h') {
      ctx.fillStyle = '#b08d57'; ctx.beginPath(); ctx.moveTo(px + 6, py + 46); ctx.lineTo(px + 28, py + 12); ctx.lineTo(px + 50, py + 46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(px + 21, py + 23); ctx.lineTo(px + 28, py + 12); ctx.lineTo(px + 35, py + 23); ctx.lineTo(px + 28, py + 19); ctx.closePath(); ctx.fill();
    } else if (ch === '~') {
      ctx.strokeStyle = 'rgba(190,230,245,.75)'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 2; i++) {
        const wy = py + 18 + i * 20 + Math.sin(t / 600 + x + i * 2) * 2;
        ctx.beginPath(); ctx.moveTo(px + 7, wy);
        ctx.quadraticCurveTo(px + 20, wy - 6, px + 30, wy); ctx.quadraticCurveTo(px + 40, wy + 6, px + 49, wy); ctx.stroke();
      }
    } else if (ch === '=') {
      ctx.fillStyle = 'rgba(70,64,52,.5)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(px + 12 + (i % 2) * 26, py + 14 + Math.floor(i / 2) * 26, 11, 8, 0, 0, 7); ctx.fill(); }
    } else if (ch === 'F') {
      ctx.fillStyle = '#7d6a4a'; ctx.fillRect(px + 4, py + 34, 48, 16);
      ctx.fillStyle = '#8f7a54'; for (let i = 0; i < 4; i++) ctx.fillRect(px + 5 + i * 13, py + 27, 8, 9);
      ctx.strokeStyle = '#4a3820'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + 28, py + 34); ctx.lineTo(px + 28, py + 6); ctx.stroke();
      ctx.fillStyle = '#c33d21'; ctx.beginPath(); ctx.moveTo(px + 28, py + 6); ctx.lineTo(px + 47, py + 12 + Math.sin(t / 300 + x) * 2); ctx.lineTo(px + 28, py + 19); ctx.closePath(); ctx.fill();
    } else if (ch === '#') {
      ctx.fillStyle = '#5b5450'; ctx.beginPath(); ctx.moveTo(px + 4, py + 52); ctx.lineTo(px + 14, py + 16); ctx.lineTo(px + 30, py + 6); ctx.lineTo(px + 48, py + 20); ctx.lineTo(px + 52, py + 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6e6660'; ctx.beginPath(); ctx.moveTo(px + 14, py + 16); ctx.lineTo(px + 30, py + 6); ctx.lineTo(px + 34, py + 30); ctx.lineTo(px + 20, py + 38); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(30,26,18,.28)'; ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, s - 1, s - 1);
  }
  ctx.strokeStyle = '#2c2114'; ctx.lineWidth = 4;
  ctx.strokeRect(VIEW.bx - 2, VIEW.by - 2, W * VIEW.tile + 4, H * VIEW.tile + 4);
}

const CLASS_STYLE = {
  captain: { cloak: '#b83a1e', trim: '#f0b84a', skin: '#e8b88a', hair: '#3a2415' },
  lancer: { cloak: '#2e5f8a', trim: '#cfd8e2', skin: '#d9a06b', hair: '#1c1c22' },
  archer: { cloak: '#3f7a3a', trim: '#e8d9a0', skin: '#e8b88a', hair: '#7a4a1e' },
  mage: { cloak: '#6b3a8a', trim: '#e88a3a', skin: '#f0c9a0', hair: '#e8e2d4' },
  cleric: { cloak: '#e6ddc8', trim: '#c9a227', skin: '#8a5a3a', hair: '#241812' },
  brute: { cloak: '#5a4a3a', trim: '#9a8a76', skin: '#c98f5f', hair: '#16120e' },
  raider: { cloak: '#7a2e3a', trim: '#c2b8a8', skin: '#d9a06b', hair: '#2c1c10' },
  hexer: { cloak: '#2e4a44', trim: '#7ad9b0', skin: '#e0b490', hair: '#101820' },
  marksman: { cloak: '#4a3a2e', trim: '#c2b8a8', skin: '#d9a06b', hair: '#16120e' },
  warlord: { cloak: '#26222e', trim: '#c33d21', skin: '#e8b88a', hair: '#0e0c12' },
};

function drawUnit(ctx, u, cx, cy, t, isActive, dim) {
  const st = CLASS_STYLE[u.cls];
  const bob = isActive ? Math.sin(t / 260) * 2.5 : Math.sin(t / 700 + u.id * 1.7) * 1;
  const y = cy + bob;
  ctx.save();
  if (dim) ctx.globalAlpha = 0.55;
  ctx.fillStyle = 'rgba(20,16,10,.35)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 21, 17, 6, 0, 0, 7); ctx.fill();
  // cloak / body
  ctx.fillStyle = st.cloak;
  ctx.beginPath(); ctx.moveTo(cx - 14, y + 20); ctx.quadraticCurveTo(cx - 15, y - 6, cx - 7, y - 12);
  ctx.lineTo(cx + 7, y - 12); ctx.quadraticCurveTo(cx + 15, y - 6, cx + 14, y + 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = st.trim; ctx.fillRect(cx - 14, y + 15, 28, 4);
  ctx.fillRect(cx - 2, y - 12, 4, 27);
  // head + hair / helm
  ctx.fillStyle = st.skin; ctx.beginPath(); ctx.arc(cx, y - 19, 9, 0, 7); ctx.fill();
  ctx.fillStyle = st.hair; ctx.beginPath(); ctx.arc(cx, y - 22, 9.5, Math.PI, 0); ctx.fill();
  if (u.cls === 'captain' || u.cls === 'warlord') {
    ctx.strokeStyle = st.trim; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 9, y - 24); ctx.lineTo(cx, y - 34); ctx.lineTo(cx + 9, y - 24); ctx.stroke();
  }
  if (u.cls === 'mage' || u.cls === 'hexer') {
    ctx.fillStyle = st.cloak; ctx.beginPath(); ctx.moveTo(cx - 12, y - 24); ctx.lineTo(cx + 3, y - 42); ctx.lineTo(cx + 12, y - 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = st.trim; ctx.fillRect(cx - 13, y - 26, 26, 4);
  }
  // weapon, by class
  ctx.lineCap = 'round';
  const wx = cx + 15, wy = y + 2;
  if (u.cls === 'archer' || u.cls === 'marksman') {
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(wx, wy - 6, 15, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#eee'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(wx + 4.7, wy - 20.2); ctx.lineTo(wx + 4.7, wy + 8.2); ctx.stroke();
  } else if (u.cls === 'lancer' || u.cls === 'raider') {
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(wx - 4, wy + 14); ctx.lineTo(wx + 8, wy - 22); ctx.stroke();
    ctx.fillStyle = '#d8dee6'; ctx.beginPath(); ctx.moveTo(wx + 8, wy - 30); ctx.lineTo(wx + 13, wy - 19); ctx.lineTo(wx + 4, wy - 18); ctx.closePath(); ctx.fill();
  } else if (u.cls === 'mage' || u.cls === 'hexer' || u.cls === 'cleric') {
    ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(wx, wy + 15); ctx.lineTo(wx + 3, wy - 18); ctx.stroke();
    ctx.fillStyle = u.cls === 'cleric' ? '#f5d76a' : (u.cls === 'mage' ? '#ff8a3a' : '#7ad9b0');
    ctx.beginPath(); ctx.arc(wx + 3, wy - 22, 5.5 + Math.sin(t / 200 + u.id) * 1.2, 0, 7); ctx.fill();
  } else {
    ctx.strokeStyle = '#d8dee6'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(wx - 2, wy + 8); ctx.lineTo(wx + 11, wy - 16); ctx.stroke();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx - 7, wy + 2); ctx.lineTo(wx + 3, wy + 10); ctx.stroke();
  }
  // side ring
  ctx.strokeStyle = u.side === 'player' ? '#f0b84a' : '#e04a3a';
  ctx.lineWidth = isActive ? 3.5 : 2;
  ctx.beginPath(); ctx.ellipse(cx, cy + 21, 19, 7, 0, 0, 7); ctx.stroke();
  ctx.restore();
  // HP bar + name
  const bw = 40;
  ctx.fillStyle = 'rgba(16,12,8,.78)'; rr(ctx, cx - bw / 2 - 1, cy + 26, bw + 2, 15, 3); ctx.fill();
  ctx.fillStyle = '#3a2e20'; ctx.fillRect(cx - bw / 2, cy + 27, bw, 5);
  const frac = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#7ac74f' : frac > 0.25 ? '#e8b64c' : '#e04a3a';
  ctx.fillRect(cx - bw / 2, cy + 27, bw * frac, 5);
  text(ctx, `${u.name} ${u.hp}`, cx, cy + 37.5, 10.5, '#f3ead8', 'center', 700);
}

export function draw(ctx, view, t) {
  const { state, screen } = view;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#241a12'); grad.addColorStop(0.55, '#33241a'); grad.addColorStop(1, '#1c130d');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // drifting embers
  for (let i = 0; i < 42; i++) {
    const ex = (hash(i, 7, 1) * VIEW.w + t * 0.012 * (1 + hash(i, 7, 2))) % VIEW.w;
    const ey = VIEW.h - ((hash(i, 7, 3) * VIEW.h + t * 0.03 * (0.5 + hash(i, 7, 4))) % VIEW.h);
    ctx.fillStyle = `rgba(255,${140 + Math.floor(hash(i, 7, 5) * 80)},60,${0.25 + hash(i, 7, 6) * 0.5})`;
    ctx.beginPath(); ctx.arc(ex, ey, 1.4 + hash(i, 7, 7) * 1.8, 0, 7); ctx.fill();
  }
  // header
  text(ctx, 'EMBER BANNER TACTICS', 28, 34, 30, '#f0b84a', 'left', 800);
  text(ctx, state.map.name, 28, 66, 17, '#e8dcc0');
  text(ctx, `Round ${state.round}   ·   ${state.map.objective}`, 28, 88, 14.5, '#c9b48a');
  const foes = state.units.filter((u) => u.alive && u.side === 'enemy').length;
  const heroes = state.units.filter((u) => u.alive && u.side === 'player').length;
  text(ctx, `Banner ${heroes}  vs  Foes ${foes}`, 700, 34, 18, '#f3ead8', 'right', 700);
  text(ctx, `Difficulty: ${state.difficulty}`, 700, 62, 14, '#c9b48a', 'right');

  drawTerrain(ctx, state, t);

  const active = activeUnit(state);
  // reachable + target highlights
  if (screen === 'play' && view.reachable && active && active.side === 'player' && !view.busy) {
    for (const tile of view.reachable) {
      const { px, py } = tileXY(tile.x, tile.y);
      ctx.fillStyle = tile.x === active.x && tile.y === active.y ? 'rgba(240,184,74,.30)' : 'rgba(80,150,255,.34)';
      ctx.fillRect(px + 2, py + 2, VIEW.tile - 4, VIEW.tile - 4);
      ctx.strokeStyle = 'rgba(160,205,255,.8)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 2.5, py + 2.5, VIEW.tile - 5, VIEW.tile - 5);
    }
    for (const target of view.targets || []) {
      const { px, py } = tileXY(target.x, target.y);
      const heal = target.side === 'player';
      ctx.strokeStyle = heal ? '#7ac74f' : '#ff5a3a'; ctx.lineWidth = 3.5;
      ctx.strokeRect(px + 3, py + 3, VIEW.tile - 6, VIEW.tile - 6);
      ctx.fillStyle = heal ? 'rgba(122,199,79,.22)' : 'rgba(255,70,40,.20)';
      ctx.fillRect(px + 3, py + 3, VIEW.tile - 6, VIEW.tile - 6);
    }
    if (view.path && view.path.length > 1) {
      ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4; ctx.setLineDash([2, 7]); ctx.lineCap = 'round';
      ctx.beginPath();
      view.path.forEach((p, i) => {
        const { px, py } = tileXY(p.x, p.y);
        if (i === 0) ctx.moveTo(px + 28, py + 28); else ctx.lineTo(px + 28, py + 28);
      });
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // cursor
  if (screen === 'play' && view.cursor) {
    const { px, py } = tileXY(view.cursor.x, view.cursor.y);
    ctx.strokeStyle = '#fff3c9'; ctx.lineWidth = 3;
    const c = 13;
    for (const [ox, oy, dx, dy] of [[3, 3, 1, 1], [53, 3, -1, 1], [3, 53, 1, -1], [53, 53, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(px + ox + dx * c, py + oy); ctx.lineTo(px + ox, py + oy); ctx.lineTo(px + ox, py + oy + dy * c); ctx.stroke();
    }
  }
  // units (sorted by row for overlap)
  const sorted = [...state.units].filter((u) => u.alive).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const anim = view.animPos && view.animPos[u.id];
    const { px, py } = tileXY(u.x, u.y);
    const cx = anim ? anim.x : px + 28, cy = anim ? anim.y : py + 26;
    drawUnit(ctx, u, cx, cy, t, active && u.id === active.id && screen === 'play', u.acted && (!active || u.id !== active.id));
  }
  // particles + floaters
  for (const p of view.particles || []) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (const f of view.floaters || []) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    text(ctx, f.text, f.x, f.y, f.big ? 26 : 20, f.color, 'center', 800);
    ctx.globalAlpha = 1;
  }

  drawPanel(ctx, view, t);
  if (screen === 'title') drawTitle(ctx, view, t);
  if (screen === 'help') drawHelp(ctx);
  if (screen === 'end') drawEnd(ctx, view);
  if (view.banner) {
    ctx.fillStyle = 'rgba(20,12,8,.72)'; rr(ctx, 150, 300, 500, 64, 12); ctx.fill();
    ctx.strokeStyle = '#f0b84a'; ctx.lineWidth = 2; rr(ctx, 150, 300, 500, 64, 12); ctx.stroke();
    text(ctx, view.banner, 400, 333, 27, '#ffe9a8', 'center', 800);
  }
}

function panelBox(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(38,28,20,.92)'; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(240,184,74,.45)'; ctx.lineWidth = 1.5; rr(ctx, x, y, w, h, 12); ctx.stroke();
}

function drawPanel(ctx, view, t) {
  const { state } = view;
  const x = 724, w = 528;
  panelBox(ctx, x, 104, w, 132);
  text(ctx, 'TURN ORDER', x + 16, 124, 14, '#f0b84a', 'left', 800);
  text(ctx, 'fastest acts first · gold = your banner', x + w - 16, 124, 12.5, '#c9b48a', 'right');
  const order = state.queue.map((id, i) => ({ u: unitById(state, id), i })).filter(({ u }) => u && u.alive);
  order.slice(0, 13).forEach(({ u, i }, n) => {
    const cx = x + 34 + n * 38, cy = 166;
    const isNow = i === state.qi;
    ctx.fillStyle = u.side === 'player' ? '#6b3418' : '#4a2028';
    ctx.beginPath(); ctx.arc(cx, cy, isNow ? 17 : 14.5, 0, 7); ctx.fill();
    ctx.strokeStyle = isNow ? '#ffe9a8' : u.side === 'player' ? '#f0b84a' : '#e04a3a';
    ctx.lineWidth = isNow ? 3.5 : 2; ctx.stroke();
    text(ctx, u.glyph, cx, cy + 1, 15, '#fff3e0', 'center', 800);
    text(ctx, u.name.slice(0, 4), cx, cy + 27, 10, i < state.qi ? '#8a7a5f' : '#e8dcc0', 'center', 700);
    if (isNow) text(ctx, '▼', cx, cy - 26 + Math.sin(t / 220) * 2, 13, '#ffe9a8', 'center', 800);
  });
  const active = activeUnit(state);
  text(ctx, state.over ? 'Battle decided.' : active
    ? (active.side === 'player' ? `▶ ${active.name} to act — move, then strike / mend / wait.` : `▶ ${active.name} (foe) is acting…`)
    : '', x + 16, 218, 15.5, '#ffe9a8');

  panelBox(ctx, x, 248, w, 196);
  const focus = view.focusUnit || active;
  if (focus) {
    const terr = terrainAt(state, focus.x, focus.y);
    text(ctx, `${focus.name} — ${focus.title}`, x + 16, 272, 21, focus.side === 'player' ? '#ffd98a' : '#ff9a8a', 'left', 800);
    text(ctx, focus.weapon, x + w - 16, 272, 14, '#c9b48a', 'right');
    const stats = [
      ['HP', `${focus.hp}/${focus.maxHp}`], ['ATK', focus.atk], ['DEF', focus.def],
      ['SPD', focus.spd], ['MOVE', focus.mov], ['RANGE', focus.min === focus.max ? focus.min : `${focus.min}–${focus.max}`],
    ];
    stats.forEach(([k, v], i) => {
      const sx = x + 16 + (i % 3) * 170, sy = 304 + Math.floor(i / 3) * 34;
      text(ctx, k, sx, sy, 12.5, '#c9b48a', 'left', 800);
      text(ctx, String(v), sx + 62, sy, 18, '#f3ead8', 'left', 800);
    });
    text(ctx, `Ground: ${terr.name}${terr.def ? `  (+${terr.def} DEF` : ''}${terr.evade ? `, ${terr.evade}% evade` : ''}${terr.def ? ')' : ''}${terr.atk ? '  (+1 ATK high ground)' : ''}${terr.heal ? '  (heals 4 at turn end)' : ''}`,
      x + 16, 378, 14.5, '#a8c686');
    const trait = {
      captain: 'Trait: Banner Aura — adjacent allies +1 ATK. If Mira falls, you lose.',
      lancer: 'Trait: Charge — +2 ATK after moving 3+ tiles.',
      archer: 'Trait: Longbow — strikes at range 2–3, cannot counter up close.',
      mage: 'Trait: Cinder Splash — foes beside the target take 2.',
      cleric: 'Trait: Mend — heal an ally 11 HP at range 1–2 instead of attacking.',
      brute: 'Slow, heavily armoured, hits like a falling gate.',
      raider: 'Fastest on the field. Keep your cleric covered.',
      hexer: 'Hex splash — foes beside the target take 2.',
      marksman: 'Enemy bowman — strikes at range 2–3, helpless up close.',
      warlord: 'Trait: Enrage — +2 ATK below half HP. End him quickly.',
    }[focus.cls];
    text(ctx, trait, x + 16, 404, 14, '#e8dcc0');
    // forecast
    if (view.forecastTarget && active && focus.id === active.id) {
      const target = view.forecastTarget;
      if (target.side !== active.side) {
        const f = forecast(state, active, target);
        text(ctx, `⚔ ${active.name} → ${target.name}: ${f.dmg} dmg · ${f.hit}% hit${f.lethal ? ' · LETHAL' : ''}${f.counter ? ` · counter ${f.counter} (${f.counterHit}%)` : ' · no counter'}`,
          x + 16, 428, 15.5, f.lethal ? '#ff8a6a' : '#ffe9a8', 'left', 800);
      } else {
        text(ctx, `✚ Mend ${target.name} for ${Math.min(11, target.maxHp - target.hp)} HP`, x + 16, 428, 15.5, '#a8e686', 'left', 800);
      }
    }
  }

  panelBox(ctx, x, 456, w, 132);
  text(ctx, 'BATTLE LOG', x + 16, 476, 13, '#f0b84a', 'left', 800);
  state.log.slice(-5).forEach((line, i) => {
    text(ctx, line.length > 66 ? line.slice(0, 65) + '…' : line, x + 16, 500 + i * 19, 13.5, i === 4 ? '#f3ead8' : '#b8a888');
  });

  for (const b of BUTTONS) {
    const disabled = view.busy || view.screen !== 'play' || (b.id === 'undo' && !view.canUndo) || (b.id === 'wait' && (!active || active.side !== 'player'));
    ctx.fillStyle = disabled ? 'rgba(70,58,44,.7)' : 'rgba(107,52,24,.95)';
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = disabled ? 'rgba(160,140,110,.4)' : '#f0b84a'; ctx.lineWidth = 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
    text(ctx, b.id === 'mute' && view.muted ? 'Muted  [M]' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 14.5, disabled ? '#9a8a72' : '#ffe9a8', 'center', 700);
  }
  text(ctx, 'Mouse: click tile / foe   ·   Arrows/WASD + Enter   ·   Tab: next target   ·   Esc: cancel',
    28, 576, 14, '#c9b48a');
  text(ctx, 'Blue = move · Red = strike · Green = mend · Forest & fort protect · Hills empower · Water & walls block',
    28, 600, 14, '#a89878');
  text(ctx, 'Win all 3 chapters. Your heroes rest (+8 HP) between chapters — plan who takes the hits.',
    28, 624, 14, '#a89878');
}

function overlay(ctx, title, lines, accent = '#f0b84a') {
  ctx.fillStyle = 'rgba(14,9,6,.78)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panelBox(ctx, 290, 120, 700, 480);
  text(ctx, title, 640, 190, 44, accent, 'center', 800);
  lines.forEach((line, i) => {
    if (line.startsWith('## ')) text(ctx, line.slice(3), 640, 252 + i * 30, 19, '#ffd98a', 'center', 800);
    else text(ctx, line, 640, 252 + i * 30, 16.5, '#e8dcc0', 'center');
  });
}

function drawTitle(ctx, view, t) {
  overlay(ctx, 'EMBER BANNER TACTICS', [
    'Three chapters. Five heroes. One banner that must not fall.',
    '',
    '## How to play',
    'Units act in speed order — watch the turn queue (top right).',
    'On your hero’s turn: click a blue tile to move, then click a',
    'red foe to strike, a green ally to mend, or press Wait.',
    'Forests and forts protect. Hills empower. Archers need distance.',
    'If Captain Mira falls, the banner falls with her.',
    '',
    '## Press 1 / 2 / 3 for Easy / Normal / Hard — or click to begin (Normal)',
    'Keyboard: Arrows/WASD + Enter · Tab target · U undo · H help · M sound',
  ]);
  text(ctx, '✦', 640, 150 + Math.sin(t / 300) * 3, 22, '#ff8a3a', 'center');
}

function drawHelp(ctx) {
  overlay(ctx, 'FIELD MANUAL', [
    '## Turn order',
    'Every unit acts once per round, fastest first (SPD). The queue',
    'at top right shows who is next; ▼ marks the acting unit.',
    '## Combat',
    'Damage = ATK − DEF − terrain, ±1, 10% crits (×1.5). Defenders',
    'counter if you stand inside their range. The forecast line',
    'shows damage, hit chance and counter before you commit.',
    '## Terrain',
    'Ashwood: +1 DEF, 15% evade, costs 2 to enter. Cinder Hill:',
    '+1 DEF/ATK. Banner Fort: +2 DEF, heals 4. Water/walls block.',
    '',
    'Press H or Esc to return.',
  ]);
}

function drawEnd(ctx, view) {
  const s = view.state;
  if (s.over === 'victory') {
    overlay(ctx, '🏆 THE BANNER STANDS', [
      'Warlord Kael is broken, the fort is yours, and Mira’s',
      'ember banner flies over a quiet field at last.',
      '',
      `Chapters cleared: 3/3 · Foes felled: ${view.totalKills} · Heroes lost: ${view.totalLosses}`,
      `Final round: ${s.round} · Difficulty: ${s.difficulty}`,
      '',
      '## Press R or click to play again',
    ], '#ffd98a');
  } else if (s.over === 'chapter') {
    overlay(ctx, 'CHAPTER WON', [
      `${s.map.name} — cleared in ${s.round} rounds.`,
      'Your heroes rest and recover 8 HP.',
      '',
      '## Press Enter or click for the next chapter',
    ], '#a8e686');
  } else {
    overlay(ctx, 'THE BANNER FALLS', [
      'Mira is down, and the ember light gutters out.',
      'Use forests and forts, screen your cleric,',
      'and never let raiders reach your back line.',
      '',
      `Reached: ${s.map.name} · Round ${s.round}`,
      '',
      '## Press R or click to try again',
    ], '#ff8a6a');
  }
}
