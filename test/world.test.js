// Verifica la logica compilata: eseguire prima npm run build.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUN, SQUAD } from '../dist/js/config.js';
import { World, formation } from '../dist/js/world.js';

const run = (world, seconds, dt = 1 / 60) => { for (let t = 0; t < seconds; t += dt) world.update(dt); };

test('la formazione è centrata e non supera il massimo disegnato', () => {
  assert.deepEqual(formation(0), []);
  for (const n of [1, 2, 5, 8, 30]) {
    const f = formation(n);
    assert.equal(f.length, n);
    assert.ok(Math.abs(Math.min(...f.map((o) => o.x)) + Math.max(...f.map((o) => o.x))) < 1e-9);
  }
  assert.equal(formation(500).length, SQUAD.maxDrawn);
});

test('il plotone raggiunge i marciapiedi ma non esce dalla scena', () => {
  for (const n of [1, 8, 30]) {
    const w = new World(n);
    w.moveBy(99);
    run(w, 2);
    const right = Math.max(...w.soldiers.map((s) => w.x + s.x));
    assert.ok(Math.abs(right - SQUAD.limitX) < 0.01, `${n} omini: ${right}`);
  }
});

test('se il plotone si allarga al bordo, rientra', () => {
  const w = new World(1);
  w.moveBy(99);
  w.setCount(30);
  run(w, 2);
  assert.ok(Math.max(...w.soldiers.map((s) => w.x + s.x)) <= SQUAD.limitX + 0.01);
});

test('la cadenza non dipende dai fotogrammi al secondo', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 20]) {
    const w = new World(1);
    let shots = 0;
    for (let i = 0; i < 10 / dt; i++) {
      const before = new Set(w.bullets);
      w.update(dt);
      shots += w.bullets.filter((b) => !before.has(b)).length;
    }
    assert.ok(Math.abs(shots - 10 * GUN.shotsPerSecond) <= 1, `dt ${dt}: ${shots}`);
  }
});

test('i colpi spariscono a fine gittata', () => {
  const w = new World(30);
  run(w, 20);
  assert.ok(w.bullets.every((b) => b.z < GUN.range));
  assert.ok(w.bullets.length < 200);
});
