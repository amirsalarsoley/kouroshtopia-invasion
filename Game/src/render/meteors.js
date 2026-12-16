'use strict';

/** R: trajectories, molten rock, burst and directional recoil in stage pixels.
 * All motion is sampled from the song clock; no per-frame particle spawning. */
const Meteors = (() => {
  const { clamp, tau, line, ring, glow } = CanvasKit;
  // The optional fifth shot is Red Comet. Launch and impact share one endpoint.
  const targets = [
    { x: 1100, y: 519 },
    { x: 1044, y: 561 },
    { x: 1144, y: 466 },
    { x: 1080, y: 545 },
    { x: 1127, y: 525 },
  ];
  const stone = new Path2D('M-30-6 -22-24 -6-31 15-27 29-10 31 5 19 23 3 30 -18 25 -31 8Z');
  const plates = [
    ['#43202a', 'M-28-5 -20-22 -7-28 -10-15 -4-9 -12-3 -18 8 -28 6Z'],
    ['#763126', 'M-4-28 14-24 25-9 13-14 8-7 -1-11 -7-16Z'],
    ['#311925', 'M-10-1 -1-7 8-3 14-10 27-5 25 5 14 11 6 9 -3 15 -14 9Z'],
    ['#9d3921', 'M-26 10 -17 12 -4 19 5 13 9 25 1 27 -15 23Z'],
    ['#53202b', 'M10 14 17 14 26 8 17 21 12 24Z'],
    // Light-facing facets, shadow pockets and smaller incandescent fissures.
    ['#bb4320', 'M-27-5 -20-22 -8-27 -17-18Z M-4-28 14-24 25-9 12-19Z M10 14 17 14 12 20Z'],
    ['#24131e', 'M-24 4 -18-9 -10-14 -5-9 -13-4 -18 6Z M1 23 5 13 -4 20 -17 14Z M7 6 18-6 24-5 17 5Z'],
    ['#662330', 'M-10-1 -1-7 8-3 1-1 -3 10Z M-16-12 -17-18 -12-19Z M15 7 24-3 25 5Z'],
    ['#ff751c', 'M-25-17 -19-12 -21-3 -17-12Z M2-9 0-16 6-22 2-16 5-6Z M-3 17 7 3 7-1 9 3Z'],
    ['#ffed7c', 'M-6-9 -1-11 4-9 -2-8 -9-3Z M6 10 12 11 9 14Z M-14 10 -4 16 -5 18Z'],
  ].map(([color, d]) => [color, new Path2D(d)]);
  const flame = new Path2D(
    'M14-29 Q-32-45-109-53L-75-36 -194-48 -141-29 -321-27 -217-6 -377 3 -146 14 -246 34 -96 25 -127 43 Q-20 34 16 28Z',
  );

  function fly(c, index, p) {
    const end = targets[index];
    const startX = -42 + 46 * (index % 3);
    const startY = -30;
    const t = p * (0.72 + 0.28 * p);
    const dx = end.x - startX;
    const dy = end.y - startY;
    const x = startX + dx * t;
    const y = startY + dy * t - 65 * t * (1 - t);
    c.save();
    c.translate(x, y);
    // Point the tail back along the tangent, even during acceleration.
    c.rotate(Math.atan2(dy - 65 + 130 * t, dx));
    const size = 0.78 + 0.45 * p;
    c.scale(size, size);
    glow(c, -60, 0, 144, '#ff4813', 0.67);
    const tail = c.createLinearGradient(-345, 0, 0, 0);
    tail.addColorStop(0, '#e0280500');
    tail.addColorStop(0.65, '#ff3c04ae');
    tail.addColorStop(1, '#ffb119');
    c.fillStyle = tail;
    c.fill(flame);
    c.save();
    c.scale(0.74 + 0.08 * Math.sin(p * 42), 0.71);
    c.fillStyle = '#ff9b19cd';
    c.fill(flame);
    c.scale(0.69, 0.73);
    c.fillStyle = '#fff59b';
    c.fill(flame);
    c.restore();
    for (let i = 0; i < 19; i++) {
      const age = (p * 2.8 + i * 0.618) % 1;
      const u = -age * 290;
      const v = Math.sin(23 * i + index) * (40 + 29 * age);
      c.globalAlpha = 1 - age;
      line(c, u, v, u - 12 - (i % 5) * 9, v, i % 3 ? '#ff7626' : '#fff4a7', 1 + (i % 3));
    }
    c.globalAlpha = 1;
    glow(c, 0, 0, 85, '#ff8521', 0.87);
    c.rotate(p * 5 + index);
    c.fillStyle = '#ffb222';
    c.strokeStyle = '#fff2ad';
    c.lineWidth = 3;
    c.fill(stone);
    c.stroke(stone);
    for (const [color, path] of plates) {
      c.fillStyle = color;
      c.fill(path);
    }
    c.restore();
  }

  /** Compress the initial flash into the first few frames, then leave a
   * rolling cloud, sparks and a shockwave that fade before the next hit. */
  function explode(c, { x, y, index }, p) {
    const expand = 1 - (1 - p) ** 3;
    const flash = clamp(1 - p * 4);
    c.save();
    c.translate(x, y);
    c.save();
    c.scale(1, 0.36);
    ring(c, 0, 0, 30 + expand * 206, `rgba(255,182,67,${1 - p})`, 12 * (1 - p));
    c.restore();
    for (let i = 0; i < 12; i++) {
      const angle = i * tau / 12 + index;
      const r = (47 + (i % 4) * 18) * expand;
      const u = Math.cos(angle) * r;
      const v = Math.sin(angle) * r * 0.74 - p * 76;
      const radius = (16 + (i % 5) * 4) * (0.76 + expand);
      c.globalAlpha = 0.92 * (1 - p);
      c.fillStyle = i % 2 ? '#421e27' : '#291823';
      c.beginPath();
      c.arc(u, v, radius, 0, tau);
      c.fill();
      c.globalAlpha = clamp(1.1 - p * 1.9);
      c.fillStyle = i % 2 ? '#fa5616' : '#ff9920';
      c.beginPath();
      c.arc(u * 0.87, v * 0.83, radius * 0.89, 0, tau);
      c.fill();
    }
    glow(c, 0, 0, 190, '#ff4c16', clamp(1.6 - p * 2.3));
    glow(c, 0, 0, 124, '#ffde68', 1 - p);
    c.globalAlpha = flash;
    c.fillStyle = '#fffbd2';
    c.beginPath();
    for (let i = 0; i < 36; i++) {
      const a = i * tau / 36 + index;
      const r = (i % 2 ? 43 : 85 + (i % 7) * 15) * (0.48 + clamp(p * 8) * 0.65);
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.fill();
    for (let i = 0; i < 33; i++) {
      const a = i * 2.4 + index;
      const r = (78 + (i % 7) * 24) * expand;
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r + 129 * p * p - 75 * p;
      c.globalAlpha = 1 - p;
      line(c, u, v, u * 0.8, v - Math.sin(a) * r * 0.2, i % 3 ? '#ff9c28' : '#fff5bd', 2 + i % 3);
    }
    c.restore();
  }

  /** Fast directional kick and damped rebound, independent of refresh rate.
   * The extra zoom covers the edges in wide view. HUD layers stay still. */
  function recoil(seconds) {
    if (seconds < 0 || seconds >= 0.31) return '';
    const strength = (1 - seconds / 0.31) ** 2;
    const x = 0.91 * strength * Math.cos(seconds * 93);
    const y = 0.61 * strength * Math.cos(seconds * 129);
    return `translate(${x}%,${y}%) scale(${1 + strength * 0.033})`;
  }
  return { targets, fly, explode, recoil };
})();
