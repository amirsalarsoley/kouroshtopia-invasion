"""Render Iron Refrain offline. See README.md for instrument sources and setup."""
from functools import lru_cache
from pathlib import Path
import sys
import subprocess

import imageio_ffmpeg
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

import score

SR = 44100
STEP = SR // 6
SIZE = 81 * 16 * STEP
RNG = np.random.default_rng(324)
CACHE = Path(sys.argv[1])
OUT = Path(sys.argv[2])
PITCHES = "c db d eb e f gb g ab a bb b".split()


def filt(x, freq, kind="highpass", order=2):
    sos = signal.butter(order, freq, btype=kind, fs=SR, output="sos")
    return signal.sosfilt(sos.astype("f"), x.astype("f", copy=False), axis=0)


def eq(x, freq, db, q=1):
    amp = 10 ** (db / 40)
    w = 2 * np.pi * freq / SR
    alpha = np.sin(w) / (2 * q)
    m = -2 * np.cos(w)
    return signal.lfilter(np.array([1 + alpha * amp, m, 1 - alpha * amp], "f"),
                          np.array([1 + alpha / amp, m, 1 - alpha / amp], "f"), x, axis=0)


def level(x, target):
    # Match the sustained level of the loudest sections, not the longest silence.
    rms = np.sqrt(np.mean(x.reshape(324 * 4, -1) ** 2, axis=1))
    return x * np.float32(10 ** (target / 20) / np.percentile(rms, 94))


def add(track, i, samples):
    start, end = max(i, 0), min(i + len(samples), len(track))
    if end > start:
        track[start:end] += samples[start - i:end - i]


def fade(x, length):
    n = min(length, len(x))
    x[-n:] *= np.linspace(1, 0, n).reshape((n,) + (1,) * (x.ndim - 1))
    return x


def pitch(name):
    return 12 * int(name[-1]) + PITCHES.index(name[:-1])


@lru_cache(None)
def bank(color, mute):
    path = CACHE / "guitar" / color
    result = {}
    for file in sorted(path.glob("staccato*.wav" if mute else "twang*.wav")):
        key = pitch(file.stem.split("_")[1])
        result.setdefault(key, []).append(file)
    return result


@lru_cache(None)
def load(file):
    x, rate = sf.read(file, dtype="float32")
    assert rate == SR
    start = max(0, np.argmax(np.abs(x) > 0.075 * np.max(np.abs(x))) - 100)
    x = x[start:]
    # Correct the average tuning but retain the pick's transient pitch rise.
    n = pitch(file.stem.split("_")[1])
    fundamental = 440 * 2 ** ((n - 69) / 12)
    region = x[500:8500 if file.stem.startswith("staccato") else 19500]
    bins = np.abs(np.fft.rfft(region * np.hanning(len(region)), SR * 2))
    peaks, weights = [], []
    for overtone in range(1, 6):
        center = 2 * fundamental * overtone
        lo, hi = round(center * .975), round(center * 1.028)
        k = lo + np.argmax(bins[lo:hi])
        peaks.append(k / center)
        weights.append(bins[k] ** 2)
    return x / max(.015, x[:4000].std()), np.average(peaks, weights=weights)


def pluck(color, note, duration, mute=False, cents=0, vibrato=False, bend=0):
    choices = bank(color, mute)
    base = min(choices, key=lambda n: abs(n - note))
    takes = choices[base]
    raw, tuning = load(takes[RNG.integers(len(takes))])
    t = np.arange(duration) / SR
    speed = 2 ** ((note - base + cents / 100) / 12) / tuning
    if vibrato:
        bend_in = np.clip((t - .025) / .1, 0, 1) - 1
        wobble = .21 * np.sin(t * 2 * np.pi * RNG.uniform(5.1, 6.2)) * np.clip((t - .14) * 6, 0, 1)
        pos = np.cumsum(speed * 2 ** ((wobble + bend * bend_in) / 12))
    else:
        pos = t * SR * speed
    y = np.interp(pos, np.arange(min(len(raw), int(pos[-1]) + 2)),
                  raw[:int(pos[-1]) + 2], right=0).astype("f")
    y[:36] *= np.linspace(0, 1, 36)
    if mute:
        # Let the pick through, then damp the string against the bridge.
        y *= np.exp(-t * 16)
    return fade(y, 780 if mute else 420)


