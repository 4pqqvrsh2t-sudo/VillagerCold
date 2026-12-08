#!/usr/bin/env python3
"""Cave Critter sounds, built from the owner's four recordings (excerpts in tools/art/sounds/src_*.wav) with tools/dsp.py (pure Python).
   Writes VillagerCold_RP/sounds/vc/*.wav and VillagerCold_RP/sounds/sound_definitions.json. Re-run it after changing a recipe; don't hand-edit the wavs.
   The sources (all freesound.org uploads the owner picked):
     wail     = giddster "monster wail 1"         -> the voice of the scream and the weeping
     monster  = mamau111 "monster"                -> a second, rougher voice under the scream
     stones   = veromarengere "playing with stones" -> the grit: crushed and laid over the voice
     roll     = arnaud_coutancier "rolling stones under steps" -> the rock crack at the start, and the grinding
   Sounds: vc.cave_critter.scream (rage), vc.cave_critter.weep (the den critters' sobbing, a made-up cousin of SCP-096's weeping:
   a low breathy human-like voice, sob after sob, with the monster wail under it), vc.cave_critter.grind (stone grinding for smashes)."""
import os, sys, math, json, random
sys.path.insert(0, os.path.dirname(__file__))
import dsp

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = os.path.join(ROOT, "tools/art/sounds")
OUT = os.path.join(ROOT, "VillagerCold_RP/sounds/vc")
SR = 24000
os.makedirs(OUT, exist_ok=True)

def src(n): return dsp.load(os.path.join(SRC, "src_%s.wav" % n))[0]
WAIL, MON_A, MON_B, STONES, ROLL = src("wail"), src("monster_a"), src("monster_b"), src("stones"), src("roll")

def at(t): return int(t * SR)
def tile(s, n, off=0):
    out = []
    while len(out) < n + off: out += s
    return out[off:off + n]
def echo(s, taps):
    out = s[:] + [0.0] * at(max(d for d, _ in taps))
    for d, g in taps:
        k = at(d)
        for i, v in enumerate(s): out[i + k] += v * g
    return out
