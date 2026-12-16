'use strict';
/** Maps simulation events to poses, sounds, particles, subtitles and the end-of-run transition. */
function createFeedback(app) {
  const { state, scene, song, $ } = app;
  const { tr, hints } = app.text;
  const { sound, charm, impact, speak, silence, tempo } = app.audio;
  const { BPM } = Rules;
  const { cyan, gold, violet, red, guardX, troopX } = CanvasKit;
  const { feedbackPosition } = Actors;
  let lastVolume = -1;
  function pop(label, x, y, color = gold, size = 26) {
    scene.effect('label', 0.72, { label, x, y, color, size });
  }
  function collapse(index) {
    scene.breached = scene.time;
    scene.shake(16);
    scene.effect('collapse', 1.04, { index });
    scene.effect('shock', .62, { x: 1122, y: 484 });
    impact(true);
    sound(880, 90, .76, 'noise', .42, .15);
    sound(420, 64, .43, 'noise', .28, .52);
  }
  /**
   * Synchronous Siege event sink. Render-only values must not affect the outcome.
    * Examples: strike(troop, hit), catch(perfect, souls), hurt(amount, cause).
   * A falling soldier is copied because the simulation removes it on this beat.
   */
  function event(name, a, b) {
    const fx = scene;
    fx.time = (state.game.b * 60) / BPM;
    switch (name) {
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
      case 'meteorLaunch': {
        fx.summon = fx.time;
        const flight = (Rules.meteorFlight * 60) / BPM;
        fx.effect('meteor', flight, { index: a, birth: (b * 60) / BPM });
        app.audio.meteorPass(flight);
        break;
      }
      case 'meteorImpact': {
        const { x, y } = Meteors.targets[a];
        fx.meteorHit = fx.time;
        fx.effect('explosion', 0.68, { x, y, index: a });
        fx.burst(x, y, gold, 24);
        fx.burst(x, y, '#ff562a', 19);
        app.audio.meteorBlast();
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
        const g = state.game;
        const { guard, panel, bonus } = b;
        const type = a.type, color = Troops.colors[type];
        const tx = guard ? guardX(guard, g.b) : panel ? 1076 - (panel - 1) * 8 : 1115;
        const ty = guard ? (guard.y ?? 596) - 53 : 484 + type * 14;
        const x = troopX(a, g.b), y = (a.y ?? 593) - (a.height ?? 105) * .48;
        const rhythm = type === 3 && g.troops.some((u) => u.start === a.start && u.support);
        a.special = bonus || rhythm || (type === 4 && !!guard);
        fx.effect('strike', .46, { x, y, tx, ty, type, special: a.special });
        if (!fx.low) {
          fx.burst(tx, ty, color, a.special ? 7 : 3);
          if (rhythm) fx.effect('boost', .46, { x, y, color });
        }
        // One number per target and beat, even when a whole row connects.
        const target = guard ?? (panel ? 'glass' : g.layer);
        const total = fx.effects.find((f) => f.kind === 'damage' && f.target === target && f.birth === fx.time);
        const amount = panel ? 1 : b.damage;
        if (total) {
          total.amount += amount;
          if (!panel && total.color !== color) total.color = gold;
        } else {
          fx.effect('damage', .64, {
            x: guard ? tx : panel ? 1040 : 1136,
            y: guard ? (guard.y ?? 596) - 132 - 13 * guard.col : 447,
            color: panel ? cyan : color, target, panel, amount,
          });
        }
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
        if (enemy && a.marked) {
          const pulse = fx.effects.find((f) => f.kind === 'heal' && f.birth === fx.time);
          if (pulse) pulse.amount += b;
          else fx.effect('heal', .86, { x, y: (a.y ?? 596) - 65, amount: b });
        }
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
        app.shop.recruitReceipt(a, name === 'merge' ? tr('Merged', 'ترکیب شد') : tr('Recruited', 'استخدام شد'));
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
        charm(1);
        break;
      case 'dismiss':
        app.shop.recruitReceipt(a, tr('Sold', 'فروخته شد'), b);
        charm(2);
        break;
      case 'repair':
        pop(tr('Repaired', 'تعمیر شد'), 1083, 405, violet);
        break;
      case 'breach':
        // The simulation sends the number of the *next* defense.
        collapse(a - 2);
        fx.burst(1122, 484, violet, 65);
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
          collapse(9);
          charm(4);
          fx.burst(1122, 484, gold, 60);
        } else sound(277, 70, 0.66, 'triangle', 0.4);
        break;
    }
  }

  return { pop, event };
}
