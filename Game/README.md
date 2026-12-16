# Kouroshtopia: Invasion · playable build 0.2.4

Extract the folder and open **index.html** in Chrome or Edge. There is no install or build step. To play on a phone, serve this folder on a static web host, open its URL and turn the screen to landscape. For local testing on a trusted Wi-Fi network, run `python -m http.server 8137` from this folder and visit `http://<your-computer-LAN-IP>:8137/` on the phone. Stop the server with Ctrl+C.

## One song, ten gates

Take all ten layers before the music ends. Guards that get past the army cost 15 health. Mia's feedback costs 20 unless interrupted. At zero health, the siege ends.

| Key | Touch equivalent | Action |
|---|---|---|
| E | Guitar ring or cyan soul | Catch the runner as the rings meet. Perfect and Good give the same souls. |
| Q | Shield or slow-motion prompt | When Mia attacks, wait for **DEFLECT NOW** and press once. A successful deflection prevents 20 damage and returns 8% of the wall's maximum HP as damage. |
| W | Scream | Spend 36 souls to double attack speed. |
| R | Meteor | Spend 96 souls to launch four meteors from the upper left. Each explodes at the gate after 0.84 beat. Red Comet adds a fifth. |
| 1–5 | Recruit portraits | Buy a barracks. Three of the same type and tier merge automatically. |
| B | Shop | Open the grid and boost shop without pausing. |
| V | View button | Switch between the default close army view and wide duel view. |
| Esc | Pause button | Pause the song, review the controls or change settings. |

Start with three catches and buy a Piston Punk. Each row sends a wave every eight seconds, staggered by two seconds. Tap an empty cell to choose a position or let the game place it. In the barracks, click a soldier once to inspect it. **Double-click or double-tap the soldier to sell immediately** for half the souls invested, including merged recruits. The four boost offers refresh after each breach. Tiers II and III become available to buy at layers 4 and 7.

**Left-click or tap once to buy** recruits and boosts. The right-hand bar lights up for affordable items. Hover to inspect. Click an equipped boost marked Sell to recover half its price. Open B to see owned boosts from earlier layers. Instant and temporary bonuses are consumed on purchase. Gold means army, pink means health, and ability cards name the affected key.

**Read the HUD:** Kourosh’s HP, souls and current bonuses are on the left. Open the shop to see all values, including baseline stats. Wall and guard damage are percentages of normal soldier damage. March and W show beats; Q shows the share of wall HP reflected, E the next catch reward, and R the meteor count. Glass Pick tracks successful catches toward its next bonus. The purple bar on the right shows the castle layer and its remaining HP. The numbers beside soul icons on shop cards are prices or refunds. Each trade shows a receipt under the clock for four beats.

Slow motion affects the track and battle together. The first warning begins at 0:32 of song time. Q is only active while the prompt is cyan. Echo Shield doubles reflected damage. Encore triples the next successful deflection, even if you miss an earlier one.

If you consistently tap late, increase **Input delay** in Settings. For an easier start enable the wider catch window. The language button switches the interface between English and Persian. Dialogue is in Persian with localized subtitles.

## Files and assets

- `src/core/`: rules, song chart, combat, promotion planning and trading.
- `src/render/`: stage, lighting, multi-part animation, beat cues and particle effects.
- `src/ui/` and `styles/`: HUD, shop, menus and touch layout.
- `src/main.js`: wires the game together. See the [developer guide](../develop/Architecture.md) for module boundaries, timing and extension examples.
- `art/`: adapted artwork from the approved gameplay concept and locally synthesized Persian dialogue from the supplied Kouman notes. Voice clips use Piper's `fa_IR-amir-medium` and `fa_IR-ganji-medium` models, with pitch and room effects. They are not recordings of the creators.
- The menu loops **Before the Breach** (`art/menu.mp3`). If the browser blocks autoplay, choose **Play music** or tap the menu to hear it. The Music slider and mute setting apply to both tracks.
- Battle music: local `art/siege.mp3` takes priority. If absent, the browser uses **Iron Refrain** (`art/clockwork.mp3`), a 3:36 stereo metal instrumental at 90 BPM.
- **Drum samples provided by DrumGizmo.org**. [MuldjordKit](https://drumgizmo.org/wiki/doku.php?id=kits:muldjordkit) by Lars Muldjord and the DrumGizmo team, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). SFZ port by kinwie, stereo one-shots by [Intuzu / Audizer](https://audizer.com/free-drum-kits/muldjord-kit/), sequenced, pitch-varied, EQ'd and mixed for this track. Guitar samples: Karoryfer Samples, Black and Green Guitars. Cabinet responses: Jester Dyne Productions, Brutal Pack.
- Cinzel, Rajdhani and Vazirmatn font licenses are included alongside the font files.
