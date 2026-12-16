# Kouroshtopia: Invasion · developer guide

## Run and edit

`Game/` is the entire playable site. Change a source file, save and reload `Game/index.html`. There is no generated JavaScript bundle to update. The page loads classic scripts in dependency order so `file://` launches work without a server. Each file exports a single factory, class or namespace. `src/main.js` creates one application context and installs the listeners once.

| Change | Start here, relative to `Game/src/` |
|---|---|
| Chart, defense health, tier prices, ability costs, parry timing | `core/rules.js` |
| Two-per-category store rolls, board space, triple merges | `core/market.js` |
| Movement, guard damage, casts, income, victory and timeout | `core/siege.js` |
| Start, pause, four-beat count-in, retry, input calibration | `controller.js` |
| Keyboard, mouse and touch routing | `input.js` |
| Sound effects, track speed, voice ducking, volume | `audio.js` |
| Public metal score and offline mix | [Audio production notes](Audio/README.md) |
| English/Persian copy and voice ID mapping | `content.js` |
| Simulation event → sound, particles, pose or subtitle | `feedback.js` |
| Canvas primitives and positioning, projected stage geometry | `render/canvas.js`, `render/set.js` |
| Smoke, fog, canal, windows, birds and escaping townspeople | `render/city.js`, `develop/SpriteSources/city.py` |
| Pivoting spotlights, floor illumination and portal gas | `render/concert.js` |
| Fracture paths, falling architecture and persistent ruins | `render/castle.js`, `feedback.js` |
| Headbang, walking, hit, attack and defeat poses | `render/actors.js` |
| Troop role icons, attacks, support and healing | `render/troops.js`, `feedback.js` |
| Rage and victory hand, elbow and beat movement | `render/horns.js`, `Game/art/horns*.svg` |
| Meteor flight, gate explosions and camera kick | `render/meteors.js`, `feedback.js`, `audio.js` |
| Layer order, lighting, capture rings and transient effects | `render/stage.js` |
| Settings, results, cooldowns, card glyphs and colors | `ui/panels.js`, `ui/hud.js`, `ui/shop.js` |

The five stylesheets in `Game/styles/` load from shared stage geometry to menus, combat HUD, shop and responsive overrides. Sizing uses the 16:9 stage as the container. Armies travel left to right in both languages. Mirror only the Persian reading order, not the lanes or physical key placements.

## State and timing

`app.state.game` is one `Siege` per song. `app.state` keeps navigation and UI selections apart from the combat model. `app.opt` is persisted under `invasion-v1`; the current army, wallet and progress are not saved. Event handlers read the current `state.game` at action time. Do not retain a reference across retries.

```
home → loading → playing → outro → end → home or loading
                   ↕
              paused → count → playing
```

`controller.sync()` reads the battle song playhead in seconds and converts it to fractional beats (`currentTime × BPM / 60`). This happens before input judgment and before drawing. `Siege.advance()` catches up integer beats in order, even after a slow frame. Combat uses unadjusted beats; only the rhythm check sees the input offset. Effects use song seconds. The post-song outro runs on elapsed time.

`#menuSong` loops independently at 90 BPM. `audio.syncMenuMusic()` plays it only on the visible home screen, including the guide and settings. The menu performers and light pulses follow its playhead, with elapsed time as a silent fallback. The city and sweeping lamps always use elapsed time so they don't jump when the track loops. Browsers that block autoplay get a **Play music** button until the first successful gesture.

For Mia's attack, `warning` holds an absolute deadline. `Rules.feedback` defines the wind-up, slow interval, permitted input window and playback rate. As the deadline approaches, `audio.tempo()` slows the media element, so soldiers, music, particles and incoming attacks slow together. Do not multiply the simulation delta by the rate again. Q has no normal cast or cooldown. `Siege.deflect` gates both the shield button and keyboard action. A successful Q clears the warning and blocks the hit; missing the deadline costs 20 HP.

