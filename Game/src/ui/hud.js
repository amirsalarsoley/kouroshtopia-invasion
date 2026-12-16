'use strict';
/** The persistent HUD. Refresh transaction-driven fields separately from per-frame cooldowns and warning timing. */
function createHud(app) {
  const { state, opt, scene, $ } = app;
  const { T, tr, names, roles, forts, abilityNames } = app.text;
  const { BPM, END, tiers, prices, cooldown, cost } = Rules;
  const { tempo, save } = app.audio;
  function labels() {
    document.documentElement.lang = opt.fa ? 'fa' : 'en';
    document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = T(el.dataset.t)));
    $('language').textContent = tr('فارسی', 'English');
    document.body.classList.toggle('reduced', opt.low);
    cameraMode();
    $('pauseBtn').ariaLabel = T('pause');
    $('settings').ariaLabel = T('settings');
    $('fullscreen').ariaLabel = tr('Fullscreen', 'تمام صفحه');
    $('skills').innerHTML = ['q', 'w', 'e', 'r']
      .map(
        (k) =>
          `<button class="skill" data-key="${k}" title="${T(abilityNames[k])}" aria-label="${T(abilityNames[k])}"><img alt="" src="art/${k}.png?v=hd"><span class="cd"></span><kbd>${k.toUpperCase()}</kbd><small>${cost[k] || ''}</small></button>`,
      )
      .join('');
    $('recruits').innerHTML = names
      .map(
        (v, i) =>
          `<button class="recruit" data-hire="${i}" aria-label="${tr(...v)}" title="${tr(...v)} · ${tr(...roles[i])}"><img alt="" src="art/unit${i}.png?v=hd"><span>${i + 1}</span><b>12</b></button>`,
      )
      .join('');
    save();
    if (state.game) refresh();
  }
  function notice(str, duration = 3) {
    $('notice').textContent = str;
    state.noticeUntil = state.game.b + duration;
  }
  function cameraMode() {
    scene.close = opt.close;
    scene.low = opt.low;
    $('stage').classList.toggle('armyView', opt.close);
    $('viewBtn').textContent = opt.close ? tr('Duel · V', 'دوئل · V') : tr('Army · V', 'ارتش · V');
  }
  function refresh() {
    $('money').textContent = state.game.souls;
    $('health').textContent = state.game.hp + ' / 100';
    $('hpFill').style.width = state.game.hp + '%';
    $('wallFill').style.width = (100 * state.game.wall) / state.game.maxWall + '%';
    $('layer').textContent = `${String(state.game.layer).padStart(2, '0')} / 10   ·   ${state.game.wall} / ${state.game.maxWall} HP`;
    $('fort').textContent =
      tr(...forts[state.game.layer - 1]) +
      ' · ' +
      Math.ceil((100 * state.game.wall) / state.game.maxWall) +
      '%';
    $('heroLabel').textContent = tr('Kourosh', 'کوروش');
    $('recruits')
      .querySelectorAll('button')
      .forEach((el) => {
        el.querySelector('b').textContent = prices[state.tier];
        el.classList.toggle('unpaid', state.game.souls < prices[state.tier]);
      });
    $('tierPick').innerHTML = state.game.unlocked
      ? tiers
          .slice(0, state.game.unlocked + 1)
          .map(
            (s, i) =>
              `<button data-tier="${i}" class="small ${state.tier === i ? 'picked' : ''}">${s}</button>`,
          )
          .join('')
      : '';
    $('drawer').hidden = !state.menuOpen;
    $('drawerBtn').setAttribute('aria-expanded', state.menuOpen);
    app.shop.paintShop();
    app.shop.paintStats();
    if (state.menuOpen) app.shop.drawerContents();
    updateTime();
  }
  function updateTime() {
    const seconds = Math.ceil(((END - state.game.b) * 60) / BPM);
    const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    if ($('clock').textContent !== clock) $('clock').textContent = clock;
    if (state.game.b >= state.noticeUntil && $('notice').textContent) $('notice').textContent = '';
    if (!$('receipt').hidden && state.game.b >= state.receiptUntil) $('receipt').hidden = true;
    if (state.game.road > 0) app.shop.updateRoad();
    if (state.game.b >= state.voiceUntil && $('subtitle').textContent) $('subtitle').textContent = '';
    $('warn').hidden = !state.game.warning;
    tempo(state.game.slow);
    if (state.game.warning) {
      const message = state.game.deflect
        ? tr('Q  ·  DEFLECT NOW', 'Q  ·  حالا دفع کن!')
        : tr('Mia attacks · Ready Q', 'حمله میا · آماده باش Q');
      if ($('warn').textContent !== message) $('warn').textContent = message;
      $('warn').classList.toggle('now', state.game.deflect);
    }
    for (const el of $('skills').children) {
      const key = el.dataset.key;
      if (key === 'e') continue;
      if (key === 'q') {
        el.disabled = !state.game.deflect;
        el.classList.toggle('counter', state.game.deflect);
        continue;
      }
      const remaining = Math.max(0, state.game.ready[key] - state.game.b);
      const cd = el.querySelector('.cd'),
        label = remaining ? String(Math.ceil((remaining * 60) / BPM)) : '';
      if (cd.textContent !== label) cd.textContent = label;
      if (remaining) cd.style.setProperty('--left', `${(remaining * 100) / cooldown[key]}%`);
      el.classList.toggle('unpaid', state.game.souls < cost[key]);
      el.classList.toggle('active', key === 'w' && state.game.rage > state.game.b);
    }
    if (state.menuOpen)
      Array.from($('grid').children).forEach((cell, i) =>
        cell.classList.toggle('next', Math.floor(i / 4) === (Math.floor(state.game.b / 3) + 1) % 4),
      );
  }

  return { labels, notice, cameraMode, refresh, updateTime };
}