def cabinet(x, impulse, gain, lead=False):
    # Tight preamp -> two clipping stages -> real close-miked 4x12 cabinet.
    x = eq(filt(x, 114), 1050, 5, .7)
    x = filt(x, 7500, "lowpass")
    x = signal.resample_poly(x, 2, 1)
    x = np.tanh(gain * x)
    x = signal.sosfilt(signal.butter(1, 145, fs=SR * 2, btype="highpass",
                                     output="sos").astype("f"), x)
    x = np.tanh(3.8 * x + .23 * x * x)
    x = signal.resample_poly(x, 1, 2)
    file = next((CACHE / "ir").glob(f"Jesters*/Impulses/44*/{impulse}_*.wav"))
    ir, sr = sf.read(file, dtype="float32")
    assert sr == SR
    x = signal.oaconvolve(x, ir)[:SIZE]
    x = eq(filt(x, 100 if lead else 75), 490, -3 if lead else -5, .82)
    x = eq(x, 6050, 3.8, 1.5)
    return filt(x, 6600 if lead else 8750, "lowpass", 3)


def guitars():
    stereo = np.zeros((SIZE, 2), "f")
    for side, color in enumerate(["black", "green"]):
        di = np.zeros(SIZE, "f")
        dynamics = np.ones(SIZE, "f")
        for bar in range(81):
            if bar < 8 or 56 <= bar < 60:
                dynamics[bar * 16 * STEP:(bar + 1) * 16 * STEP] = (
                    .36 if bar < 4 else .67 if bar < 8 else .82)
            for step, fret, length, mute in score.chords(bar):
                i = (bar * 16 + step) * STEP + int(RNG.normal(50 + 145 * side, 96))
                size = int(STEP * length * (RNG.uniform(.67, .88) if mute else .984))
                cents = (side - .5) * 6 + RNG.normal(0, 2)
                for string, offset in enumerate([0, 7, 12]):
                    if mute and string == 2:
                        continue
                    lag = int(string * RNG.uniform(83, 164))
                    take = pluck(color, 40 + fret + offset, size - lag, mute, cents)
                    strength = ([1, .42] if mute else [1, .81, .57])[string]
                    add(di, i + lag, take * strength * RNG.uniform(.84, 1.14))
        amp = cabinet(di, [1, 6][side], 2.3)
        amp = level(amp, -14.45) * dynamics
        stereo[:, side] += amp
        stereo[:, 1 - side] += amp * .12
    return stereo


def bass():
    # A pick attack, octave-down grit, and phase-restarted low string.
    track = np.zeros(SIZE, "f")
    for bar in range(81):
        for step, fret, length, mute in score.chords(bar):
            i = (16 * bar + step) * STEP
            n = int(STEP * length * (.92 if mute else 1))
            t = np.arange(n) / SR
            f = 440 * 2 ** ((28 + fret - 69) / 12)
            string = np.sin(2 * np.pi * f * (t + .0006 * (1 - np.exp(-45*t))))
            string *= 1 - np.exp(-430*t)
            attack = pluck("black", 40 + fret, n, cents=-1200)
            grit = filt(np.tanh(attack * 2.8), 115)
            y = (1.16 * string + .31 * grit) * np.exp(-t * (.34 if not mute else 1.8))
            add(track, i, fade(y, 490) * (.32 if bar < 4 else .72 if bar < 8 else 1))
    return level(filt(track, 3800, "lowpass"), -12.6)


