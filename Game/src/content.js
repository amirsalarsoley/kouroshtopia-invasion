'use strict';
/** English/Persian strings and voice IDs. Look up the language on demand so switching mid-song keeps the same run. */
function createText(app) {
  const { opt } = app;
  const tr = (en, fa) => (opt.fa ? fa : en);
  const names = [
    ['Piston Punk', 'پانک پیستونی'],
    ['Bellbreaker', 'ناقوس‌شکن'],
    ['Raven Marshal', 'فرمانده کلاغ'],
    ['Boiler Drummer', 'طبل‌زن'],
    ['Lantern Warden', 'فانوس‌بان'],
  ];
  const roles = [
    ['More damage above half wall HP', 'قدرت بیشتر در نیمه اول دیوار'],
    ['Double damage below 30% wall HP', 'آسیب دوبرابر زیر ۳۰٪ دیوار'],
    ['Hits all guards for double damage', 'ضربه دوبرابر به تمام نگهبانان'],
    ['Boosts row allies by 25%', '۲۵٪ قدرت بیشتر برای هم‌ردیفی‌ها'],
    ['Helps recover 2 HP per guard', '۲ جان برای هر نگهبان'],
  ];
  const forts = [
    ['Violet Gate', 'دروازه بنفش'],
    ['Iron Choir', 'همسرایان آهنی'],
    ['Glass Rampart', 'باروی شیشه‌ای'],
    ['The Foundry', 'ریخته‌گری'],
    ['Bell Tower', 'برج ناقوس'],
    ['Twin Turrets', 'برج‌های دوقلو'],
    ['Engine Room', 'موتورخانه'],
    ['Mirror Gallery', 'تالار آینه'],
    ['Black Spire', 'برج سیاه'],
    ['Last Encore', 'آخرین اجرا'],
  ];
  const hints = [
    ['E on beat · Recruit at 12 souls', 'با ضرب E بزن · با ۱۲ روح سرباز بخر'],
    ['Your army intercepts guards', 'سربازان جلوی نگهبان‌ها را می‌گیرند'],
    ['Troops break the glass shields', 'سربازها سپرهای شیشه‌ای را می‌شکنند'],
    ['Tier II unlocked · extra guard', 'سطح II باز شد · نگهبان اضافه'],
    ['Break it before the bell repairs it', 'قبل از تعمیر، ناقوس را بشکن'],
    ['Two guards march together', 'دو نگهبان با هم می‌آیند'],
    ['Tier III unlocked · exposed core', 'سطح III باز شد · هسته بی‌دفاع است'],
    ['Six mirrors absorb the first six hits', 'شش آینه شش ضربه اول را جذب می‌کنند'],
    ['Guard reinforcements incoming', 'نیروی کمکی در راه است'],
    ['Last defense · bring it down!', 'آخرین دفاع را بشکن!'],
  ];
  const copy = {
    play: ['Start Siege', 'شروع نبرد'],
    guide: ['How to play', 'راهنمای بازی'],
    army: ['Barracks', 'سربازخانه'],
    boosts: ['Boosts', 'تقویت‌ها'],
    shop: ['Shop', 'فروشگاه'],
    rotate: ['Turn your screen to play in landscape', 'گوشی را افقی بگیر'],
    settings: ['Settings', 'تنظیمات'],
    back: ['Back', 'بازگشت'],
    retry: ['Retry', 'تلاش دوباره'],
    home: ['Main menu', 'منوی اصلی'],
    resume: ['Resume', 'ادامه'],
    pause: ['Paused', 'توقف'],
    restart: ['Restart', 'شروع دوباره'],
    deflect: ['Deflect · Q', 'دفع حمله · Q'],
    capture: ['Abduct Souls · E', 'ربودن روح‌ها · E'],
    scream: ['Scream Rage · W', 'فریاد خشم · W'],
    rain: ['Meteorite Rainfall · R', 'بارش شهاب‌سنگ · R'],
    win: ['Castle captured', 'قلعه فتح شد'],
    timeout: ['Time’s up', 'وقت تمام شد'],
    guard: ['The guards broke through', 'نگهبان‌ها عبور کردند'],
    feedback: ['Mia stole the show', 'میا برنده شد'],
    mute: ['Mute', 'بی‌صدا'],
    unmute: ['Sound on', 'پخش صدا'],
  };
  const T = (id) => tr(...copy[id]);
  const lines = {
    1: ['Kourosh: Greetings to every one of you!', 'کوروش: درود بر شما! درود بر تک‌تک شما عزیزان!'],
    2: ['Mia: People of Mialand, flags up!', 'میا: میا لندی‌های عزیز، پرچم بالاست!'],
    4: ['Mia: Stop it, Kourosh! You’re embarrassing us!', 'میا: کوروش بس کن! آبرومون رفت!'],
    6: ['Kourosh: Why work when we can plunder?', 'کوروش: چرا باید کار کنیم وقتی می‌تونیم غارت کنیم؟'],
    8: ['Kourosh: I invented that!', 'کوروش: این اختراعِ خودِ منه!'],
    10: ['Mia: Cats of Mialand, defend us!', 'میا: گربه‌های میالند، دفاع کنید!'],
    11: ['Kourosh: Kouroshtopia is a world superpower!', 'کوروش: کوروش‌توپیا ابرقدرت جهان است!'],
    12: ['Kourosh: Army of pure hearts, attack!', 'کوروش: ارتش زلال‌دلان، حمله کنید!'],
    13: ['Mia: That’s not fair! You’re cheating!', 'میا: این اصلاً عادلانه نیست! تو داری تقلب می‌کنی!'],
    14: ['Mia: I’m not playing with you anymore!', 'میا: من دیگه با تو بازی نمی‌کنم!'],
    15: ['Kourosh: Blame the game! It was bugged!', 'کوروش: تقصیر بازی بود، باگ داشت!'],
    16: [
      'Kourosh: It’s fine, it’s fine. All under control!',
      'کوروش: چیزی نیست، چیزی نیست، تحت کنترله!',
    ],
  };
  const abilityNames = { q: 'deflect', e: 'capture', w: 'scream', r: 'rain' };

  return { tr, T, names, roles, forts, hints, lines, abilityNames };
}