def write(name, s):
    s = dsp.fade(dsp.norm(s, 0.95), SR, 0.004, 0.08)
    dsp.write(os.path.join(OUT, name + ".wav"), s, SR)
    print("%-12s %.1fs %d KB" % (name, len(s) / SR, os.path.getsize(os.path.join(OUT, name + ".wav")) // 1024))

def scream(seed, dur, wail_ratio, mon_from, rasp_hz):
    R = random.Random(seed); n = at(dur)
    voice_a = dsp.drive(tile(dsp.resample(WAIL, wail_ratio), n, at(0.3 + R.random() * 0.6)), 7)               # the wail, pitched down and smashed
    voice_b = dsp.drive(dsp.biquad(tile(dsp.resample(MON_A, 0.8), n, at(mon_from)), SR, "hp", 140), 4)   # the rough monster under it
    sub = dsp.biquad(dsp.drive(tile(dsp.resample(WAIL, wail_ratio * 0.68), n, at(0.8)), 3), SR, "lp", 700)       # a chest-deep growl
    voice = dsp.mix(dsp.gain(voice_a, 1.0), dsp.gain(voice_b, 0.75), dsp.gain(sub, 0.9))
    am = dsp.sine_lfo(n, SR, rasp_hz, 0.5)                                                                          # growl roughness: a fast amplitude chatter
    voice = [v * a for v, a in zip(voice, am)]
    voice = dsp.fold(dsp.norm(voice, 0.9), 1.4)
    e = dsp.env(n, [(0, 0), (0.035, 1), (dur * 0.55, 0.95), (dur * 0.8, 0.6), (dur, 0)], SR)
    voice = dsp.mul(voice, e)
    grit = dsp.crush(dsp.biquad(tile(STONES, n, at(R.random() * 3)), SR, "hp", 900), 4, 2)                          # crushed pebbles as grain
    grit = dsp.mul(dsp.gain(grit, 1.4), dsp.envelope_follow(voice, SR, 40))
    crack = dsp.biquad(dsp.resample(ROLL[at(1.35):at(2.0)], 0.7), SR, "lp", 3500)                                    # the rock crack on the attack
    crack = dsp.mul(crack, dsp.env(len(crack), [(0, 1), (0.25, 0.4), (0.5, 0)], SR))
    thump = [math.sin(2 * math.pi * 52 * i / SR) * math.exp(-i / SR * 9) for i in range(at(0.5))]
    s = dsp.mix(voice, dsp.gain(grit, 0.55), dsp.gain(dsp.pad(crack, n), 1.1), dsp.gain(dsp.pad(thump, n), 0.9))
    return echo(s, [(0.083, 0.32), (0.151, 0.22), (0.233, 0.13), (0.37, 0.07)])                                   # a cave around it

def weep(seed, dur, period, base):
    R = random.Random(seed); n = at(dur)
    starts = []; t = 0.2
    while t < dur - 0.7:
        starts.append(t); t += period * (0.85 + R.random() * 0.3)
    def f0(tt):
        k = max([s for s in starts if s <= tt], default=starts[0]); u = tt - k
        return base * (1 + 0.5 * math.exp(-u * 6)) * (1 - 0.16 * min(u, 1.2)) * (1 + 0.03 * math.sin(2 * math.pi * 5.5 * tt))
    src_v = dsp.glottal(n, SR, f0, 0.025, seed)
    voice = dsp.formants(src_v, SR, [(470, 9, 1.0), (930, 10, 0.75), (2250, 12, 0.35)])
    voice = dsp.drive(dsp.norm(voice, 0.9), 1.6)
    amp = [0.0] * n; gasp = [0.0] * n
    for i, k in enumerate(starts):
        last = i == len(starts) - 1
        for j in range(at(k), min(n, at(k + (1.4 if last else 0.9)))):
            u = j / SR - k
            a = min(u / 0.07, 1) * math.exp(-(u - 0.07) / (0.85 if last else 0.42)) if u > 0.07 else u / 0.07
            amp[j] = max(amp[j], a)
        for j in range(max(0, at(k - 0.2)), at(k - 0.02)):          # the sharp breath in before each sob
            u = (j / SR - (k - 0.2)) / 0.18
            if j < n: gasp[j] = max(gasp[j], 0.5 * u * u)
    shiver = dsp.sine_lfo(n, SR, 6.5 + R.random(), 0.22)
    voice = [v * a * s for v, a, s in zip(voice, amp, shiver)]
    breath = dsp.biquad(dsp.biquad(dsp.noise(n, seed + 7), SR, "bp", 1800, 0.7), SR, "hp", 700)
    breath = [b * (g + 0.16 * a) for b, g, a in zip(breath, gasp, amp)]
    wl = dsp.biquad(dsp.drive(tile(dsp.resample(WAIL, 0.9), n, at(1.0 + R.random() * 2)), 2), SR, "lp", 2600)   # the monster wail inside every sob
    wl = [w * (a ** 1.6) * s for w, a, s in zip(wl, amp, shiver)]
    grain = dsp.crush(dsp.biquad(tile(STONES, n, at(R.random() * 3)), SR, "hp", 1500), 4, 3)
    grain = [g * a * 0.5 for g, a in zip(grain, amp)]
    s = dsp.mix(dsp.gain(voice, 1.0), dsp.gain(breath, 0.9), dsp.gain(wl, 0.55), dsp.gain(grain, 0.1))
    s = dsp.biquad(s, SR, "lp", 7000)
    return echo(s, [(0.11, 0.22), (0.23, 0.12)])

def grind(seed, dur, ratio):
    R = random.Random(seed); n = at(dur)
    a = dsp.drive(dsp.biquad(tile(dsp.resample(ROLL, ratio), n, at(R.random() * 3)), SR, "lp", 2200), 5)
    b = dsp.crush(dsp.biquad(tile(dsp.resample(STONES, 0.75), n, at(R.random() * 2)), SR, "lp", 3500), 5, 2)
    grindy = dsp.sine_lfo(n, SR, 11 + R.random() * 6, 0.6)
    s = dsp.mix(dsp.gain(a, 1.0), dsp.gain(b, 0.6))
    s = dsp.mul([x * g for x, g in zip(s, grindy)], dsp.env(n, [(0, 0), (0.03, 1), (dur * 0.6, 0.8), (dur, 0)], SR))
    thump = [math.sin(2 * math.pi * 46 * i / SR) * math.exp(-i / SR * 7) for i in range(at(0.5))]
    return dsp.mix(s, dsp.gain(dsp.pad(thump, n), 0.8))

defs = {}
def add(event, files, **kw):
    defs[event] = dict({"category": "hostile", "max_distance": 48, "sounds": [{"name": "sounds/vc/" + f, "volume": 1.0} for f in files]}, **kw)

write("scream_1", scream(1, 3.4, 0.60, 0.0, 52)); write("scream_2", scream(2, 2.8, 0.52, 2.5, 66)); write("scream_3", scream(3, 3.8, 0.66, 4.5, 44))
add("vc.cave_critter.scream", ["scream_1", "scream_2", "scream_3"], max_distance=96)
write("weep_1", weep(11, 3.4, 0.78, 108)); write("weep_2", weep(12, 2.6, 0.62, 118)); write("weep_3", weep(13, 4.2, 0.9, 98))
add("vc.cave_critter.weep", ["weep_1", "weep_2", "weep_3"], category="neutral", max_distance=40)
write("grind_1", grind(21, 1.3, 0.55)); write("grind_2", grind(22, 1.0, 0.48))
add("vc.cave_critter.grind", ["grind_1", "grind_2"], max_distance=48)

sd = os.path.join(ROOT, "VillagerCold_RP/sounds/sound_definitions.json")
json.dump({"format_version": "1.14.0", "sound_definitions": defs}, open(sd, "w"), indent=2)
print("wrote", sd)