def melody():
    di = np.zeros(SIZE, "f")
    harmony = np.zeros_like(di)
    thirds = {0: 3, 1: 3, 2: 5, 3: 7, 5: 8, 7: 10, 8: 12, 10: 14, 11: 14}
    for bar in range(81):
        for step, offset, length in score.lead(bar):
            size = length * STEP
            i = (bar * 16 + step) * STEP + int(RNG.normal(57, 82))
            bend = 2 if (bar, step) in [(48, 0), (50, 8), (55, 0), (74, 10)] else 0
            note = 64 + offset
            add(di, i, pluck("black", note, size, vibrato=length > 2, bend=bend))
            if 32 <= bar < 40 or 72 <= bar < 80:
                delta = thirds[offset % 12] - offset % 12
                add(harmony, i + 355, pluck("black", note + delta, size, vibrato=True, cents=-5))
    main = level(cabinet(di, 12, 2.4, True), -21.3)
    second = level(cabinet(harmony, 4, 1.85, True), -25.2)
    stereo = np.column_stack((main + .34 * second, .8 * main + second))
    for k, mix in [(3, .22), (6, .11), (9, .055)]:
        stereo[k*STEP:, (k // 3) % 2] += main[:-k*STEP] * mix
    return stereo


@lru_cache(None)
def drum(name, strength):
    file = next((CACHE / "drums").rglob(f"* - {name} ({strength}).wav"))
    x, rate = sf.read(file, dtype="float32")
    x = signal.resample_poly(x, SR, rate, axis=0)
    if name.startswith("Kick"):
        x = eq(eq(filt(x, 32), 370, -5, .8), 3600, 4, .75)
        x = x.mean(1, keepdims=True)
        t = np.arange(len(x)) / SR
        x += (.32 * np.sin(2*np.pi*(53*t + 1.3*(1-np.exp(-58*t)))) * np.exp(-18*t))[:, None]
    elif name == "Snare":
        x = eq(eq(filt(x, 108), 190, 3), 5200, 2)
    elif "Tom" not in name:
        x = filt(x, 550)
    return x / x[:6000].std()


def drums():
    kit = np.zeros((SIZE, 2), "f")
    duck = np.ones(SIZE, "f")
    for bar in range(81):
        start = bar * 16 * STEP
        intro = bar < 4
        build = 4 <= bar < 8 or 60 <= bar < 64
        breakdown = 56 <= bar < 60
        verse = 24 <= bar < 40
        heavy = 8 <= bar < 24 or 40 <= bar < 56 or 64 <= bar < 80
        fill = bar % 8 == 7 or bar in (3, 19, 35, 51, 67)
        strength = .37 if intro else .75 if build else 1

        def hit(step, name, vol, soft=False):
            sample = drum(name, "medium" if soft else "hard")
            pos = start + round(step * STEP) + int(RNG.normal(0, 42))
            speed = RNG.uniform(.986, 1.016)
            take = signal.resample_poly(sample, 100, round(100 * speed), axis=0)
            add(kit, pos, take * (vol * strength * RNG.uniform(.94, 1.04)))

        if bar % 4 == 0 or bar in (6, 62):
            hit(0, "Crash Left" if bar % 8 == 0 else "Crash Right", .091)
        if bar == 80:
            hit(0, "Kick Right", .31)
            hit(0, "Snare", .24)
            hit(0, "Crash Right", .062)
            continue
        kicks = {i for i, _, _, muted in score.chords(bar) if not muted or i % 2 == 0}
        if heavy and bar % 8 in (2, 5, 6):
            kicks.update(range(8, 16))
        elif heavy:
            kicks.update([0, 1, 6, 7, 8, 9, 14, 15] if bar % 2 else [0, 3, 4, 6, 8, 11, 12, 13])
        if breakdown:
            kicks = {i for i, *_ in score.chords(bar)}
        if intro:
            kicks = {0, 8}
        for index, step in enumerate(sorted(kicks)):
            if fill and step >= 12:
                continue
            hit(step, ["Kick Right", "Kick Left"][index % 2], .253 if step % 2 == 0 else .204)
            i = start + step * STEP
            duck[i:i+5300] *= 1 - .39 * np.exp(-np.arange(5300) / 1820)
        if heavy and bar % 8 in (2, 6):
            # Short alternating double-pedal flurries, resolving on the one.
            for step in (8.5, 9.5, 12.5, 13.5, 14.5, 15.5):
                hit(step, "Kick Left", .157)
        snares = [8] if breakdown or intro else [4, 12]
        if heavy and bar % 8 in (1, 2, 5, 6):
            snares = [2, 6, 10, 14]
        for step in snares:
            if not fill or step < 10:
                hit(step, "Snare", .214)
        if not intro and not fill and bar % 4 == 1:
            hit(7, "Snare", .047, True)
        if fill:
            for j, name in enumerate(["Snare", "Snare", "Tom 1", "Tom 2", "Tom 3", "Floor Tom"]):
                hit(10 + j, name, .164 if j != 1 else .107, j == 1)
            if bar in (7, 39, 63):
                hit(14.5, "Snare", .111)
                hit(15.5, "Snare", .185)
        for step in range(0, 10 if fill else 16, 4 if intro or breakdown else 2):
            if step == 0 and bar % 4 == 0:
                continue
            if intro or build:
                hit(step, "Closed Hat" if step < 14 else "Open Hat", .041)
            elif breakdown:
                hit(step, "China", .066)
            elif verse and bar < 32:
                hit(step, "Open Hat" if step % 4 == 0 else "Closed Hat", .044)
            elif bar % 8 in (2, 3, 6, 7):
                hit(step, "Ride Bell" if step % 4 == 0 else "Ride", .049)
            else:
                hit(step, "Crash Right" if step % 4 == 0 else "Open Hat", .059 if step % 4 == 0 else .035)
        if bar % 8 in (1, 5) and not intro:
            hit(8, "China", .069)
    return kit, duck


def master(x):
    x = filt(x, 29)
    x = eq(x, 178, 1.6, 1.05)
    x = eq(x, 580, -4.7, .69)
    x = eq(x, 1090, -2, 1.25)
    x = eq(x, 6550, 4.4, 1.26)
    x = filt(x, 14500, "lowpass")
    # Pull the intro and interlude back so the three drops hit on the lights.
    x *= np.interp(np.arange(SIZE), np.array([0, 16, 30, 32, 223, 224, 239, 255, 256, 324]) * 4 * STEP,
                   [.67, .72, .78, 1, 1, .8, .8, .93, 1, 1])[:, None]
    # Stereo-linked bus compression followed by a short look-ahead limiter.
    power = uniform_filter1d((x**2).mean(axis=1), 4600)
    x *= (1 + power[:, None] / .063) ** -.24
    x = np.tanh(x * 1.63)
    gain = np.minimum(1, .815 / np.maximum(.001, maximum_filter1d(abs(x).max(1), 800)))
    x *= uniform_filter1d(gain, 340)[:, None]
    x[:160] *= np.linspace(0, 1, 160)[:, None]
    return fade(x, SR)


def render():
    kit, duck = drums()
    stems = [kit, bass()[:, None] * duck[:, None], guitars(), melody()]
    for stem in stems:
        print("Stereo or mono stem RMS (dB):", round(float(10 * np.log10(np.mean(stem**2))), 1))
    # Short, diffuse room return on snare, cymbals and lead guitar.
    send = filt((kit + stems[-1]).mean(1), [470, 6100], "bandpass")
    mix = sum(stems)
    for side in range(2):
        t = np.arange(SR) / SR
        ir = RNG.standard_normal(SR) * np.exp(-t * 8.4)
        ir[:890 + 334 * side] = 0
        ir *= .17 / np.linalg.norm(ir)
        mix[:, side] += signal.oaconvolve(send, ir.astype("f"))[:SIZE]
    mix = master(mix)
    assert np.isfinite(mix).all() and len(mix) == 216 * SR
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error",
                    "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "192k", "-metadata", "title=Iron Refrain",
                    "-metadata", "album=Kouroshtopia: Invasion", "-metadata", "genre=Metal",
                    "-metadata", "comment=Drum samples provided by DrumGizmo.org (CC BY 4.0)",
                    str(OUT)], input=mix.astype("<f").tobytes(), check=True)


if __name__ == "__main__":
    render()
