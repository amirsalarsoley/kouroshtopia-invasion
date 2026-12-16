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
  const upper = illustration('horns-upper', 86, 44);
  const hand = illustration('horns', 88, 148);

  /** Return the forearm pose, or null to keep strumming while art loads. */
  function lift(c, raise, beat, low) {
    if (!upper.width || !hand.width || raise <= 0) return null;
    const t = raise * raise * (3 - 2 * raise);
    const pulse = Math.cos(beat * CanvasKit.tau) * t * (low ? 0.2 : 1);
    const shoulder = 1.86 + 1.91 * t + 0.07 * pulse;
    const length = 29 + 26 * t;
    const x = 96 + length * Math.cos(shoulder);
    const y = 110 + length * Math.sin(shoulder);
    c.save();
    c.translate(96, 110);
    c.rotate(shoulder);
    c.scale(length / 55, 1);
    c.drawImage(upper, -15, -22, 86, 44);
    c.restore();

    // Bring the hand up past the guitar, then turn the palm out to the crowd.
    return { x, y, rotation: 2.22 * (1 - t) + 0.06 * pulse, reach: 0.62 + 0.38 * t };
  }

  function draw(c, pose) {
    c.save();
    c.translate(pose.x, pose.y);
    c.rotate(pose.rotation);
    c.scale(0.91, 0.93 * pose.reach);
    // (44,132) is the elbow pivot in the forearm illustration's viewBox.
    c.drawImage(hand, -44, -132, 88, 148);
    c.restore();
  }

  return { lift, draw };
})();
