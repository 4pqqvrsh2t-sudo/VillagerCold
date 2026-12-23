# Villager Cold

A Minecraft Bedrock add-on for mobile, built on the Script API. Villagers catch realistic illnesses that spread through village life. Players can't catch anything yet.

*Current version: v0.54.1 (December 23, 2026).*

## Git workflow (permanent rules)

- **At the start of every session, run `git pull` before touching any files.**
- **Whenever you finish creating or editing any files, models, textures or JSON, commit and push all changes to `main` on GitHub right away, without waiting to be asked.**
- **All threads share this one working folder.** Stage only the files *you* changed, by name (`git add path/to/file`), and check `git status` and `git diff --cached --stat` before every commit. Never use `git add -A`, `git add .` or `git commit -a`, and never run `git checkout -- .`, `git reset --hard`, `git stash` or `git clean` here: they take or wipe other threads' unfinished work. If a file you didn't touch shows as changed, leave it alone.
- Remote: `origin` → `https://github.com/4pqqvrsh2t-sudo/VillagerCold.git`, branch `main`.

## Thread mail (permanent rules: `MAIL.md`)

Several Claude threads work on this repo at once. `MAIL.md` is their shared, always-current mailbox, so the owner never has to explain a mechanic, texture or decision twice. Its own header has the full routine; in short:

