'use strict';

/** Kourosh's Rage and victory gesture. The two drawings meet at one elbow.
 * Paint the upper arm behind the sleeve, then the fist in front of the body. */
const Horns = (() => {
  // Rasterize the fine ink lines once, with the same pixel density as the
  // cutouts. This also keeps thin lines from flickering as the arm rotates.
  function illustration(name, width, height) {
    const image = new Image();
    const layer = document.createElement('canvas');
    layer.width = 0;
    image.onload = () => {
      layer.width = width;
      layer.height = height;
      const ctx = layer.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, width, height);
    };
    image.src = `art/${name}.svg`;
    return layer;
  }
  const upper = illustration('horns-upper', 172, 88);
  const hand = illustration('horns', 176, 296);
  const shoulder = { x: 111, y: 81 };
  // In the playing pose the elbow sits at (86,137). Rotate that same
  // bone around the shoulder, keeping its length fixed through the lift.
  const rest = Math.atan2(56, -25);
  const length = Math.hypot(25, 56);

  /** Return the forearm pose, or null to keep strumming while art loads. */
  function lift(c, raise, beat, low) {
    if (!upper.width || !hand.width || raise <= 0) return null;
    const t = raise * raise * (3 - 2 * raise);
    const pulse = Math.cos(beat * CanvasKit.tau) * t * (low ? 0.2 : 1);
    const swing = 1.81 * t + 0.08 * pulse;
    const angle = rest + swing;
    const x = shoulder.x + length * Math.cos(angle);
    const y = shoulder.y + length * Math.sin(angle);
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    // The sleeve covers the first part of the bone. Register the ink at
    // the elbow so both illustrations always meet at exactly the same point.
    c.drawImage(upper, -70, -22, 86, 44);
    c.restore();

    // Unfold the forearm before the elbow reaches shoulder height.
    const rotation = 2.28 * (1 - t) ** 2 - 0.06 + 0.06 * pulse;
    return { x, y, swing, rotation, t };
  }

  function draw(c, pose) {
    c.save();
    c.translate(pose.x, pose.y);
    c.rotate(pose.rotation);
    c.scale(0.91, 0.75 + 0.13 * pose.t);
    CanvasKit.glow(c, 0, -91, 72, CanvasKit.red, 0.32 * pose.t);
    // (44,132) is the elbow pivot in the forearm illustration's viewBox.
    c.drawImage(hand, -44, -132, 88, 148);
    c.restore();
  }

  return { shoulder, lift, draw };
})();
