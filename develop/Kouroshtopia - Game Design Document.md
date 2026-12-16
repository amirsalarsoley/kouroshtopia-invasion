# Kouroshtopia: Invasion

**Game design document · v0.1 · 15 December 2026**

Kourosh has one song to capture Mia’s castle. Every time the violet gate flashes, someone runs for freedom. Catch their soul on the beat and decide what it buys: another soldier for the march, a faster chorus for the army, or a sky full of falling stars.

![Kourosh with guitar](MoodBoard/Kourosh/images%20%281%29.jpg)
![Mia with drums](MoodBoard/Mia/images%20%283%29.jpg)

**The player fantasy.** Start as one guitarist calling souls through the portal. By the last riff, the player is conducting an army, answering Mia’s attacks and bringing the roof down on her stage.

**Agreed direction.** A single-player, side-view rhythm siege. One 3:36 song, ten defenses, a 4×4 barracks, five soldier types, automatic triple merges, four live shop offers and four abilities. Survive both guards and Mia’s attacks. PC and landscape mobile. Persian voices, Persian and English interfaces.

**How to read this draft.** The agreed direction and original ability roles are the brief. Names, story beats, timings, stats, counter rules and layouts below are first-playtest proposals. Audio durations are measured from the supplied WAVs.

## 01 / One song to take the castle

> The player attacks the fortress and defends Kourosh at the same time. The left hand keeps the beat. The right hand decides what the next chorus will sound like.

### The stage

Kourosh holds the left edge. Mia watches from a balcony on the right. Troops march right along the bridge; clockwork guards march left. Above them, fleeing residents cross a separate illuminated walkway. Only residents pass through the **E** timing ring. The 4×4 barracks sits in the HUD, separate from the road.

### What the player does

1. **Read the gate.** A violet flash announces a runner. Press **E** when the runner meets Kourosh’s ring. Each successful capture pays immediately.
2. **Build the march.** Buy a barracks for a soldier type. It keeps sending troops. Buy matching copies to promote it, or diversify to survive the next defense.
3. **Answer Mia.** The army intercepts guards automatically. When Mia attacks, wait for the cyan prompt and press **Q** to turn the hit against the wall.
4. **Break through.** Each breach reveals a new defense, increases income and refreshes the shop. Soldiers already on the bridge keep moving. The music never stops for shopping.

### The first 22 seconds

| Song time | What happens | What the player learns |
|---|---|---|
| 0:00 | Kourosh starts alone with 100 HP and zero souls. The Q shield is dim. | Watch the guitar ring for the first catch. |
| 0:01.33 | The portal flashes. The first resident starts running. | The ring previews where to look. |
| 0:02.67–0:05.33 | Press E three times, about 1.33 seconds apart. At four souls each, that buys the first 12-soul recruit. | The first purchase comes from playing the song. |
| 0:08–0:16 | A first-row barracks bought on time dispatches at 0:08. The soldier reaches the fight at 0:10.67. | Recruiting once creates a lasting source of troops. |
| 0:16–0:22 | The first guard marches out. The music lifts at 0:21.33 and the first faster phrase begins. | Let the army handle the road. Keep tapping E. |

### End of the run

**Win** as soon as the tenth defense falls with Kourosh alive. **Lose** at zero HP or when 216 seconds elapse with any defense standing. Resolve hits before the cutoff only. For simultaneous hits, resolve player damage first; a winning breach cancels pending enemy hits. Finish with the breach, last layer or cause of defeat, timing accuracy, highest tier and one-tap retry. All purchases and souls reset.

## 02 / Catching the beat

> A resident is a moving music cue. The player should be able to time E by ear, by watching the runner, or by following the closing ring.

### Music clock

Use **Extreme Metal Power Up.wav** as the uninterrupted master. Its 44.1 kHz stereo file lasts 216.00002 seconds. Use a proposed **90 BPM half-time pulse**: one beat every ⅔ second, 29,400 samples per channel, 324 beats. Beat 0 is the start. The first strong lift is near beat 32. Confirm the downbeat and perceived offset by ear before locking the chart.

