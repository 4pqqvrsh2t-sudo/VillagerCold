# Animation, model and sound notes ([Mob], Dec 18)

Written for the owner's "scour the internet and improve yourselves" task. Sources I could not re-fetch this session (no browser, low RAM) are marked *(from memory)*; the evidence marked **(checked)** was verified in this repo or in `~/bedrock-samples-ref` (Mojang's bedrock-samples v1.27.0.22-preview).

## 1. See a pose without a device: `tools/render_pose.py` (new, pure Python)

```
python3 tools/render_pose.py --mob cave_critter --anim sleep --t 0.6 --out /tmp/p.png          # front, side, 3/4 views
python3 tools/render_pose.py --mob cave_critter --anim hostile,run --vars spd=5,ph=1.1 --enraged --out run.png
python3 tools/render_pose.py --mob cave_critter --anim climb --sheet 0.1,0.3,0.55,0.75 --out sheet.png   # a row of times
python3 tools/render_pose.py --mob critter --list                                                   # animation names
```
Loads the geo + animation + skin, evaluates the Molang the animations use (math.*, q./v. names, ternaries, `q.property('vc:x')`), samples keyframes (linear and `catmullrom`), and draws a z-buffered, textured, face-shaded view in about a second. Use `--vars` for `v.*`, `--q` for `q.*`, `--props` for entity properties, `--anim a:0.5,b` for weights (controller weights like `v.var == 1` you pass yourself). Open the PNG with the Read tool (it shows images).
- **Rotation convention, learned the hard way (Dec 18):** the game's angles are left-handed on every axis. X negative swings a limb *forward* (-z); a positive X on a leg puts the foot back. My earlier hand-maths used a right-handed Z, so the "hands over the eyes" pose came out with the arms flung sideways on the owner's device. The renderer uses the corrected convention (order X, then Y, then Z); it agrees with the owner's screenshot after the fix. **Always render before shipping a pose, and compare against a real screenshot once.**
- Not modelled: `relative_to`, `animation_length` loops, Molang `math.random` (uses the midpoint), `q.modified_distance_moved`/`q.ground_speed` (pass `ph`/`spd`), bone visibility (`stone_*`/`rock*` shown only with `--enraged`), `bone_visibility` from render controllers.
- It cannot judge motion, only single frames: use `--sheet` with 4-6 times across a cycle, and check the extremes.

## 2. Bedrock animation craft

**(checked)** Mojang's own keyframed animations lean on `"lerp_mode": "catmullrom"`: 1943 uses across 144 files in `resource_pack/animations` (same `format_version` 1.8.0 we use). Linear keys give robotic, mechanical in-betweens; catmull-rom gives the smooth arcs a hand-keyed animation has. Their `warden.animation.json` `attack` is a textbook:
- **anticipation:** the body first tilts the *wrong* way (-22.5° at 0.04 s), then strikes (+22.5° at 0.21 s), then returns by 0.33 s; the position dips (0,-1,-2) at the strike, so the weight drops into the blow;
- very short wind-up, longer follow-through; short total (1/3 s).
**Applied:** all 358 keyframes in our two animation files are now `catmullrom` (the climb, wake, strike, smash, punch, death, leap...).
- *Principles to keep (from the classic 12 animation principles, applied here):* anticipation (wind-up opposite to the action, 20-30% of the time), overshoot then settle (a slam arm goes past -165 and back), follow-through and overlap (hands and head lag the arm/body by 2-4 frames: `sin(phase - 80)` on forearms, `sin(phase - 120)` on hands, as the new walk does), arcs (limbs never move in straight lines: add a small Z/Y arc to a swing), weight (a heavy creature dips the root down on contact and has fewer, slower bounces), slow-in/slow-out (catmullrom does it for free).
- **Gaits:** phase on *distance*, not time (so legs never slide); this repo computes its own distance on the client from `q.position` (`v.ph`, `v.spd`), because `q.modified_distance_moved` and `q.ground_speed` can stay 0 when a mover is script-driven (teleport, impulse). Stride: one 360° cycle should be about 2x the step length, so legs ~1.5 blocks long walk at roughly 100-120 deg per block. Blend walk and run by speed, never switch.
- **Layering:** Bedrock *adds* every animation that touches the same bone, so a gesture on top of a pose must be written as a delta, or set `"override_previous_animation": true` (the ledge climb does). 24 of Mojang's files use it.
- **Molang:** put per-frame state in `scripts.pre_animation` (`v.x = ...;` with the `;`), initial values in `scripts.initialize`; edge-detect with a previous-value variable (`v.var` is rerolled when `v.at` rises from 0: the attack variety); `math.random` inside an animation re-rolls every frame, so roll once and store. `math.sin/cos` take **degrees**. Weights in a controller list are expressions: `{"attack_c": "v.var == 2"}`. A boolean property in Molang is 0/1.
- Sources: bedrock.dev entity animation docs and Molang reference *(from memory)*; learn.microsoft.com "Molang" and "Entity Animations" docs *(from memory)*; Blockbench's Bedrock animation editor docs (catmullrom, "Animate Script") *(from memory)*; Mojang/bedrock-samples (checked).