R queues a launch and a landing per meteor in `Siege.rain`, one pair per beat. Keep `Rules.meteorFlight` between zero and one beat to preserve event order. Only landing damages guards and the targeted layer. `Meteors.targets` supplies both the end of each arc and the centre of its explosion. The camera kick decays in song time, leaving the timing ring and HUD stationary. The stereo pass follows the remaining flight when the playback rate changes. The impact sound starts from the landing event, never from a timer.

## Adding events and content

1. **Actions:** decide the outcome in `core/siege.js`, then use `this.emit(name, payload, optionalDetail)`. The simulation needs neither audio nor browser APIs. Handle the presentation in `feedback.js`. Never rely on an animation finishing to deliver damage.
2. **Poses:** original flat cutouts live in `develop/SpriteSources/`. Each WebP atlas contains equal-width body parts. `frontman.webp` contains torso, head, strumming arm, lower body and articulated sleeve at 2× source resolution. `soloist.webp` contains torso, head, conducting arm and microphone; `rig0`–`rig5` contain core, action limb, left and right legs. These smaller rigs use 4× resolution. For a new pose, record its start at `scene.time`, blend it using `age()`, and clear its timestamp in `controller.resetPoses()`.
3. **Shop:** keep item IDs stable. Add a catalog entry, assign an offer pool and specify whether it enters `owned` or is consumed. Keep eligibility in `canBuy()` so affordability and click behavior agree. Give the same index a target and glyph in `ui/shop.js`. Target tags drive both labels and purchase highlights. Permanent upgrades pay half price on sale.
4. **Dialogue:** the source is `MoodBoard/Dialouge/KoumanDialouge.md`. Add the two subtitles in `content.js`, save the Persian clip as `Game/art/line<ID>.wav`, and trigger `speak(ID)` from the matching event. If a line is long, allow enough subtitle beats in `audio.js`.
5. **Art:** `CanvasKit.prepareFrame()` sizes both canvases up to 2688 × 1512 physical pixels using the viewport and device pixel ratio. Draw in 1344 × 756 design coordinates. The army camera magnifies the world and rhythm cues around the same origin. When moving the capture or deflection target, update the corresponding touch region in `styles/hud.css` for both views.

### Shop input

The primary pointer button buys an offer or sells an equipped boost immediately. For barracks, `selectCell()` in `ui/shop.js` recognizes two presses on the same soldier within 400 ms. It compares the unit object because the HUD can replace the buttons between presses. A merge replaces the unit, so the second press cannot accidentally sell the newly promoted soldier. `Siege.refund()` supplies the displayed and credited amount.

`paintStats()` reads current combat modifiers from `Siege`. `trade()` samples the item's effect and wallet before and after the transaction, and `receipt()` displays the difference for four beats independently of tutorial notices. Keep `effectValue()` and `effectLabel()` in sync with the catalog. The next E reward includes the Glass Pick bonus before the catch. Boosted strikes retain their fractional remainder on each target, reset on a new defense.

## Rebuilding the cutouts