| Time | Beats | Playable phrase |
|---|---|---|
| 0:00–0:21.33 | 0–31 | Teach the ring. Leave breathing room for the first recruit. |
| 0:21.33–1:04 | 32–95 | First heavy section. Two brief runs of faster notes. |
| 1:04–1:46.67 | 96–159 | Return to steady catches. Give players space to shop. |
| 1:46.67–2:29.33 | 160–223 | Bring back the faster phrases under a larger army. |
| 2:29.33–2:50.67 | 224–255 | Thin out the cues as the arrangement drops back. |
| 2:50.67–3:36 | 256–323 | Three final bursts. Last target at 3:32; leave four seconds to finish the siege. |

### First playable chart

**Steady pulse:** targets on every even beat from 4 through 318 inclusive. **Bursts:** at beats 32, 64, 160, 192, 256, 288 and 304, add targets at offsets +1, +3, +5 and +7. That makes 158 regular catches plus 28 extras, **186 opportunities**. Each runner starts two beats before its target. A breach never shifts these times.

**Example:** around the first lift, tap on 28, 30, **32, 33, 34, 35, 36, 37, 38, 39**, 40, 42. The player sees two runners approaching during the fast passage. Their feet land on the pulse.

### Timing and fairness

| Judgment | Distance from target | Feedback and outcome |
|---|---|---|
| Perfect | Up to 60 ms | Bright chord and a gold ring. Full payout, 100 rhythm points. |
| Good | Over 60 through 150 ms | Short chime and a filled ring. Same full payout, 70 points. |
| Miss | Window expires | Runner escapes. No souls, no damage, no lost currency. |

One fresh press can claim one target. Holding E never repeats. Stray taps pay nothing. Accuracy counts successful catches divided by targets played, excluding future notes on early victory. Use audio playback time and timestamped input. Offer tap calibration, a wider ±220 ms assist and a visible pulse even with music muted. Pause freezes music and combat; resume both after a four-beat count-in.

## 03 / Kourosh versus Mia

> Q is a timed reaction. Mia’s wind-up tells the player to get ready; the cyan flash tells them to press.

### Kourosh’s four abilities

| Key and name | Souls | Recharge | Proposed effect |
|---|---|---|---|
| **Q · Deflect** | Free | Only during the cyan window | Block Mia’s hit, clear any glass panels and deal 8% of the active defense’s maximum HP. |
| **E · Abduct Souls** | Earns souls | One tap per runner | Claim the resident crossing the ring. No aiming or cooldown beyond the timing rule. |
| **W · Scream Rage** | 36 | 32 beats / 21.33 s | Double the attack speed of all active and arriving soldiers for 12 beats (8 s). Their march and deployment rates stay the same. |
| **R · Meteorite Rainfall** | 96 | 64 beats / 42.67 s | Four launches from the upper left, one beat apart. Each meteor flies for 0.84 beat, then explodes for 6% of the targeted layer’s maximum HP and 20 damage to every active guard. |

All four start ready. Only E requires beat timing. Check funds and cooldown before spending; rejected inputs cost nothing. A successful cast starts recharge immediately. Show a preview of the damage or remaining time on focus. R stays tied to the targeted layer: if it breaks, leftover impacts still hit guards but spare the next wall.

### Threat one · Clockwork guards

Spawn a guard on beat 24 and every 16 beats thereafter through beat 312. Guards take 12 beats to reach Kourosh. Each has **8 × its spawn layer** HP, deals 15 damage on arrival and disappears. Soldiers target the guard closest to Kourosh first. With no guards in range they attack the current defense. Incoming guards remain dangerous through breaches.

### Threat two · Mia’s feedback attack

On beats **48, 96, 144, 200, 240, 276 and 312**, Mia lifts her microphone. Each attack lands six beats later. Music and combat slow to half speed for the last 1.5 beats. Press Q once during the final 0.95 beat to deflect. An early press does nothing; holding the key does not trigger a deflection. A missed attack costs **20 HP**.

**Readable under pressure.** Mia’s warning starts at the top of the frame. E stays at the capture ring. The shield lights up when the prompt turns cyan. Tap the shield or the prompt on mobile. An active wind-up follows Mia to the next balcony if a layer breaks.

**A real choice:** with 102 souls and a full road, R leaves six souls. A tier-three recruit costs 80 and keeps marching for the rest of the run. W costs 36 and can double the output of soldiers already at the gate. The answer should change with the time left.

