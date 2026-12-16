# Kouroshtopia: Invasion

Open [Game/index.html](Game/index.html) in a desktop browser to play. No install or build step is required. For a local web server use `python -m http.server 8137 --bind 127.0.0.1 --directory Game` and open http://127.0.0.1:8137/.

- [Controls and game files](Game/README.md)
- [Developer guide](develop/Architecture.md)
- [Original design document](develop/Kouroshtopia%20-%20Game%20Design%20Document.md)
- [Concept art](develop/Kouroshtopia%20-%20Gameplay%20Concept.jpg)
- [Persian dialogue notes](develop/MoodBoard/Dialouge/KoumanDialouge.md)

### Audio and local references

The repository includes an original backing track. To use your licensed copy of **Extreme Metal Power Up** locally, copy the full-length MP3 to `Game/art/siege.mp3`. This file, `develop/Music/` (including the certificate), raw reference photos, design PDFs and release ZIPs are ignored by Git. Keep a separate backup of the local originals. Only serve the `Game/` directory when testing.

### Testing

Run `node --test tests/siege.test.cjs` with Node.js 20+ to check the combat clock, deflections, trades, reactions and a full simulated siege. The game itself needs no Node.js runtime.
