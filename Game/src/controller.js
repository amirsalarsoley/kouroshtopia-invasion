'use strict';
/** Run lifecycle and clock. The audio element is the time authority, including during slow motion and resume. */
function createController(app) {
  const { state, scene, song, opt, $ } = app;
  const { BPM, END, prices } = Rules;
  const menu = $('menuSong');
  const { tr, hints } = app.text;
  const { tempo, silence, unlockAudio, speak, sound, save } = app.audio;
  const { notice, cameraMode, refresh, updateTime } = app.hud;
  const { panel } = app.panels;
  const { event, pop } = app.feedback;
  const { gold } = CanvasKit;
  let countTimer,
    run = 0,
    shownTick = -1;
  function home() {
    run++;
    clearTimeout(countTimer);
    song.pause();
    silence();
    tempo(false);
    resetPoses();
    state.mode = 'home';
    app.audio.syncMenuMusic();
    state.game = null;
    panel('');
    $('hud').hidden = true;
    $('count').hidden = true;
    $('stage').classList.add('home');
    $('home').hidden = false;
  }
  /** Invalidate outstanding audio promises on retry so only the latest run can unpause. */
  async function start() {
    unlockAudio();
    clearTimeout(countTimer);
    const id = ++run;
    song.pause();
    tempo(false);
    song.currentTime = 0;
    state.mode = 'loading';
    app.audio.syncMenuMusic();
    panel('');
    resetPoses();
    $('tooltip').hidden = true;
    $('receipt').hidden = true;
    state.game = new Siege(event);
    state.menuOpen = false;
    state.selected = -1;
    state.tier = 0;
    shownTick = -1;
    $('stage').classList.remove('home');
    $('home').hidden = true;
    $('hud').hidden = false;
    silence();
    speak(1);
    notice(tr(...hints[0]), 8);
    $('count').hidden = false;
    $('count').textContent = '♪';
    refresh();
    try {
      await song.play();
      if (id !== run) return;
      $('count').hidden = true;
      state.mode = 'playing';
      if (document.hidden) pause();
    } catch {
      if (id === run) {
        $('count').hidden = true;
        state.mode = 'error';
        panel('error');
      }
    }
  }
  function pause() {
    if (state.mode !== 'playing' && state.mode !== 'count') return;
    state.mode = 'paused';
    song.pause();
    silence();
    clearTimeout(countTimer);
    $('count').hidden = true;
    panel('pause');
  }
  function resume() {
    unlockAudio();
    panel('');
    state.mode = 'count';
    $('count').hidden = false;
    let n = 4;
    const step = () => {
      if (n) {
        $('count').textContent = n--;
        sound(800, 680, 0.09);
        countTimer = setTimeout(step, 60000 / BPM);
      } else {
        $('count').hidden = true;
        state.mode = 'playing';
        song.play().catch(() => pause());
      }
    };
    step();
  }
  function back() {
    if (state.mode === 'paused') {
      if (state.modal === 'pause') resume();
      else panel('pause');
    } else if (state.mode === 'end') home();
    else panel('');
  }
  function command(key) {
    if (state.mode !== 'playing') return;
    const input = sync();
    if (state.game.outcome) return;
    if (key === 'e') state.game.catchNote(input, opt.assist ? 220 : 150);
    else if (key === 'v') {
      opt.close = !opt.close;
      cameraMode();
      save();
    } else if (key === 'q') {
      if (!state.game.cast('q') && state.game.warning)
        pop(tr('Wait for cyan', 'صبر کن'), 655, 235, gold, 22);
    } else if (key === 'b') {
      state.menuOpen = !state.menuOpen;
      state.selected = -1;
    } else if (/^[1-5]$/.test(key)) {
      if (state.game.hire(+key - 1, state.tier, state.selected)) {
        state.selected = -1;
      } else if (state.game.souls < prices[state.tier]) {
        const need = prices[state.tier] - state.game.souls;
        const hint = tr(`Need ${need} more souls · E`, `با E ${need} روح دیگر بگیر`);
        notice(`${hint} · ${tr(...app.text.roles[+key - 1])}`, 3);
      }
    } else if (!state.game.cast(key) && state.game.ready[key] <= state.game.b)
      notice(tr('Not enough souls', 'روح کافی نیست'), 1.1);
    refresh();
  }
  /**
   * Process all elapsed musical beats before an input or a paint. Calibration
   * shifts only the catch window, never enemy attacks, waves or cooldowns.
   * @returns {number} Input timestamp in fractional beats.
   */
  function sync() {
    const beat = song.ended ? END : (song.currentTime * BPM) / 60;
    const input = beat - (opt.offset * BPM) / 60000;
    const before = state.game.next;
    const wall = state.game.wall;
    state.game.advance(beat, input, opt.assist ? 220 : 150);
    if (state.game.tick !== shownTick || state.game.next !== before || state.game.wall !== wall) {
      shownTick = state.game.tick;
      refresh();
    }
    return input;
  }
  song.addEventListener('ended', () => {
    if (state.mode === 'playing') sync();
  });
  song.addEventListener('error', () => {
    if (state.mode === 'playing') {
      state.mode = 'error';
      panel('error');
    }
  });
  $('song').lastElementChild.addEventListener('error', () => {
    if (state.mode === 'loading') {
      run++;
      $('count').hidden = true;
      state.mode = 'error';
      panel('error');
    }
  });
  function resetPoses() {
    for (const key of [
      'wounded',
      'parried',
      'summon',
      'meteorHit',
      'pluck',
      'command',
      'raised',
      'laugh',
      'breached',
    ])
      scene[key] = -100;
    scene.time = scene.force = scene.outro = 0;
    scene.effects = [];
    scene.dust = [];
  }
  function frame() {
    if (state.mode === 'home') {
      const seconds = menu.paused || menu.readyState < 2 ? performance.now() / 1000 : menu.currentTime;
      scene.draw(null, true, (seconds * BPM) / 60, opt.low);
    } else if (state.mode === 'playing') {
      const input = sync();
      updateTime();
      scene.draw(state.game, false, input, opt.low);
    } else if (state.mode === 'outro') {
      scene.outro = ((performance.now() - scene.endedAt) * BPM) / 60000;
      scene.draw(state.game, false, state.game.b, opt.low);
      if (scene.outro > 1.65) {
        state.mode = 'end';
        panel('end');
      }
    } else if (state.mode === 'loading') scene.draw(state.game, false, 0, opt.low);
    requestAnimationFrame(frame);
  }

  return { home, start, pause, resume, back, command, sync, frame };
}