## 04 / The marching barracks

> A cell is a permanent deployment order for this run. The small soldier on the grid stays put; the soldiers it sends out are expendable.

### Place and deploy

Buy any of the five soldier types from a fixed roster. Tap an empty cell first to reserve its position, or buy directly to fill the first free cell, top to bottom and left to right. Players can keep shopping through combat. A short pulse on the chosen row previews its next departure.

| Barracks row | Dispatch beats, repeating every 12 | Why placement matters |
|---|---|---|
| 1 · Downbeat | 0, 12, 24, 36… | Stack a row to send a large group together. |
| 2 · Answer | 3, 15, 27, 39… | Send support just behind the first wave. |
| 3 · Backbeat | 6, 18, 30, 42… | Alternate with row 1 to cover gaps. |
| 4 · Pickup | 9, 21, 33, 45… | Reinforce just before the cycle repeats. |

Each row holds four cells. Columns are equal. A barracks joins its row’s next dispatch after purchase. Each dispatched soldier marches for four beats to the fighting line, then attacks immediately and every two beats for eight beats before leaving in a puff of steam. This gives four normal strikes. A new guard can be targeted at the next strike, anywhere on the road. No unit collision or manual aiming.

### Buy, merge, repeat

| Tier | I | II | III | IV | V |
|---|---|---|---|---|---|
| Tier-I equivalents | 1 | 3 | 9 | 27 | 81 |
| Damage multiplier | ×1 | ×3 | ×9 | ×27 | ×81 |
| Direct cost | 12 | 32 | 80 | Merge | Merge |
| Available from | Layer 1 | Layer 4 | Layer 7 | Triples | Triples |

**Auto-merge:** three barracks of the same type and tier become one of the next tier anywhere on the grid. Keep the oldest cell and its dispatch phase. Repeat until no triple remains. Tier V is final. Troops already marching finish at their original tier. Merging preserves base output and frees space; a new crest and a three-note chord mark the promotion.

**Full grid:** preview the entire merge before charging. Allow a purchase if it immediately completes a triple, even without a spare cell. Otherwise block the purchase and highlight matching pairs. Double-click or double-tap a soldier in the barracks to recover 50% of the actual souls invested immediately, rounded down. Shop discounts count toward the invested amount.

**Tier V in nine purchases:** after layer 7, buy nine tier-III barracks of one type for 720 souls. Purchases 3, 6 and 9 make tier IV. The last three IVs merge immediately. Earlier tier-I and tier-II purchases still contribute through ordinary triples.

## 05 / Five members of the band

> Start with five silhouettes the player can recognize at phone size: a piston, a bell, a mask, a drum and a lantern. Every type can damage the castle alone.

### The roster

| Soldier | Base hit | Role and signature rule | Readable silhouette |
|---|---|---|---|
| **Piston Punk** | 5 | Reliable opener. Deals 2 extra damage per hit against a defense with more than half its HP left. | Huge brass shoulder piston and rolled sleeves. |
| **Bellbreaker** | 4 | Finisher. Each hit doubles against the last 30% of a defense. Normal damage to guards. | Carries a cracked cathedral bell twice the size of his head. |
| **Raven Marshal** | 4 | Guard control. Hits every guard on the road for double damage instead of attacking only the leader. | Beaked mask and a fan of mechanical black feathers. |
| **Boiler Drummer** | 3 | Support. While fighting, adds 25% damage to other soldier types dispatched in the same row and wave. | Twin copper kettles with bouncing pressure gauges. |
| **Lantern Warden** | 4 | Recovery. On the first guard defeat it helps with per deployment, restores 2 HP to Kourosh. | Tall cyan lantern, long coat and a halo of keys. |

### Keep the rules legible

Apply flat soldier bonuses before the tier multiplier, then percentage bonuses. Round only the final hit to the nearest whole point. Carry any rounding difference on boosted strikes to the next boosted hit against the same target. Drummer auras never stack with one another. Warden healing is capped at 100 HP and **one heal per defeated guard across the army**. Higher tiers multiply damage, not buff strength or healing. Assist credit means the Warden hit that guard before its defeat.

