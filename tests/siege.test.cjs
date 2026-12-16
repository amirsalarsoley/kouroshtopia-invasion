const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const source = ['rules', 'market', 'siege']
  .map((file) => readFileSync(require.resolve(`../Game/src/core/${file}.js`), 'utf8'))
  .join('\n');
const { Siege, chart, prices, END, meteorFlight } = runInNewContext(`${source}\n;({Siege,...Rules})`);

test('R hits only at landing, once per meteor, including across skipped frames', () => {
  const events = [];
  const g = new Siege((name) => {
    if (name.startsWith('meteor')) events.push(name);
  });
  g.advance(0.25);
  g.souls = 96;
  g.guard();
  assert.ok(g.cast('r'));
  g.advance(0.25 + meteorFlight - 0.001);
  assert.deepEqual(events, ['meteorLaunch']);
  assert.equal(g.wall, g.maxWall);
  assert.equal(g.guards.length, 1);
  g.advance(0.25 + meteorFlight);
  assert.equal(g.guards.length, 0);
  assert.equal(g.wall, g.maxWall - 5);
  g.advance(6);
  assert.deepEqual(events, Array(4).fill(['meteorLaunch', 'meteorImpact']).flat());
  assert.equal(g.wall, g.maxWall - 20);
});

test('Red Comet lands a fifth hit on reinforcements but spares the next gate', () => {
  const g = new Siege();
  g.owned.add(7);
  g.souls = 96;
  g.cast('r');
  g.damage(g.wall);
  g.advance(4);
  g.guard();
  g.advance(5);
  assert.equal(g.guards.length, 0);
  assert.equal(g.layer, 2);
  assert.equal(g.wall, g.maxWall);
});

test('Q never attacks outside the cyan window and can only deflect once', () => {
  const g = new Siege();
  assert.equal(g.cast('q'), false);
  assert.equal(g.wall, g.maxWall);
  g.advance(48);
  assert.equal(g.cast('q'), false);
  g.advance(52.6);
  assert.ok(g.slow);
  assert.equal(g.cast('q'), false);
  const hp = g.hp;
  g.advance(53.2);
  assert.ok(g.cast('q'));
  assert.equal(g.slow, false);
  assert.equal(g.cast('q'), false);
  g.advance(54);
  assert.equal(g.hp, hp);
  assert.equal(g.wall, g.maxWall - Math.round(0.08 * g.maxWall));
  g.advance(60);
  assert.equal(g.cast('q'), false);
});

test('Encore survives a missed deflection and amplifies Echo Shield exactly once', () => {
  const g = new Siege();
  g.shop = [4, 10];
  g.souls = 60;
  assert.ok(g.buy(4));
  assert.ok(g.buy(10));
  g.advance(54);
  assert.equal(g.cast('q'), false);
  assert.equal(g.wall, g.maxWall);
  g.advance(101.5);
  assert.ok(g.cast('q'));
  assert.equal(g.wall, g.maxWall - Math.round(0.48 * g.maxWall));
  const wall = g.wall;
  g.hp = 100;
  g.advance(149.5);
  assert.ok(g.cast('q'));
  assert.equal(g.wall, wall - Math.round(0.16 * g.maxWall));
});

test('missed feedback lands once, including when a frame skips the window', () => {
  const g = new Siege();
  g.advance(52);
  const hp = g.hp;
  g.advance(56);
  assert.equal(g.hp, hp - 20);
  assert.equal(g.warning, 0);
  assert.equal(g.slow, false);
});

test('persistent boosts sell once across breaches; consumed healing cannot be sold', () => {
  const g = new Siege();
  g.shop = [0, 3, 4, 7];
  g.souls = 100;
  assert.equal(g.buy(3), false);
  g.hurt(20, 'guard');
  assert.ok(g.buy(3));
  assert.equal(g.sell(3), false);
  assert.ok(g.buy(0));
  assert.equal(g.buy(0), false);
  g.damage(g.wall);
  assert.ok(g.sell(0));
  assert.equal(g.sell(0), false);
  assert.equal(g.souls, 36);
});

test('small army bonuses accumulate on the target and stop on sale or expiry', () => {
  const g = new Siege();
  g.shop = [0, 8];
  g.souls = 100;
  const recruit = { type: 4, tier: 0 };
  g.buy(0);
  for (let i = 0; i < 5; i++) g.strike(recruit);
  assert.equal(g.maxWall - g.wall, 22);
  g.sell(0);
  g.strike(recruit);
  assert.equal(g.maxWall - g.wall, 26);
  g.buy(8);
  g.strike(recruit);
  assert.equal(g.maxWall - g.wall, 31);
  g.advance(16);
  g.strike(recruit);
  assert.equal(g.maxWall - g.wall, 35);
});