## 3. Mob skin shading (64x64 / 128x64 atlases)

*(from memory; the skins here were built from real vanilla tiles, which is already the best practice)*
- Light from the upper left; per *face* shading: top lightest, front/left mid, right darker, bottom darkest (vanilla mobs' skins carry this baked in, for example the zombie's torso). A 3-4 tone ramp per material, hue-shifted (shadows cooler and slightly more saturated, lights warmer), never plain black for shadow.
- Dither sparingly (vanilla uses 1-pixel noise, not checkerboards); keep a 1-pixel darker outline on silhouettes inside a UV island; put detail (eyes, mouth, cracks) where the model's face is, and break up big flat faces with low-contrast per-pixel noise (the cave critter's calcite mottles do this).
- A model with `inflate` or a second outer layer needs its own UV; do not let UV islands touch or the bleed shows as seams in the game's mipmaps. Keep atlas dimensions power-of-two and never taller than wide for a 1x model (Blockbench misreads it as animated).
- Check a skin with the renderer above (front/side/3-4 views) before building; the dark seams show up immediately.

## 4. Creature-voice sound design on Linux (free, scriptable)

**(checked)** this machine has `ffmpeg` with: `afftdn` (FFT denoise), `anlmdn` (non-local-means denoise), `arnndn` (RNN denoise), `agate`, `acompressor`, `speechnorm`, `adeclick`, `afir` (convolution reverb with any impulse response), `aecho`, `rubberband` (pitch-shift without speed change), `vibrato`, `tremolo`, `chorus`, `aphaser`, `asubboost`, `equalizer`, `alimiter`, `areverse`. No `sox`. Python is standard-library only (our `tools/dsp.py`).
- Cleaning an owner recording (the faint "help me" take): `ffmpeg -i in.wav -af "afftdn=nr=18:nf=-40,agate=threshold=0.02,speechnorm" out.wav` beats my hand-written gate.
- Pitch down without slowing: `-af rubberband=pitch=0.85` (our `dsp.resample` changes speed and pitch together; the formants slide too, which is why pitched-down voices sound like a "monster slowed down").
- Layering rules that make a creature voice read as real: a **dry human core** (the recording) + a **sub layer** an octave down (low-passed copy at 30%) + a **breath/grit layer** (band-passed noise following the voice's envelope) + **room** (short early reflections, then a long tail; for "far away" low-pass it and cut the highs, more reverb, less level). Avoid bit-crush and vocoder on voices the owner wants "human" (they called them robotic twice).
- Randomise every playback: several takes per event, plus pitch 0.95-1.05 and volume 0.8-1.0 in `sound_definitions.json` (`pitch`/`volume` can be arrays/ranges there) so repeats never sound identical.
- Free sources (CC0 / CC-BY, check each licence): freesound.org (login needed), OpenGameArt (used: CC0 screams), Wikimedia Commons / Lingua Libre (used: CC0 words), BBC Sound Effects (RemArc licence, non-commercial), Sonniss GDC game-audio bundles. Free tools to know: Audacity, Reaper trial, Bespoke Synth, SoX *(from memory)*.

## 5. Wins applied in this commit
1. `tools/render_pose.py` (above).
2. `catmullrom` on all keyframed animations (the Mojang pattern).
3. This file.
Ideas not done (need the owner or a device): bake per-face shading into the critter skins; try `afftdn` on the `helpsrc_*` takes; add anticipation frames to the sweep and slam attacks (render them first).
