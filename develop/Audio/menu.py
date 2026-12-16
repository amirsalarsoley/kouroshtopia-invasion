"""Before the Breach — a 24-bar, half-time companion to Iron Refrain."""
import subprocess

import imageio_ffmpeg
import numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d

from render import OUT, RNG, SR, STEP, cabinet, drum, eq, fade, filt, pluck

SIZE = 24 * 16 * STEP
# Open-string voicings: let the high common tones ring over the changes.
VOICES = {
    "E": (40, 47, 55, 59, 64), "C": (48, 55, 59, 64, 67),
    "G": (43, 50, 55, 59, 62), "D": (50, 57, 62, 64, 66),
    "A": (45, 52, 57, 60, 64), "F": (41, 48, 57, 60, 65),
    "B": (47, 54, 59, 63, 66),
}
CHANGES = "ECEGAFCB" "EECDAGEF" "ECGDACFB"
# Each answer leaves space for the delayed guitar on the other side.
CALL = (
    [(0, 71, 5), (6, 72, 2), (8, 71, 3), (11, 67, 4)],
    [(2, 64, 6), (10, 67, 2), (12, 71, 3)],
    [(0, 76, 7), (8, 74, 2), (10, 71, 5)],
    [(4, 67, 5), (10, 62, 5)],
    [(0, 69, 6), (6, 71, 2), (8, 72, 6)],
    [(0, 69, 4), (4, 65, 6), (12, 64, 3)],
    [(2, 67, 4), (6, 64, 6)],
    [(0, 66, 4), (4, 63, 7)],
)
ANSWER = (
    [(0, 76, 6), (6, 74, 2), (8, 71, 5), (14, 67, 2)],
    [(0, 72, 6), (8, 71, 4), (12, 67, 3)],
    [(0, 74, 5), (6, 71, 2), (8, 67, 7)],
    [(2, 69, 3), (5, 71, 3), (8, 66, 6)],
    [(0, 69, 5), (6, 72, 2), (8, 76, 6)],
    [(0, 79, 5), (5, 76, 2), (7, 72, 6)],
    [(0, 69, 6), (8, 65, 7)],
    [(0, 66, 4), (4, 63, 6)],
)


def place(bus, step, take):
    """Wrap ringing strings and cymbal tails back into the first bar."""
    i = round(step * STEP) % SIZE
    n = min(SIZE - i, len(take))
    bus[i:i+n] += take[:n]
    bus[:len(take)-n] += take[n:]


def level(bus, db):
    rms = np.sqrt(np.mean(bus.reshape(24 * 16, -1) ** 2, axis=1))
    return bus * np.float32(10 ** (db / 20) / np.percentile(rms, 94))


