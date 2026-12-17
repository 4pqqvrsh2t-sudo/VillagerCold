# Voice line sources

Real recordings for the Cave Critter voice lines (`tools/gen_sounds.py` › `real_line`). All from the Lingua Libre project on Wikimedia Commons, licensed **CC0** (public domain, no attribution required; credited anyway). Files are the unedited downloads, renamed `<speaker>_<word>.wav`. Fetched Dec 14 2026 because the owner asked us to find real voices ("go look for some yourself").

| File | Speaker | Word | Commons page |
|---|---|---|---|
| `grendelkhan_away.wav` | Grendelkhan | away | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Grendelkhan-away.wav |
| `grendelkhan_help.wav` | Grendelkhan | help | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Grendelkhan-help.wav |
| `grendelkhan_look.wav` | Grendelkhan | look | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Grendelkhan-look.wav |
| `grendelkhan_me.wav` | Grendelkhan | me | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Grendelkhan-me.wav |
| `grendelkhan_no.wav` | Grendelkhan | no | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Grendelkhan-no.wav |
| `robust_footman_away.wav` | Robust Footman | away | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Robust_Footman-away.wav |
| `robust_footman_look.wav` | Robust Footman | look | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Robust_Footman-look.wav |
| `robust_footman_me.wav` | Robust Footman | me | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Robust_Footman-me.wav |
| `robust_footman_no.wav` | Robust Footman | no | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Robust_Footman-no.wav |
| `she_animates_away.wav` | She animates | away | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-She_animates-away.wav |
| `she_animates_help.wav` | She animates | help | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-She_animates-help.wav |
| `she_animates_look.wav` | She animates | look | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-She_animates-look.wav |
| `she_animates_me.wav` | She animates | me | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-She_animates-me.wav |
| `she_animates_no.wav` | She animates | no | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-She_animates-no.wav |
| `wodencafe_away.wav` | Wodencafe | away | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Wodencafe-away.wav |
| `wodencafe_help.wav` | Wodencafe | help | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Wodencafe-help.wav |
| `wodencafe_look.wav` | Wodencafe | look | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Wodencafe-look.wav |
| `wodencafe_me.wav` | Wodencafe | me | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Wodencafe-me.wav |
| `wodencafe_no.wav` | Wodencafe | no | https://commons.wikimedia.org/wiki/File:LL-Q1860_(eng)-Wodencafe-no.wav |

## Owner-supplied recordings (Dec 16 2026)

The owner downloaded these from Freesound and sent them for the voice lines. Their licences have **not** been checked (the owner supplied them); check each page before release. Excerpts (`owner_*.wav`, 24 kHz mono, cut at sound gaps by `ffmpeg`) come from:

| Source | Freesound | Excerpts |
|---|---|---|
| freebaird "background help me" (198485) | very quiet, almost no voiced sound: unused | none |
| bevibeldesign "no" (315937) | a long voiced "no", ~150-200 Hz | `owner_no_a` (0-4.5 s), `owner_no_b` (4.5-9.2 s) |
| mlsprovideos "help me horror cry" (135161), 79 s | long crying/wailing | `owner_help_a-d` (40.95-42.55, 42.7-44.2, 61.48-63.08, 45.88-46.53 s), `owner_wail_a/b` (36.8-40.78, 63.65-66.8 s), `owner_soft_a-c` (quiet parts: 52-54.5, 56.5-59, 48.4-50.45 s) |

Nothing here has been listened to by Claude (no audio playback): the cuts were chosen from pitch and loudness. The owner must judge them in-game.

## OpenGameArt (CC0, fetched Dec 16 2026, no account needed)

| File | Source page | Use |
|---|---|---|
| `oga_no1-5.wav` | https://opengameart.org/content/female-distressed-no-no-no (CC0) | the five "no" bursts, drawn out into "nooo" for the Noo line |
| `oga_scream_a.wav`, `oga_scream_c.wav` | https://opengameart.org/content/female-high-pitched-scream-sfx (CC0), cut 0.05-1.5 s and 3.7-5.3 s | extra scream variants |
| `oga_scream_b.wav` | https://opengameart.org/content/female-scream-1 (CC0) | extra scream variant |

Not used: "Crying female low tone" (CC-BY 3.0, would need credit) and "zombie crying" (GPL 3.0).