Download the [Real-ESRGAN anime 6B ONNX export](https://huggingface.co/julienkay/Real-ESRGAN-onnx/resolve/1ce5efdac214aba21df96f678ccbb8f823c4ab56/onnx/RealESRGAN_x4plus_anime_6B.onnx) outside the repository. `enhance.py` verifies its SHA-256, restores detail on the intact RGB drawings, then `build_rigs.py` applies the joint masks. The original HUD images and runner are in `develop/SpriteSources/hud/`. Rebuild from the repository root with Python 3.11 and ImageMagick 7:

```sh
python -m pip install pillow==13.0.0 numpy==2.4.6 onnxruntime==1.32.0 aggdraw==1.5.0 scipy==1.17.1
python -B develop/SpriteSources/build_rigs.py /path/to/RealESRGAN_x4plus_anime_6B.onnx
python -B develop/SpriteSources/city.py
magick -background none -density 384 develop/SpriteSources/deflect.svg -resize 256x256 -depth 8 Game/art/q.png
```

The browser only needs the finished assets in `Game/art/`. When changing atlas dimensions or cell counts, update the corresponding `actors.js` constants and version the script and image URLs together.

Trace in the original PNG's pixel coordinates. The generator supersamples the outlines and paints the normally hidden surfaces underneath. Keep Kourosh's neck on the torso, his beard on the head, and the head pivot inside their overlap at `(161, 42)`. Mia's corresponding pivot is `(49, 51)`. Change the outlines and `render/actors.js` pivots together. Inspect both extremes of a heavy beat, a hit, Rage, and the defeat pose; a neutral frame alone won't show exposed edges.

For the horns gesture, rotate the sleeve and upper arm around `(111, 81)` under the shoulder armor. `Horns.lift()` rotates the resting elbow `(86, 137)` about that point. Both SVGs share the resulting elbow in torso space, using local anchors `(70, 22)` and `(44, 132)`. Check the lift and return during W, plus the win pose, in both cameras.

Soldiers use hand-drawn Bézier paths in `soldiers.py` in **4× restored pixels**. Their original alpha includes road and shadow pixels. Trace the ink, paint hidden joints beneath, and return the body, moving arm, rear leg and front leg in that order. Divide by four when placing pivots in `actors.js`. Check the widest stride and both extremes of the strike on a contrasting background.

## Troop feedback

`Siege.nextWave` previews the next **occupied** row. The four rows take turns every three beats, including empty rows. Role paths in `Troops` are used as SVG in the HUD and as `Path2D` on the battlefield. The emblem color identifies the ability; the border and Roman numeral identify the tier.

`strike(troop, hit)` reports each target before removal, including every guard hit by the Marshal. `hit.damage` is the actual HP lost after rounding and overkill, or `hit.panel` identifies a shield instead. `feedback.js` combines numbers for the same target on the same beat. The Warden's mark persists until the guard falls, even if another attack finishes it. `guardDown(guard, healed)` carries the health actually restored.

## City animation

`city.py` rebuilds the skyline, foreground and vapor texture atlas from the two `*-original.webp` files. The `#atmosphere` canvas shares the `#city` transform with the skyline so smoke and pedestrians stay registered during parallax. Draw distant effects in the painting's 1344 × 756 coordinates, and keep the fog at street level and the near water on `world` below the cast. `City.draw()` uses song time, caps distant updates at 30 Hz and holds a stationary view for reduced motion. The two groups of civilians are scenery, independent of combat.

`unlight()` removes painted-in concert lights and builds `horizon.webp` for the sky behind the spires. `vortex()` paints `vortex.webp` in polar coordinates. The lamp yokes, lenses, shafts and floor pools use a shared aim point. Rotate the gas in local coordinates before flattening it to fit the portal; the gate bars are drawn separately.

Each entry in `Castle` traces one breakable section in defense order. A far section uses `#skyline` and moves with the city. A near section uses `#wings`. Remaining wall HP controls the active crack. Cleared sections come from `layer - 1`, or ten on victory. The `breach` event reports the **next** layer; `end('win')` triggers the final collapse instead. The transient effect only animates debris, so retry, reduced motion and frame skips all show the correct castle.

## Verify a change

Run `node --test tests/siege.test.cjs` from the repository root. The tests load the same core scripts as the game and require no browser dependencies. For UI changes, exercise these paths in a desktop browser and a landscape touch viewport:

- Catch the first three souls, hire, open the shop, buy and resell a passive, then switch camera views. Inspect a soldier once and double-click it to sell. Repeat with touch.
- Press Q early during the first warning at song time 0:32. Press again during the cyan window. Check that music returns to normal speed immediately. Let the next attack land.
- Pause during a wind-up, resume, then retry after defeat. Check that the new run starts at full health and normal speed.
- Switch to Persian, inspect prices and wallet, and confirm the guitar ring stays tappable with the drawer open.
- Test a Git-only export with no private `siege.mp3`. The second `<source>` must play the original `clockwork.mp3` track.
