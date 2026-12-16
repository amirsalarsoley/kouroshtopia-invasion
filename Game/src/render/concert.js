'use strict';
/** Swivelling stage lamps. The lens, shaft and pool all aim at one point
 * on the carpet. The song clock also drives the gas behind the gate. */
const Concert = (() => {
  const { world: c, tau, glow, line, ring, heavyPart } = CanvasKit;
  const { sin, cos } = Math;
  const vortex = new Image();
  vortex.src = 'art/vortex.webp';
  const aperture = new Path2D(
    'M1106 455 Q1107 430 1124 407 L1133 398 Q1162 418 1166 465 ' +
    'L1161 466 1167 487 1167 578 1163 589 1110 570 1106 554 1106 472 1110 456Z',
  );
  function portal(b, won, low) {
    if (!vortex.naturalWidth) return;
    const phase = low ? 0 : b * (won ? 1.37 : .83);
    c.save();
    c.clip(aperture);
    // Rotate in the portal's plane, then foreshorten into the Gothic arch.
    c.translate(1139, 494);
    c.scale(.42, 1);
    c.rotate(phase);
    c.drawImage(vortex, -126, -126, 252, 252);
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = .2;
    c.rotate(phase * -.57 + 2);
    c.drawImage(vortex, -153, -153, 306, 306);
    c.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {
      const r = 11 + (i * 37) % 84;
      const a = 6.1 * i + phase * (1.1 + 20 / r);
      c.beginPath();
      c.arc(0, 0, r, a, a + .04 + .16 * (1 + sin(i + phase)));
      c.strokeStyle = i % 3 ? '#ffceeac0' : '#fffaff';
      c.lineWidth = 1 + (i % 4) * .7;
      c.stroke();
    }
    c.restore();
    if (won) glow(c, 1138, 492, 72, '#ffbe65', .28 + .09 * sin(phase * 4));
  }

  // Bake the soft-edged beam and fine internal rays once per light color.
  const shafts = new Map();
  function shaft(color) {
    if (shafts.has(color)) return shafts.get(color);
    const surface = document.createElement('canvas');
    surface.width = 256;
    surface.height = 512;
    const ctx = surface.getContext('2d');
    for (let i = 0; i < 512; i++) {
      const t = i / 512, radius = 11 + 117 * t;
      const g = ctx.createLinearGradient(128 - radius, 0, 128 + radius, 0);
      g.addColorStop(0, 'transparent');
      g.addColorStop(.14, color + '93');
      g.addColorStop(.27, color + 'ae');
      g.addColorStop(.5, color);
      g.addColorStop(.78, color + 'b5');
      g.addColorStop(.86, color + '87');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.globalAlpha = .18 + .8 * (1 - t) ** 3;
      ctx.fillRect(0, i, 256, 1);
    }
    shafts.set(color, surface);
    return surface;
  }

  function lamp(x, y, target, color, power) {
    const angle = Math.atan2(x - target, 590 - y);
    const u = x - sin(angle) * 29, v = y + cos(angle) * 29;
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = power;
    c.transform(1, 0, (target - u) / (590 - v), 1, u, v);
    c.drawImage(shaft(color), -128, 0, 256, 590 - v);
    c.restore();
    c.save();
    c.translate(target, 589);
    c.scale(1.32, .22);
    glow(c, 0, 0, 99, color, power * .68);
    c.restore();

    // Stationary hanging yoke and a ribbed, gimballed brass barrel.
    c.save();
    c.translate(x, y);
    line(c, 0, -y, 0, -10, '#130f19', 7);
    line(c, -1, -y, -1, -10, '#756254', 1.5);
    for (const d of [-1, 1]) {
      line(c, d * 16, 0, d * 16, -16, '#1c1520', 5);
      line(c, d * 16, -16, 0, -22, '#1c1520', 5);
      line(c, d * 16, -17, 0, -23, '#99806b', 1);
    }
    c.rotate(angle);
    const metal = c.createLinearGradient(-14, 0, 14, 0);
    for (const [stop, tone] of [[0, '#281c23'], [.3, '#896046'], [.5, '#553839'], [1, '#1c1420']])
      metal.addColorStop(stop, tone);
    c.fillStyle = metal;
    c.strokeStyle = '#120f19';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-13, -11, 26, 39, 6);
    c.fill();
    c.stroke();
    for (const h of [-6, -2, 2, 14, 21]) {
      line(c, -13, h, 13, h, '#211721', 3);
      line(c, -12, h - 1, 5, h - 1, '#ca9065', 1);
    }
    c.beginPath();
    c.ellipse(0, 28, 13, 6, 0, 0, tau);
    c.strokeStyle = '#1c1320';
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = '#fff8df';
    c.fill();
    c.restore();
    for (const d of [-1, 1]) ring(c, x + d * 15, y, 3, '#ae8459', 2);
    glow(c, u, v, 43, color, power);
    glow(c, u, v + 1, 17, '#fff0cd', power * .87);
  }
  function lights(b, active, low, pulse) {
    const heavy = active && heavyPart(b);
    const t = low ? 0 : b;
    const power = (heavy ? .86 : .67) + (low ? 0 : .24 * (pulse - .5));
    const tint = heavy ? (b >= 256 ? '#bb5bff' : '#ff4737') : '#79bcff';
    lamp(344, 141, 289 + 216 * sin(.47 * t - .52), '#ffbf68', power);
    lamp(435, 111, 580 + 323 * sin(.41 * t + 1.6), tint, power);
    lamp(917, 111, 926 + 299 * cos(.46 * t + .81), heavy ? tint : '#ff8298', power);
  }
  return { lights, portal };
})();