**Five visual tiers:** I bare iron, II brass trim, III blue furnace, IV winged crest, V a violet crown and a distinctive entrance chord. Keep the numeral visible on the grid. Preserve the character’s silhouette and change gear accents so players can still recognize the role.

### Three formations to test

**The opener.** Buy a Punk in row 1 and a Marshal in row 3. The two waves alternate. The Marshal clears the road while the Punk bites into fresh walls.

**The chorus.** Put a Drummer, two Punks and a Bellbreaker in the same row. Trigger W as they reach the fighting line. A third matching Punk will auto-merge, opening a slot for another role.

**The comeback.** Alternate a Marshal and a Warden across two rows when health is low. Time Q against Mia and hold R for the last high-HP wall. Healing requires a Warden hit, so a Marshal that clears everything first can make this pairing less useful.

## 06 / One currency, four offers

> Every soul can buy permanent output, a short burst of power or a change to the rules. The player sees all three choices without leaving the fight.

### Soul income

A successful E pays **3 + current layer number**, plus **1** if the active defense is at or below half health. Evaluate the value at capture, not at spawn. The first runner pays 4 souls, a runner at 40% of layer 5 pays 9, and a late runner at the final gate pays 14. Show the value beside the ring. No passive income or soul cap.

**Spending example:** at 80 souls on layer 7, buy one tier-III barracks immediately, or spend 36 on W and 40 on a boost, leaving four. Waiting for two more catches can fund R. Keep the wallet visible beside these choices and gray out anything unaffordable.

### The four-slot shop

Roll four different boosts when the run begins and on entry to each new layer. Draw two army and two ability offers from the pools below. A purchased offer goes dark until the next breach. No timed refresh or paid reroll. The fixed soldier roster always remains available.

| Army boost | Cost | Effect for the rest of the run |
|---|---|---|
| **Brass Knuckles** | 40 | All soldiers deal 10% more damage to defenses. |
| **Velvet Banners** | 36 | All soldiers deal 25% more damage to guards. |
| **Rush Tickets** | 48 | Future troops reach the fighting line one beat earlier. Their attack lifetime stays eight beats. |
| **Spare Heart** | 44 | Restore 20 HP immediately, up to 100. Disable at full health. Repeatable on later layers. |

| Ability boost | Cost | Effect for the rest of the run |
|---|---|---|
| **Echo Shield** | 40 | Double reflected damage to 16% of the wall’s maximum HP. |
| **Glass Pick** | 52 | Every fourth successful E grants 3 additional souls. Misses do not reset the count. |
| **Overdrive Valve** | 56 | Extend W by four beats, from 12 to 16. |
| **Red Comet** | 64 | Add a fifth R impact one beat after the fourth. Same target and damage rules. |

**Repeat draws:** remove owned permanent upgrades. When a category has fewer than two cards left, fill its gaps with repeatable offers in order. Army: **Road Crew** (28 souls, +15% soldier damage for 16 beats). Abilities: **Soundcheck** (28 souls, subtract eight beats from remaining W and R cooldowns, minimum zero), then **Encore** (20 souls, triple the next successful deflection). Encore remains charged until a successful deflection and cannot be bought again while charged.

## 07 / Ten layers, one castle

> Keep the violet gate in view as the castle unfolds. Each breach strips away part of Mia’s stage until the two musicians are facing each other.

### First tuning pass

| Layer | Defense | HP | New event or rule on entry |
|---|---|---|---|
| 01 | **The Violet Gate** | 90 | The portal splits down the middle. Teach E and the first purchase. |
| 02 | **Iron Choir** | 200 | A row of metal singers reveals the next scheduled guard’s arrival with a three-beat chant. |
| 03 | **Glass Rampart** | 420 | Three glass panels absorb the first three soldier strikes. A successful deflection shatters all remaining panels and still damages the wall. |
| 04 | **The Foundry** | 750 | Unlock tier II. One bonus guard emerges from the furnace four beats after entry. |
| 05 | **The Bell Tower** | 1,050 | A bell warns of a 5% repair after 24 beats here. Break the wall before it rings. Only one repair. |
| 06 | **Twin Turrets** | 1,400 | The first scheduled guard on this layer brings a second guard. The Marshal can hit both. |
| 07 | **The Engine Room** | 1,900 | Unlock tier III. Vents expose the core for the first eight beats, boosting soldier damage by 25%. |
| 08 | **Mirror Gallery** | 2,450 | Start with six glass panels. Soldier strikes clear one each; a successful deflection clears them all. |
| 09 | **The Black Spire** | 3,100 | One extra guard at entry; one more eight beats later. The red roof collapses to reveal Mia’s stage. |
| 10 | **Mia’s Last Encore** | 3,800 | Mia steps up to a cathedral organ. At half HP the pipes burst, two guards emerge and the gate becomes a concert stage. |

