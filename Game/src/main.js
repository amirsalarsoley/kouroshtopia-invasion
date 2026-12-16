'use strict';

/**
 * Composition root. Classic scripts keep index.html runnable via file:// without
 * a bundler. Define dependencies in index.html first; only this file starts a run loop.
 *
 * `state` survives retries so handlers never retain an old Siege. Gameplay values
 * belong on state.game. Only preferences are stored between browser visits.
 */
const app = (() => {
  const $ = (id) => document.getElementById(id);
  const opt = {
    fa: false,
    music: 76,
    sfx: 65,
    voice: 65,
    mute: false,
    assist: false,
    low: false,
    offset: 0,
    close: true,
  };
  try {
    Object.assign(opt, JSON.parse(localStorage.getItem('invasion-v1')));
  } catch {
    // A blocked or malformed preference store should not prevent offline play.
  }
  const state = {
    mode: 'home',
    modal: '',
    game: null,
    selected: -1,
    tier: 0,
    menuOpen: false,
    noticeUntil: 0,
    receiptUntil: 0,
    voiceUntil: 0,
  };
  const context = { $, opt, state, song: $('song'), scene: new Stage() };
  context.text = createText(context);
  context.audio = createMixer(context);
  context.shop = createShop(context);
  context.hud = createHud(context);
  context.panels = createPanels(context);
  context.feedback = createFeedback(context);
  context.controller = createController(context);
  bindInputs(context);
  context.hud.labels();
  requestAnimationFrame(context.controller.frame);
  return context;
})();
