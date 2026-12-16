# Iron Refrain & Before the Breach

The public version of Kouroshtopia plays `Game/art/clockwork.mp3`. This is a pre-rendered original instrumental. Neither the player nor the renderer needs the local licensed track.

`menu.py` scores and renders **Before the Breach** (`Game/art/menu.mp3`), a separate 64-second menu loop at 90 BPM. It uses the same guitars, cabinets and kit, with ringing arpeggios, a half-time middle riff and a higher guitar answer. Cymbal, delay and room tails wrap back into the opening bar.

`score.py` contains the riffs and lead parts. `render.py` performs and mixes them offline. The clock is 90 BPM, with 180 BPM double-time passages. At 44.1 kHz each sixteenth is 7,350 frames. The 81 bars total 9,525,600 stereo frames (216 seconds).

| Beats | Arrangement |
| --- | --- |
| 0–31 | Guitar call and response, then a palm-muted build |
| 32–95 | Galloping low E riff and first chorus |
| 96–159 | Half-time groove, then a harmonized chorus |
| 160–223 | Riff return, double kicks and lead break |
| 224–255 | Stop-start breakdown and rising tom fill |
| 256–323 | Final riff, twin-guitar chorus and last sustained E |

## Rebuild

Run from the repository root, replacing `CACHE` with a folder outside the repository. The first command requires Python 3.11+; `instruments.py` downloads and checks the sample banks. Use a fresh cache or reuse the same one for subsequent renders.

```sh
python -m pip install numpy==2.4.6 scipy==1.17.1 soundfile==0.14.0 imageio-ffmpeg==0.8.2
python -B develop/Audio/instruments.py CACHE
python -B develop/Audio/render.py CACHE Game/art/clockwork.mp3
python -B develop/Audio/menu.py CACHE Game/art/menu.mp3
```

The two rhythm takes use separate instruments, pick timing, detuning and cabinets. The bass combines a downshifted pick attack with a low fundamental; the lead has bends, vibrato and a dotted-eighth delay. After changing the score, check the three heavy entrances against `heavyPart()` in `Game/src/render/canvas.js`. Update the cache key in `Game/index.html` when replacing a published mix.

## Instruments and credits

- [Black and Green Guitars](https://github.com/sfzinstruments/karoryfer.black-and-green-guitars) by Karoryfer Samples, [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- Jester Dyne Productions, Jester’s Brutal Pack 1.0, CC0. Impulses 1, 4, 6 and 12 from the [cabinet collection](https://darwinscat.com/sound-utils/cabinet-ir-utility).
- **Drum samples provided by DrumGizmo.org**. [MuldjordKit](https://drumgizmo.org/wiki/doku.php?id=kits:muldjordkit) by Lars Muldjord and the DrumGizmo team, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). SFZ port by kinwie, stereo one-shots prepared by [Intuzu / Audizer](https://audizer.com/free-drum-kits/muldjord-kit/). The hits were resampled, sequenced, varied in pitch and dynamics, filtered, layered and mixed for this track.