**Breach rules.** One active defense at a time. Excess damage from the breaking hit does not carry. The next layer becomes targetable immediately. Remove old panels, repairs and unspawned layer events; keep active guards, barracks, troops, buffs, cooldowns, HP, souls and the music position. Meteorites ignore panels. Scheduled feedback attacks follow the song throughout.

### The finish

**Aim for** layers 4, 7 and 10 near 1:04, 2:08 and 3:12 respectively on a strong first clear. These are tuning markers, never time gates. A slower player still gets the last musical surge, and a faster player can win early.

**On victory**, the organ splits open and Kourosh plants his banner. Mia takes the second microphone and answers his riff. On defeat she ends the show by pulling the plug. The results screen names the deciding event: a guard, a feedback hit or the end of the song.

## 08 / The player’s view

> Protect the timing ring, the silhouette of Mia’s microphone and the player’s next purchase. Everything else can move behind them.

### Landscape layout · schematic

```text
 KOUROSH  85/100  80 souls    01:22     07/10  ENGINE ROOM  62%
 Active bonuses           Trade receipt      MIA  [ ! ! ! · · · ]
       ( E ) <----------- runners <-------------- violet gate
  Kourosh    troops >>>     bridge     <<< guards     castle
 ────────────────────────────────────────────────────────────
    Q   W       4×4        5 recruits                  4 boosts
      E   R     barracks    I  II  III                  in shop
```

### Two input layouts

**PC · keyboard and mouse.** Keep the ability bar in Q, W, E, R order with E larger. Left-click a recruit portrait or boost to buy immediately. Single-click a barracks soldier to inspect it; double-click to sell. Click an equipped boost to sell it. Keys 1–5 are optional recruitment shortcuts. Escape pauses. Allow remapping.

**Mobile · landscape touch.** Anchor a large E pad under the left thumb. Fan Q, W and R around it. Put the four shop cards and five recruit icons on the right in two rows, with a tier selector above. The grid sits between them. A tap buys; holding an offer opens details without purchasing. Accept simultaneous E and shopping touches. Offer a left/right hand swap.

**Small screens.** Keep E at least 72 logical units wide and other taps at least 48. If the grid cannot fit, collapse it to an occupancy and next-wave strip; expand it over the lower battlefield for precise placement. Auto-placement works while collapsed. Keep the ring, warnings and wallet visible. Never pause the music for a drawer.

### Persian first, readable in both languages

| English label | Persian label | Display rule |
|---|---|---|
| Souls | روح‌ها | Keep the count next to the soul icon. |
| Deflect | دفع حمله | Show the Q key separately. |
| Abduct Souls | ربودن روح‌ها | Keep the E cue clear of subtitles. |
| Scream Rage | فریاد خشم | Show duration around the button. |
| Meteorite Rainfall | بارش شهاب‌سنگ | Show cost even during recharge. |

Use shaped right-to-left Persian text and mirrored menu alignment. Preserve battlefield direction, fixed row order, key labels and timer digits as separate elements. Persian voices stay active with either subtitle language. Place subtitles above the bridge away from the E ring.

## 09 / Art, sound and impact

> The castle is a concert instrument. Its stained glass shows damage, its pipes breathe with the drums, and its final wall opens like a stage curtain.

![Castle silhouette and gate reference](MoodBoard/Castle/thumbnail%20%282%29.jpeg)

### From the moodboard

**Castle.** Use the dark stepped arch and violet threshold from `MoodBoard/Castle/thumbnail.jpeg`. The two alternate views establish white ribs, tall blue windows, red spires and the courtyard carpet. Reinterpret those landmarks in 3D as iron tracery, copper pressure lines and stained glass. Keep the strongest violet light at the runner spawn.

