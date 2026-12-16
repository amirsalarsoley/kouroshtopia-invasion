'use strict';
/** Life behind the siege. The sky, stacks and bridges share one parallax plane.
 * Coordinates are in the original painting; time is in song seconds. */
const City = (() => {
  const { world, tau, clamp, glow, line } = CanvasKit;
  const c = document.getElementById('atmosphere').getContext('2d');
  const skyline = document.getElementById('skyline');
  const vapor = new Image();
  vapor.src = 'art/vapor.webp';
  c.scale(c.canvas.width / 1344, c.canvas.height / 756);
  const { sin, cos } = Math;
  const wrap = (x) => x - Math.floor(x);

  // Four different turbulent shapes, with charcoal and moonlit versions.
  function cloud(ctx, index, pale, x, y, width, height, angle, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = clamp(opacity);
    ctx.drawImage(vapor, (index % 4) * 192, pale ? 192 : 0, 192, 192,
      -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  function plume(t, x, y, spread, rise, life, size, opacity) {
    // Start vertically at the flue, bend downwind, expand and dissipate.
    for (let i = 0; i < 27; i++) {
      const age = wrap(t / life + i / 27);
      const wind = sin(t * 1.35 - age * 6 + x);
      const curl = sin(i * 4.2 + age * 7);
      const u = x + spread * age ** 1.46 + (wind * 6 + curl * 7) * age;
      const v = y - rise * age ** .83 + (wind * 10 + 7 * curl) * age;
      const r = size * (.2 + age * (1.1 + .2 * cos(i * 2.8)));
      const strength = opacity * clamp(age * 52) * (1 - age) ** 1.25;
      cloud(c, i, false, u, v, r * 1.24, r, .35 * curl - .25, strength);
      if (i % 3 === 0)
        cloud(c, i + 1, true, u, v - r * .22, r, r * .64, -.4, strength * .22);
    }
  }

  function mist(ctx, t, x, y, span, height, speed, opacity) {
    for (let i = 0; i < 9; i++) {
      const p = wrap(t * speed / span + i / 9);
      const drift = sin(.52 * t + i * 4);
      cloud(ctx, i, true, x + span * p, y + height * .19 * drift,
        span * (.42 + .14 * sin(i * 7)), height * (1 + .24 * cos(i * 2)),
        .055 * drift, opacity * sin(Math.PI * p) * (.82 + .18 * cos(t + i)));
    }
  }

  // Refract strips of the painted reflections. Clip against the underside
  // of the arch so neither the masonry nor its lamps swim with the water.
  const arch = new Path2D('M466 551 C555 469 832 469 937 551 Z');
  function river(t) {
    c.save();
    c.clip(arch);
    for (let y = 487; y < 551; y += 2) {
      const dx = 4 * sin(y * .32 + t * 1.6) + 2 * cos(y * 2.7 - t * 2.1);
      c.drawImage(skyline, 457 + dx, y + sin(.54 * y + t), 491, 2, 457, y, 491, 2.2);
    }
    const g = c.createLinearGradient(0, 487, 0, 550);
    g.addColorStop(0, '#171937b8');
    g.addColorStop(.48, '#30588555');
    g.addColorStop(1, '#182a4588');
    c.fillStyle = g;
    c.fillRect(457, 487, 490, 70);
    // Broken vertical trails of moonlight and the windows across the water.
    for (const [x, tint] of [[588, '#ffbd73'], [684, '#babaff'], [748, '#83eaff'], [805, '#ffbb73']]) {
      glow(c, x, 522, 42, tint, .17);
      for (let i = 0; i < 30; i++) {
        const phase = x + i * 14.2 + t * 2.4;
        const y = 489 + 2 * i + sin(phase);
        const u = x + 11 * sin(phase * .51) + 5 * cos(y + t);
        c.globalAlpha = (.22 + .16 * sin(phase)) * (1 - i / 37);
        c.fillStyle = tint;
        c.fillRect(u - 5, y, 11 + 9 * sin(phase * .81), .85);
      }
    }
    for (let i = 0; i < 78; i++) {
      const p = wrap(i * .618 + t * (.024 + .007 * sin(i)));
      const u = 460 + 490 * p;
      const y = 489 + (i * 31.3) % 62 + sin(i * 3 + t * 1.1);
      c.globalAlpha = .12 + .11 * sin(t * 1.54 + i);
      line(c, u, y, u + 16 + 12 * cos(i), y - .55, i % 3 ? '#acdbff' : '#0c1b3c', 1);
    }
    c.restore();
  }

  // A second glimpse of the current beneath the foreground drawbridge.
  const channel = new Path2D('M389 756 Q429 711 510 692 Q665 662 838 693 Q924 716 954 756 Z');
  function channelWater(t) {
    world.save();
    world.clip(channel);
    world.fillStyle = '#26395866';
    world.fillRect(380, 670, 580, 86);
    for (let i = 0; i < 44; i++) {
      const u = 320 + wrap(i * .387 + t * (.031 + .009 * sin(i))) * 640;
      const y = 676 + (i * 31.3) % 80 + 2 * sin(i + t);
      world.globalAlpha = .15 + .13 * cos(2 * t + i);
      line(world, u, y, u + 23 + 18 * cos(i), y - .85, i % 4 ? '#99c3e1' : '#e6cda5', 1.4);
    }
    world.restore();
  }

  function flock(t) {
    // A small flock scatters past the clock tower every half minute.
    const pass = t % 32;
    if (pass > 12) return;
    c.save();
    c.globalAlpha = .7 * clamp(Math.min(pass, 12 - pass) / 2);
    c.strokeStyle = '#201c33';
    c.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
      const x = 806 - 36 * pass + sin(i * 4) * 26 + i * 5;
      const y = 235 - 10 * pass + 12 * sin(i * 1.9) + 5 * cos(pass * 1.8 + i);
      const wing = 3.6 * sin(pass * (12 + i * .7) + 4 * i);
      c.beginPath();
      c.moveTo(x - 5, y - wing);
      c.quadraticCurveTo(x - 2, y - 2, x, y + 1);
      c.quadraticCurveTo(x + 2, y - 1, x + 5, y - wing);
      c.stroke();
    }
    c.restore();
  }

  // Tiny silhouettes in profile. A planted foot trails the body while the
  // opposite knee lifts. Scarves, bags, hats and lamps break up the crowd.
  function civilian(x, y, scale, phase, kind, alpha, far) {
    const stride = sin(phase);
    const lift = Math.abs(stride);
    const ink = far ? '#33304c' : '#1a182a';
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.scale(scale, scale);
    c.fillStyle = '#1b142b66';
    c.beginPath();
    c.ellipse(0, .2, 7, 1.1, 0, 0, tau);
    c.fill();
    c.translate(0, -1.4 * lift);
    c.lineCap = 'round';
    for (const side of [-1, 1]) {
      const swing = side * stride;
      const up = Math.max(0, side * cos(phase));
      const kneeX = swing * 3 - 1.3 - up * 3;
      const kneeY = -5 - 2.2 * up;
      const foot = swing * 6 + up * 2;
      const floor = -.7 - 4 * up - Math.max(0, swing) * 1.6;
      line(c, 0, -10, kneeX, kneeY, ink, 2.6);
      line(c, kneeX, kneeY, foot, floor, ink, 1.95);
      line(c, foot, floor, foot - 1.5, floor, ink, 1.5);
      const elbow = -2 - swing * 4;
      line(c, -3, -15, elbow, -11 - lift, ink, 2);
      line(c, elbow, -11 - lift, elbow - 3.6, -12 + swing * 3, ink, 1.6);
    }
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(-5, -16);
    c.quadraticCurveTo(-2, -20, 1, -14);
    c.lineTo(kind === 1 ? 6 : 3, -8);
    c.lineTo(kind === 1 ? -5 : -2.5, -8.8);
    c.fill();
    c.beginPath();
    c.arc(-4.6, -19, 2.75, 0, tau);
    c.fill();
    if (kind === 0) {
      c.fillRect(-7, -23.4, 4.9, 4);
      line(c, -9, -20, -.7, -21.5, ink, 1.1);
      c.fillStyle = '#423342';
      c.fillRect(0, -17, 4, 5);
    } else if (kind === 1) {
      line(c, -3, -18, 3, -18 + sin(phase), '#81414d', 1.6);
      line(c, 3, -18 + sin(phase), 8, -16 + cos(phase), '#81414d', 1.3);
    } else if (kind === 2 && !far) {
      const u = -7 - stride * 2;
      line(c, -3, -15, u, -11, ink, 1.7);
      line(c, u, -11, u, -7, ink, 1);
      glow(c, u, -7, 10, '#ffac50', alpha * .66);
      c.fillStyle = '#ffe3a1';
      c.fillRect(u - 1, -8.4, 2, 3);
    }
    if (!far) line(c, -2, -16.8, .7, -14, '#b5866c', .72);
    c.restore();
  }

  function bridges(t) {
    // Stagger the families, leaving gaps so the bridge never reads as an
    // extra combat lane. They run away from the portal, down the stairs.
    for (let i = 0; i < 8; i++) {
      const x = 818 - wrap(i * .283 + t * (.105 + .007 * (i % 3))) * 219;
      const fade = clamp(Math.min(x - 607, 813 - x) / 9);
      civilian(x, 395, .43 + .07 * cos(i), t * 13 + i * 4, i % 4, fade * .72, true);
    }
    for (let i = 0; i < 12; i++) {
      const group = Math.floor(i / 3);
      const speed = 51 + group * 3;
      const x = 998 - wrap((t * speed + group * 211 + (i % 3) * 32) / 818) * 818;
      if (x < 382 || x > 996) continue;
      const y = 452 - Math.max(0, x - 903) * .586 + (i % 2) * 1.5;
      const fade = clamp(Math.min(x - 382, 996 - x) / 19);
      const scale = [1.07, .92, .71, 1, .86][i % 5];
      civilian(x, y, scale, t * (speed / 4.4) / scale + i, i % 4, fade * .94, false);
    }
  }

  function lights(t) {
    for (const [x, y] of [[217, 417], [444, 415], [510, 365], [559, 389], [594, 389],
      [665, 373], [727, 359], [807, 356], [750, 202]]) {
      const bright = .14 + .075 * sin(t * 4 + x) + .044 * cos(t * 9 + y);
      glow(c, x, y, y > 400 ? 39 : 16, '#ffb355', bright);
    }
  }

  let last = -Infinity;
  let lastCleared = -1;
  let lastDamage = 0;
  function draw(seconds, low, cleared, damage, effects) {
    if (!vapor.naturalWidth || !skyline.naturalWidth) return;
    const t = low ? 0 : seconds;
    // Street fog is on the near plane, behind the cast but in front of the
    // wings. It must be repainted whenever the main canvas is cleared.
    mist(world, t, -85, 517, 560, 102, 23, .32);
    mist(world, t, 810, 540, 630, 89, -19, .21);
    channelWater(t);
    mist(world, t, 234, 718, 885, 113, 24, .2);
    if (lastCleared === cleared && lastDamage === damage && Math.abs(t - last) < 1 / 30) return;
    last = t;
    lastCleared = cleared;
    lastDamage = damage;
    c.clearRect(0, 0, 1344, 756);
    Castle.draw(c, true, cleared, damage, effects, seconds, low);
    plume(t, 370, 161, 151, 58, 6.1, 58, .66);
    plume(t, 532, 197, 203, 124, 8.5, 84, .76);
    plume(t, 586, 264, 99, 96, 6.7, 47, .53);
    plume(t, 620, 307, 46, 61, 4, 28, .21);
    flock(t);
    mist(c, t, 305, 287, 606, 93, 10, .11);
    lights(t);
    river(t);
    mist(c, t, 300, 412, 815, 103, 17, .29);
    bridges(t);
    mist(c, t, 349, 461, 736, 55, 23, .13);
    mist(c, t, 283, 531, 860, 90, 16, .21);
  }
  return { draw, cloud };
})();
