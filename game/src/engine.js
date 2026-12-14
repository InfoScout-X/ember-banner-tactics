// Ember Banner Tactics — pure battle rules. No DOM, no rendering: the same
// module drives the browser game, the screenshot staging and the node tests.

export const W = 12, H = 8;

export const TERRAIN = {
  '.': { name: 'Emberfield', cost: 1, def: 0, evade: 0 },
  'f': { name: 'Ashwood', cost: 2, def: 1, evade: 15 },
  'h': { name: 'Cinder Hill', cost: 2, def: 1, evade: 5, atk: 1 },
  '~': { name: 'Glasswater', cost: 99, def: 0, evade: 0 },
  '=': { name: 'Stone Ford', cost: 1, def: 0, evade: 0 },
  'F': { name: 'Banner Fort', cost: 1, def: 2, evade: 10, heal: 4 },
  '#': { name: 'Basalt Wall', cost: 99, def: 0, evade: 0 },
};

export const CLASSES = {
  captain: { title: 'Banner Captain', hp: 30, atk: 10, def: 5, spd: 7, mov: 5, min: 1, max: 1, weapon: 'Emberbrand', glyph: 'C' },
  lancer:  { title: 'Lancer', hp: 26, atk: 9, def: 3, spd: 9, mov: 6, min: 1, max: 1, weapon: 'Ash Lance', glyph: 'L' },
  archer:  { title: 'Longbow', hp: 20, atk: 9, def: 2, spd: 8, mov: 5, min: 2, max: 3, weapon: 'Yew Longbow', glyph: 'A' },
  mage:    { title: 'Pyre Mage', hp: 19, atk: 11, def: 1, spd: 6, mov: 4, min: 1, max: 2, weapon: 'Cinder Tome', glyph: 'M' },
  cleric:  { title: 'Dawn Cleric', hp: 21, atk: 5, def: 2, spd: 7, mov: 5, min: 1, max: 2, weapon: 'Dawn Mace', glyph: '✚' },
  brute:   { title: 'Iron Brute', hp: 28, atk: 9, def: 4, spd: 4, mov: 4, min: 1, max: 1, weapon: 'Maul', glyph: 'B' },
  raider:  { title: 'Raider', hp: 19, atk: 7, def: 2, spd: 10, mov: 6, min: 1, max: 1, weapon: 'Hook Blade', glyph: 'R' },
  hexer:   { title: 'Hexer', hp: 16, atk: 8, def: 1, spd: 7, mov: 4, min: 1, max: 2, weapon: 'Hex Rod', glyph: 'X' },
  marksman:{ title: 'Marksman', hp: 17, atk: 8, def: 2, spd: 8, mov: 5, min: 2, max: 3, weapon: 'Shortbow', glyph: 'A' },
  warlord: { title: 'Warlord', hp: 32, atk: 10, def: 5, spd: 6, mov: 5, min: 1, max: 1, weapon: 'Kingsbane', glyph: 'W' },
};

const P = (cls, name, x, y) => ({ side: 'player', cls, name, x, y });
const E = (cls, name, x, y) => ({ side: 'enemy', cls, name, x, y });

