'use strict';
/** Composes the set, actors, rhythm lane and transient effects. Never advances combat. */
const Stage = (() => {
  const $ = (id) => document.getElementById(id);
  const {
    world,
    ui,
    cyan,
    gold,
    red,
    violet,
    tau,
    clamp,
    heavyPart,
    sprite,
    glow,
    line,
    ring,
    text,
    motes,
    guardX,
    troopX,
  } = CanvasKit;
  const { BPM, chart } = Rules;
  const { gate, flywheel } = Scenery;
  const { perform, orb, incoming, drawUnit, formation } = Actors;
  class Stage {
    constructor() {
      this.effects = [];
      this.dust = [];
      this.force = 0;
      this.time = 0;
      this.meteorHit = -100;
    }
    effect(kind, life, props = {}) {
      this.effects.push({ kind, birth: this.time, life, ...props });
    }
    shake(strength) {
      this.force = Math.max(strength, this.force);
    }
    burst(x, y, col, n) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * tau,
          v = 40 + Math.random() * 200;
        this.dust.push({
          x,
          y,
          col,
          dx: Math.cos(a) * v,
          dy: Math.sin(a) * v - 100,
          birth: this.time,
          life: 0.3 + Math.random() * 0.56,
        });
      }
    }
    lights(b, active, low) {
      const pulse = low ? 0 : 0.5 + 0.5 * Math.cos(b * tau);
      const heavy = active && heavyPart(b);
      const beam = heavy ? (b >= 256 ? '#a445ff' : '#fb3928') : '#6eb9ff';
      const c = world;
      c.save();
      c.globalCompositeOperation = 'screen';
      for (const [x, y, dir] of [
        [943, 23, 1],
        [375, 58, -1],
        [462, 48, -1],
      ]) {
        const end = x + dir * (137 + (low ? 0 : 123 * Math.sin(b * 0.28 + x)));
        c.beginPath();
        c.moveTo(x - 8, y);
        c.lineTo(x + 8, y);
        c.lineTo(end + 126, 582);
        c.lineTo(end - 126, 582);
        c.closePath();
        const g = c.createLinearGradient(x, y, end, 550);
        g.addColorStop(0, x === 375 ? '#ffb860' : beam);
        g.addColorStop(1, 'transparent');
        c.globalAlpha = (heavy ? 0.49 : 0.21) + pulse * 0.12;
        c.fillStyle = g;
        c.fill();
      }
      c.restore();
      glow(c, 1134, 500, 122, violet, 0.25 + pulse * 0.22);
      glow(c, 113, 389, 57, '#ff9443', 0.25 + 0.08 * Math.sin(10 * b));
      for (const [x, y, z] of motes) {
        const u = x + 19 * Math.sin(b * z + y),
          v = (y + 756 - ((b * (5 + 14 * z)) % 756)) % 756;
        c.globalAlpha = 0.26 + 0.44 * Math.abs(Math.cos(x + b));
        c.fillStyle = z > 0.6 ? gold : cyan;
        c.fillRect(u, v, 1 + z * 2, 1 + z * 2);
      }
      c.globalAlpha = 1;
    }
    actors(g, b, home) {
      const c = world;
      perform(this, g, b, home);
      if (home) {
        for (let i = 0; i < 7; i++)
          drawUnit(
            { tier: 0, type: [0, 3, 1, 4, 2, 5, 5][i], col: i, last: -10 },
            464 + i * 76 + (i >= 5 ? 40 : 0),
            591,
            b,
            false,
            0,
            88,
          );
        return;
      }
      if (g.rage > b) {
        glow(c, 692, 567, 237, '#ff5737', 0.37);
        ring(c, 235, 388, 92 + 27 * (b % 1), `rgba(255,163,82,${1 - (b % 1)})`, 3);
      }
      formation(g, b, this);
      g.guards.forEach((guard, i) => {
        const x = guardX(guard, b);
        const y = 596 - i * 21;
        guard.y = y;
        guard.height = this.close ? 106 : 91;
        drawUnit(guard, x, y, b, true, 0, guard.height);
      });
      if (g.panels)
        for (let i = 0; i < g.panels; i++) {
          c.fillStyle = '#baeaff74';
          c.fillRect(1076 - i * 8, 428, 5, 145);
        }
      const progress = 1 - g.wall / g.maxWall;
      for (let i = 0; i < progress * 12 - 1; i++) {
        const x = i % 2 ? 1080 : 1183,
          y = 421 + i * 13,
          d = i % 2 ? -1 : 1;
        line(c, x, y, x + d * 17, y - 4, '#1c1028', 3);
        line(c, x + d * 17, y - 4, x + d * 27, y + 6, '#1c1028');
      }
      if (g.warning) incoming(g, b);
    }
    runners(g, input) {
      const c = ui,
        x = 388,
        y = 314;
      for (let i = g.next; i < chart.length && chart[i] - input <= 2; i++) {
        const p = clamp(1 - (chart[i] - input) / 2);
        const rx = 1135 - (1135 - x) * p,
          ry = 473 - 132 * p * p;
        const bob = 6 * Math.sin(p * 8 * Math.PI);
        glow(c, rx, ry - 34, 52, cyan, 0.34);
        for (let j = 0; j < 3; j++)
          line(c, rx + 18, ry - 28 - j * 8, rx + 38 + 19 * j, ry - 28 - j * 8, '#95ffff7f', 2);
        sprite(c, 'runner', rx, ry + bob, 71, 87, 0.05 * Math.sin(8 * Math.PI * p));
      }
      const left = chart[g.next] - input;
      if (!Number.isFinite(left)) return;
      const on = Math.abs(left) < 0.23;
      c.save();
      c.shadowColor = '#43fff6';
      c.shadowBlur = (on ? 18 : 8) * (c.canvas.width / 1344);
      ring(c, x, y, 44, on ? '#ffffff' : '#93f6f3', on ? 5 : 2.5);
      if (left >= 0 && left <= 2) ring(c, x, y, 44 + left * 29, '#b4ffffbe', 2);
      ring(c, x, y, 50, '#ddffff', 3, clamp(1 - left / 2) * tau);
      c.restore();
      text(c, 'E', 319, 325, cyan, 36);
      text(c, '+' + g.value, 388, 394, cyan, 26);
    }
    drawFX() {
      const c = world;
      this.effects = this.effects.filter((f) => this.time - f.birth < f.life);
      for (const f of this.effects) {
        const p = clamp((this.time - f.birth) / f.life);
        if (f.kind === 'label') {
          ui.globalAlpha = clamp((1 - p) * 3);
          text(ui, f.label, f.x, f.y - 44 * p, f.color, f.size);
          ui.globalAlpha = 1;
        } else if (f.kind === 'fall') {
          drawUnit(f.unit, f.x, f.y, this.time * 1.5, false, p, f.height);
        } else if (f.kind === 'return') {
          const x = f.x + (1116 - f.x) * p,
            y = f.y + (189 - f.y) * p - 84 * Math.sin(p * Math.PI);
          orb(x, y, cyan);
        } else if (f.kind === 'boost') {
          const x = f.t ? troopX(f.t, this.time * 1.5) : f.x;
          c.save();
          c.globalAlpha = 1 - p;
          ring(c, x, f.y, 22 + 77 * p, f.color, 5 * (1 - p));
          c.restore();
          glow(c, x, f.y, 96, f.color, 0.66 * (1 - p));
        } else if (f.kind === 'strike') {
          Troops.strike(f, p, this.low);
        } else if (f.kind === 'heal') {
          Troops.heal(f, p, this.low);
        } else if (f.kind === 'damage') {
          c.globalAlpha = clamp((1 - p) * 4);
          text(c, f.panel ? `−${f.amount} ◇` : `−${f.amount}`, f.x,
            f.y - (this.low ? 0 : 26 * p), f.color, 26);
          c.globalAlpha = 1;
        } else if (f.kind === 'attack') {
          const x = f.x + (f.tx - f.x) * p,
            y = f.y + (f.ty - f.y) * p - 24 * Math.sin(p * Math.PI);
          line(c, x, y, x + (f.x - f.tx) * 0.15, y + (f.y - f.ty) * 0.15, f.color, 3);
          glow(c, x, y, 17, f.color, 0.86);
        } else if (f.kind === 'meteor') {
          Meteors.fly(c, f.index, p);
        } else if (f.kind === 'explosion') {
          Meteors.explode(c, f, p);
        } else if (f.kind === 'soul') {
          // The wallet sits beside Kourosh's health in screen space.
          const zoom = this.close ? 1.12 : 1;
          const walletX = 672 + (375 - 672) / zoom;
          const walletY = 529 + (50 - 529) / zoom;
          const x = 388 + (walletX - 388) * p + 54 * Math.sin(Math.PI * p),
            y = 314 + (walletY - 314) * p;
          glow(ui, x, y, 33, cyan, 0.95);
          ring(ui, x, y, 7, cyan, 4);
        } else if (f.kind === 'shock') {
          ring(c, f.x, f.y, 35 + p * 162, `rgba(255,211,138,${0.7 * (1 - p)})`, 5);
        }
      }
      this.dust = this.dust.filter((a) => this.time - a.birth < a.life);
      for (const a of this.dust) {
        const t = this.time - a.birth;
        c.globalAlpha = 1 - t / a.life;
        c.fillStyle = a.col;
        c.fillRect(a.x + t * a.dx, a.y + t * a.dy + 260 * t * t, 3, 4);
      }
      c.globalAlpha = 1;
    }
    draw(g, home, input, low) {
      const b = home ? performance.now() * 0.00138 : g.b + (this.outro || 0);
      this.time = (b * 60) / BPM;
      CanvasKit.prepareFrame();
      const shake = low ? 0 : this.force;
      this.force *= 0.76;
      // Keep the timing ring and buttons stationary. Only the scenery recoils.
      const kick = low ? '' : Meteors.recoil(this.time - this.meteorHit);
      $('camera').style.transform =
        `${kick} translate(${(Math.random() - 0.5) * shake}px,${(Math.random() - 0.5) * shake}px) scale(1.012)`;
      $('city').style.transform =
        `translateZ(-18cqw) translateX(${low ? 0 : Math.sin(0.17 * b) * 0.75}cqw) scale(1.23)`;
      City.draw(this.time, low);
      flywheel(348, 693, 54, low ? 0 : b * 0.11);
      flywheel(991, 693, 54, low ? 0 : -b * 0.11);
      if (!home) gate(g, b, low);
      this.actors(g, b, home);
      this.lights(b, !home, low);
      if (!home) {
        if (!g.outcome) this.runners(g, input);
        this.drawFX();
        // Keep the badges legible above overlapping projectile trails.
        for (const t of g.troops) Troops.badge(t, b, Actors.rankColor[t.tier], low);
        for (const guard of g.guards) {
          // Enemy health travels at boot level, clear of the ally badges.
          const x = guardX(guard, b), y = guard.y + 7;
          world.fillStyle = '#190b1c';
          world.fillRect(x - 23, y - 3, 46, 6);
          world.fillStyle = red;
          world.fillRect(x - 22, y - 2, (44 * guard.hp) / guard.max, 4);
          if (guard.marked) Troops.mark(x + 33, y);
        }
      }
    }
  }

  return Stage;
})();
