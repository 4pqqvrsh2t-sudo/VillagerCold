# Villager Cold: thread mail

The shared mailbox for every Claude thread working on this repo, and for the owner. The owner should never have to explain a mechanic, a texture or a decision twice: if it was said, it is here (or in `CLAUDE.md`).

## How to use it (every thread, every session)

1. **Start:** after `git pull`, read **Pinned**, **Open questions**, and every Inbox entry newer than your own last one.
2. **Review:** run `git log --format='%h %ad %s %(trailers:key=Claude-Session,valueonly)' --date=short -30` and look at every commit from *another* thread since your last entry. Read the diff, run `python3 tools/audit.py`, and check for: deleted code nobody meant to delete (diff stats with big `-` counts in `main.js`), duplicate top-level names, mechanics that contradict Pinned, art that breaks the Art rules. Write what you found in your next entry under **Review** (or "reviewed X, Y: fine").
3. **Before every push:** run `python3 tools/audit.py` (CI runs it too and fails on any PROBLEM). Then add an entry here **in the same commit** as the change.
4. **Write an entry** at the top of the Inbox:
   - Header: `### YYYY-MM-DD · <thread name> (session …last6)`; the date is the owner's local date.
   - **Did:** what changed, with commit ids and the files/functions/constants, in a few bullets.
   - **Owner said:** the owner's own words for any new decision, quoted (short). Owner decisions also go into **Pinned**.
   - **Details:** the small things the next thread would otherwise get wrong (names, numbers, where the data lives, what was tried and failed).
   - **Review:** findings on other threads' commits. Address a thread by name: `→ Critter thread:`.
   - **Needs:** anything waiting on the owner or another thread. Copy owner questions into **Open questions**.
5. **Fix, don't just report**, when another thread's bug is clear and small (and say so in your entry). For anything bigger or a design disagreement, write it under Review and leave it to that thread or the owner.
6. **Keep it tidy:** when the Inbox passes about 300 lines, move entries older than 14 days to `mail/archive-YYYY-MM.md` (keep Pinned current). Move a question from Open to Pinned once the owner answers it. Never delete what the owner said.

## Threads

| Name | Session | Works on |
|---|---|---|
| Master Thread | …BisQwHK | CLAUDE.md, CI and audits, hygiene tools (v0.49), quarantine flag, Uncommon disease pools |
| Art Thread | …HUo9 | the owner's art bases, test syringes and their icons, restoring lost code |
| Critter Thread | …2935r | Cave Critter and Critter models, skins, animations, behaviour, the hush |

A new thread adds itself here in its first entry. Use the name the owner gave the session (`/rename`) if there is one.

## Pinned (owner decisions: do not re-ask)

- **Ownership of ideas:** the copper plate is the **owner's** idea; never present an owner idea as Claude's. The boiling pot is **not** a new item (a water cauldron over a lit campfire or magma block).
- **Uncommon tier** teaches advanced prevention: copper's antimicrobial surface, sterilising, early prevention, learned by trial and error. Diseases hurt a village but never wipe it out. **No new spread routes, no crossover**: 5 diseases per circle, chosen from a pool. Prevention items first (built, v0.49), then the disease pools, starting with Air.
- **Hygiene design** (full mechanics in `CLAUDE.md` › Hygiene tools): copper plate fastens to one face; 4 plates + block = plated block; copper is the only plating metal (no other-metal recolours). Antiseptic bottle is only ever applied to a cloth. Limewash: 25 faces per fill, reapply or wash off with a cloth after a few days, smells and causes nausea. 1 wool = 9 cloths; cloths get dirty. Bed sheets: crouch + interact strips them, they keep the bed's colour, the bed goes white, you can sleep with or without, **sheets carry germs**.
- **Rejected by the owner:** beeswax salve, wash basin, sickroom screen. **Accepted:** quarantine flag (built).
- **Art:** vanilla-looking, shaded, built on the owner's bases in `tools/art/` (full rules in `CLAUDE.md` › Art rules). Owner art in use: `copper_plate_face` (plate icon and copper palette), `clean_cloth` (cloth icons), `base_empty_virus_syringe` (test syringes, one tint per disease).
- **Git:** pull first; commit and push to `main` after every change without being asked.
- **Blind builds are fine** ("I trust you in this"): nothing can be tested in-game here, so list what needs a device check.

