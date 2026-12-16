'use strict';
/** Owns Web Audio synthesis, music playback speed, subtitle cues and temporary ducking for dialogue. */
function createMixer(app) {
  const { state, opt, song, $ } = app;
  const dialogue = $('dialogue');
  const { tr, T, lines } = app.text;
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
    dialogue.pause();
    song.volume = opt.music / 100;
  }
  function save() {
    try {
      localStorage.setItem('invasion-v1', JSON.stringify(opt));
    } catch {}
    song.volume = opt.music / 100;
    song.muted = opt.mute || !opt.music;
    dialogue.volume = opt.voice / 100;
    dialogue.muted = opt.mute || !opt.voice;
    $('soundBtn').innerHTML = `<svg><use href="#${opt.mute ? 'silent' : 'sound'}"/></svg>`;
    $('soundBtn').ariaLabel = T(opt.mute ? 'unmute' : 'mute');
  }
  function tempo(slow) {
    const rate = slow ? Rules.feedback.rate : 1;
    if (song.playbackRate !== rate) song.playbackRate = rate;
    $('stage').classList.toggle('slow', slow);
  }

  return { unlockAudio, sound, impact, charm, speak, silence, save, tempo };
}
