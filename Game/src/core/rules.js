'use strict';
/** Song chart, prices, tier scaling and the bilingual item catalog. All times are in beats. */
const Rules = (() => {
  // Musical time is in beats. The simulation advances from the song clock, never frame count.
  const BPM = 90,
    END = 324;
  // One clock drives attack scheduling, playback rate changes and the projectile path.
  const feedback = {
    starts: [48, 96, 144, 200, 240, 276, 312],
    warning: 6,
    slow: 1.5,
    open: 0.95,
    rate: 0.5,
  };
  const cost = { w: 36, r: 96 };
  const cooldown = { w: 32, r: 64 };
  // One launch per beat. Flight time also drives the animation and incoming whistle.
  const meteorFlight = 0.84;
  // Even beats plus seven double-time passages. Each target is judged exactly once.
  const chart = Array.from({ length: 158 }, (_, i) => 4 + i * 2);
  for (const start of [32, 64, 160, 192, 256, 288, 304]) {
    for (const extra of [1, 3, 5, 7]) chart.push(start + extra);
  }
  chart.sort((a, b) => a - b);
  const walls = [90, 200, 420, 750, 1050, 1400, 1900, 2450, 3100, 3800];
  const prices = [12, 32, 80];
  const powers = [1, 3, 9, 27, 81];
  const tiers = ['I', 'II', 'III', 'IV', 'V'];
  // Stable item IDs index [price, English title, effect, Persian title, effect].
  // Their matching HUD icons and affected targets are defined in ui/shop.js.
  const boosts = [
    [40, 'Brass Knuckles', '+10% wall damage', 'پنجه برنجی', '۱۰٪ آسیب بیشتر به دیوار'],
    [36, 'Velvet Banners', '+25% guard damage', 'پرچم مخملی', '۲۵٪ آسیب بیشتر به نگهبان'],
    [48, 'Rush Tickets', 'March one beat faster', 'شتاب', 'یک ضرب زودتر برس'],
    [44, 'Spare Heart', 'Restore 20 HP', 'قلب اضافه', '۲۰ جان بازیابی کن'],
    [40, 'Echo Shield', 'Double deflect damage', 'سپر پژواک', 'آسیب دفع دو برابر'],
    [52, 'Glass Pick', '+3 souls every fourth catch', 'مضراب شیشه‌ای', 'هر چهار شکار، ۳ روح بیشتر'],
    [56, 'Overdrive Valve', 'Rage lasts 4 more beats', 'دریچه خشم', '۴ ضرب خشم بیشتر'],
    [64, 'Red Comet', 'One extra meteor', 'دنباله‌دار سرخ', 'یک شهاب بیشتر'],
    [28, 'Road Crew', '+15% damage for 16 beats', 'گروه جاده', '۱۵٪ قدرت برای ۱۶ ضرب'],
    [28, 'Soundcheck', 'Reduce W and R by 8 beats', 'تست صدا', '۸ ضرب شارژ سریع‌تر'],
    [20, 'Encore', 'Triple next deflect damage', 'اجرای دوباره', 'آسیب دفع بعدی سه برابر'],
  ];

  return { BPM, END, chart, prices, tiers, walls, powers, boosts, feedback, cost, cooldown, meteorFlight };
})();
