# Kouroshtopia: Invasion

**[Play in your browser](https://amirsalarsoley.github.io/kouroshtopia-invasion/)** · Desktop and landscape mobile · English / فارسی

One rock song. Ten castle defenses. Catch souls on the beat, recruit a clockwork army and turn Mia’s attacks against the gate before the last note.

Press **E** as the rings meet. After three catches, press **1** to recruit your first soldier. **B** opens the shop, **W** speeds up your army, and **R** calls down meteors. Save **Q** for the cyan deflection prompt. On a phone, tap the matching controls.

## Run locally

Open [Game/index.html](Game/index.html) in a desktop browser. No install or build step is required. For a local web server use `python -m http.server 8137 --bind 127.0.0.1 --directory Game` and open http://127.0.0.1:8137/.

- [Controls and game files](Game/README.md)
- [Developer guide](develop/Architecture.md)
- [Original design document](develop/Kouroshtopia%20-%20Game%20Design%20Document.md)
- [Concept art](develop/Kouroshtopia%20-%20Gameplay%20Concept.jpg)
- [Persian dialogue notes](develop/MoodBoard/Dialouge/KoumanDialouge.md)

### Audio and local references

The menu loops [**Before the Breach**](Game/art/menu.mp3). Choose **Play music** if your browser waits for a tap. Starting a siege switches to [**Iron Refrain**](Game/art/clockwork.mp3), an original 3:36 metal instrumental with double-tracked guitars, bass and double-kick drums. [Score, production notes and credits](develop/Audio/README.md). Drum samples provided by DrumGizmo.org.

To use your licensed copy of **Extreme Metal Power Up** locally, copy the full-length MP3 to `Game/art/siege.mp3`. This file, `develop/Music/` (including the certificate), raw reference photos, design PDFs and release ZIPs are ignored by Git. Keep a separate backup of the local originals. Only serve the `Game/` directory when testing.

### Testing

Run `node --test tests/siege.test.cjs` with Node.js 20+ to check the combat clock, deflections, trades, reactions and a full simulated siege. The game itself needs no Node.js runtime.

On pushes to `main`, [GitHub Actions](.github/workflows/pages.yml) runs the tests and publishes just `Game/` to GitHub Pages with the original backing track.
