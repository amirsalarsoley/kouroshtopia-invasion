'use strict';
/** Maps simulation events to poses, sounds, particles, subtitles and the end-of-run transition. */
function createFeedback(app) {
  const { state, scene, song, $ } = app;
  const { tr, hints, names } = app.text;
  const { sound, charm, impact, speak, silence, tempo } = app.audio;
  const { BPM, tiers, boosts } = Rules;
  const { cyan, gold, violet, red, guardX, troopX } = CanvasKit;
  const { feedbackPosition, rankColor } = Actors;
  let lastVolume = -1;
  function pop(label, x, y, color = gold, size = 26) {
    scene.effect('label', 0.72, { label, x, y, color, size });
  }
  /**
   * Synchronous Siege event sink. Render-only values must not affect the outcome.
   * Examples: strike(troop, guard?), catch(perfect, souls), hurt(amount, cause).
   * A falling soldier is copied because the simulation removes it on this beat.
   */
  function event(name, a, b) {
    const fx = scene;
    fx.time = (state.game.b * 60) / BPM;
    switch (name) {
      case 'rock': {
        const x = 1124,
          y = 512;
        fx.castAt = fx.time;
        fx.effect('rock', 0.25, { x, y });
        fx.shake(4);
        fx.burst(x, y, gold, 15);
        impact();
        break;
      }
      case 'deflect': {
        const [x, y] = feedbackPosition(a);
        fx.parried = fx.time;
        fx.effect('return', 0.43, { x, y });
        fx.effect('shock', 0.45, { x, y });
        fx.burst(x, y, cyan, 40);
        fx.shake(9);
        pop(tr('Deflected!', 'دفع شد!'), 660, 336, cyan, 38);
        charm(3);
        impact(true);
        speak(state.game.layer < 6 ? 13 : 14);
        break;
      }
      case 'rage':
        fx.raised = fx.time;
        speak(12);
        fx.burst(246, 397, red, 36);
        fx.effect('shock', 0.52, { x: 247, y: 380 });
        fx.shake(7);
        sound(82, 298, 0.55, 'sawtooth', 0.14);
        break;
      case 'meteor': {
        fx.summon = fx.time;
        const x = 998 + Math.random() * 140;
        fx.effect('meteor', 0.28, { x });
        fx.burst(x, 551, red, 32);
        fx.shake(11);
        impact(true);
        break;
      }
      case 'catch':
        fx.pluck = fx.time;
        fx.effect('soul', 0.46);
        fx.burst(388, 311, cyan, 14);
        pop((a ? tr('Perfect', 'عالی') : tr('Good', 'خوب')) + ' +' + b, 388, 251, a ? gold : cyan, 32);
        charm(a ? 2 : 1);
        if (!state.game.order && state.game.souls >= 12)
          app.hud.notice(tr('Recruit below  ·  1 – 5', 'از پایین سرباز بخر  ·  ۱ تا ۵'), 4);
        break;
      case 'early':
        pop(tr('Wait', 'صبر کن'), 386, 255, '#dfcfef', 21);
        break;
      case 'miss':
        pop(tr('Miss', 'خطا'), 388, 247, '#ffac96');
        break;
      case 'warn':
        sound(370, 185, 0.4, 'triangle', 0.35);
        sound(370, 185, 0.4, 'triangle', 0.35, 0.31);
        break;
      case 'guardStrike':
        fx.effect('attack', 0.23, {
          x: guardX(a, state.game.b),
          y: 535,
          tx: troopX(b, state.game.b),
          ty: (b.y || 590) - 49,
          color: red,
        });
        fx.burst(troopX(b, state.game.b), (b.y || 590) - 52, red, 9);
        break;
      case 'strike': {
        const tx = b ? guardX(b, state.game.b) : 1115,
          ty = b ? 550 : 511;
        fx.effect('attack', 0.19, {
          x: troopX(a, state.game.b),
          y: (a.y || 590) - 50,
          tx,
          ty,
          color: rankColor[a.tier],
        });
        fx.burst(tx, ty, gold, 3);
        if (lastVolume !== state.game.tick) {
          sound(430, 92, 0.12, 'noise', 0.23);
          lastVolume = state.game.tick;
        }
        break;
      }
      case 'guardDown':
      case 'fall': {
        const enemy = name === 'guardDown',
          x = enemy ? guardX(a, state.game.b) : troopX(a, state.game.b);
        fx.effect('fall', 0.74, { x, y: a.y || 593, height: a.height || 105, unit: { ...a } });
        fx.burst(x, 541, enemy ? red : gold, enemy ? 20 : 7);
        if (enemy) impact();
        break;
      }
      case 'hurt':
        fx.wounded = fx.laugh = fx.time;
        if (b === 'feedback') speak(16);
        fx.shake(13);
        fx.burst(226, 379, red, 22);
        pop('−' + a, 240, 210, red, 38);
        impact(true);
        break;
      case 'hire':
      case 'merge':
        fx.command = fx.time;
        charm(name === 'merge' ? 4 : 1);
        app.hud.notice(
          `${tr(...names[a.type])}  ${tiers[a.tier]}  ·  ${name === 'merge' ? tr('Merged!', 'ترکیب شد!') : tr('Recruited', 'استخدام شد')}`,
          1.6,
        );
        break;
      case 'full':
        app.hud.notice(
          tr('Grid full · sell a cell or complete a triple', 'جا نیست · یک خانه بفروش یا سه‌تایی بساز'),
        );
        break;
      case 'boost':
        charm(2);
        app.shop.splash(a);
        break;
      case 'sold':
        app.hud.notice(`${tr(boosts[a][1], boosts[a][3])} · +${b}`, 2);
        charm(1);
        break;
      case 'dismiss':
        charm(2);
        break;
      case 'repair':
        pop(tr('Repaired', 'تعمیر شد'), 1083, 405, violet);
        break;
      case 'breach':
        fx.breached = fx.time;
        fx.burst(1122, 484, violet, 65);
        fx.shake(16);
        fx.effect('shock', 0.62, { x: 1122, y: 484 });
        impact(true);
        app.hud.notice(tr(...hints[a - 1]), 5);
        if (a === 4 || a === 7) state.tier = state.game.unlocked;
        speak(a);
        break;
      case 'end':
        song.pause();
        tempo(false);
        state.mode = 'outro';
        silence();
        fx.endedAt = performance.now();
        $('hud').hidden = true;
        app.panels.panel('');
        speak(a === 'win' ? 11 : 15);
        if (a === 'win') {
          charm(4);
          fx.burst(1122, 484, gold, 60);
        } else sound(277, 70, 0.66, 'triangle', 0.4);
        break;
    }
  }

  return { pop, event };
}
