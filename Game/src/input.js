'use strict';
/** Install pointer, keyboard and page-lifecycle handlers once. Action IDs are shared across touch and desktop. */
function bindInputs(app) {
  const { state, opt, $ } = app;
  const { start, home, pause, resume, back, sync, command } = app.controller;
  const { save, syncMenuMusic, toggleMute } = app.audio;
  const { panel } = app.panels;
  const { labels, refresh } = app.hud;
  const { trade, selectCell } = app.shop;
  const { tr } = app.text;
  $('start').onclick = start;
  $('language').onclick = () => {
    opt.fa = !opt.fa;
    labels();
  };
  $('soundBtn').onclick = toggleMute;
  $('settings').onclick = () => panel('settings');
  $('guide').onclick = () => panel('guide');
  $('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $('fullscreen').hidden = true;
    }
  };
  if (!document.fullscreenEnabled) $('fullscreen').hidden = true;
  $('panel').addEventListener('input', (e) => {
    const el = e.target,
      k = el.dataset.setting;
    if (!k) return;
    opt[k] = el.type === 'checkbox' ? el.checked : +el.value;
    if (el.type === 'range') el.nextElementSibling.textContent = el.value;
    if (k === 'fa') {
      labels();
      panel('settings');
    } else save();
  });
  $('panel').onclick = (e) => {
    const a = e.target.closest('button')?.dataset.action;
    if (!a) return;
    if (a === 'back') back();
    else if (a === 'home') home();
    else if (a === 'retry' || a === 'restart') start();
    else if (a === 'resume') resume();
    else panel(a);
  };
  $('hud').addEventListener('pointerover', (e) => {
    const card = e.target.closest('[data-offer], [data-hire]');
    if (!card || card.disabled || e.pointerType === 'touch') return;
    const recruit = card.dataset.hire != null;
    $('tooltip').classList.toggle('recruitTip', recruit);
    const id = +card.dataset.offer;
    const how = state.game.owned.has(id)
      ? tr('Left-click to sell', 'چپ‌کلیک برای فروش')
      : tr('Left-click to buy', 'چپ‌کلیک برای خرید');
    $('tooltip').textContent = recruit ? card.ariaLabel : card.ariaLabel + '  ·  ' + how;
    $('tooltip').hidden = false;
  });
  $('hud').addEventListener('pointerout', (e) => {
    if (e.target.closest('[data-offer], [data-hire]')) $('tooltip').hidden = true;
  });
  $('hud').addEventListener('pointerdown', (e) => {
    if (state.mode !== 'playing') return;
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    if (e.button !== 0) return;
    e.preventDefault();
    const data = btn.dataset;
    if (data.offer != null || data.slot != null) {
      sync();
      if (state.game.outcome) return;
      if (data.slot != null) selectCell(+data.slot, e.timeStamp, e.pointerType);
      else trade(+data.offer);
      return;
    }
    if (btn.id === 'viewBtn') return command('v');
    if (btn.id === 'pauseBtn') return pause();
    if (btn.id === 'ringTap') return command('e');
    if (btn.id === 'drawerBtn') return command('b');
    if (data.key) return command(data.key);
    if (data.hire != null) return command(String(+data.hire + 1));
    if (data.tier != null) state.tier = +data.tier;
    refresh();
  });
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    if (e.code === 'Escape') {
      if (state.modal) back();
      else if (state.menuOpen && state.mode === 'playing') command('b');
      else pause();
    } else if (state.mode === 'playing') {
      const key = e.code.replace(/Key|Digit/, '').toLowerCase();
      if (/^[qwerbv1-5]$/.test(key)) {
        e.preventDefault();
        command(key);
      }
      if (e.code === 'Space') {
        e.preventDefault();
        pause();
      }
    } else if (
      e.code === 'Enter' &&
      !state.modal &&
      state.mode === 'home' &&
      document.activeElement === document.body
    )
      start();
  });
  // A browser may defer audible playback until the first user gesture.
  window.addEventListener('click', syncMenuMusic, { once: true });
  window.addEventListener('keydown', syncMenuMusic, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    syncMenuMusic();
  });
  window.addEventListener('resize', () => {
    if (innerHeight > innerWidth) pause();
  });
}