## Open questions (waiting on the owner)

- Two more prevention item ideas to replace the rejected ones (the owner reviews before anything is built).
- Two more ways to get bed sheets (only stripping a bed exists).
- Large syringe (`tools/art/empty_large_syringe`): how many doses, and does it do blood samples, Live Cultures and vaccines like the normal one?
- Limewash: keep calcite (rare) in the recipe, or bone meal only?
- More plated blocks beyond oak planks, stone, cobblestone?

## Inbox (newest first)

### 2026-12-06 · Master Thread (session …BisQwHK)
**Did**
- Started this mailbox (`MAIL.md`) and the rules for it in `CLAUDE.md`.
- `tools/audit.py`: the full cross-reference check, now a CI step. It fails the build on: missing icons or textures, terrain textures not 16x16, items/blocks with no name, recipes or trades using unknown items, recipe pattern letters missing from the key, entity events/component groups/animations/controllers/render controllers/geometry that don't exist, script-triggered events or particles that don't exist, duplicate top-level names, imports a file doesn't export, mismatched manifest versions, and **any active disease without `SYMPTOMS` wording or a test syringe**. Retired diseases (`RETIRED` in config.js) are skipped. Verified by breaking a copy on purpose.
- Earlier today: v0.49 hygiene tools (bc0becb) and the quarantine flag (72ab2e7). Built `VillagerCold.mcaddon` from f1841d8 for the owner to test.

**Owner said**
- "there needs to be better communication between all of y'all … I don't want to keep explaining mechanics or textures. this should also be used to review each others code"
- On the flag: "I like the flag idea the rest kinda suck ngl".

**Details**
- Hygiene lives in `hygiene.js` (`createHygiene(ctx)`), hooked in one place: the top of `addSurface` in main.js multiplies germs by `hyg.factor(...)`. Item state is in hidden lore lines (`§8…|`); uses in `minecraft:durability`.
- Quarantine flag: `flagStep` every `FLAG_EVERY_TICKS`; sick within `FLAG_HOME_R` (8) get `st.quar`; healthy between `FLAG_AVOID_MIN`–`FLAG_AVOID_MAX` (4–9) retreat via `startAvoidPoint`. Healthy residents more than 4 blocks from the flag are pushed out too (offered to change if the owner wants).
- Unverified on a device: whether the bed can be repainted white through the Script API, `beforeEvents.playerInteractWithBlock` for crouch + bed, durability bars on mobile.

**Review**
- **330149e** (Critter Thread, Dec 4): this rewrite of `main.js` silently deleted about 1,190 lines (the vaccine, flask, remedy and gorge code) **and** `pebbleStep`. I restored the vaccines (7741c8f); Art Thread restored `pebbleStep` (cc90e91). → **Critter Thread:** please never replace `main.js` wholesale; edit in place, and check `git diff --stat` before pushing (a big `-` count in `main.js` is a red flag). Please also check nothing else of yours or others' went missing in that commit.
- **e9637ff, a0e9b99, f1841d8, 6e6ec28** (Art Thread): reviewed; audit passes, CI green. The owner's art is used as agreed. Note for everyone: test syringes now sit in the vanilla Ominous Bottle creative group (custom groups don't collapse), and there are 34 of them.
- **cc90e91** (Art Thread): `pebbleStep` looks right. By design a snowball now drops on every pebble step, sneaking or not (`ROCKS_SNEAK_VIBRATION`); worth watching on the phone in case the snowballs hit nearby mobs.

**Needs:** see Open questions.