test('Glass Pick previews the bonus, pays it on catch four and resets after sale', () => {
  const g = new Siege();
  g.shop = [5];
  g.souls = 52;
  g.buy(5);
  for (const beat of chart.slice(0, 3)) g.catchNote(beat, 150);
  assert.equal(g.value, 7);
  assert.equal(g.souls, 12);
  g.catchNote(chart[3], 150);
  assert.equal(g.souls, 19);
  assert.equal(g.value, 4);
  for (const beat of chart.slice(4, 7)) g.catchNote(beat, 150);
  g.sell(5);
  assert.equal(g.value, 4);
});

test('ability previews agree with the next cast and Soundcheck only reduces remaining cooldowns', () => {
  const g = new Siege();
  g.shop = [6, 7, 9];
  g.souls = 400;
  assert.equal(g.buy(9), false);
  g.buy(6);
  g.buy(7);
  g.cast('w');
  assert.equal(g.rage, 16);
  assert.equal(g.rageBeats, 16);
  g.advance(30);
  g.cast('r');
  assert.equal(g.rain.filter((e) => e.layer).length, g.meteorCount);
  g.buy(9);
  assert.equal(g.ready.w - g.b, 0);
  assert.equal(g.ready.r - g.b, 56);
});

test('selling a merged soldier refunds half the total invested only once', () => {
  const g = new Siege();
  g.souls = 36;
  for (let i = 0; i < 3; i++) g.hire(0, 0);
  assert.equal(g.cells[0].tier, 1);
  assert.equal(g.refund(0), 18);
  g.dismiss(0);
  g.dismiss(0);
  assert.equal(g.souls, 18);
  assert.equal(g.cells[0], null);
});

test('the next wave skips empty rows and predicts the actual supported march', () => {
  const g = new Siege();
  g.advance(1);
  g.souls = 48;
  g.hire(1, 0, 0);
  g.hire(3, 0, 8);
  g.hire(2, 0, 10);
  const wave = g.nextWave;
  assert.equal(wave.row, 2);
  assert.equal(wave.beat, 6);
  g.advance(wave.beat);
  assert.deepEqual(g.troops.map((t) => t.type), wave.units.map((u) => u.type));
  assert.equal(g.troops[0].support, false);
  assert.equal(g.troops[1].support, true);
  assert.equal(g.nextWave.beat, 12);
  g.dismiss(0);
  assert.equal(g.nextWave.beat, 18);
});

test('strike feedback reports each actual hit and capped healing on a marked kill', () => {
  const hits = [], healing = [];
  const g = new Siege((name, unit, result) => {
    if (name === 'strike') hits.push(result);
    if (name === 'guardDown') healing.push(result);
  });
  g.hp = 99;
  g.guard();
  g.guard();
  g.strike({ type: 4, tier: 0 });
  assert.equal(g.guards[0].marked, true);
  assert.equal(g.hp, 99);
  g.strike({ type: 2, tier: 0 });
  assert.deepEqual(hits.map((h) => h.damage), [4, 4, 8]);
  assert.notEqual(hits[1].guard, hits[2].guard);
  assert.deepEqual(healing, [1, 0]);
  assert.equal(g.hp, 100);
  g.panels = 1;
  g.wall = 6;
  g.strike({ type: 1, tier: 0 });
  assert.equal(hits[3].panel, 1);
  assert.equal(hits[3].damage, undefined);
  g.strike({ type: 1, tier: 0 });
  assert.equal(hits[4].bonus, true);
  assert.equal(hits[4].damage, 6);
  assert.equal(g.layer, 2);
});

test('guards strike temporary troops, not their barracks', () => {
  const events = [];
  const g = new Siege((e) => events.push(e));
  g.souls = 12;
  g.hire(0, 0);
  g.guard();
  g.advance(12);
  assert.ok(events.includes('guardStrike'));
  assert.ok(events.includes('fall'));
  assert.equal(g.cells[0].type, 0);
  assert.equal(g.troops[0].start, 12);
});

test('a focused build can capture the castle and promote a tier V recruit in time', () => {
  const g = new Siege();
  for (let b = 0; b < END && !g.outcome; b++) {
    g.advance(b);
    if (chart.includes(b)) g.catchNote(b, 150);
    if (g.warning - b === 1) {
      g.advance(b + 0.3);
      g.cast('q');
    }
    if (g.souls >= prices[g.unlocked]) g.hire(0, g.unlocked);
  }
  assert.equal(g.outcome, 'win');
  assert.equal(g.layer, 10);
  assert.equal(g.maxTier, 5);
  assert.ok(g.hp > 0 && g.b < END);
});
