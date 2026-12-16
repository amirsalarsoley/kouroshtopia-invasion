'use strict';
/** Perspective projection for the moving stage and the gate lock. Both are painted behind the cast. */
const Scenery = (() => {
  const { world, glow, line, ring, text, tau, violet, cyan, red, gold } = CanvasKit;
  // A pair of extruded brass wheels beneath the road, in perspective about the camera.
  // Rear and front faces rotate together; the tooth flanks turn away from the viewer.
  function flywheel(x, y, r, angle) {
    const c = world,
      points = [];
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * tau + angle,
        rad = r * (i % 4 === 1 || i % 4 === 2 ? 1 : 0.82);
      points.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
    function project([u, v], z) {
      const k = 1150 / (1150 + z);
      return [672 + (u - 672) * k, 378 + (v - 378) * k];
    }
    function face(vertices, fill) {
      c.fillStyle = fill;
      c.strokeStyle = '#150f17';
      c.lineWidth = 1.6;
      c.beginPath();
      for (const p of vertices) c.lineTo(...p);
      c.closePath();
      c.fill();
      c.stroke();
    }
    const back = points.map((p) => project(p, 19));
    face(back, '#332331');
    points.forEach((p, i) => {
      const k = (i + 1) % points.length,
        n = points[k];
      if ((n[0] - p[0]) * (back[i][1] - p[1]) - (n[1] - p[1]) * (back[i][0] - p[0]) < 0)
        face([p, back[i], back[k], n], n[1] > p[1] ? '#674532' : '#352831');
    });
    const metal = c.createLinearGradient(0, y - r, 0, y + r);
    metal.addColorStop(0, '#c69556');
    metal.addColorStop(0.5, '#745038');
    metal.addColorStop(1, '#34242b');
    face(points, metal);
    ring(c, x, y, r * 0.53, '#251e26', r * 0.45);
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7 + angle;
      line(c, x, y, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, '#775238', r * 0.11);
    }
    ring(c, x, y, r * 0.73, '#c08c53', 1);
    ring(c, x, y, r * 0.22, '#221824', r * 0.13);
    ring(c, x, y, r * 0.15, '#ae8049', 2);
  }
  function gate(g, b, low) {
    const c = world;
    const ratio = g.wall / g.maxWall;
    const hue = [violet, gold, cyan, '#ff6535', gold, red, '#6cffff', '#c7e1ff', '#ff4673', '#ec95ff'][
      g.layer - 1
    ];
    const phase = low ? 0 : b * 0.32;
    glow(c, 1135, 493, 102, hue, 0.12);
    // The lock rises in sections as the layer loses strength.
    c.save();
    c.beginPath();
    c.moveTo(1106, 570);
    c.lineTo(1106, 466);
    c.quadraticCurveTo(1106, 429, 1133, 404);
    c.quadraticCurveTo(1165, 426, 1166, 465);
    c.lineTo(1166, 575);
    c.closePath();
    c.clip();
    const floor = 424 + 136 * ratio;
    for (let i = 0; i < 5; i++) {
      const x = 1110 + i * 12,
        y = floor - Math.abs(2 - i) * 4;
      line(c, x, 408, x, y, '#1b1126', 3.7);
      line(c, x - 1, 408, x - 1, y, hue, .9);
      line(c, x - 4, y - 8, x, y + 3, '#312031', 2);
      line(c, x + 4, y - 8, x, y + 3, '#312031', 2);
    }
    line(c, 1104, floor - 24, 1168, floor - 24, '#201224', 6);
    line(c, 1104, floor - 26, 1168, floor - 26, gold, 1.2);
    c.restore();
    c.save();
    c.translate(1135, 375);
    c.fillStyle = '#1a1123';
    c.beginPath();
    c.arc(0, 0, 22, 0, tau);
    c.fill();
    ring(c, 0, 0, 22, '#ad8257', 4);
    ring(c, 0, 0, 19, hue, 1.5, tau * ratio);
    text(c, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][g.layer - 1], 0, 6, gold, 19);
    c.rotate(phase);
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10);
      c.fillStyle = i < g.layer ? hue : '#87664b';
      c.fillRect(-2, 23, 4, 5);
    }
    c.restore();
  }

  return { gate, flywheel };
})();