export const MAPS = [
  {
    name: 'Chapter I — The Ford of Ashes',
    objective: 'Rout the raiders. Mira must survive.',
    rows: [
      '..f....~~.f.',
      '.f..h..~~...',
      '....f.==..h.',
      '..h...==.f..',
      '.f....==....',
      '....f.~~..f.',
      '..h...~~....',
      '.f....~~.h..',
    ],
    units: [
      P('captain', 'Mira', 1, 3), P('lancer', 'Tomas', 1, 5), P('archer', 'Sera', 0, 2),
      P('mage', 'Ivo', 0, 5), P('cleric', 'Ana', 1, 4),
      E('raider', 'Vex', 9, 2), E('brute', 'Gorr', 10, 4), E('marksman', 'Nyx', 11, 1),
      E('raider', 'Pell', 9, 6), E('hexer', 'Morv', 11, 5), E('brute', 'Dain', 10, 3),
    ],
  },
  {
    name: 'Chapter II — Ashwood Ambush',
    objective: 'Break the ambush. Mira must survive.',
    rows: [
      '.ff..f....f.',
      'f..##..f....',
      '..f....h..f.',
      '.h..F....##.',
      '....f..f....',
      '..##...f..h.',
      '.f....##....',
      '..f.h....ff.',
    ],
    units: [
      P('captain', 'Mira', 1, 4), P('lancer', 'Tomas', 2, 6), P('archer', 'Sera', 0, 3),
      P('mage', 'Ivo', 1, 6), P('cleric', 'Ana', 0, 5),
      E('raider', 'Vex', 8, 1), E('raider', 'Pell', 9, 6), E('marksman', 'Nyx', 10, 2),
      E('hexer', 'Morv', 9, 4), E('brute', 'Gorr', 8, 4), E('brute', 'Dain', 10, 5),
      E('hexer', 'Sable', 11, 3),
    ],
  },
  {
    name: 'Chapter III — The Banner Fort',
    objective: 'Defeat Warlord Kael. Mira must survive.',
    rows: [
      '..f....f....',
      '.h..##..##..',
      '....#FF#..f.',
      '.f..#..#....',
      '....#..#.h..',
      '..h.####....',
      '.f......f...',
      '....h.......',
    ],
    units: [
      P('captain', 'Mira', 1, 4), P('lancer', 'Tomas', 2, 6), P('archer', 'Sera', 0, 2),
      P('mage', 'Ivo', 1, 6), P('cleric', 'Ana', 0, 5),
      E('warlord', 'Kael', 6, 3), E('brute', 'Gorr', 5, 4), E('brute', 'Dain', 7, 4),
      E('marksman', 'Nyx', 6, 1), E('hexer', 'Morv', 8, 3), E('raider', 'Vex', 9, 6),
      E('raider', 'Pell', 9, 1),
    ],
  },
];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let nextId = 1;
export function createBattle(chapter = 0, seed = 1, difficulty = 'normal', carry = null) {
  const map = MAPS[chapter];
  const diff = { easy: { hp: -3, atk: -1 }, normal: { hp: 0, atk: 0 }, hard: { hp: 4, atk: 1 } }[difficulty] || { hp: 0, atk: 0 };
  const units = map.units.map((u) => {
    const c = CLASSES[u.cls];
    const bonus = u.side === 'enemy' ? diff : { hp: 0, atk: 0 };
    const unit = {
      id: nextId++, side: u.side, cls: u.cls, name: u.name, x: u.x, y: u.y,
      maxHp: c.hp + bonus.hp, hp: c.hp + bonus.hp, atk: c.atk + bonus.atk,
      def: c.def, spd: c.spd, mov: c.mov, min: c.min, max: c.max,
      title: c.title, weapon: c.weapon, glyph: c.glyph, alive: true, acted: false, movedTiles: 0,
    };
    if (carry && u.side === 'player' && carry[u.name] !== undefined) {
      unit.hp = Math.min(unit.maxHp, Math.max(6, carry[u.name] + 8)); // rest between chapters
    }
    return unit;
  });
  const state = {
    chapter, map, difficulty, units, round: 1, queue: [], qi: 0,
    rng: mulberry(seed * 7919 + chapter * 104729 + 13),
    log: [`${map.name}. ${map.objective}`], over: null, kills: 0, losses: 0,
  };
  buildQueue(state);
  return state;
}

function buildQueue(state) {
  state.queue = state.units.filter((u) => u.alive)
    .sort((a, b) => b.spd - a.spd || (a.side === b.side ? a.id - b.id : a.side === 'player' ? -1 : 1))
    .map((u) => u.id);
  state.qi = 0;
  for (const u of state.units) { u.acted = false; u.movedTiles = 0; }
}