**Characters.** Hand-drawn 2D cutouts with heavy ink edges and expressive poses. Kourosh keeps the swept hair, beard, black guitar and tattooed forearms from `MoodBoard/Kourosh`. Mia takes the dark stagewear, chain details, flowing hair and drum-kit energy from `MoodBoard/Mia`. Give her a microphone wired to the organ. Compose the pair in profile against separate rim lights.

**Depth.** Side-on camera with three 3D planes: distant smokestacks, the playable bridge and foreground chains. Move the scenery between breaches, keeping both characters and the timing ring anchored. Use cyan for captured souls, gold for purchases and striped red for danger. Pair every color with a shape.

### Make each hit different

| Event | Sound and particles | Camera |
|---|---|---|
| Q / deflect | Rising chime and heavy impact. | Cyan shockwave and a short camera kick. |
| E | A pitched pluck and a cyan ribbon into the wallet. | Ring contracts. No shake. |
| W / merge | Vocal growl and steam; a rising three-note chord on merge. | One short push on W. |
| R / meteor | Stereo air rush followed by a sharp crack, deep boom and scattered debris. A flame trail ends in a flash, expanding shockwave and smoke. | A directional camera kick settles over 310 ms of song time. The HUD stays still. Reduced motion disables the kick. |

Numbers assume 1080p. Shake only scenery, cap overlapping impulses and offer zero shake and reduced flashes. Favor the music pulse over repeated soldier hits. Limit simultaneous hit sounds, duck effects under the E cue, and provide separate music, effects and voice controls.

**Sample Persian exchange:** Mia: «این آخریشه، اگه بتونی!» — “Last one, if you can handle it!” Kourosh: «پس صداشو ببر بالا!» — “Then turn it up!” Keep lines short and leave the next rhythm cue audible.

## 10 / First playtest brief

> The first question is whether a player can keep a rhythm with one hand and make a satisfying purchase with the other.

### What to prototype first

1. **One gate, 32 beats.** Use the opening 21⅓ seconds of the supplied master, one runner lane, E, Q and one Piston Punk barracks. Observe the first purchase and the first missed runner.
2. **One minute of pressure.** Extend to beat 96. Add a guard, Mia’s first interrupt, row timing, automatic merges and live shopping. Test it with mouse and touch before increasing complexity.
3. **Full song.** Add remaining types, boosts, layers, W and R. Run the whole song with both interface languages. Only then adjust the defense HP curve and visual density.

### What counts as a good first version?

| Test | Proposed pass criterion |
|---|---|
| Learn the rhythm | At least 4 of 5 new players recruit by 0:12 without verbal coaching. |
| Split attention | E hit rate during shopping drops by fewer than 15 percentage points versus normal play on each platform. |
| Read the opponent | At least 4 of 5 players can explain why they took damage and interrupt Mia by her third warning. |
| Build a band | Reach tier V with a focused build before the end. Confirm at least two winning lineups with different soldier priorities. |
| Stay in sync | No accumulated drift over the song. Verify first and last cue against the audio clock, and after pause, resume and mobile audio interruption. |
| Respect the ending | Verify early victory, zero HP, timeout, a final hit just before cutoff and simultaneous lethal hits. |

### Economy check before balancing

**Illustrative run:** budget 32 beats per layer, with the bonus soul active for the second 16 beats. The chart then offers 1,708 souls before items. At 80% evenly distributed accuracy that is roughly 1,366 souls. About 771 arrive from layer 7 onward, enough for nine tier-III purchases at 720 total. That leaves about 646 across the run for early recruits, boosts and casts. This checks purchasing power, not whether the player can deal enough damage in time.

**Record per run:** E accuracy and offset, shop-open misses, income and spending by layer, guard leaks, feedback hits, merge times, HP left and final layer. Check that falling behind on damage does not also starve the player of the souls needed to recover.

**Audio source:** `Music/extreme-metal-power-up-2026-11-24-06-53-08-utc/Extreme Metal Power Up/WAV/`. Keep the full track for play. The supplied Verse Loop and Drop Loop each run 21⅓ seconds and can support menu or practice playback. No extra loops during a scored siege.
