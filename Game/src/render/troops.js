'use strict';
/** One set of role emblems for recruitment, the barracks and the battlefield. */
const Troops = (() => {
  const { world: c, clamp, ring, glow, text, line, tau, troopX } = CanvasKit;
  const colors = ['#ffbe61', '#ff8076', '#8ed5ff', '#e3a0ff', '#7dffb2'];
  const paths = [
    'M3 21V5h4v4h3V5h4v4h3V5h4v16h-6v-5a3 3 0 0 0-6 0v5Z',
    'M14 2 4 14h7l-1 8 10-13h-7Z',
    'M3 3h4l12 15m-4 1 5-5m-2 3 3 4M21 3h-4L5 18m4 1-5-5m2 3-3 4',
    'M4 13 12 5l8 8M4 21l8-8 8 8',
    'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  ];
  const shapes = paths.map((d) => new Path2D(d));
  function icon(type) {
    return `<svg class="roleIcon" aria-hidden="true" style="color:${colors[type]}" viewBox="-1 -1 26 26"><path d="${paths[type]}"/></svg>`;
  }
  function glyph(type, x, y, size, color = colors[type]) {
    c.save();
    c.translate(x - size / 2, y - size / 2);
    c.scale(size / 24, size / 24);
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = color;
    c.lineWidth = 2.6;
    c.stroke(shapes[type]);
    c.restore();
  }

  function badge(t, b, rank, low) {
    const x = troopX(t, b), y = t.y - t.height - 15;
    const color = colors[t.type];
    const active = b - t.last < .64 && t.special;
    c.save();
    if (active && !low) glow(c, x, y, 42, color, .7);
    c.fillStyle = '#130e1cf5';
    c.strokeStyle = active ? color : rank;
    c.lineWidth = active ? 2.7 : 1.55;
    c.beginPath();
    c.roundRect(x - 23, y - 12, 46, 24, 6);
    c.fill();
    c.stroke();
    glyph(t.type, x - 10, y, 21);
    text(c, Rules.tiers[t.tier], x + 10, y + 6, rank, 17);
    if (t.tier === 4) text(c, '♛', x, y - 12, rank, 22);
    if (t.support) {
      glyph(3, x + 30, y, 17, '#27102d');
      glyph(3, x + 30, y - 1, 15);
    }
    const age = b - t.at;
    if (t.support && age >= 0 && age < 1.35) {
      c.globalAlpha = clamp((1.35 - age) * 3);
      text(c, '+25%', x, y - 20 - (low ? 0 : age * 12), colors[3], 20);
    } else if (active && t.type <= 2) {
      text(c, t.type === 0 ? '+40%' : '×2', x, y - 18, color, 20);
    }
    c.restore();
  }

  function mark(x, y) {
    c.fillStyle = '#10241e';
    c.beginPath();
    c.arc(x, y, 11, 0, tau);
    c.fill();
    glyph(4, x, y, 20);
  }

  // Each stroke is a short section of a parabola. Separate the five arcs
  // vertically so simultaneous hits can be traced back to their sources.
  function strike(f, p, low) {
    const { x, y, tx, ty, type, special } = f;
    const color = colors[type];
    const dx = tx - x, dy = ty - y;
    const angle = Math.atan2(dy, dx);
    const dir = dx < 0 ? -1 : 1;
    const lift = Math.min(1, Math.abs(dx) / 180) * [10, 38, 76, 23, 56][type];
    const progress = clamp(p * 1.9);
    const fade = clamp((1 - p) * 2.15);
    c.save();
    c.globalAlpha = fade;
    c.lineCap = 'round';
    if (low) {
      line(c, x, y, tx, ty, color, 1.6);
      glyph(type, tx, ty, 22);
      c.restore();
      return;
    }
    const u = x + dx * progress;
    const v = y + dy * progress - 4 * lift * progress * (1 - progress);
    if (progress < 1) {
      const a = Math.max(0, progress - .38);
      const h = y + dy * a - 4 * lift * a * (1 - a);
      c.beginPath();
      c.moveTo(x + dx * a, h);
      c.quadraticCurveTo(x + dx * (a + progress) / 2,
        h + (progress - a) * (dy + 4 * lift * (2 * a - 1)) / 2, u, v);
      c.lineWidth = special ? 7 : 4;
      c.strokeStyle = color + 'ac';
      c.stroke();
      c.lineWidth = 1.6;
      c.strokeStyle = '#fff3da';
      c.stroke();
    }
    glow(c, u, v, special ? 40 : 24, color, .78 * fade);
    c.translate(u, v);
    c.rotate(angle);
    const r = 8 + (1 - fade) * 24;
    if (type === 0) {
      // Piston: a blunt rush, then a starburst of masonry sparks.
      for (let i = 0; i < 8; i++) {
        c.rotate(tau / 8);
        line(c, r * .3, 0, r * (i % 2 ? 1 : 1.42), 0, color, 3);
      }
    } else if (type === 1) {
      // Bell: widening fronts of sound.
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(-16 - i * 4, 0, r + 7 * i, -1.14, 1.14);
        c.strokeStyle = color;
        c.lineWidth = 2.6;
        c.stroke();
      }
    } else if (type === 2) {
      for (let i = -1; i <= 1; i++)
        line(c, i * 8 - r * .6, r, i * 8 + r * .6, -r, color, 3);
    } else if (type === 3) {
      ring(c, 0, 0, r, color, 2.5);
      ring(c, 0, 0, r * .55, color, 1.5);
    } else {
      c.rotate(-angle);
      glyph(4, 0, 0, 22);
      for (let i = 0; i < 3; i++)
        c.fillRect(-dir * (i + 1) * 9, Math.sin(p * 12 + i) * 9, 3, 3);
    }
    c.restore();
  }

  function heal(f, p, low) {
    const x = f.x + (232 - f.x) * p;
    const y = f.y + (361 - f.y) * p - 105 * Math.sin(p * Math.PI);
    if (!low) {
      glow(c, x, y, 32, colors[4], .65);
      mark(x, y);
    }
    if (f.amount) text(c, `+${f.amount} HP`, 228, low ? 225 : 247 - 35 * p, colors[4], 27);
  }
  return { colors, icon, badge, mark, strike, heal };
})();
