'use strict';
/** DOM-free deterministic combat and trading. Construct one Siege per song; simulation events are synchronous. */
const Siege = (() => {
  const { END, BPM, chart, prices, walls, powers, boosts, feedback, cost, cooldown } = Rules;
  class Siege {
    /** `b` is the fractional playhead; `tick` is the last whole beat processed.
     * `emit` sends a semantic event and up to two payloads to the presentation layer.
     * Cell and tier indices start at zero. Castle layers start at one. */
    constructor(emit = () => {}) {
      this.emit = emit;
      this.b = 0;
      this.tick = -1;
      this.hp = 100;
      this.souls = 0;
      this.layer = 1;
      this.wall = walls[0];
      this.remainder = 0;
      this.entered = 0;
      this.panels = 0;
      this.ready = { w: 0, r: 0 };
      this.rage = 0;
      this.road = 0;
      this.warning = 0;
      this.troops = [];
      this.guards = [];
      this.rain = [];
      this.cells = Array(16).fill(null);
      this.order = 0;
      this.maxTier = 0;
      this.owned = new Set();
      this.extra = 0;
      this.encore = false;
      this.next = 0;
      this.perfect = 0;
      this.good = 0;
      this.missed = 0;
      this.outcome = '';
      this.roll();
    }
    get maxWall() {
      return walls[this.layer - 1];
    }
    get value() {
      const bonus = this.owned.has(5) && this.extra % 4 === 3 ? 3 : 0;
      return this.layer + 3 + Number(this.wall <= this.maxWall / 2) + bonus;
    }
    // The HUD previews the exact same modifiers used by strikes and casts.
    get marchBeats() {
      return this.owned.has(2) ? 3 : 4;
    }
    // Empty rows still take their turn. Preview the next actual departure.
    get nextWave() {
      const first = Math.floor(this.tick / 3) + 1;
      for (let turn = first; turn < first + 4 && turn * 3 < END; turn++) {
        const row = turn % 4;
        const units = this.cells.slice(row * 4, row * 4 + 4).filter(Boolean);
        if (units.length) return { row, units, beat: turn * 3 };
      }
      return null;
    }
    get deflectPercent() {
      return (this.owned.has(4) ? 16 : 8) * (this.encore ? 3 : 1);
    }
    get rageBeats() {
      return this.owned.has(6) ? 16 : 12;
    }
    get meteorCount() {
      return this.owned.has(7) ? 5 : 4;
    }
    armyMultiplier(vsGuard) {
      const permanent = this.owned.has(vsGuard ? 1 : 0) ? (vsGuard ? 1.25 : 1.1) : 1;
      return permanent * (this.road > this.b ? 1.15 : 1);
    }
    get unlocked() {
      return this.layer >= 7 ? 2 : this.layer >= 4 ? 1 : 0;
    }
    get accuracy() {
      return Math.round((100 * (this.perfect + this.good)) / Math.max(1, this.next));
    }
    get slow() {
      return !this.outcome && this.warning > this.b && this.warning - this.b <= feedback.slow;
    }
    get deflect() {
      return this.slow && this.warning - this.b <= feedback.open;
    }
    roll() {
      this.shop = Market.offers(this.owned);
      this.sold = new Set();
    }
    canBuy(id) {
      return (
        !this.outcome &&
        this.shop.includes(id) &&
        !this.sold.has(id) &&
        this.souls >= boosts[id][0] &&
        (id !== 3 || this.hp < 100) &&
        (id !== 9 || Math.max(this.ready.w, this.ready.r) > this.b) &&
        (id !== 10 || !this.encore)
      );
    }
    /** Only permanent boosts enter `owned`. Single-use effects have no resale value. */
    buy(id) {
      if (!this.canBuy(id)) return false;
      this.souls -= boosts[id][0];
      this.sold.add(id);
      if (id === 3) this.hp = Math.min(100, this.hp + 20);
      else if (id === 8) this.road = this.b + 16;
      else if (id === 9) {
        for (const key of ['w', 'r']) this.ready[key] = Math.max(this.b, this.ready[key] - 8);
      } else if (id === 10) this.encore = true;
      else this.owned.add(id);
      this.emit('boost', id);
      return true;
    }
    sell(id) {
      if (this.outcome || !this.owned.delete(id)) return false;
      const refund = Math.floor(boosts[id][0] / 2);
      this.souls += refund;
      this.sold.delete(id);
      if (id === 5) this.extra = 0;
      this.emit('sold', id, refund);
      return true;
    }
    hire(type, tier, slot = -1) {
      if (this.outcome || tier > this.unlocked || this.souls < prices[tier]) return false;
      const plan = Market.recruit(this.cells, type, tier, this.order, slot);
      if (!plan) {
        this.emit('full');
        return false;
      }
      const { unit, cells } = plan;
      this.order++;
      this.souls -= prices[tier];
      this.cells = cells;
      this.maxTier = Math.max(this.maxTier, unit.tier + 1);
      this.emit(unit.tier > tier ? 'merge' : 'hire', unit, plan.slot);
      return true;
    }
    /** Merged soldiers retain the total paid for their contributors. */
    refund(i) {
      return Math.floor((this.cells[i]?.paid ?? 0) / 2);
    }
    dismiss(i) {
      const unit = this.cells[i];
      if (!unit || this.outcome) return;
      const amount = this.refund(i);
      this.souls += amount;
      this.cells[i] = null;
      this.emit('dismiss', unit, amount);
    }
    cast(key) {
      // Q is a reaction, not a cooldown ability. Only a live cyan window accepts it.
      if (key === 'q') {
        if (!this.deflect) return false;
        this.emit('deflect', this.warning - this.b);
        this.warning = 0;
        this.panels = 0;
        this.damage((this.maxWall * this.deflectPercent) / 100);
        this.encore = false;
        return true;
      }
      if (this.outcome || !(key in this.ready) || this.ready[key] > this.b) return false;
      if (this.souls < cost[key]) return false;
      this.souls -= cost[key];
      this.ready[key] = this.b + cooldown[key];
      if (key === 'w') {
        this.rage = this.b + this.rageBeats;
        this.emit('rage');
      } else {
        // Launch and landing are separate song-clock events. A pause or a
        // deflection slowdown during flight must also hold back the damage.
        for (let i = 0; i < this.meteorCount; i++) {
          const at = this.b + i;
          this.rain.push({ at, index: i }, { at: at + Rules.meteorFlight, index: i, layer: this.layer });
        }
        this.meteors();
      }
      return true;
    }
    /** A meteor may hit reinforcements after a breach, but cannot damage a new gate. */
    meteors() {
      while (this.rain.length && this.rain[0].at <= this.b && !this.outcome) {
        const { at, index, layer } = this.rain.shift();
        if (layer == null) {
          this.emit('meteorLaunch', index, at);
          continue;
        }
        this.emit('meteorImpact', index, at);
        for (const g of [...this.guards]) this.hitGuard(g, 20);
        if (layer === this.layer) this.damage(this.maxWall * 0.06);
      }
    }
    /** The calibrated input timestamp is in beats. The tolerance is in milliseconds. */
    catchNote(input, window) {
      if (this.outcome || this.next >= chart.length) return;
      const error = (Math.abs(input - chart[this.next]) * 60000) / BPM;
      if (error > window) {
        this.emit('early');
        return;
      }
      this.next++;
      const perfect = error <= 60;
      if (perfect) this.perfect++;
      else this.good++;
      const pay = this.value;
      if (this.owned.has(5)) this.extra++;
      this.souls += pay;
      this.emit('catch', perfect, pay);
    }
    damage(amount) {
      if (this.outcome) return;
      this.wall = Math.max(0, this.wall - Math.round(amount));
      if (this.layer === 10 && this.wall > 0 && this.wall <= this.maxWall / 2 && !this.special) {
        this.special = true;
        this.guard();
        this.guard();
      }
      if (this.wall) return;
      if (this.layer === 10) {
        this.finish('win');
        return;
      }
      this.entered = this.b;
      this.layer++;
      this.wall = this.maxWall;
      this.remainder = 0;
      this.panels = this.layer === 3 ? 3 : this.layer === 8 ? 6 : 0;
      this.special = false;
      if (this.layer === 9) this.guard();
      this.roll();
      this.emit('breach', this.layer);
    }
    guard() {
      const hp = this.layer * 8;
      this.guards.push({
        start: this.b,
        hp,
        max: hp,
        marked: false,
        last: -10,
        hitAt: -10,
        type: 5,
        tier: 0,
        col: this.guards.length,
      });
    }
    hitGuard(g, dmg, warden = false) {
      g.hp -= Math.round(dmg);
      g.marked ||= warden;
      g.hitAt = this.b;
      if (g.hp > 0) return;
      this.guards.splice(this.guards.indexOf(g), 1);
      const healed = g.marked ? Math.min(100 - this.hp, 2) : 0;
      this.hp += healed;
      this.emit('guardDown', g, healed);
    }
    hurt(amount, cause) {
      this.hp = Math.max(0, this.hp - amount);
      this.emit('hurt', amount, cause);
      if (!this.hp) this.finish(cause);
    }
    /** Carry the rounding difference to the next boosted strike on this
     * target. Otherwise +10% on a 4-point hit is lost on every strike. */
    boostedHit(target, power, multiplier) {
      if (multiplier === 1) return power;
      const total = power * multiplier + (target.remainder ?? 0);
      const hit = Math.round(total);
      target.remainder = total - hit;
      return hit;
    }
    strike(t) {
      const vsGuard = this.guards.length > 0;
      const base = [5, 4, 4, 3, 4][t.type];
      let power = base;
      if (!vsGuard && t.type === 0 && this.wall > this.maxWall * 0.5) power += 2;
      if (!vsGuard && t.type === 1 && this.wall <= this.maxWall * 0.3) power *= 2;
      if (vsGuard && t.type === 2) power *= 2;
      const bonus = power > base;
      power *= powers[t.tier];
      if (t.support) power *= 1.25;
      const multiplier = this.armyMultiplier(vsGuard);
      if (!vsGuard && this.layer === 7 && this.b - this.entered < 8) power *= 1.25;
      t.last = this.b;
      if (vsGuard) {
        const targets = t.type === 2 ? [...this.guards] : [this.guards[0]];
        for (const guard of targets) {
          const damage = Math.round(this.boostedHit(guard, power, multiplier));
          this.emit('strike', t, { guard, damage: Math.min(guard.hp, damage), bonus });
          this.hitGuard(guard, damage, t.type === 4);
        }
      } else if (this.panels) {
        this.emit('strike', t, { panel: this.panels });
        this.panels--;
      } else {
        const damage = Math.round(this.boostedHit(this, power, multiplier));
        this.emit('strike', t, { damage: Math.min(this.wall, damage), bonus });
        this.damage(damage);
      }
    }
    beat(n) {
      // Finish between bursts so the player never needs two fast catches during a parry.
      if (feedback.starts.includes(n)) {
        this.warning = n + feedback.warning;
        this.emit('warn');
      }
      if (n >= 24 && (n - 24) % 16 === 0) {
        this.guard();
        if (this.layer === 6 && !this.special) {
          this.guard();
          this.special = true;
        }
      }
      if (!this.special) {
        const age = n - this.entered;
        if ((this.layer === 4 && age >= 4) || (this.layer === 9 && age >= 8)) {
          this.guard();
          this.special = true;
        } else if (this.layer === 5 && age >= 24) {
          this.wall = Math.min(this.maxWall, this.wall + Math.round(0.05 * this.maxWall));
          this.special = true;
          this.emit('repair');
        }
      }
      if (n % 3 === 0) {
        const i = ((n % 12) / 3) * 4,
          row = this.cells.slice(i, i + 4);
        const drummer = row.some((u) => u?.type === 3);
        row.forEach((u, col) => {
          if (!u) return;
          const at = n + this.marchBeats;
          this.troops.push({
            ...u,
            col,
            start: n,
            at,
            last: -100,
            hitAt: -10,
            hits: 0,
            support: drummer && u.type !== 3,
          });
        });
      }
      for (const enemy of this.guards) {
        if (n - enemy.start < 2 || n - enemy.last < 2) continue;
        const target = this.troops.find((t) => n >= t.at && n < t.at + 8 && t.hitAt !== n);
        if (!target) continue;
        enemy.last = n;
        target.hitAt = n;
        target.hits++;
        this.emit('guardStrike', enemy, target);
      }
      this.troops = this.troops.filter((t) => {
        if (n < t.at + 8 && t.hits < 2 + t.tier) return true;
        this.emit('fall', t);
        return false;
      });
      for (const t of this.troops) {
        if (n >= t.at && n - t.last >= (this.rage > n ? 1 : 2)) this.strike(t);
        if (this.outcome) return;
      }
      if (this.warning && this.warning === n) {
        this.warning = 0;
        this.hurt(20, 'feedback');
      }
      while (!this.outcome && this.guards.length && this.guards[0].start + 12 <= n) {
        this.guards.shift();
        this.hurt(15, 'guard');
      }
    }
    /** Replay missed whole beats in order before continuous effects. Never rewind
     * a resolved attack when the browser rounds a media timestamp backwards. */
    advance(to, input = to, window = 150) {
      if (this.outcome) return;
      to = Math.max(this.b, Math.min(END, to));
      while (this.tick + 1 <= to && this.tick + 1 < END) {
        this.b = ++this.tick;
        this.meteors();
        if (!this.outcome) this.beat(this.tick);
        if (this.outcome) return;
      }
      this.b = to;
      this.meteors();
      while (this.next < chart.length && input - chart[this.next] > (window * BPM) / 60000) {
        this.next++;
        this.missed++;
        this.emit('miss');
      }
      if (to >= END) this.finish('timeout');
    }
    finish(reason) {
      if (this.outcome) return;
      this.outcome = reason;
      this.emit('end', reason);
    }
  }

  return Siege;
})();