export const unitById = (s, id) => s.units.find((u) => u.id === id);
export const activeUnit = (s) => unitById(s, s.queue[s.qi]);
export const terrainAt = (s, x, y) => TERRAIN[s.map.rows[y][x]];
export const unitAt = (s, x, y) => s.units.find((u) => u.alive && u.x === x && u.y === y);
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** Dijkstra over terrain costs; occupied tiles block, allies may be passed. */
export function reachable(state, unit) {
  const key = (x, y) => y * W + x;
  const cost = new Map([[key(unit.x, unit.y), 0]]);
  const prev = new Map();
  const open = [{ x: unit.x, y: unit.y, c: 0 }];
  while (open.length) {
    open.sort((a, b) => a.c - b.c);
    const cur = open.shift();
    if (cur.c > cost.get(key(cur.x, cur.y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = terrainAt(state, x, y);
      if (t.cost >= 99) continue;
      const occ = unitAt(state, x, y);
      if (occ && occ.side !== unit.side) continue;
      const c = cur.c + t.cost;
      if (c > unit.mov) continue;
      if (c < (cost.get(key(x, y)) ?? Infinity)) {
        cost.set(key(x, y), c);
        prev.set(key(x, y), key(cur.x, cur.y));
        open.push({ x, y, c });
      }
    }
  }
  const tiles = [];
  for (const [k, c] of cost) {
    const x = k % W, y = Math.floor(k / W);
    const occ = unitAt(state, x, y);
    if (occ && occ.id !== unit.id) continue; // cannot stop on anyone
    const path = [];
    let kk = k;
    while (kk !== undefined) { path.unshift({ x: kk % W, y: Math.floor(kk / W) }); kk = prev.get(kk); }
    tiles.push({ x, y, cost: c, path });
  }
  return tiles;
}

function auraBonus(state, unit, pos) {
  if (unit.cls === 'captain') return 0;
  const cap = state.units.find((u) => u.alive && u.cls === 'captain' && u.side === unit.side);
  return cap && Math.abs(cap.x - pos.x) + Math.abs(cap.y - pos.y) === 1 ? 1 : 0;
}

export function strikeDamage(state, atk, def, atkPos = atk, defPos = def, movedTiles = atk.movedTiles || 0) {
  let power = atk.atk + auraBonus(state, atk, atkPos);
  if (atk.cls === 'lancer' && movedTiles >= 3) power += 2;               // charge
  if (atk.cls === 'warlord' && atk.hp <= atk.maxHp / 2) power += 2;     // enrage
  const tAtk = terrainAt(state, atkPos.x, atkPos.y);
  const tDef = terrainAt(state, defPos.x, defPos.y);
  if (tAtk.atk) power += tAtk.atk;                                      // high ground
  return Math.max(1, power - def.def - tDef.def);
}

export function hitChance(state, atk, def, defPos = def) {
  return Math.max(35, Math.min(100, 92 - terrainAt(state, defPos.x, defPos.y).evade));
}

export function forecast(state, atk, def, atkPos = atk, movedTiles = atk.movedTiles || 0) {
  const dmg = strikeDamage(state, atk, def, atkPos, def, movedTiles);
  const d = Math.abs(atkPos.x - def.x) + Math.abs(atkPos.y - def.y);
  const canCounter = def.hp > dmg && d >= def.min && d <= def.max && def.cls !== 'cleric';
  return {
    dmg, hit: hitChance(state, atk, def), lethal: dmg >= def.hp,
    counter: canCounter ? Math.max(1, strikeDamage(state, def, atk, def, atkPos, 0) - 2) : 0,
    counterHit: canCounter ? hitChance(state, def, atk, atkPos) : 0,
  };
}

export function targetsFrom(state, unit, pos) {
  return state.units.filter((u) => {
    if (!u.alive) return false;
    const d = Math.abs(u.x - pos.x) + Math.abs(u.y - pos.y);
    if (u.side !== unit.side) return d >= unit.min && d <= unit.max;
    return unit.cls === 'cleric' && u.id !== unit.id && u.hp < u.maxHp && d >= 1 && d <= 2;
  });
}

function hurt(state, unit, amount, events, label) {
  unit.hp -= amount;
  events.push({ type: 'damage', unitId: unit.id, amount, label });
  if (unit.hp <= 0 && unit.alive) {
    unit.hp = 0; unit.alive = false;
    events.push({ type: 'death', unitId: unit.id });
    state.log.push(`${unit.name} (${unit.title}) has fallen.`);
    if (unit.side === 'enemy') state.kills++; else state.losses++;
  }
}

export function checkEnd(state) {
  const mira = state.units.find((u) => u.cls === 'captain');
  const foes = state.units.some((u) => u.alive && u.side === 'enemy');
  const heroes = state.units.some((u) => u.alive && u.side === 'player');
  if (!mira.alive || !heroes) state.over = 'defeat';
  else if (!foes) state.over = state.chapter >= MAPS.length - 1 ? 'victory' : 'chapter';
  return state.over;
}

/** Apply an attack (with counter + mage splash). Returns animation events. */
export function applyAttack(state, atk, def) {
  const events = [];
  const f = forecast(state, atk, def);
  if (state.rng() * 100 < f.hit) {
    const crit = state.rng() < 0.1;
    const dmg = Math.round(f.dmg * (crit ? 1.5 : 1)) + (state.rng() < 0.3 ? 1 : 0);
    state.log.push(`${atk.name} hits ${def.name} for ${dmg}${crit ? ' — CRITICAL!' : ''}.`);
    hurt(state, def, dmg, events, crit ? 'CRIT ' : '');
    if (atk.cls === 'mage' || atk.cls === 'hexer') {
      for (const u of state.units) {
        if (u.alive && u.side === def.side && u.id !== def.id && dist(u, def) === 1) {
          state.log.push(`Cinders splash onto ${u.name} for 2.`);
          hurt(state, u, 2, events, 'splash ');
        }
      }
    }
  } else {
    state.log.push(`${atk.name} misses ${def.name}.`);
    events.push({ type: 'miss', unitId: def.id });
  }
  if (def.alive && atk.alive) {
    const d = dist(atk, def);
    if (d >= def.min && d <= def.max && def.cls !== 'cleric' && state.rng() * 100 < f.counterHit) {
      state.log.push(`${def.name} counters ${atk.name} for ${f.counter}.`);
      hurt(state, atk, f.counter, events, 'counter ');
    }
  }
  checkEnd(state);
  return events;
}

export function applyHeal(state, cleric, ally) {
  const amount = Math.min(ally.maxHp - ally.hp, 11);
  ally.hp += amount;
  state.log.push(`${cleric.name} mends ${ally.name} for ${amount}.`);
  return [{ type: 'heal', unitId: ally.id, amount }];
}

export function applyMove(state, unit, tile) {
  unit.movedTiles = Math.max(0, tile.path.length - 1);
  unit.x = tile.x; unit.y = tile.y;
  return tile.path;
}

/** Finish the active unit: fort healing, then advance the initiative queue. */
export function endActivation(state) {
  const unit = activeUnit(state);
  const events = [];
  if (unit && unit.alive) {
    unit.acted = true;
    const t = terrainAt(state, unit.x, unit.y);
    if (t.heal && unit.hp < unit.maxHp) {
      const amount = Math.min(t.heal, unit.maxHp - unit.hp);
      unit.hp += amount;
      state.log.push(`${unit.name} rests at the fort (+${amount}).`);
      events.push({ type: 'heal', unitId: unit.id, amount });
    }
  }
  checkEnd(state);
  if (state.over) return events;
  do { state.qi++; } while (state.qi < state.queue.length && !unitById(state, state.queue[state.qi]).alive);
  if (state.qi >= state.queue.length) {
    state.round++;
    if (state.round > 40) { state.over = 'defeat'; state.log.push('The banner falls to exhaustion.'); return events; }
    buildQueue(state);
    state.log.push(`— Round ${state.round} —`);
  }
  return events;
}

/** Score every (destination, target) pair; used by enemy AI and the autopilot. */
export function chooseAction(state, unit, aggression = 1) {
  const tiles = reachable(state, unit);
  let best = null;
  const consider = (score, tile, target) => {
    if (!best || score > best.score) best = { score, tile, target };
  };
  for (const tile of tiles) {
    const moved = Math.max(0, tile.path.length - 1);
    const t = terrainAt(state, tile.x, tile.y);
    const ground = t.def * 1.6 + t.evade * 0.05 + (t.atk || 0) * 2 + (t.heal && unit.hp < unit.maxHp - 3 ? 5 : 0);
    const foes = state.units.filter((u) => u.alive && u.side !== unit.side);
    const nearest = Math.min(...foes.map((f) => Math.abs(f.x - tile.x) + Math.abs(f.y - tile.y)));
    // Danger: expected incoming damage if we stand here.
    let danger = 0;
    for (const foe of foes) {
      const d = Math.abs(foe.x - tile.x) + Math.abs(foe.y - tile.y);
      if (d <= foe.mov + foe.max) danger += Math.max(0, foe.atk - unit.def) * 0.35;
    }
    const safety = unit.hp <= 8 ? -danger * 1.4 : -danger * 0.45;
    consider(ground + safety - nearest * 1.15 * aggression + state.rng() * 0.4, tile, null);
    for (const target of targetsFrom(state, unit, tile)) {
      if (target.side === unit.side) { // heal
        consider(ground + safety + (target.maxHp - target.hp) * 1.7 + 4, tile, target);
      } else {
        const f = forecast(state, unit, target, tile, moved);
        let score = ground + safety + f.dmg * (f.hit / 100) * 2.1 - f.counter * 0.8;
        if (f.lethal) score += 26;
        if (target.cls === 'captain') score += 10;
        if (target.cls === 'cleric' || target.cls === 'mage') score += 4;
        consider(score, tile, target);
      }
    }
  }
  return best;
}

/** One full activation by the AI/autopilot. Returns events for animation. */
export function aiActivation(state) {
  const unit = activeUnit(state);
  if (!unit || state.over) return [];
  const choice = chooseAction(state, unit, unit.side === 'enemy' ? 1 : 1.05);
  const events = [];
  if (choice.tile && (choice.tile.x !== unit.x || choice.tile.y !== unit.y)) {
    events.push({ type: 'move', unitId: unit.id, path: applyMove(state, unit, choice.tile) });
  }
  if (choice.target && choice.target.alive) {
    events.push({ type: 'strike', unitId: unit.id, targetId: choice.target.id });
    if (choice.target.side === unit.side) events.push(...applyHeal(state, unit, choice.target));
    else events.push(...applyAttack(state, unit, choice.target));
  }
  events.push(...endActivation(state));
  return events;
}
