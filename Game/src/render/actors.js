'use strict';
/** Sprite rig poses. Age timers are in song seconds, while musical gestures use fractional beats. */
const Actors = (() => {
  const { world, tau, clamp, glow, line, ring, text, heavyPart, cyan, red, gold, troopX } = CanvasKit;
  const { tiers } = Rules;
  // Four aligned cutouts per rig. Coordinates below are local to the source art.
  const rigs = {};
  for (const name of ['frontman', 'soloist', 'rig0', 'rig1', 'rig2', 'rig3', 'rig4', 'rig5']) {
    rigs[name] = new Image();
    rigs[name].src = `art/${name}.webp`;
  }
  /** Draw one of four equally sized atlas cells around its anatomical pivot.
   * Coordinates are pixels in the original cutout, angles are radians. */
  function part(img, i, x = 0, y = 0, angle = 0, dx = 0, dy = 0) {
    const w = img.naturalWidth / 4,
      h = img.naturalHeight;
    if (!w) return;
    world.save();
    world.translate(x + dx, y + dy);
    world.rotate(angle);
    world.drawImage(img, i * w, 0, w, h, -x, -y, w, h);
    world.restore();
  }
  /** A one-shot reaction decays from 1 to 0 and stops while the music is paused. */
  function age(scene, action, duration) {
    return clamp(1 - (scene.time - (scene[action] ?? -100)) / duration);
  }
  function horns(raise, b) {
    const c = world;
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const elbowX = 86 - 42 * raise,
      elbowY = 138 - 71 * raise;
    const handX = 138 - 105 * raise,
      handY = 174 - 176 * raise + 3 * Math.cos(b * Math.PI);
    for (const [stroke, w] of [
      ['#130e17', 28],
      ['#754333', 23],
      ['#c08257', 16],
    ]) {
      line(c, 88, 101, elbowX, elbowY, stroke, w);
      line(c, elbowX, elbowY, handX, handY, stroke, w - 3);
    }
    c.translate(handX, handY);
    c.rotate(Math.atan2(elbowY - handY, elbowX - handX) - Math.PI / 2);
    // Tattoo, studs and cuff.
    for (let y = 24; y < 55; y += 9) {
      line(c, -6, y, 3, y + 6, '#4b3332', 3);
      line(c, 3, y + 6, 8, y - 1, '#412937', 2);
    }
    c.fillStyle = '#1e1922';
    c.fillRect(-13, 4, 26, 16);
    for (let i = -8; i < 10; i += 8) line(c, i, 9, i, 13, gold, 3);
    c.fillStyle = '#c08360';
    c.strokeStyle = '#1c101b';
    c.lineWidth = 2.5;
    const hand = new Path2D(
      'M-9 5 L-16 -13 L-22 -35 Q-22 -40 -17 -38 L-8 -17 L-4 -22 L1 -19 L5 -20 L9 -17 L13 -43 Q17 -49 20 -42 L16 -11 L12 3 Z',
    );
    c.fill(hand);
    c.stroke(hand);
    line(c, -7, -17, -4, -9, '#56362c', 2);
    line(c, 0, -18, 2, -10, '#56362c', 2);
    line(c, 10, -11, -4, -6, '#39232a', 8);
    line(c, 10, -12, -4, -7, '#eeac7f', 5);
    c.restore();
  }
  function perform(s, g, b, home) {
    const c = world,
      heavy = !home && heavyPart(b);
    const power = s.low ? 0.4 : 1;
    const pulse = Math.cos(b * tau),
      sway = Math.sin(Math.PI * b);
    const bang = power * (heavy ? 0.53 : 0.2) * pulse;
    const over = g?.outcome,
      win = over === 'win',
      loss = !!over && !win;
    const end = clamp((s.outro || 0) * 1.6);
    const rage = home ? 0 : clamp((g.rage - b) * 3) * clamp((s.time - (s.raised ?? -50)) * 5);
    const hit = age(s, 'wounded', 0.48),
      parry = age(s, 'parried', 0.52);
    const cast = age(s, 'castAt', 0.39),
      summon = age(s, 'summon', 0.68);
    const catchBeat = age(s, 'pluck', 0.31),
      reach = age(s, 'command', 0.4);
    const raise = Math.max(rage, win ? end : 0);
    const lean =
      power * (0.026 * sway + 0.044 * bang - 0.066 * hit + 0.064 * cast - 0.07 * parry - 0.03 * summon);
    c.save();
    c.translate(89, 224);
    part(rigs.frontman, 3, 135, 344, lean * 0.4, 0, 0);
    c.translate(142, 209);
    c.rotate(lean);
    c.scale(1, 1 - (loss ? 0.18 * end : 0) - 0.025 * Math.max(0, pulse) * power);
    c.translate(-142, -209);
    part(rigs.frontman, 0);
    part(
      rigs.frontman,
      1,
      166,
      58,
      bang - 0.36 * raise - 0.42 * hit + 0.21 * reach - 0.18 * summon + 0.62 * (loss ? end : 0),
      bang * 7,
      bang * 11 + hit * 4,
    );
    if (raise > 0.02) {
      glow(c, 29, 18, 89, red, 0.38 * raise);
      horns(raise, b);
    } else {
      part(
        rigs.frontman,
        2,
        88,
        115,
        0.11 * Math.sin(b * tau * 2) - 0.3 * catchBeat - 0.68 * cast - 0.36 * parry - 0.45 * summon,
      );
    }
    c.restore();
    const attack = g?.warning ? clamp((Rules.feedback.warning - (g.warning - b)) * 0.85) : 0;
    const flinch = Math.max(parry, age(s, 'breached', 0.53), summon * 0.5);
    const laugh = age(s, 'laugh', 0.9);
    c.save();
    c.translate(1069, 125);
    c.translate(48, 127);
    c.rotate((0.048 * sway + 0.16 * flinch - 0.12 * attack + 0.19 * (win ? end : 0)) * power);
    c.scale(1, 1 + 0.024 * pulse + 0.04 * attack - 0.13 * flinch - 0.19 * (win ? end : 0));
    c.translate(-48, -127);
    const img = rigs.soloist;
    part(img, 0);
    part(img, 2, 81, 81, -0.06 * sway - 1.48 * attack - 0.67 * flinch - 0.56 * laugh);
    part(
      img,
      1,
      47,
      56,
      -0.08 * sway + 0.27 * flinch + 0.29 * laugh - 0.18 * attack - 0.44 * (win ? end : 0),
      2 * sway,
      -3 * attack + 3 * laugh * pulse,
    );
    part(img, 3, 25, 55, -0.16 * attack + 0.1 * pulse, 2 * sway, -attack * 2);
    c.restore();
  }
  function orb(x, y, color) {
    glow(world, x, y, 73, color, 0.88);
    ring(world, x, y, 16, color, 5);
    ring(world, x, y, 9, '#fffbe4', 8);
  }
  function feedbackPosition(remaining) {
    const t = clamp(1 - remaining / Rules.feedback.slow);
    return [1084 - 823 * t, 193 + 144 * t - 24 * Math.sin(t * Math.PI)];
  }
  function incoming(g, b) {
    const left = g.warning - b,
      [x, y] = feedbackPosition(left);
    if (!g.slow) {
      glow(world, x, y, 38 + 66 * (1 - left / 6), red, 0.8);
      ring(world, x, y, 9 + 3 * (6 - left), red, 3);
      return;
    }
    world.fillStyle = '#230a2355';
    world.fillRect(0, 0, 1344, 756);
    line(world, x, y, 261, 337, '#ff776777', 2);
    for (let i = 1; i <= 5; i++) {
      const [u, v] = feedbackPosition(left + i * 0.035);
      glow(world, u, v, 36, red, 0.55 - i * 0.082);
    }
    orb(x, y, red);
    ring(world, 261, 337, 43, g.deflect ? cyan : red, 5);
    ring(world, 261, 337, 43 + left * 61, g.deflect ? cyan : gold, 3);
    text(world, 'Q', 261, 350, '#fff8dd', 38);
  }
  const joints = [
    [35, 52, 47, 31],
    [32, 57, 35, 34],
    [31, 52, 40, 47],
    [31, 57, 22, 40],
    [32, 63, 37, 39],
    [43, 61, 33, 46],
  ];
  const rankColor = ['#dfc39b', '#a3e5ff', '#5ff7bc', '#e6a6ff', '#ffd153'];
  function drawUnit(t, x, y, b, moving, fall = 0, height = 105) {
    const c = world,
      img = rigs['rig' + t.type];
    if (!img.naturalWidth) return;
    const [hip, knee, arm, shoulder] = joints[t.type];
    const dir = t.type === 5 ? -1 : 1,
      rank = rankColor[t.tier];
    const phase = b * tau * 1.34 + t.col * 0.94,
      step = moving ? Math.sin(phase) : 0;
    const attack = clamp(1 - (b - t.last) / 0.76),
      hurt = clamp(1 - (b - (t.hitAt ?? -10)) / 0.47);
    const stride = step * 0.57;
    const swing = Math.sin(attack * Math.PI * 1.4);
    c.save();
    c.globalAlpha = clamp(1.5 - fall * 1.6);
    c.fillStyle = '#1a0d1c85';
    c.beginPath();
    c.ellipse(x, y - 3, height * 0.34, 5, 0, 0, tau);
    c.fill();
    if (t.tier > 0 && !fall) glow(c, x, y - 0.51 * height, height * 0.67, rank, 0.22);
    c.translate(
      x + dir * (8 * swing - 14 * hurt - 26 * fall),
      y - 5 * Math.abs(step) - Math.sin(fall * Math.PI) * 27,
    );
    c.rotate(dir * (0.117 * swing - 0.14 * hurt - 1.35 * fall));
    c.scale(height / img.naturalHeight, height / img.naturalHeight);
    c.translate(-hip, -img.naturalHeight);
    part(img, 2, hip - 7, knee, stride + 0.4 * fall, 0, -Math.max(0, step) * 7);
    part(img, 3, hip + 8, knee, -stride - 0.38 * fall, 0, Math.min(0, step) * 7);
    c.translate(hip, knee);
    c.rotate(0.049 * Math.sin(phase) + dir * (0.12 * swing - 0.19 * hurt));
    c.scale(1, 1 + 0.021 * Math.cos(phase) - 0.11 * hurt);
    c.translate(-hip, -knee);
    part(img, 0);
    const angles = [-1.1, 0.82, -0.86, 0.38, -0.76, -0.96];
    part(
      img,
      1,
      arm,
      shoulder,
      angles[t.type] * swing + 0.18 * step + dir * 0.4 * fall,
      dir * 7 * swing,
      -4 * attack,
    );
    c.restore();
    if (hurt && !fall) glow(c, x, y - height * 0.55, 55, red, hurt * 0.77);
    if (t.type !== 5 && !fall && height > 90) {
      const top = y - height - 12;
      c.fillStyle = '#140f1ced';
      c.strokeStyle = rank;
      c.lineWidth = 1.7;
      c.beginPath();
      c.roundRect(x - 17, top - 11, 34, 21, 5);
      c.fill();
      c.stroke();
      text(c, tiers[t.tier], x, top + 6, rank, 17);
      if (t.tier >= 2) {
        for (const d of [-1, 1]) {
          line(c, x + d * 17, top + 1, x + d * 29, top - 6, rank, 3);
          if (t.tier >= 3) line(c, x + d * 17, top + 5, x + d * 26, top + 2, rank, 2);
        }
        if (t.tier === 4) text(c, '♛', x, top - 12, gold, 22);
      }
    }
  }
  function formation(g, b, s) {
    const n = g.troops.length;
    const spacing = Math.min(s.close ? 110 : 92, 590 / Math.max(1, n - 1));
    const scale = s.close ? Math.max(96, Math.min(127, spacing * 1.45)) : 90;
    g.troops.forEach((t, i) => {
      const target = 946 - spacing * i;
      // Keep each rank visible when a wave expires; avoid teleporting to its new slot.
      const k = 1 - Math.exp(-8 * (b - (t.frame ?? b)));
      t.stop = t.stop == null ? target : t.stop + (target - t.stop) * clamp(k);
      t.frame = b;
      t.y = 593 - (n > 7 && i % 2 ? 44 : 0);
      t.height = scale + t.tier * 5;
      drawUnit(t, troopX(t, b), t.y, b, b < t.at, 0, t.height);
      if (g.rage > b) glow(world, troopX(t, b), t.y - 42, 65, red, 0.16 + 0.1 * Math.cos(tau * b));
    });
  }

  return { perform, orb, feedbackPosition, incoming, rankColor, drawUnit, formation };
})();
