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
| Headbang, walking, hit, attack and defeat poses | `render/actors.js` |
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

`controller.sync()` reads the song playhead in seconds and converts it to fractional beats (`currentTime × BPM / 60`). This happens before input judgment and before drawing. `Siege.advance()` catches up integer beats in order, even after a slow frame. Combat uses unadjusted beats; only the rhythm check sees the input offset. Effects use song seconds. Only the menu and post-song outro run without a live music clock.

For Mia's attack, `warning` holds an absolute deadline. `Rules.feedback` defines the wind-up, slow interval, permitted input window and playback rate. As the deadline approaches, `audio.tempo()` slows the media element, so soldiers, music, particles and incoming attacks slow together. Do not multiply the simulation delta by the rate again. Q has no normal cast or cooldown. `Siege.deflect` gates both the shield button and keyboard action. A successful Q clears the warning and blocks the hit; missing the deadline costs 20 HP.

R queues a launch and a landing per meteor in `Siege.rain`, one pair per beat. Keep `Rules.meteorFlight` between zero and one beat to preserve event order. Only landing damages guards and the targeted layer. `Meteors.targets` supplies both the end of each arc and the centre of its explosion. The camera kick decays in song time, leaving the timing ring and HUD stationary. The stereo pass follows the remaining flight when the playback rate changes. The impact sound starts from the landing event, never from a timer.

## Adding events and content

1. **Actions:** decide the outcome in `core/siege.js`, then use `this.emit(name, payload, optionalDetail)`. The simulation needs neither audio nor browser APIs. Handle the presentation in `feedback.js`. Never rely on an animation finishing to deliver damage.
2. **Poses:** original flat cutouts live in `develop/SpriteSources/`. The transparent WebP atlases are four equal-width cutouts, not four successive frames. `frontman.webp` contains torso, head, strumming arm and lower body; `soloist.webp` contains torso, head, conducting arm and microphone. `rig0`–`rig5` contain core, action limb, left and right legs. For a new pose, record its start at `scene.time`, blend it using `age()`, and clear its timestamp in `controller.resetPoses()`.
3. **Shop:** keep item IDs stable. Add a catalog entry, assign an offer pool and specify whether it enters `owned` or is consumed. Keep eligibility in `canBuy()` so affordability and click behavior agree. Give the same index a target and glyph in `ui/shop.js`. Target tags drive both labels and purchase highlights. Permanent upgrades pay half price on sale.
4. **Dialogue:** the source is `MoodBoard/Dialouge/KoumanDialouge.md`. Add the two subtitles in `content.js`, save the Persian clip as `Game/art/line<ID>.wav`, and trigger `speak(ID)` from the matching event. If a line is long, allow enough subtitle beats in `audio.js`.
5. **Art:** both canvases use 1344 × 756 design pixels. The army camera magnifies the world and rhythm cues around the same origin. When moving the capture or deflection target, update the corresponding touch region in `styles/hud.css` for both views.

### Shop input

The primary pointer button buys an offer or sells an equipped boost immediately. For barracks, `selectCell()` in `ui/shop.js` recognizes two presses on the same soldier within 400 ms. It compares the unit object because the HUD can replace the buttons between presses. A merge replaces the unit, so the second press cannot accidentally sell the newly promoted soldier. `Siege.refund()` supplies the displayed and credited amount.

`paintStats()` reads current combat modifiers from `Siege`. `trade()` samples the item's effect and wallet before and after the transaction, and `receipt()` displays the difference for four beats independently of tutorial notices. Keep `effectValue()` and `effectLabel()` in sync with the catalog. The next E reward includes the Glass Pick bonus before the catch. Boosted strikes retain their fractional remainder on each target, reset on a new defense.

## Rebuilding the cutouts

With Python 3 and Pillow 10+ installed, run `python develop/SpriteSources/build_rigs.py` from the repository root. This regenerates the eight transparent atlases in `Game/art/`. The game uses the saved WebP files directly.

Trace in the original PNG's pixel coordinates. The generator supersamples the outlines and paints the normally hidden surfaces underneath. Keep Kourosh's neck on the torso, his beard on the head, and the head pivot inside their overlap at `(161, 42)`. Mia's corresponding pivot is `(49, 51)`. Change the outlines and `render/actors.js` pivots together. Inspect both extremes of a heavy beat, a hit, Rage, and the defeat pose; a neutral frame alone won't show exposed edges.

## Verify a change

Run `node --test tests/siege.test.cjs` from the repository root. The tests load the same core scripts as the game and require no browser dependencies. For UI changes, exercise these paths in a desktop browser and a landscape touch viewport:

- Catch the first three souls, hire, open the shop, buy and resell a passive, then switch camera views. Inspect a soldier once and double-click it to sell. Repeat with touch.
- Press Q early during the first warning at song time 0:32. Press again during the cyan window. Check that music returns to normal speed immediately. Let the next attack land.
- Pause during a wind-up, resume, then retry after defeat. Check that the new run starts at full health and normal speed.
- Switch to Persian, inspect prices and wallet, and confirm the guitar ring stays tappable with the drawer open.
- Test a Git-only export with no private `siege.mp3`. The second `<source>` must play the original `clockwork.mp3` track.