def arrange():
    clean, heavy, kit = [np.zeros((SIZE, 2), "f") for _ in range(3)]
    bass, lead = [np.zeros(SIZE, "f") for _ in range(2)]
    for bar, chord in enumerate(CHANGES):
        start = bar * 16
        notes = VOICES[chord]
        root = notes[0]
        middle = 8 <= bar < 16
        # A clockwork pattern in groups of 3+3+2. Alternate strings across the room.
        picking = (0, 1, 3, 4, 2, 3, 4, 3) if bar % 2 == 0 else (0, 1, 2, 3, 4, 3, 2, 1)
        for j, string in enumerate(picking):
            if middle and j not in (0, 3, 6):
                continue
            take = pluck("green", notes[string], 6 * STEP, cents=RNG.normal(0, 2))
            pan = np.array([.53, 1] if j % 2 else [1, .53])
            place(clean, start + 2*j + RNG.uniform(0, .028),
                  take[:, None] * pan * (1 if j in (0, 3, 6) else .62))

        rhythm = [(0, 5), (6, 1), (7, 1), (8, 3), (12, 2), (15, 1)] if middle else [(0, 10), (12, 3)]
        for step, length in rhythm:
            n = STEP * length
            t = np.arange(n) / SR
            freq = 440 * 2 ** ((root - 12 - 69) / 12)
            low = np.sin(2*np.pi*freq*t) * (1-np.exp(-240*t)) * np.exp(-.6*t)
            pick = pluck("black", root, n, cents=-1200)
            place(bass, start + step, fade(low + .18 * np.tanh(2*pick), 800))
            if bar < 4 or bar >= 22 or (bar < 8 and step):
                continue
            for side, color in enumerate(("black", "green")):
                for k, interval in enumerate((0, 7)):
                    take = pluck(color, root + interval, n, mute=length < 3, cents=side*7-3)
                    place(heavy[:, side], start + step + k*.015 + RNG.uniform(0, .024), take)

        if not middle:
            for step, note, length in (CALL if bar < 8 else ANSWER)[bar % 8]:
                take = pluck("black", note, length*STEP, vibrato=True,
                             bend=1.5 if note in (76, 79) and step == 0 else 0)
                place(lead, start + step + .024, take)

        def hit(step, name, gain):
            sample = drum(name, "medium" if gain < .16 else "hard")
            place(kit, start + step + RNG.uniform(0, .015), sample * gain * RNG.uniform(.91, 1))

        hit(0, "Kick Right", .20)
        if bar % 8 == 0:
            hit(0, "Crash Left", .05)
        if bar < 4 or bar >= 22:
            hit(8, "Floor Tom", .10)
        else:
            hit(8, "Snare", .17)
            hit(6 if middle else 10, "Kick Left", .15)
            hit(12, "Kick Right", .17)
            for step in range(0, 16, 2 if middle else 4):
                hit(step, "Ride" if bar >= 16 else "Closed Hat", .033 if step % 4 else .047)
        if bar in (7, 15, 21):
            for j, name in enumerate(("Tom 1", "Tom 2", "Tom 3", "Floor Tom")):
                hit(12+j, name, .13)

    clean = level(filt(eq(filt(clean, 115), 2700, -3), 7200, "lowpass"), -23)
    bass = level(filt(bass, 2400, "lowpass"), -19)
    for side, impulse in enumerate((1, 6)):
        heavy[:, side] = level(cabinet(heavy[:, side], impulse, 1.55)[:SIZE], -22)
    lead = level(cabinet(lead, 12, 1.6, True)[:SIZE], -23)
    air = clean + lead[:, None]
    for delay, amount in ((3, .27), (6, .14), (9, .07)):
        air[:, (delay // 3) % 2] += np.roll(lead, delay * STEP) * amount
    mix = air + heavy + kit + bass[:, None]
    send = filt((air + kit * .46).mean(1), [340, 5400], "bandpass")
    for side in range(2):
        ir = RNG.standard_normal(3*SR) * np.exp(-np.arange(3*SR) * 3.8 / SR)
        ir[:1320 + 450*side] = 0
        tail = signal.oaconvolve(send, (.29 * ir / np.linalg.norm(ir)).astype("f"))
        mix[:, side] += tail[:SIZE]
        mix[:len(tail)-SIZE, side] += tail[SIZE:]
    mix = eq(filt(mix, 30), 520, -3.5, .7)
    power = uniform_filter1d((mix**2).mean(1), 4600, mode="wrap")
    mix = np.tanh(mix * (1 + power[:, None] / .037)**-.25)
    mix *= .79 / np.max(np.abs(mix))
    mix[:96] *= np.linspace(0, 1, 96)[:, None]
    return fade(mix, 96)


if __name__ == "__main__":
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y",
                    "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "192k", "-metadata", "title=Before the Breach",
                    "-metadata", "album=Kouroshtopia: Invasion", "-metadata", "genre=Metal",
                    "-metadata", "comment=Drum samples provided by DrumGizmo.org (CC BY 4.0)",
                    str(OUT)], input=arrange().astype("<f").tobytes(), check=True)
