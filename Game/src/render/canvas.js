'use strict';
/** Shared 1344 × 756 coordinates, two transparent drawing surfaces, and drawing primitives. */
const CanvasKit = (() => {
  const art = {};
  for (const name of ['runner']) {
    const img = new Image();
    img.src = `art/${name}.png?v=hd`;
    art[name] = img;
  }
  const world = document.getElementById('actors').getContext('2d'),
    ui = document.getElementById('cues').getContext('2d');
  // The scene and touch regions stay in 1344 × 756 design coordinates.
  // Allocate up to 2x in each direction, including on high-DPI phones.
  // Resize only at frame boundaries so a paused game never gets cleared.
  let density = 0;
  function prepareFrame() {
    const pixels = Math.min(innerWidth, (innerHeight * 16) / 9) * devicePixelRatio;
    // Supersample small displays in half steps; cap the two backing
    // stores at 2688 × 1512 each even on 4K and high-DPI displays.
    const next = Math.max(1, Math.min(2, Math.ceil((pixels / 1344) * 4) / 2));
    if (density !== next) {
      density = next;
      for (const ctx of [world, ui]) {
        ctx.canvas.width = 1344 * density;
        ctx.canvas.height = 756 * density;
        ctx.setTransform(density, 0, 0, density, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }
    }
    world.clearRect(0, 0, 1344, 756);
    ui.clearRect(0, 0, 1344, 756);
  }
  const cyan = '#96ffff',
    gold = '#ffda90',
    red = '#ff7859',
    violet = '#d493ff';
  const tau = 2 * Math.PI,
    clamp = (n) => Math.min(1, Math.max(0, n));
  const heavyPart = (b) => (b >= 32 && b < 96) || (b >= 160 && b < 224) || b >= 256;
  function sprite(c, name, x, y, w, h, angle = 0, flip = false) {
    const img = art[name];
    if (!img.naturalWidth) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    if (flip) c.scale(-1, 1);
    c.drawImage(img, -w / 2, -h, w, h);
    c.restore();
  }
  function glow(c, x, y, r, color, p) {
    c.save();
    c.globalAlpha = clamp(p);
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  function line(c, x, y, x2, y2, color, w = 2) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
  }
  function ring(c, x, y, r, color, width, arc = tau) {
    c.beginPath();
    c.arc(x, y, r, -Math.PI / 2, arc - Math.PI / 2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function text(c, str, x, y, color, size = 25) {
    c.save();
    c.font = `${size}px Band, Fa, sans-serif`;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.strokeStyle = '#110c19ed';
    c.strokeText(str, x, y);
    c.fillStyle = color;
    c.fillText(str, x, y);
    c.restore();
  }
  const motes = Array.from({ length: 68 }, () => [
    Math.random() * 1344,
    Math.random() * 756,
    Math.random(),
  ]);
  function guardX(g, b) {
    return 1087 - 756 * clamp((b - g.start) / 12) + g.col * 32;
  }
  function troopX(t, b) {
    const stop = t.stop ?? 920 - t.col * 95;
    return 312 - t.col * 38 + (stop - 312 + t.col * 38) * clamp((b - t.start) / (t.at - t.start));
  }

  return {
    world,
    ui,
    prepareFrame,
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
  };
})();