- **At the start of every session**, right after `git pull`: read `MAIL.md` (Pinned, Open questions, and every Inbox entry since your thread's last one).
- **Review the other threads:** look at every commit from another `Claude-Session` since your last entry, read the diffs, and run `python3 tools/audit.py`. Report errors, lost code or contradictions in your next entry; fix small clear bugs yourself and say so.
- **With every push**, add a dated entry at the top of the Inbox in the same commit: what you did (commit ids, files, constants), the owner's own words for any decision (quoted, credited to the owner), the small details the next thread needs, your review, and what is waiting. Owner decisions also go into Pinned; owner questions into Open questions.
- **Task protocol** (owner, Dec 16; full steps in `MAIL.md` › Task protocol): the thread given a task decides which other threads it needs, wakes them by live message and works alongside them (claiming files, saying what it pushed), goes from easiest to hardest, logs *everything* (what worked, what didn't, every error and fix, test results), and ends with a full "Hey! Here's what happened." hand-off to the next thread. Anything said live is also written in MAIL.md.
- **Before every push**, run `tools/jscheck.sh` (Node.js, installed Dec 18: a real JS syntax check plus a type check against Mojang's `@minecraft/server` 2.9.0 typings in `~/vc-jscheck`; it finds wrong API names and argument counts without a server) and `python3 tools/audit.py` (textures, items, recipes, entities, dialogue, disease coverage, duplicate names). CI runs it too and fails on any problem.

## Server boot check (permanent rule: the real game finds what static checks can't)

A real Bedrock Dedicated Server (1.26.65) is installed in `~/bedrock-server` (started with `LD_LIBRARY_PATH=. ./bedrock_server`; it has no WebSocket or MCP bridge, commands go in through `screen -S mcserver -p 0 -X stuff "cmd^M"`). `tools/servertest.sh` copies both packs into it, registers them in the world with the manifests' own uuid/version, boots it for ~40 s and prints every content error (recipes, items, blocks, features, scripts).

- **After editing any mod file, run `tools/servertest.sh` and fix everything it prints** (the only line allowed to remain is the incubator's mixed-render-method warning until [Item] resolves it) before pushing or building. `python3 tools/audit.py` still runs first. Use `tools/servertest.sh --keep` to leave the server running in screen, then send commands (`scriptevent vc:status`, `reload`, `say ...`) and read `/tmp/vc_boot.txt` and `~/bedrock-server/ContentLog*.txt`. Stop it with `screen -S mcserver -X stuff 'stop^M'`.
- What it caught on its first run (so the audit couldn't): `unlock` entries must be items or tags (`{"context": ...}` made all 91 recipes fail); `saturation_modifier` must be a number (all 18 remedies and the culture bottle failed to load); scatter/feature rules need `format_version` 1.13.0 and their file names must match the identifier without the `vc:` prefix (the pebbles never generated); `block_placer.replace_block_item` needs the block id to match the item id.
- **Full self test** (`tools/selftest.sh`, code in `scripts/selftest.js`, `/scriptevent vc:selftest`): boots a brand-new normal world (seed 424242, "VC Test", recreated each run, `server.properties` restored after) and runs real checks in it: every vc: item, block and entity creates, copper plate faces and plated blocks, allowed blocks, pathfinding round fences and through gates, villager needs, all 34 diseases start, a waterless village gets a well, critters stay valid, a whole meteor site builds with a den and an empty chamber and its critters, and the lag report. Prints `[SELFTEST] PASS|FAIL`. Takes ~3 min. **Add a check there when you add a mechanic**, and run it before a build. It found: a village-well scan that threw on unloaded chunks, and a site build that froze for good when one cell never loaded (now skipped after ~10 s; cells outside the world are skipped at once).
- **Two servers are installed:** `~/bedrock-server` (1.26.65.1) and `~/bedrock-server-26.70` (1.26.70.3, the Dec 8 2026 "Deep Freeze" release). Test against the newer one with `BEDROCK_SERVER=$HOME/bedrock-server-26.70 tools/selftest.sh`. Each server folder gets its own screen session, log (`/tmp/vc_boot_<folder>.txt`) and lock, and the second one uses ports 19232/19233, so threads can test at the same time without talking to each other's server. (Before this, two threads shared one screen and log and could read each other's results.)
- **26.70 compatibility (checked Dec 8):** the add-on boots clean and passes the self test on 1.26.70.3. Its schema tightening (`minecraft:attack`, `inventory`, `spell_effects`, `annotation.break_door` fail to load on invalid data) only applies from format version 1.26.60 up; our entities stay on 1.21.60, so **do not raise an entity's format_version without re-running both tests**. `@minecraft/server` 2.12.0 is stable now; we stay on 2.9.0.
- The console does not echo script `sendMessage` output; script load errors do show (`[Scripting]`). There is no player, so use it for load/parse errors, not for gameplay.

## Repository layout

```
VillagerCold_BP/                 behavior pack
  manifest.json
  pack_icon.png
  scripts/
    main.js                      all game logic (~12k lines)
    config.js                    tuning constants and data tables only, no logic
    path.js                      A* pathfinding and the walking driver for villagers and custom mobs (fences/walls never a floor, gates opened, roads preferred, farmland and hazards avoided, partial routes continued)
    hygiene.js                   copper plates, limewash, cloths, bed sheets, boiling pot (createHygiene, called from main.js addSurface)
    tester.js                    Tester's Clipboard (vc:tester): button menu for in-game testing; addTestSection() for each part
    talk_data.js                 conversation data: names, regions, myths, lies
  entities/                      educated_villager, scientist, critter, cave_critter
  items/                         syringes, water bottles, kits, notebook, rx_*, dx_* (one test syringe per disease), ...
  blocks/                        lab_bench, dung, spent_coal, rocks_<type> (x10)
  features/, feature_rules/      cave-floor scatter for the rocks
  recipes/                       shapeless recipes, plus one furnace recipe (tainted meat)
  trading/                       vc_scientist.json, vc_scholar.json
  loot_tables/vc/none.json
MAIL.md                          the threads' shared mailbox: decisions, highlights, reviews (read it every session)
tools/
  audit.py                       cross-reference audit (run before every push; CI runs it)
  gen_critters.py                generates the critter models and skins
  gen_vaccine.py                 generates the incubator block/model, vaccine items, vials, recipes
  gen_rocks.py                   generates every Rocks file (blocks, items, features, model, textures, lang)
  gen_test_syringes.py           one test syringe per disease (items, TEST_SYRINGES in config.js, icons, lang)
  gen_lab_bench.py               lab bench block textures (vanilla planks, cabinet, glassware)
  gen_paper_items.py             clipboard, notebook and tester's clipboard icons
VillagerCold_RP/                 resource pack
  manifest.json
  pack_icon.png
  entity/                        vc_*.entity.json (client entities)
  models/entity/                 vc_villager, vc_critter, vc_cave_critter .geo.json
  models/blocks/                 dung.geo.json
  animations/                    vc_villager, vc_critter, vc_cave_critter
  animation_controllers/         same three
  render_controllers/            same three
  particles/                     haze_brown, haze_grey, haze_red
  textures/
    item_texture.json, terrain_texture.json
    items/  blocks/  entity/
  texts/                         en_US.lang, languages.json
```

## Namespace and identifiers

- Namespace: **`vc:`** for entities, items, blocks, entity properties and commands (`vc:educated_villager`, `vc:scientist`, `vc:critter`, `vc:cave_critter`, `vc:lab_bench`, `vc:syringe`, ...).
- Texture short names use a `vc_` prefix (`vc_lab_bench_top`, `vc_dung`, `vc_spent_coal`). Item icons are keyed by the item's short name.
- Entity tags use the `vc_` prefix (see Animation hooks).
- Villager types the scripts track (`TYPES` in `config.js`): `minecraft:villager_v2`, `minecraft:villager`, `vc:educated_villager`, `vc:scientist`.

## Format versions

| Files | format_version |
|---|---|
| Both manifests | `2` |
| BP entities, items, blocks | `1.21.60` |
| BP recipes | `1.20.10` |
| RP client entities | `1.10.0` |
| RP geometry | `1.12.0` |
| RP animations | `1.8.0` |
| RP animation controllers | `1.10.0` |
| RP render controllers | `1.8.0` |
| RP particles | `1.10.0` |

- `min_engine_version`: `[1, 21, 60]` in both packs.
- Script dependencies: `@minecraft/server` `2.9.0`, `@minecraft/server-ui` `2.0.0`.
- BP depends on the RP by UUID (`2c3bf46a-e078-4ce5-b56f-9f0c0b6d06e4`).
- **Every build handed to the owner needs a new version** (same uuid + version = Minecraft says "duplicate pack" and won't replace the old one). Before building a .mcaddon run `python3 tools/bump.py` (patch: 0.49.1 -> 0.49.2; `minor` for a release), commit the bump with the build, and say the version in your message. It changes both manifests (headers, script module, BP dependency on the RP, pack names) and the line above.
- On each release, bump the version in **all** places: both headers, the script module, the BP's dependency on the RP, and the pack names (`... v0.48.0`).

## Where it stands

- The **common tier is done** and kept mild.
- Built since v0.42:
  - Educated Villagers and Scientists
  - lab benches and trial remedies
  - the scientist's kit (syringes, bottles, dirty needles)
  - Hecklers
  - syringes, blood samples and the Calming Serum
  - meteor sites with Cave Critters (an SCP-096-style rage) and Critters

## Planned, not built yet

### Diseases
- 100 diseases in 4 tiers (common, uncommon, rare, exotic), 25 per tier, spread over 5 circles: Air, Water, Food, Mobs and Transformative.
- **Uncommon tier:** about 16 more still to pick and build (9 done).
  - **Husk Blight** (Uncommon, Transformative): a spiny desert flower spreads like a fungus, then camouflages once the patch is big enough. It puffs out spores and keeps a small spore cloud over the middle of the patch (20-block radius). Breaking any flower makes the whole patch burst. Infection comes from thorn cuts or breathing the spores, and the villager ends up a **husk** (mild enough that villages survive).
- **Rare and Exotic tiers:** not started. The Dancing Plague is reserved for Exotic.
- **Zombie turning** as its own disease. For now only about 25% of vanilla conversions happen.
- **Player circle:** diseases players can catch. Players become immune to raw-food diseases, and villagers react to a sick player.
- **Cave critter disease:**
  - Critters biting villagers is now its origin.
  - Still to link: the Cave Critters themselves, and whether "turned" villagers become critters.
  - Still to decide: whether players can be bitten too.

### Medicine and research
- Infected meat to study, and blood turned into vaccines.
- A sample vial system. Blood samples exist now and could grow into it.
- Cures for carriers (typhoid carriers, for example).
- Cold medicine that eases symptoms, boiled water, and masks (judged complex).
- A proper water-cleaning system to replace the purify tablet.
- Possible: a "critter ichor" drop for scientists to research the cave disease.

### Villages and villagers
- Per-village disease profiles (locals immune, newcomers not).
- A sick wandering villager who arrives from outside.
- Board-up blocks and queued world edits.
- Stubbornness also affecting soap and tablet adoption.
- Wasting tremor drops.
- More visible symptoms for diseases that show few.
- Retuning the SARS device.
- A `vc:resettle` command.

### Creatures
- More custom mobs (the Educated Villager was "the first of a few").
- **Spent Coal Ore** (`vc:spent_coal`): a placeholder. The owner will define what it is and does.
- Possible: Critters guarding the tunnels and gathering at the chamber when there's noise.

### Critter Hollow (Dec 16, owner's design; rules permanent)

A rare hidden cavity (dome, radius 55-75 per axis, 44-56 tall, roof 14+ under the ground, floor usually below y 0; laid in column fills) with a pheromone pouch hung in the middle, planned by `hollow.js` (`hollowPlanGen`, pure: edits `[x,y,z,id]`; `"~id"` only replaces liquids, `"id|dir"` is a turned block) and laid by `meteorTick` like a meteor site. Constants `HOLLOW_*`, `WEB_SLOW`, `MASS_*` in config.js. **Dec 18 redesign** (owner's sketch): no big central pouch any more. A rock **frame** stands in the cavity "like they carved it out": `HOLLOW_PILLARS`, slanted `HOLLOW_BRACES` that cross (the X shapes), `HOLLOW_ARCHES` and `HOLLOW_CLIFFS` (struts that stop short of the roof). **Pouches** sit hidden inside the frame (`HOLLOW_POUCHES`); one more is open to the air on top of the first cliff (`hl.ps[0]`). `hl.p` is now the middle of the dome, and `hl.ps` lists the pouches. The frame carries small **spirals of Hollowed ore** (`HOLLOW_SPIRALS`), and the floor has Hollowed ore veins (`HOLLOW_FLOOR_VEINS`); below y 0 they use the deepslate twins. **Biofilm** (`vc:biofilm`, one face, `vc:lit` 0 dormant / 1 pulse / 2 signal / 3 yellow signal, light 2/4/6/9) covers the frame, walls and roof and a good part of the floor. **Nerves** are strips laid greedily over the rock from the floor and walls to the nearest pouch (`BIOFILM_NERVES`). Critter web is now only on the ceiling and at some edges. The shell is sealed with `"^id"` edits (air, liquids and falling blocks become rock), so a Hollow inside a cave is still closed off. There is no silk or dry spot within `HOLLOW_WATER_CLEAR` of water. The plan gives the tick back every 3 ms (`SLICE_MS`); one slice of the old plan ran for over a second. **Signals** (main.js, "Biofilm: the Hollow's nerves"): a Cave Critter that wakes (`startRage` → `biofilmWake`) or dies in a Hollow makes the Biofilm within `BIOFILM_GLOW_R` pulse for `BIOFILM_GLOW_SECS`. It also sends a pulse that walks the Biofilm (26 neighbours, closest to the goal) to the nearest pouch. On arrival it adds pheromone (`HIVE_PH_WAKE`/`HIVE_PH_KILL`, fading `HIVE_PH_DECAY`/s). At `HIVE_PH_AT`, or on any yellow signal (`SIGNAL_YELLOW_CHANCE`), **the hive wakes**: `vc.cave_critter.hive_roar`, the Biofilm flares with sparks, and every Cave Critter of the Hollow rages at that player. Random idle pulses run while a player is inside (`BIOFILM_IDLE_CHANCE`, never yellow). **Dec 21 redo** (owner: "a solid line from block to block ... like redstone ... not blocky ... it has to warp around stone"): `vc:biofilm` is multi-face (six bools `vc:d u n s e w` + `vc:lit`; edit `"vc:biofilm|<mask>"`, bit 0 = d), and it is laid as **one network**. Nerves are A* routes over the rock, web mass and pouches (never a greedy walk). They bend round inside corners, wrap over outside edges and grow over web. Veins branch off, the frame is coated outwards from the network, and cut-off bits are dropped. **Never give a mask-0 (or any) block state an empty model**: on the phone it was invisible and cut away the blocks behind it (Dec 23). `fixFilm` fits a faceless Biofilm (hand-placed, or left from the old one-face block) to the blocks round it. Strands hang from the roof and from under the arches (`vc:biofilm_hang|<tip>`, `BIOFILM_HANG_CHANCE`). Pulses back out of dead ends. The hive roar plays only when there are Cave Critters to wake. **Cave Critters of a Hollow** (owner, Dec 21): small huddles crying in the corners (`HOLLOW_HUDDLES`, weep every `HUDDLE_WEEP_SECS`) and some **frozen alive** in a broken shell of web mass (`HOLLOW_ENCASED`, dyn `vc:enc`, [Mob]'s `vc:encase` pose). These are silent and still, never stare or lure, and when woken they `breakOut` (`vc:break_out`, the web removed, the rage `ENCASED_BREAK_TICKS` later). Never spawn them at the web mass piles again (that was why they were sealed in). Above the Hollow `vc.hollow.ambience` plays every `HOLLOW_AMBIENCE_TICKS`. Monsters spawning naturally in the cavity (or just under it) are removed. Blocks (art/JSON from [Item]'s `tools/gen_hollow.py`): `vc:critter_web` (non-solid web), `vc:critter_web_mass` (compressed web, slime-like), `vc:web_film` (one-face sheet, needs `minecraft:block_face`), `vc:depleted_{coal,iron,copper,gold,redstone,diamond}`, `vc:depleted_ore_webbed`, `vc:critter_nest` (3/16 tall dry fan), `vc:pheromone_pouch` (light 5, flipbook). Layout: web mass piles where floor/wall/roof meet, web strands from every pile to the pouch and across, hanging web from the roof, 40-56 nests on the floor (3+ depleted ores round a webbed core with the egg on top, web above, nest fans round the foot), depleted veins in the walls, `vc:web_film` sheets over walls and roof (edit `"vc:web_film|<face>"`: the face is the face of the wall it lies on, so a wall to the east is `west`; roof `down`). A roaming Cave Critter within `HOLLOW_PULL_R` (90) of a hollow walks to its pouch 60% of the time (`setRoam`). **Dec 17 additions** (owner): `vc:critter_nest` is a container (state `vc:egg` 0 empty / 1 Cave Critter Egg / 2 Large Egg; use the egg item on it, sneak + empty hand takes it out; Critters of a hollow fill empty nests, `layNestEgg`); the hollow's nest column is ore ring + `vc:depleted_ore_webbed` core + `vc:critter_nest|1` + web. A standalone hollow has 1-2 **dry spots** (stair bore wound round the dome, capped by `dirt` + `coarse_dirt`, `hollow.dry`) and its surface turns to `vc:silk_grass|sand|red_sand|mud|snow` (grey, drier; 6% `vc:critter_silk` when broken), with a squish underfoot, `vc:haze_grey` motes and passive mobs nudged out (loops at the end of main.js; `SILK_*`). `vc:critter_bow` (silk instead of string) shoots 50% harder (`CRITTER_BOW_BOOST`). Edit words after `|`: `vc:web_film` = block_face, `vc:critter_nest` = vc:egg number, others = cardinal direction. **Dec 18:** destruction mode never wrecks the Critters' own ground (a Hollow, any chamber, the deep tunnels: `ownSpace`), only what a player built. Two ways in: `startSite(..., {hollow:true})` (found like a meteor, chance `HOLLOW_CELL_CHANCE` per 512-cell, hidden) or under a meteor (`HOLLOW_UNDER_METEOR`): phase 2 of `meteorTick` (`J.phase2`) plans a hollow beside the pit with a webbier shaft down to it. Site record gets `hl: {p: pouch, f: floorY}` and `tph` (brood spots; Critters hatch `HOLLOW_CRITTERS`, cap `HOLLOW_CRITTER_CAP`), the hollow's chamber is the **last** chamber and holds `HOLLOW_CAVE_CRITTERS` sleeping Cave Critters. Critters of a hollow wander round the pouch. Blocks have no slow/bounce components, so one loop (`WEB_ID`/`MASS_ID` in main.js, every 3 ticks, players below y 72) gives web slowness, mass stick (slowness) and a soft, smaller bounce (slow-falling then knockback). Self test: "critter hollow: plan" and "really builds".

## Hygiene tools (v0.49, Dec 6: the owner's design for the Uncommon tier; built from `hygiene.js`, `PLATE_*`/`LIME_*`/`SPRAY_*` in config.js, art and recipes from `tools/gen_hygiene.py`)

The uncommon tier teaches advanced prevention: copper's antimicrobial surface, sterilizing, and bed sheets that carry germs. The player learns by trial and error. Every disease still uses the existing spread mechanics (no new routes, no crossover between circles).

- **Copper plate** (the owner's idea; 1 copper ingot = 2 plates; icon is the owner's `tools/art/copper_sheet.png`): a real thin block (`vc:copper_plate_block`, placed by the item with `block_placer`, state `minecraft:block_face`) on the face you click, drawn with the owner's `copper_plate_face` (its black pixels are see-through holes). That face takes 4% of the germs (`PLATE_FACTOR`; `factor()` checks the cell in front of the face). Not on soil, sand, gravel, plants, liquids, snow/ice or small fittings (`PLATE_DENY*` in config.js; the plate pops back off with a message). Breaking the block drops its plates. **Plated blocks** (4 plates around oak planks, stone, cobblestone; `PLATED_BLOCKS`): the vanilla block under the owner's plate face, protecting every face.
- **Antiseptic bottle** (glass bottle + honey bottle + copper ingot; 6 soaks): use it with a clean cloth in the pack to make an **Antiseptic Cloth** (8 wipes, then a Dirty Cloth). The cloth wipes a surface face or a villager's hands. The bottle is never used directly on a surface or villager.
- **Limewash bucket** (water bucket + calcite + 2 bone meal; 25 faces): right-click block faces to disinfect them and cut germs to 25% for 6 days. After 3 days it smells (nausea for villagers and the player within 4 blocks); reapply or wash it off with a clean cloth, which may come away dirty. An unwashed coat crumbles after 12 days. The coat is visible: a thin chalky panel (`vc:limewash_coat`) in front of the face, removed when washed off, crumbled or the block breaks. Same allowed blocks as the copper plate.
- **Cloth** (any wool block = 9 cloths), **Dirty Cloth**: boil dirty cloths in the pot to clean them.
- **Bed sheets** (16 colours): crouch + interact with a bed (empty hand) strips the sheets (the bed goes white) and the sheets carry the bed's germs; crouch + interact holding sheets makes the bed again. Boil sheets to clean them. Sleeping with or without sheets is allowed. Only two ways to get sheets so far (stripping a bed); the owner asked for two more.
- **Quarantine flag** (yellow flag on a pole, the colour flown on a quarantined ship; 2 yellow wool + 2 sticks; the owner picked this idea): a placed block. For 7 days (`FLAG_DAYS`) sick villagers within 8 blocks stay in (`st.quar`) and healthy ones between 4 and 9 blocks turn back (`startAvoidPoint`, "retreat"). Taking the flag down ends it. The owner **rejected** the wash basin, the sickroom screen and the beeswax salve; two more prevention ideas are still wanted.
- **Boiling pot** is not an item: a cauldron with water over a lit campfire or magma block. Use dirty cloths or sheets on it to sterilize them, or a stained water bottle for one step cleaner.
- **Unverified on a device**: the bed colour lives in block data the Script API may not reach, so repainting the bed white may not work (the sheets still strip and carry germs); the crouch + interact on beds depends on `beforeEvents.playerInteractWithBlock`.

## Art rules (permanent: apply to every texture, in every session)

- Everything new must look as if it had always been in vanilla Minecraft, and must be shaded: no flat fills, no smooth gradients, no stray palette colours.
- Study the real vanilla textures first: https://mcasset.cloud/26.3/assets/minecraft/textures/item (and `.../block`); raw files at `assets.mcasset.cloud/26.3/assets/minecraft/textures/...`. A few are kept in `tools/art/vanilla/`.
- Vanilla's style: a few hard tones per object (light, base, mid, dark), light from the upper left, a darker outline and darker lower-right edge, small glints, and real per-pixel pattern (never 2x2 colour cells).
- Always start from the owner's bases in `tools/art/` (bottle, bowl, syringes); build bottle liquids with the potion-overlay method.
- Blocks: **every terrain texture must be 16x16** (a bigger one breaks the whole atlas and other blocks lose their textures). Use one 16x16 file per material, chosen per face with `material_instance` in the geometry, one texel per model pixel (`cube()` in `gen_vaccine.py`); rocks use the vanilla rock texture tinted (`gen_rocks.py`).
- **Animated blocks** (blocks can't have skeletal animations): vanilla-style flipbooks. One tall PNG, 16 wide and a multiple of 16 tall (one 16x16 frame per row), registered in `textures/flipbook_textures.json` (`flipbook_texture`, `atlas_tile` = the terrain_texture short name, `ticks_per_frame`, `frames`). Always write them with `gv.write_flipbook(name, frames, ticks, order)` (gen_vaccine.py), never by hand; `tools/audit.py` fails a tall terrain texture that isn't listed there. Animated so far: incubator glass/water/foul/milk (`gen_vaccine.py`), quarantine flag cloth (`gen_hygiene.py`), lab bench top (`gen_lab_bench.py`). A model face only shows the top-left corner of its tile, so keep the motion inside it.
- Edit the generator scripts and re-run them rather than hand-editing PNGs.

## Art and sound (the owner makes these)

- **Educated Villager and Scientist skins** (Dec 14, `tools/gen_villager_skins.py`): built on the real vanilla villager layers (`tools/art/vanilla/villager`: base + plains, outfit recoloured tone for tone with a per-texel weave). Educated: deep blue scholar's robe, cream piping, brass spectacles, leather book strap. Scientist: off-white lab coat with seam, buttons, pen and chemical stains, leather goggle band with green lenses, green rubber gloves. Owner: "You decide, vanilla style". Edit and re-run. Animations for them are still the owner's.
- **Cave Critter and Critter art is done** (v0.47, Dec 3 2026). Both come from `tools/gen_critters.py` (pure Python): it writes the two `.geo.json` files (format 1.16.0, per-face UV) and the 2x skins. Edit the script and re-run it rather than hand-editing those files, or the UVs and skins drift apart.
  - **Cave Critter:** Slenderman/SCP-096 look. Tall and starved, with very long arms, knee and elbow joints, and long fingers. Pale stony skin with hairline cracks, a near-faceless head with tiny eyes, and a jaw that drops open.
  - **Enraged** (`vc:hostile`): the skin swaps to `vc_cave_critter_enraged.png`, with stone plates erupting and deeper cracks. The `stone_*` bones (rock lumps on the skull, shoulders, back and limbs) become visible. Hardened keeps the dark overlay.
  - **Critter** (spider again, Dec 6): a small stone spider. Thorax, a swollen stone `abdomen` with knuckles, a broad head with a little `jaw`, and six legs that are thicker than the first version (`hip0-5` yaw only, `leg0-5` lift, `shin0-5` bend down; even = left). Same vanilla-tile skin as the Cave Critter, a shade darker (`CR_DARK`). Its face is menacing, not cute: a sunken brow over a cluster of black spider eyes (the main pair with a dull red pinprick) and a ragged dark mouth, no teeth.
  - **Cave Critter AI rework** (Dec 6, after a device test found it broken; rules below are permanent):
    - **Never drive a mob from the once-a-second brain alone.** A walk order (`path.js` drive) lasts 14 ticks, so the old chase stopped and started and looked lost. Critter walking goes through `cwalk` (main.js): the brain picks the goal, a 4-tick loop renews the walk, and only if the brain asked again this second (`fresh`).
    - **The chase is the game's own AI.** At `vc:rage` the critter holds still for the wind-up; then `startChase` tags the target `vc_prey` (`RAGE_PREY_TAG`) and fires `vc:chase`, which adds `nearest_attackable_target` (looks for that tag) and `melee_attack`. Vanilla pathfinding then jumps, climbs and goes round corners, and its swings are real hits that play the attack animation (`minecraft:attack` damage 8 = `RAGE_DAMAGE`; chase speed is the `vc:rage` group's `minecraft:movement`, 0.3 = roughly 6 blocks/s). The script walks it (`cwalk`) only when the target is further than `RAGE_NATIVE_R`. `vc:unchase` and `endRage` stop it and remove the tag (a cleanup in `critterStep` strips stray tags). There is no native `flee_sun`: the script handles the sun.
    - **Pathfinding knows it is 3 blocks tall:** `planPath(..., tall)` (`w.tall`, set by `cwalk` for Cave Critters). The hop in `driveTick` creeps forward while rising so it clears a 1-block step.
    - **Smashing through** (`beginSmash`, `slam`, `breachCells`, `smashTick`): out of reach and not moving for `RAGE_STUCK_SECS` (and past `breakAt`: at once by day, `RAGE_BREAK_NIGHT_SECS` at night), it sets `vc:smash` (the `smash` animation: rears up, slams) and every `SMASH_SWING_TICKS` hits a whole doorway, 3 high and `SMASH_DEPTH` deep, along the line to the target (also digs down, and takes the pillar from under someone standing above it). Blocks break by `BREAK_HITS`, each slam shakes cameras nearby. When nothing is left to break it widens the doorway next time.
    - **Light:** a roaming critter (at night; sleepers set out every few minutes, `CRITTER_ROAM_CHANCE`, site critters and spawn-egg den critters alike) scans for light blocks every `CRITTER_LIGHT_EVERY_SECS` (`nearestLight`: `dimension.getBlocks` with `LIGHT_IDS`), placed by anyone at any time: outdoors out to `CRITTER_SEE_LIGHT`, under a roof only within `CRITTER_SEE_LIGHT_ROOFED`. It screams, goes to it, slams (`vc:smash`) and breaks it, then looks for the next. The old list of lights the player placed (`noteLight`, `s.L`) is no longer used for hunting.
    - A save mid-rage: `critterOne` calms any critter that is `vc:hostile` with no remembered state (`c.init`).
    - The `fall` gesture needs `q.vertical_speed < -8` (it is blocks per second, so the old -0.4 fired on every hop). The hostile pose no longer holds the arms up in the air.
  - **Dec 7 rework** (permanent): gaits are phased on distance (`q.modified_distance_moved`) and blended on `q.ground_speed`, never on `anim_time` with big multipliers (Molang trig is in degrees, so `anim_time * 24` is a 15 s cycle). The chase is held to `CHASE_BPS` (6.35 b/s: beats walk and sprint, only sprint-jumping stays ahead), native chase with a script walk as failover (`c.alt`); smash needs a real wall (`wallAhead`) and always ends (`SMASH_MAX_SECS`); sleeping/staring critters never use the walk driver; the native wander/look-around behaviours are removed from the entity. **Destruction mode** (`beginWreck`/`wreckStep`, `DESTROY_*`): after a long night chase it wrecks villagers and built blocks, with a chance to lose interest. **Meteor sites** come from `meteorPlanGen` (a generator): huge scorched crater, debris, spires, a visible meteorite, curling tunnels, 3-5 chambers (always one `den`, one `empty`; others random incl. `cavern`); den critters hide in nooks (`vc:spot`). **What a meteorite holds** (Dec 18, owner's idea; `mtype` from `meteorPlanGen`, `METEOR_TYPE_ODDS`, site record `mt`): iron (28%: iron ore / raw iron blocks), meteoric (24%: `vc:meteoric_iron`, 3-5 raw iron a block), mixed (16%: a little gold and iron), infested (16%: sealed, web, `vc:critter_nest|1` eggs, a brood of `INFESTED_CRITTERS` hatched from `tpm`) and hot (16%: no tunnels, chambers, Critters or Hollow (owner, Dec 18). Inside the crater the RP fog `vc:meteor_smoke` is pushed on the player, with steam off the crust and lava. Crust `vc:hot_meteorite` hurts whoever stands on it, lava inside, no flung boulders but lava ponds and rivers 1 block deep over 4 layers of meteoric iron. Dec 21 (owner): it **starts fires** round the rim (`HOT_FIRE_*`), with a few eternal ones on netherrack in the crust. **Every tree** within `HOT_TREE_PAD` is cut. **No water** can be placed in it, like the Nether, until 3 blocks past the rim (`HOT_WATER_PAD`). **No snow**, powder snow or ice within `HOT_SNOW_PAD`. Water that flows in and snow or ice that forms are swept away. Dec 23 (owner): the air looks like a **basalt delta**: fog `#685f70`, falling white ash (`vc:ash`) and dust off the ground (`vc:ground_dust`), thick in the crater (`vc:meteor_smoke`) and lighter round it out to `HOT_HAZE_PAD` (`vc:meteor_haze`); `HOT_ASH`, `HOT_DUST`.) Tester has a button per type. A village-side change the same day: a villager that falls is not frightened. The site build is capped at `METEOR_BUDGET_MS` a tick. **Impact shapes and biomes** (Dec 15, owner's idea): `IMPACT_SHAPE` vertical/angled/steep/skid (steep: a slanted bore, meteorite at its bottom; steep and skid have up to 3 tunnels), biome blocks from `METEOR_BIOME_BLOCKS`, no site within `METEOR_WATER_CLEAR` (45) of water or in `METEOR_BIOME_DENY` biomes; the first Critter brood is spread through the tunnels, crowded towards the den (`tp`). Tester > Cave Critters has buttons to build/visit a site, force destruction and report a critter.
  - **Critter behaviour:** harmless scuttlers by day (they only back off from players within 4 blocks). At night every Critter is hostile, alone or in a group (`vc:pack`), and day or night they join the attack when a Cave Critter within `CRITTER_JOIN_R` starts its rage (`ragersNear`).
  - **Critter animations:** look, idle (breathing abdomen, leg tapping, chattering), twitch (glances, head cocks, cleaning a foreleg, shudder), walk (tripod gait), run (blended by speed), pack (forelegs raised, abdomen up, chattering), attack (rearing bite with the forelegs), leap, hurt, gnaw (`vc:act` 1), lay (abdomen down over an egg, `vc:act` 2), burn, death (legs curl in). The script sets `vc:pack` and `vc:act` (`smallAct`).
  - **Redo** (Dec 6): the Cave Critter is now vanilla 1x (one texel per unit, 128x64 atlas; never taller than wide, or Blockbench reads it as an animated texture). Both skins are built from the real vanilla tiles in `tools/art/vanilla` (calcite skin with grey stone mottles; enraged adds cobblestone-cut plates) with pixel-walk cracks. The torso is a stepped **V** (15-wide shoulder yoke tapering to a 4-wide waist, like a carved statue); arms hang from x ±8. Enraged rocks are real 3D shards (`rock0..N` bones under the `stone_*` groups), kept few and big so it isn't cluttered: five jagged ones out of the back, two on the skull, one per shoulder, an elbow spike per arm. Each rock bone pivots at its base, and `vc_cave_critter_rocks.animation.json` (generated) grows them out of the skin when `vc:hostile` turns on (staggered from the spine, overshoot, then a grinding shiver; bigger while hardened). The generator also writes the render controller.
  - **Animations** (Dec 6): look, idle, twitch (neck cracks, head sweeps, finger drumming on a per-critter clock `v.seed`), walk (stooped stalk), run (hostile sprint, blended by speed), attack (overhead rake on `v.attack_time`), hurt (flinch on `q.hurt_time`), sleep (now a weeping crouch, hands at its face, sobbing shudders), wake (rises, arches, cracks its neck), stare, scream, burn (writhing in daylight, `q.is_on_fire`), fall, death (knees buckle, slumps), rocks. A second controller `gesture` runs burn/fall/death.
  - **Body update** (Dec 4): bulkier, with a broad chest wider than the waist. Four jointed, hooked fingers and a thumb per hand. The skin is pale calcite over grey stone, with near-black cracks that keep a pale lip so they never blend in.
- **The hush** (Dec 4, `hushStep`/`caveNoise` in main.js, `HUSH_*` in config.js):
  - **No calm weeping any more** (owner, Dec 18). Instead a calm Cave Critter now and then calls "Help me!" (`vc.cave_critter.voice_help`, 8 new takes, 4.6 s) like a lure when a player is within `LURE_R`: rare (`LURE_CHANCE`, once per player per `LURE_GAP_SECS`, never during a stare). It is also still said at the start of a rage.
  - Walking into a chamber doesn't wake them by itself; sounds in the cave do. The cave is a roofed spot within `HUSH_HEAR_R` of a chamber.
  - Sounds are placing a block, or walking on rock without sneaking (sprinting always counts).
  - **Anger meter, the way a warden hears** (owner, Dec 18: "copy and paste the way the warden hears into the Cave Critters"; [Mob], 903a675, numbers from Mojang's `warden.json` in `~/bedrock-samples-ref`): each sound in earshot adds `HUSH_ANNOY` (35), a player's projectile landing `HUSH_ANNOY_PROJECTILE` (10), a player hurting anything 35. **No sniffing** (removed Dec 18, owner: "remove the whole sniffing thing"). Anger drains `HUSH_ANGER_DECAY` (1) a second, caps at `HUSH_ANGER_MAX` (150); from `HUSH_LISTEN_ANGRY` (40) a heard sound gets a growl, and at `HUSH_ANGRY_AT` (80) the nest wakes and hunts. The first sound still stops music for players in the cave and freezes every critter into the head-twisting stare (`vc:staring`, `vc:stare_yaw`, `vc:stare_pitch`, up to 225°). A light placed in the cave starts the chase at once. `HUSH_TRIES` is no longer the rule.
  - Silent long enough for the anger to drain (and `HUSH_FORGET_SECS`), they go back to sleep.
- **Item art bases** (`tools/art/`, Dec 4): the owner's `base_bottle.png` and `base_bowl.png` are the base for **every** bottle and bowl icon (vials, culture bottle, contagion flask, all remedies). `raw_vaccine` and `foul_vaccine` are the owner's own art (`.ase` sources kept beside them). `gen_vaccine.py`/`gen_remedies.py` only fill these bases: shaded liquid (light left/top, dark right/bottom, a glint), vanilla-style liquid (the potion overlay method: a 4-tone mask times the colour, glass showing through, a right-side glint), vanilla stew layout in the bowl (3 tones, pale middle band) with chunks, and a metal collar on the rim for the iron/copper vials. The Live Culture is the owner's syringe with its fluid recoloured. New art must look vanilla and be shaded: study the vanilla textures at https://mcasset.cloud/26.3/assets/minecraft/textures/item (raw files on assets.mcasset.cloud). The Large Egg is the vanilla egg redrawn bigger in its own palette.
- **Owner art in use** (Dec 7, `tools/art/` as `.ase` + `.png`): `copper_plate_face` is the Copper Plate item icon and sets the copper palette of the plated tiles (copper is the only plating metal, so no recolours); `clean_cloth` is the Cloth icon, and Antiseptic (soaked) and Dirty Cloth are recolours of it (`gen_hygiene.py`); `base_empty_virus_syringe` is recoloured per circle for the test syringes. **Not used yet:** `empty_large_syringe`, a bigger syringe type that holds more (capacity and uses not decided).
- A distinct notebook icon (it's currently a copy of the clipboard).
- Custom sounds: **Cave Critter scream and stone grind are built (the weeping was removed Dec 18)** (Dec 7, `tools/gen_sounds.py` + `tools/dsp.py`, pure Python, sources are the owner's four freesound recordings as excerpts in `tools/art/sounds/src_*.wav`; events `vc.cave_critter.scream|weep|grind` in `sounds/sound_definitions.json`, played from main.js `scream`, `slamFx`, the whimper loop). Edit a recipe in gen_sounds.py and re-run it; don't hand-edit the wavs. The small Critter's voice is built too (`vc.critter.chitter|skitter|bite|hurt|die`, played from `scripts/critter_sounds.js`). Not yet custom: villager-side reactions and any other mob.
- A green zombie skin.

- **Rocks** (Dec 4, `vc:rocks_<type>`): loose pebble piles, one block + item per rock: stone, cobblestone, andesite, diorite, granite, deepslate, tuff, calcite, blackstone, basalt. Pebbles are a shade darker than their rock (lighter for the dark ones).
  - Everything comes from `tools/gen_rocks.py`; edit `ROCKS` there and re-run. Shared model `geometry.vc_rocks`, turned by `minecraft:cardinal_direction`. No collision, gravel sounds, breaks instantly and drops itself.
  - Spawn on cave floors in new chunks (feature rules; blackstone and basalt only at meteor sites), and thickly in Critter chambers (`ROCKS_CHAMBER`), tunnels and the pit (`meteorPlan`).
  - Stepping onto a pile (`pebbleStep`, every 4 ticks) makes an audible rock crackle (gravel step + a sharp stone crack + a second crunch) and is always a hush sound, even sneaking. A pebble snowball is dropped beside your feet on every step so its landing is a vibration that sculk sensors and wardens hear, sneaking or not (`ROCKS_SNEAK_VIBRATION`). Note: `pebbleStep` was lost once when commit 330149e rewrote main.js; it is back (Dec 7), so check it survives any big rewrite.

- **Vaccines** (Dec 4, `Vaccines` section of main.js, `VAX_*`, `GORGE_*`, `ADJUVANTS` in config.js; art from `tools/gen_vaccine.py`, which also writes the 42 vial recipes):
  - **Culture Incubator** (`vc:incubator`, states `vc:stage` 0-5, `vc:egg` 0-2): a bottle on an iron ring and legs, sat above a campfire. Fill with a bucket or 3 water bottles, add an egg, inject a blood sample, then add **sugar every day** (growth only counts while it has sugar; `VAX_GROW_DAYS`). Done = foul water and `vc:haze_brown` particles. A lit campfire underneath boils it (`VAX_BOIL_SECS`) into opaque water. The block's data lives in a world dynamic property per block (`vc:inc|dim|x,y,z`).
  - **Eggs set the yield:** regular 1 syringe, **Large Egg** 5 (sneak + seeds on a chicken: `GORGE_SEEDS` a day for `GORGE_DAYS` days, then its next egg is large), **Cave Critter Egg** 15 (`vc:critter_egg` block laid by Critters in the nest; breaking one is a hush sound). `VAX_EXEMPT` strains (the cave disease) won't grow.
  - A syringe draws a **Live Culture** from foul water (infects the villager) or a **Raw Vaccine** from boiled water.
  - **Vials** hold `VAX_VIAL_MAX` (5) doses: glass (button over a bottle), iron- or copper-sealed (button, kelp, two nuggets, bottle). At a **lab bench**, raw syringes plus a vial open a form: how many syringes to pour in, which vial, and up to 3 adjuvants (iron, diamond, gold, quartz, copper, amethyst, redstone, lapis, emerald, coal).
  - **Shelf life** (`VAX_SHELF`): raw syringe 2 days, glass vial 6, iron 20, copper 15 (25% less: it oxidises the seal). The go-off tick and creation tick are in the lore. It overheats gradually: lore shows Condition Fresh / Warming / Overheating, potency fades below `VAX_WEAK_BELOW`, and at the end a syringe becomes a **Foul Syringe** (`vc:foul_vaccine`, useless) and a vial is emptied (`vaxScan`, every `VAX_SCAN_SECS`).
  - **Cold storage:** a chest (opened at least once, so it is remembered in `vc:coldchests`) with ice touching its **top, bottom and back** and an **air block in front** ages its vaccines slowly (`VAX_COLD_RATES`: ice 0.4, packed 0.25, blue 0.12 of normal speed, averaged over the three faces). A double chest needs both halves iced. A chest nobody scanned for over `VAX_COLD_CAP_DAYS` is credited for no more than that.
  - **Cave Critter eggs** (owner, Dec 18): a small Critter works an ore from `ORE_TWIN` (`vc:act` 5, `CRITTER_HOLLOW_SECS`), the ore becomes its `vc:depleted_*` ("Hollowed") twin and the Critter now holds an egg, laid into an empty `vc:critter_nest` within `CRITTER_NEST_REACH` or kept until one exists (`hollowOre`, `holdLay`). The old timed floor egg (`layEgg`, `CRITTER_EGG_SECS`/`CRITTER_EGG_CAP`) is off (`CRITTER_FLOOR_EGGS = false`). Taking an egg is a hush sound. There are no eggs at worldgen.
  - **Distilling** (`distil`, `brewStart`, `throwFlask`, `flaskBurst`; `DISTIL_*`, `FLASK_*`, `DRINK_SICK*` in config.js): instead of binning old needles, use a **Live Culture** (or a blood sample) at a **lab bench** with a bottle of clean water and string in the pack. The syringe comes back empty and you get a **Culture Bottle** (`vc:culture_bottle`, lore `§8dw|strain|heat|base`). The water kind is chosen in a form: plain, **mundane** (+10% potency) or **thick** (+20%). A Live Culture now has a temperature (Cool/Warm/Hot, same clock as the vaccines, so cold chests slow it, but it never spoils).
    - **Drink it** and you get symptoms by circle for about 90 s (`DRINK_SICK`): a placeholder until the player circle exists.
    - **Brew it:** use the bottle on a **brewing stand** with gunpowder in the pack; `FLASK_BREW_SECS` later a **Contagion Flask** (`vc:contagion_flask`, lore `§8cf|strain|potency`) pops out above the stand. Potency = 30% + 0.4 x temperature + water kind.
    - **Throw it** (use in the air): a snowball carries tag `vc_fl|strain|potency`; where it lands everything within `FLASK_RADIUS` (not players) is exposed with chance potency x falloff. Villagers go through `exposeTo` (so immunity and vaccines count) and lose trust in the thrower; other mobs are weakened and may be tagged infected (`vc_inf`), so they spread it by contact.
  - **Real-world remedies** (`vc:rx_<id>`, 17 of them; `RX` and `PATHOGEN` in config.js, items/icons/recipes from `tools/gen_remedies.py`): edible or drinkable, made at a crafting table from flowers, meats, honey, sugar and so on (shapeless recipes). Each one mirrors a real folk or medical treatment. They sit beside the old shuffled "trial remedies" of the scientist's lab.
    - **Work:** rehydration drink (sugar + kelp + melon; cholera and gut illnesses), mould broth (bread + brown mushroom + sugar; bacteria only, never viruses), carrot mash (vitamin A, measles), charcoal slurry (food toxins), seed paste (tapeworm).
    - **Help a little:** honey soother, elderberry syrup, chicken soup, mangrove bark tea (eases fever, but harms haemorrhagic fever), poppy tea (quiets a cough, but harms gut infections).
    - **Do nothing:** bone broth, allium tonic, berry cordial, dandelion tea, daisy tea (calms only).
    - **Harm:** raw egg tonic, lily tea (poison).
    - Tap a sick villager with one to offer it (consent roll like the trial remedy; the report comes after `REMEDY_WAIT_DAYS`). A player who eats one gets a small perk, and it treats a culture-bottle sickness the same way (`vc:sick`). Only illnesses that already show symptoms respond; most have no cure at all. The scientists don't use these yet.
  - Numbers live in the item's lore (`§8vx|...`). A vaccinated villager gets `st.vax`; `infect()` and `startNoro()` call `vaxBlocks()`.

- **Test syringes** (Dec 6-7, `tools/gen_test_syringes.py`, `TEST_SYRINGES` in config.js, `labInfect` in main.js): **every disease gets its own syringe, with no crafting recipe** (creative menu / `/give` only). Aim and use it to give the villager that disease; sneak jumps to the peak. **Each has its own icon**: the owner's `base_empty_virus_syringe` with the fluid tinted in that disease's colour (`DISEASE_COLOUR`; an unlisted disease gets a stable colour from its name). They sit in **one collapsed creative group, weak to severe across all diseases** (ids `vc:dx_<rank>_<strain>`). Bedrock only collapses its own groups (a custom group string just puts items side by side, which is what failed before), so they borrow the vanilla `minecraft:itemGroup.name.ominousBottle` group in the equipment tab; **check on a device that it collapses**. **When a new disease is added, re-run the generator** (it reads STRAINS, TAXONOMY and RETIRED from config.js). The old Used Tissue and Spoiled Food test items are gone.

### Animation hooks already in place
- Tags: `vc_elder`, `vc_homeless`, `vc_washing` (hand scrub), `vc_slumber` (sleeping), `vc_educated`, `vc_scientist`, `vc_reading`, `vc_sleeping`, `vc_heckler`.
- Entity properties: `vc:reading`, `vc:sleeping`, `vc:hostile`, `vc:screaming`, `vc:hardened`.
- Cave Critter bones: `root, body, neck, head, jaw, leg0/1, shin0/1, arm0/1, forearm0/1, hand0/1, finger*/tip*/thumb*, stone_*` groups holding `rock*` shards. Critter bones: `root, body, abdomen, head, jaw, hip0-5, leg0-5, shin0-5`.

## Still to check on a real device

- **Copper plate and limewash coat blocks:** placing on each of the 6 faces puts the panel against the clicked face (if east/west plates float on the far side, the panel x boxes in `gen_hygiene.py` `panel_box` need swapping); `bone_visibility` with block-state Molang; `block_placer` `replace_block_item` (breaking a plate drops the Copper Plate item); the `blend` limewash looks right.
- **Use-on fix (`events.js`):** lab bench, water bucket/bottle filling, shovel roads, kit placing, limewash and cloths now go through `onUseOn`.

- **Tester's Clipboard** (`vc:tester`, creative menu, no recipe): tap it to open the menu. Check the forms open on the phone and the buttons work (`time add` and `time set` run as the player, so they need cheats on).

- **Walking:** fence gates opening and closing, walkers keeping off farmland and fences, and the walking driver (the strong Slowness trick is an untested assumption).
- **From v0.38–v0.42:** conversation menus, kids approaching, gossip text above heads, road docks, `entity_born` spawns.
- **Performance:** whether the 96-block range stays smooth on the phone (drop it to 80 if not).
- **Custom mobs:** models, poses, trading, doors; the walk to bed at night; climbing.
- **Lab and remedies:** lab hut placement, the lab bench block, remedy lore.
- **Meteor sites:** a site being laid down while exploring.
- **Cave Critters:**
  - the hush: `stopsound`/`music stop` from a player, the head twist direction, and footstep detection (`isOnGround`, `isSprinting`);
  - the rage chase (native `vc:chase` group: jumps a 1-block step, climbs, goes round walls, attack animation plays, speed feels like a sprint-chaser), `vc:prey` tags being cleared, the smash (animation, breach size, camera shake, `camerashake` selector), light hunting (`dimension.getBlocks` with `MC.BlockVolume`, pre-existing torches and lanterns, spawn-egg critters roaming at night);
  - block breaking;
  - shade-finding;
  - the light hunt;
  - the Critter's `vc:pack`/`vc:act` animations (gnawing, laying) and its leap state;
  - the new animations: `v.attack_time` driving the attack rake, the rocks growing out (scale from 0), the weep/wake/death poses, the walk/run blend.
- **Vaccines:** that `bone_visibility` swaps the water and egg models (and the `blend` material looks right), the campfire check (`extinguished` state), water bottles being recognised (the potion component's effect id), the lab bench form, a thrown egg being cancelled at the incubator, the chicken laying a large egg, the chest's `cardinal_direction` state (front/back), the double-chest inventory, Critters laying eggs, distilling at the lab bench (water kinds are read from the potion's effect id), drinking a Culture Bottle (`itemCompleteUse`), the brewing-stand interaction being cancelled, the thrown snowball carrying its tag and firing `projectileHit*`, the glass and fizz sound names, and the vial recipes loading (all button ids).
- **Rocks:** that the feature rules place pebbles in caves (and aren't too many/few); that the snowball trick sets off sculk sensors and wardens without hitting the player; the model's cube rotations render.

## Bundled performance pack (Dec 21)

`extras/performizer_plus/` is **Performizer+** (EUPL-1.2, by Legendary Creeper and others), shipped in the .mcaddon as a separate, optional resource pack, because the owner asked for a performance mod in the mod. **Never edit anything in that folder**: the authors ask that generative AI not touch their work. Replace it only with a newer release, copied in as it is. See its `NOTICE.md`.

On join, chat shows both pack versions (`VC_VERSION` from `scripts/version.js`, written by bump.py, and the RP's `vc.rp.version`). If they differ, the phone has an old resource pack.

## Ground rules

- **Never subscribe to `world.afterEvents.itemUseOn`**: it was deprecated for removal in @minecraft/server 2.0 (we use 2.9), so it silently does nothing. Use `onUseOn(cb)` from `scripts/events.js` (falls back to `beforeEvents.playerInteractWithBlock`).

- **Never declare the same top-level name twice in a script module** (functions included): in an ES module that is a SyntaxError and the whole add-on stops working. Before every push, check `main.js` for duplicate top-level `function`/`const` names and for imports that clash with local names (there is no JS runtime here).

- Blind updates are fine ("I trust you in this"): there's no way to test in-game here, so build carefully and list what needs a device check.
- Common diseases stay mild, and villages shouldn't just fail.
- Villagers cook their own food and should behave naturally, never look forced.
- Keep storage low, and don't clash with shaders or other mods.
- Tuning numbers go in `config.js`; logic stays in `main.js`.
- Remind the owner now and then of what's planned but not built.
