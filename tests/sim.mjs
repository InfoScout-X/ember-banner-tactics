// Headless simulation: autopilot both sides, assert every battle terminates.
import { createBattle, aiActivation, reachable, activeUnit, forecast, targetsFrom } from '../game/src/engine.js';

let wins = 0, losses = 0, chapters = 0, totalRounds = 0, battles = 0;
for (let chapter = 0; chapter < 3; chapter++) {
  for (let seed = 1; seed <= 70; seed++) {
    const s = createBattle(chapter, seed, 'normal');
    let steps = 0;
    while (!s.over && steps < 2000) { aiActivation(s); steps++; }
    if (!s.over) throw new Error(`softlock: chapter ${chapter} seed ${seed} round ${s.round}`);
    if (s.round > 41) throw new Error(`runaway rounds: ${s.round}`);
    battles++; totalRounds += s.round;
    if (s.over === 'victory') wins++;
    else if (s.over === 'chapter') chapters++;
    else losses++;
  }
}
// Reachable sanity: captain can move, water/walls never entered.
const s = createBattle(0, 1, 'normal');
const mira = s.units.find((u) => u.name === 'Mira');
const tiles = reachable(s, mira);
if (tiles.length < 8) throw new Error(`too few reachable tiles: ${tiles.length}`);
for (const t of tiles) {
  const ch = s.map.rows[t.y][t.x];
  if (ch === '~' || ch === '#') throw new Error(`reachable includes blocked ${ch}`);
}
// Forecast sanity: lethal detection + archer min range.
const archer = s.units.find((u) => u.name === 'Sera');
const foe = s.units.find((u) => u.side === 'enemy');
foe.hp = 1; foe.x = archer.x + 2; foe.y = archer.y;
if (!forecast(s, archer, foe).lethal) throw new Error('lethal forecast failed');
foe.x = archer.x + 1;
if (targetsFrom(s, archer, archer).includes(foe)) throw new Error('archer min-range violated');
console.log(JSON.stringify({ battles, wins, chaptersWon: chapters, losses, avgRounds: +(totalRounds / battles).toFixed(1) }));
console.log('ALL SIM TESTS PASS');
