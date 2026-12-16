'use strict';
/** Owns Web Audio synthesis, music playback speed, subtitle cues and temporary ducking for dialogue. */
function createMixer(app) {
  const { state, opt, song, $ } = app;
  const dialogue = $('dialogue');
  const menu = $('menuSong');
  const { tr, T, lines } = app.text;
  let menuBlocked = false;
  function soundButton() {
    const blocked = menuBlocked && !opt.mute && opt.music > 0;
    const button = $('soundBtn');
    const label = blocked ? tr('Play music', 'پخش موسیقی') : T(opt.mute ? 'unmute' : 'mute');
    const icon = blocked ? 'play' : opt.mute ? 'silent' : 'sound';
    button.innerHTML = `<svg><use href="#${icon}"/></svg>${blocked ? label : ''}`;
    button.ariaLabel = label;
  }
  // Keep the menu loop independent of the combat clock and its speed changes.
  function syncMenuMusic() {
    menu.volume = opt.music / 100;
    if (state.mode !== 'home' || document.hidden || opt.mute || !opt.music) {
      menu.pause();
    } else if (menu.paused) {
      menu.play()
        .then(() => {
          menuBlocked = false;
          soundButton();
        })
        .catch((error) => {
          if (error.name === 'NotAllowedError' && state.mode === 'home' && menu.paused) {
            menuBlocked = true;
            soundButton();
          }
        });
    }
  }
  function toggleMute() {
    if (!menuBlocked || opt.mute || !opt.music) opt.mute = !opt.mute;
    save();
  }
  let audio, noise;
  function unlockAudio() {
    if (!audio) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = new AC();
      noise = audio.createBuffer(1, audio.sampleRate * 0.7, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (audio.state === 'suspended') audio.resume();
  }
  function sound(freq, end, time, type = 'sine', gain = 0.2, delay = 0) {
    if (!audio || opt.mute || !opt.sfx) return;
    const now = audio.currentTime + delay,
      env = audio.createGain();
    const node = type === 'noise' ? audio.createBufferSource() : audio.createOscillator();
    if (type === 'noise') {
      node.buffer = noise;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq, now);
      filter.frequency.exponentialRampToValueAtTime(end, now + time);
      node.connect(filter);
      filter.connect(env);
    } else {
      node.type = type;
      node.frequency.setValueAtTime(freq, now);
      node.frequency.exponentialRampToValueAtTime(end, now + time);
      node.connect(env);
    }
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime((gain * opt.sfx) / 100, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + time);
    env.connect(audio.destination);
    node.start(now);
    node.stop(now + time + 0.02);
  }
  function impact(heavy = false) {
    sound(heavy ? 133 : 200, 36, heavy ? 0.56 : 0.24, 'triangle', 0.65);
    sound(heavy ? 3100 : 1800, 170, heavy ? 0.62 : 0.21, 'noise', 0.45);
  }
  /** A narrow sweep of rushing air crosses the stereo field with the comet.
   * Landing has its own trigger: never schedule the explosion on a wall timer. */
  let wind;
  function stopWind() {
    if (wind) wind.stop();
    wind = null;
  }
  function meteorPass(duration, progress = 0) {
    stopWind();
    if (!audio || opt.mute || !opt.sfx || progress >= 1) return;
    const now = audio.currentTime;
    const remaining = (duration * (1 - progress)) / song.playbackRate;
    wind = audio.createBufferSource();
    wind.buffer = noise;
    wind.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.4;
    filter.frequency.setValueAtTime(2400 * (360 / 2400) ** progress, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + remaining);
    const env = audio.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime((0.56 * opt.sfx) / 100, now + remaining * 0.88);
    env.gain.linearRampToValueAtTime(0, now + remaining);
    wind.connect(filter).connect(env);
    if (audio.createStereoPanner) {
      const pan = audio.createStereoPanner();
      pan.pan.setValueAtTime(-0.82 + 1.51 * progress, now);
      pan.pan.linearRampToValueAtTime(0.69, now + remaining);
      env.connect(pan).connect(audio.destination);
    } else env.connect(audio.destination);
    wind.start(now);
    wind.stop(now + remaining);
  }
  /** A sharp crack, falling sub-bass, a low roar and scattered debris. */
  function meteorBlast() {
    stopWind();
    sound(7900, 640, 0.16, 'noise', 0.56);
    sound(162, 31, 0.66, 'sine', 0.72);
    sound(1100, 90, 0.69, 'noise', 0.86, 0.035);
    sound(83, 28, 0.81, 'triangle', 0.36, 0.06);
    for (const delay of [0.11, 0.18, 0.29]) sound(4900, 340, 0.13, 'noise', 0.13, delay);
  }
  function charm(n = 1) {
    for (let i = 0; i < n; i++)
      sound([659, 988, 1319, 1976][i], [659, 988, 1319, 1976][i], 0.31, 'sine', 0.21, i * 0.065);
  }
  function speak(id) {
    if (!lines[id]) return;
    $('subtitle').textContent = tr(...lines[id]);
    state.voiceUntil = state.game.b + (id === 13 ? 7 : id === 1 ? 6 : 4.5);
    dialogue.src = `art/line${id}.wav`;
    dialogue
      .play()
      .then(() => {
        if (!opt.mute && opt.voice) song.volume = opt.music * 0.005;
      })
      .catch(() => {
        song.volume = opt.music / 100;
      });
  }
  dialogue.onended = () => {
    song.volume = opt.music / 100;
  };
  function silence() {
    stopWind();
    dialogue.pause();
    song.volume = opt.music / 100;
  }
  function save() {
    if (opt.mute || !opt.sfx) stopWind();
    try {
      localStorage.setItem('invasion-v1', JSON.stringify(opt));
    } catch {}
    song.volume = opt.music / 100;
    song.muted = opt.mute || !opt.music;
    dialogue.volume = opt.voice / 100;
    dialogue.muted = opt.mute || !opt.voice;
    soundButton();
    syncMenuMusic();
  }
  function tempo(slow) {
    const rate = slow ? Rules.feedback.rate : 1;
    const changed = song.playbackRate !== rate;
    if (changed) song.playbackRate = rate;
    // Rejoin the flight at its current position after pause or a tempo change.
    if (state.mode === 'playing' && (changed || !wind) && state.game.rain.length) {
      const next = state.game.rain[0];
      if (next.layer != null) {
        const progress = 1 - (next.at - state.game.b) / Rules.meteorFlight;
        meteorPass((Rules.meteorFlight * 60) / Rules.BPM, progress);
      }
    }
    $('stage').classList.toggle('slow', slow);
  }

  return {
    unlockAudio, sound, impact, meteorPass, meteorBlast, charm, speak, silence, save, tempo,
    syncMenuMusic, toggleMute,
  };
}
