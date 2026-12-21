#!/usr/bin/env python3
"""Cave Critter sounds, built from the owner's four recordings (excerpts in tools/art/sounds/src_*.wav) with tools/dsp.py (pure Python).
   Writes VillagerCold_RP/sounds/vc/*.wav and VillagerCold_RP/sounds/sound_definitions.json. Re-run it after changing a recipe; don't hand-edit the wavs.
   The sources (all freesound.org uploads the owner picked):
     wail     = giddster "monster wail 1"         -> the voice of the scream and the weeping
     monster  = mamau111 "monster"                -> a second, rougher voice under the scream
     stones   = veromarengere "playing with stones" -> the grit: crushed and laid over the voice
     roll     = arnaud_coutancier "rolling stones under steps" -> the rock crack at the start, and the grinding
   Small Critter: vc.critter.chitter|skitter|bite|hurt|die.
   Sounds: vc.cave_critter.scream (rage), (the old weep set is gone, Dec 18;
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

# ---- the small Critter (a stone spider): clicks, skitters, bites, a shriek when hurt, a crumbling death
def clicks(n, seed, rate, ratio, lo=1800, hi=5200, decay=0.012):
    """a burst of stone ticks at an uneven rate, each a grain of the pebble recording pitched up"""
    R = random.Random(seed); out = [0.0] * n; t = R.random() * 0.02
    base = dsp.resample(STONES, ratio)
    while t < n / SR - 0.03:
        k = at(R.random() * 4); g = base[k:k + at(0.03)]
        g = [x * math.exp(-i / SR / decay) * (0.5 + R.random() * 0.8) for i, x in enumerate(g)]
        o = at(t)
        for i, v in enumerate(g):
            if o + i < n: out[o + i] += v
        t += (1 / rate) * (0.6 + R.random() * 0.8)
    return dsp.biquad(dsp.biquad(out, SR, "hp", lo), SR, "lp", hi)

def chitter(seed, dur, rate, wail_ratio):
    n = at(dur); R = random.Random(seed)
    tk = clicks(n, seed, rate, 2.0 + R.random() * 0.5)
    rasp = dsp.biquad(dsp.drive(tile(dsp.resample(WAIL, wail_ratio), n, at(R.random() * 3)), 8), SR, "hp", 1400)
    rasp = dsp.mul([r * c for r, c in zip(rasp, dsp.sine_lfo(n, SR, rate * 0.7, 0.9))], dsp.env(n, [(0, 0), (0.03, 1), (dur * 0.7, 0.8), (dur, 0)], SR))
    return dsp.mix(dsp.gain(tk, 2.4), dsp.gain(rasp, 0.55))

def skitter(seed, dur):
    n = at(dur); R = random.Random(seed)
    s = clicks(n, seed, 38, 1.7, 1200, 4200, 0.02)
    low = dsp.biquad(dsp.drive(tile(dsp.resample(ROLL, 1.2), n, at(R.random() * 3)), 3), SR, "bp", 1500, 0.8)
    return dsp.mul(dsp.mix(s, dsp.gain(low, 0.5)), dsp.env(n, [(0, 0), (0.02, 1), (dur * 0.6, 0.7), (dur, 0)], SR))

def bite(seed, dur):
    n = at(dur); R = random.Random(seed)
    crack = dsp.biquad(dsp.resample(ROLL[at(1.35):at(1.9)], 1.5), SR, "lp", 5000)
    crack = dsp.mul(crack, dsp.env(len(crack), [(0, 1), (0.12, 0.3), (0.3, 0)], SR))
    hiss = dsp.mul(dsp.biquad(dsp.noise(n, seed), SR, "bp", 3800, 0.9), dsp.env(n, [(0, 0), (0.02, 1), (dur, 0)], SR))
    rasp = dsp.mul(dsp.biquad(dsp.drive(tile(dsp.resample(WAIL, 1.5), n, at(R.random() * 3)), 8), SR, "hp", 1000), dsp.env(n, [(0, 0), (0.02, 1), (dur, 0)], SR))
    return dsp.mix(dsp.pad(dsp.gain(crack, 1.3), n), dsp.gain(hiss, 0.35), dsp.gain(rasp, 0.5))

def hurt(seed, dur, r0, r1):
    n = at(dur); R = random.Random(seed)
    v = dsp.glide(WAIL, n, lambda t: r0 + (r1 - r0) * t / dur, SR, at(R.random() * 2))
    v = dsp.drive(dsp.biquad(v, SR, "hp", 300), 9)
    v = dsp.mul([x * a for x, a in zip(v, dsp.sine_lfo(n, SR, 38, 0.5))], dsp.env(n, [(0, 0), (0.015, 1), (dur * 0.5, 0.8), (dur, 0)], SR))
    return dsp.mix(v, dsp.gain(dsp.pad(dsp.biquad(dsp.resample(ROLL[at(1.35):at(1.8)], 1.3), SR, "lp", 4500), n), 1.2), dsp.gain(clicks(n, seed, 30, 2.2), 1.2))

def die(seed, dur):
    n = at(dur); R = random.Random(seed)
    v = dsp.glide(WAIL, n, lambda t: 1.5 - 1.05 * (t / dur), SR, at(1.0))
    v = dsp.drive(dsp.biquad(v, SR, "hp", 250), 8)
    v = dsp.mul([x * a for x, a in zip(v, dsp.sine_lfo(n, SR, 30, 0.6))], dsp.env(n, [(0, 0), (0.02, 1), (dur * 0.45, 0.8), (dur * 0.7, 0)], SR))
    rub = dsp.crush(dsp.biquad(tile(dsp.resample(ROLL, 0.9), n, at(R.random() * 3)), SR, "lp", 3500), 5, 2)      # the stone body crumbling
    rub = dsp.mul(rub, dsp.env(n, [(0, 0), (dur * 0.3, 0.9), (dur, 0)], SR))
    return dsp.mix(v, dsp.gain(rub, 1.4), dsp.gain(dsp.pad(dsp.biquad(dsp.resample(ROLL[at(1.35):at(2.0)], 0.8), SR, "lp", 3000), n), 1.0))

# ---- Dec 8: a second, more animal voice (the owner found the wail-based ones too sci-fi: pitch-shifted, folded, echoing).
# These are a throat, not a synth: a rough low pulse train with a half-rate sub-pulse (period doubling is what makes a real big-cat or
# bear roar sound like it could tear you), vowel formants for a wide-open throat, a wet rasp chattering at the pulse rate, the real
# monster recordings pitched DOWN under it, and no wavefolding. Added to the same events as the old ones, so both get played.
def throat(n, seed, f0, jit, formant_set):
    a = dsp.glottal(n, SR, f0, jit, seed)
    b = dsp.glottal(n, SR, lambda t: f0(t) * 0.5, jit * 1.4, seed + 5)
    src = dsp.mix(a, dsp.gain(b, 0.8))
    return dsp.formants(src, SR, formant_set)

def roar(seed, dur, f_lo, f_hi, mon_from):
    R = random.Random(seed); n = at(dur)
    def f0(t):
        u = t / dur
        rise = min(1.0, t / 0.12)
        wob = 1 + 0.05 * math.sin(2 * math.pi * 7 * t + seed) + 0.03 * math.sin(2 * math.pi * 17 * t)
        return (f_lo + (f_hi - f_lo) * rise * (1 - 0.55 * u * u)) * wob
    voice = throat(n, seed, f0, 0.09, [(310, 6, 1.0), (760, 8, 1.0), (1250, 9, 0.55), (2500, 12, 0.22)])
    voice = dsp.drive(dsp.norm(voice, 0.9), 3.5)
    chat = dsp.sine_lfo(n, SR, 24 + R.random() * 12, 0.45, R.random() * 6)                                       # the throat flapping
    voice = [v * c for v, c in zip(voice, chat)]
    e = dsp.env(n, [(0, 0), (0.07, 1), (dur * 0.35, 0.9), (dur * 0.75, 0.75), (dur, 0)], SR)
    voice = dsp.mul(voice, e)
    rasp = dsp.biquad(dsp.biquad(dsp.noise(n, seed + 9), SR, "bp", 1700, 0.5), SR, "hp", 500)                    # wet breath through it
    rasp = dsp.mul(rasp, [x * 0.8 for x in dsp.envelope_follow(voice, SR, 30)])
    rasp = [r * c for r, c in zip(rasp, chat)]
    beast = dsp.biquad(dsp.drive(tile(dsp.resample(MON_A, 0.5), n, at(mon_from)), 3), SR, "lp", 2200)          # the real monster, an octave down
    beast = dsp.mul(beast, e)
    grit = dsp.crush(dsp.biquad(tile(STONES, n, at(R.random() * 3)), SR, "hp", 700), 4, 2)
    grit = dsp.mul(dsp.gain(grit, 1.0), dsp.envelope_follow(voice, SR, 40))
    thump = [math.sin(2 * math.pi * 44 * i / SR) * math.exp(-i / SR * 8) for i in range(at(0.5))]
    s = dsp.mix(voice, dsp.gain(rasp, 0.9), dsp.gain(beast, 0.8), dsp.gain(grit, 0.35), dsp.gain(dsp.pad(thump, n), 0.8))
    s = dsp.biquad(s, SR, "lp", 6500)
    return echo(s, [(0.13, 0.16), (0.29, 0.07)])                                                                  # a short, dead cave: no ringing

def growl(seed, dur, f_base, mon_from):
    R = random.Random(seed); n = at(dur)
    def f0(t): return f_base * (1 + 0.12 * math.sin(2 * math.pi * 1.3 * t + seed) + 0.06 * math.sin(2 * math.pi * 3.1 * t)) * (1 - 0.1 * t / dur)
    voice = throat(n, seed, f0, 0.12, [(240, 5, 1.0), (520, 7, 0.9), (950, 9, 0.5)])
    voice = dsp.drive(dsp.norm(voice, 0.9), 2.5)
    chat = dsp.sine_lfo(n, SR, 13 + R.random() * 5, 0.7, R.random() * 6)
    voice = [v * c for v, c in zip(voice, chat)]
    swell = dsp.env(n, [(0, 0), (dur * 0.25, 0.8), (dur * 0.6, 1), (dur * 0.9, 0.5), (dur, 0)], SR)
    voice = dsp.mul(voice, swell)
    rasp = dsp.mul(dsp.biquad(dsp.noise(n, seed + 3), SR, "bp", 900, 0.6), [x * 0.5 for x in dsp.envelope_follow(voice, SR, 40)])
    beast = dsp.mul(dsp.biquad(dsp.drive(tile(dsp.resample(MON_B, 0.5), n, at(mon_from)), 2), SR, "lp", 1400), swell)
    return dsp.biquad(dsp.mix(voice, dsp.gain(rasp, 0.7), dsp.gain(beast, 0.6)), SR, "lp", 4500)

# ---- Dec 14: the owner's lore: "a human trapped in a monster's body as their body turns into stone and a new monster."
# So the voice starts as a person (a clear male vowel with vibrato and a broken, rising pitch) and the monster comes up through it: a half-rate
# sub-pulse, rasp and drive fade in while stone cracks and grinds on the strongest syllables. Sobs and groans are the human part with the stone already in it.
HUMAN_A = [(700, 9, 1.0), (1150, 10, 0.7), (2600, 12, 0.3)]     # "aah"
HUMAN_O = [(450, 9, 1.0), (850, 10, 0.6), (2400, 12, 0.2)]      # "oh"

def stone_hits(n, seed, times, vol=1.0):
    out = [0.0] * n
    for t in times:
        k = at(1.2 + (seed * 7 + int(t * 13)) % 6 * 0.1)
        g = dsp.biquad(dsp.resample(ROLL[k:k + at(0.4)], 0.8 + ((seed + int(t * 31)) % 5) * 0.1), SR, "lp", 3800)
        g = dsp.mul(g, dsp.env(len(g), [(0, 1), (0.1, 0.35), (0.35, 0)], SR))
        o = at(t)
        for i, v in enumerate(g):
            if o + i < n: out[o + i] += v * vol
    return out

def anguish(seed, dur, f_start, f_peak, vowel):
    R = random.Random(seed); n = at(dur)
    def f0(t):
        u = t / dur
        shape = math.sin(min(1.0, u * 1.25) * math.pi * 0.5) * (1 - 0.35 * max(0.0, u - 0.7) / 0.3)
        vib = 1 + 0.025 * math.sin(2 * math.pi * 5.8 * t) + 0.05 * math.sin(2 * math.pi * 31 * t) * u      # a voice that shakes, then tears
        return (f_start + (f_peak - f_start) * shape) * vib
    human = dsp.formants(dsp.glottal(n, SR, f0, 0.015 + 0.02 * R.random(), seed), SR, vowel)
    human = dsp.norm(human, 0.9)
    low = lambda t: f0(t) * 0.5 * (1 - 0.3 * t / dur)
    beast = dsp.formants(dsp.mix(dsp.glottal(n, SR, low, 0.1, seed + 3), dsp.gain(dsp.glottal(n, SR, lambda t: low(t) * 0.5, 0.14, seed + 4), 0.8)), SR, [(280, 6, 1.0), (700, 8, 0.9), (1300, 9, 0.5)])
    beast = dsp.drive(dsp.norm(beast, 0.9), 3.5)
    beast = [b * c for b, c in zip(beast, dsp.sine_lfo(n, SR, 22 + R.random() * 8, 0.5))]
    mon = dsp.biquad(dsp.drive(tile(dsp.resample(MON_A, 0.55), n, at(R.random() * 3)), 3), SR, "lp", 2200)
    wh = [min(1.0, max(0.0, 1.0 - (i / SR / dur - 0.25) / 0.5)) for i in range(n)]      # human until a quarter, gone by three quarters
    wb = [1.0 - w for w in wh]
    rasp = dsp.mul(dsp.biquad(dsp.biquad(dsp.noise(n, seed + 9), SR, "bp", 1500, 0.5), SR, "hp", 500), [0.6 * x * b for x, b in zip(dsp.envelope_follow(human, SR, 30), wb)])
    voice = dsp.mix(dsp.mul(human, wh), dsp.mul(dsp.gain(beast, 0.9), wb), dsp.mul(dsp.gain(mon, 0.7), wb), rasp)
    e = dsp.env(n, [(0, 0), (0.12, 0.9), (dur * 0.5, 1), (dur * 0.85, 0.8), (dur, 0)], SR)
    voice = dsp.mul(voice, e)
    grit = dsp.crush(dsp.biquad(tile(STONES, n, at(R.random() * 3)), SR, "hp", 900), 4, 2)
    grit = [g * w for g, w in zip(dsp.mul(grit, dsp.envelope_follow(voice, SR, 40)), dsp.env(n, [(0, 0), (dur * 0.3, 0.15), (dur * 0.7, 0.8), (dur, 0.5)], SR))]
    hits = stone_hits(n, seed, [dur * 0.28, dur * 0.42, dur * 0.55, dur * 0.7], 0.8)
    s = dsp.mix(voice, dsp.gain(grit, 0.6), hits)
    return echo(dsp.biquad(s, SR, "lp", 6500), [(0.12, 0.14), (0.27, 0.07)])

def moan(seed, dur, f_base):
    R = random.Random(seed); n = at(dur)
    def f0(t): return f_base * (1 + 0.04 * math.sin(2 * math.pi * 4.5 * t)) * (1 - 0.25 * t / dur + 0.1 * math.sin(2 * math.pi * 0.9 * t + seed))
    v = dsp.formants(dsp.glottal(n, SR, f0, 0.04, seed), SR, HUMAN_O)
    v = dsp.drive(dsp.norm(v, 0.9), 1.8)
    sub = dsp.formants(dsp.glottal(n, SR, lambda t: f0(t) * 0.5, 0.12, seed + 1), SR, [(260, 6, 1.0), (600, 8, 0.7)])
    sw = dsp.env(n, [(0, 0), (dur * 0.3, 0.9), (dur * 0.7, 1), (dur, 0)], SR)
    s = dsp.mix(v, dsp.gain(dsp.mul(dsp.norm(sub, 0.9), dsp.env(n, [(0, 0), (dur * 0.4, 0.2), (dur, 1.0)], SR)), 0.9))
    s = dsp.mul(s, sw)
    grind = dsp.crush(dsp.biquad(tile(dsp.resample(ROLL, 0.6), n, at(R.random() * 3)), SR, "lp", 2200), 5, 2)
    s = dsp.mix(s, dsp.gain(dsp.mul(grind, [x * 0.5 for x in dsp.envelope_follow(s, SR, 60)]), 0.7), stone_hits(n, seed, [dur * 0.45, dur * 0.8], 0.7))
    return dsp.biquad(s, SR, "lp", 4800)

def stone_sob(seed, dur, period, base):
    """the weeping, but the stone is already in the chest: every sob grinds and cracks"""
    w = weep(seed, dur, period, base)
    n = len(w)
    R = random.Random(seed + 40)
    times = []; t = 0.35
    while t < dur - 0.6:
        times.append(t); t += period * (0.85 + R.random() * 0.3)
    return dsp.mix(w, stone_hits(n, seed, times, 0.45), dsp.gain(dsp.mul(dsp.crush(dsp.biquad(tile(dsp.resample(ROLL, 0.7), n, 0), SR, "lp", 1800), 5, 3), [x * 0.35 for x in dsp.envelope_follow(w, SR, 80)]), 0.6))

# ---- Dec 14 (later): voice lines. The owner: "you can almost hear the villager saying help but its still distorted".
# No free recording of these words could be fetched from here (freesound needs a login), so they are spoken by a small formant
# synthesiser (vowel formants + noise bursts for the consonants, a rough contour) and then ruined on purpose: bit-crushed, driven,
# dulled, buried in a monster voice and in stone grit, with a long cave tail. Several takes of each (pitch, speed, damage differ).
PH = {   # name: (voiced, formants [(freq, q, gain)], noise band (lo, hi) or None, seconds)
    "h": (False, [], (900, 3000), 0.09), "E": (True, [(530, 8, 1.0), (1840, 10, 0.6), (2480, 12, 0.25)], None, 0.13),
    "l": (True, [(360, 8, 1.0), (1300, 9, 0.5), (2700, 12, 0.2)], None, 0.09), "p": (False, [], (700, 4000), 0.03),
    "m": (True, [(250, 8, 1.0), (1000, 10, 0.3)], None, 0.16), "i": (True, [(270, 8, 1.0), (2290, 10, 0.6), (3010, 12, 0.3)], None, 0.26),
    "U": (True, [(440, 8, 1.0), (1020, 10, 0.5), (2240, 12, 0.2)], None, 0.12), "k": (False, [], (1500, 3500), 0.04),
    "@": (True, [(500, 8, 1.0), (1500, 10, 0.5), (2500, 12, 0.2)], None, 0.08), "w": (True, [(300, 8, 1.0), (610, 9, 0.6), (2200, 12, 0.2)], None, 0.08),
    "e": (True, [(480, 8, 1.0), (1900, 10, 0.6), (2600, 12, 0.25)], None, 0.12), "n": (True, [(280, 8, 1.0), (1700, 10, 0.3)], None, 0.1),
    "u": (True, [(300, 8, 1.0), (870, 10, 0.6), (2240, 12, 0.2)], None, 0.5), "o": (True, [(570, 8, 1.0), (840, 10, 0.6), (2410, 12, 0.2)], None, 0.3),
    "_": (False, [], None, 0.07),
}
LINES = {"help": "hElp_mi", "look": "lUk_@wei", "noo": "nuo"}

def say_line(line, seed, base, speed, damage):
    R = random.Random(seed)
    segs = []; t = 0.0
    for ch in LINES[line]:
        v, fm, nb, d = PH[ch]; d = d * speed * (0.9 + R.random() * 0.2)
        segs.append((ch, t, d)); t += d * (0.8 if v else 1.0)       # voiced sounds overlap their neighbours
    total = t + 0.3; n = at(total)
    def f0(tt): return base * (1.0 - 0.16 * tt / total) * (1 + 0.03 * math.sin(2 * math.pi * 5.5 * tt)) * (1 + 0.1 * math.exp(-((tt - total * 0.35) / 0.12) ** 2))
    out = [0.0] * n
    for ch, t0, d in segs:
        v, fm, nb, _ = PH[ch]; m = at(d + 0.04); o = at(t0)
        if v:
            src = dsp.glottal(m, SR, lambda tt, o=o: f0(tt + o / SR), 0.03, seed + o)
            seg = dsp.norm(dsp.formants(src, SR, fm), 0.9)
            amp = 0.5 if ch in "mnl" else 1.0
            seg = dsp.mul(seg, dsp.env(m, [(0, 0), (0.025, amp), (d * 0.8, amp), (d + 0.04, 0)], SR))
        elif nb:
            seg = dsp.biquad(dsp.biquad(dsp.noise(m, seed + o), SR, "bp", (nb[0] + nb[1]) / 2, 0.6), SR, "hp", nb[0])
            seg = dsp.mul(seg, dsp.env(m, [(0, 0), (0.004, 0.9 if d < 0.05 else 0.35), (d, 0)], SR))
        else: continue
        for i, x in enumerate(seg):
            if o + i < n: out[o + i] += x
    return ruin_voice(out, R, damage)

def drift(n, R, hz, depth):
    """slow random wander (smoothed noise, -1..1 * depth): a real voice and breath are never as regular as a sine"""
    step = max(1, int(SR / hz)); pts = [R.uniform(-1, 1) for _ in range(n // step + 3)]
    out = []
    for i in range(n):
        k, f = divmod(i, step); f /= step; f = f * f * (3 - 2 * f)
        out.append(depth * (pts[k] * (1 - f) + pts[k + 1] * f))
    return out

def ruin_voice(out, R, damage, human=False):
    """a clear voice made into the one trapped in the stone: crushed, driven, dulled, failing, a monster under it, grit, a cave tail"""
    n = len(out)
    if human:  # Dec 15 (owner: "slightly too robotic"): no bit-crush and no steady flutter, only a raw throat and an uneven failing
        voice = dsp.drive(dsp.biquad(dsp.norm(out, 0.9), SR, "hp", 160), 1.4 + 1.2 * damage)
        voice = dsp.biquad(voice, SR, "lp", 3800 - 1000 * damage)
        fail = drift(n, R, 5 + R.random() * 3, 0.22 * damage)
        voice = [x * (1 - abs(w)) for x, w in zip(voice, fail)]
    else:
        voice = dsp.crush(dsp.drive(dsp.biquad(dsp.norm(out, 0.9), SR, "hp", 180), 2 + 3 * damage), 7 - int(3 * damage), 1 + int(2 * damage))
        voice = dsp.biquad(voice, SR, "lp", 3600 - 1200 * damage)
        voice = [x * w for x, w in zip(voice, dsp.sine_lfo(n, SR, 9 + R.random() * 5, 0.25 * damage))]               # the voice failing
    beast = dsp.biquad(dsp.drive(tile(dsp.resample(MON_A, 0.5), n, at(R.random() * 3)), 3), SR, "lp", 1600)
    beast = dsp.mul(beast, [(0.22 if human else 0.35) * x for x in dsp.envelope_follow(voice, SR, 60)])
    grit = dsp.mul(dsp.crush(dsp.biquad(tile(STONES, n, at(R.random() * 3)), SR, "hp", 1100), 4, 2), [0.3 * x for x in dsp.envelope_follow(voice, SR, 50)])
    sig = dsp.mix(voice, beast, grit)
    return echo(dsp.biquad(sig, SR, "lp", 5200), [(0.16, 0.38), (0.33, 0.24), (0.52, 0.13), (0.8, 0.06)])        # long, wet, far away

# ---- Dec 14 (latest): the owner wanted real voices ("go look for some yourself"). Real people saying the words, from Lingua
# Libre on Wikimedia Commons, all CC0 (public domain): speakers Grendelkhan, Wodencafe, She animates, Robust Footman
# (tools/art/sounds/voice/<speaker>_<word>.wav, unedited downloads; list and links in tools/art/sounds/voice/SOURCES.md).
# Words are trimmed, joined ("help" + "me", "look" + "away"), "no" is drawn out into "nooo", the voice is pitched down a
# little, then ruined with ruin_voice, lighter than the synthesised ones so the words still come through.
VOICE_DIR = os.path.join(ROOT, "tools/art/sounds/voice")

def word(speaker, w):
    p = os.path.join(VOICE_DIR, "%s_%s.wav" % (speaker, w))
    if not os.path.exists(p) or os.path.getsize(p) < 1000: return None
    x, sr = dsp.load(p)
    x = dsp.to_rate(x, sr, SR) if sr != SR else x
    # trim the silence either side (Lingua Libre keeps a little room tone)
    env = dsp.envelope_follow(x, SR, 15); pk = max(env) or 1
    on = [i for i, v in enumerate(env) if v > pk * 0.06]
    if not on: return None
    a, b = max(0, on[0] - at(0.02)), min(len(x), on[-1] + at(0.05))
    return dsp.norm(x[a:b], 0.9)

def stretch(x, k, grain=0.045, jitter=0.0, seed=0):
    """time-stretch by k without changing pitch (overlap-add of windowed grains): no -> nooo. jitter (0..1) reads each grain
    from a slightly random spot, which breaks up the buzzy, metallic repeat a fixed grain gives"""
    R = random.Random(seed)
    g = at(grain); hop_out = g // 2; hop_in = max(1, int(hop_out / k))
    win = [0.5 - 0.5 * math.cos(2 * math.pi * i / g) for i in range(g)]
    out = [0.0] * (int(len(x) * k) + g)
    i = j = 0
    while i + g < len(x):
        r = min(len(x) - g - 1, max(0, i + int(R.uniform(-1, 1) * jitter * g * 0.5)))
        for t in range(g): out[j + t] += x[r + t] * win[t]
        i += hop_in; j += hop_out
    return out[:j + g]

def varispeed(x, rate):
    """play x at a speed that changes sample by sample (rate(t) > 1 = higher and faster): a voice that shakes and cracks"""
    out = []; p = 0.0; n = len(x) - 3
    while p < n:
        k = int(p); f = p - k
        a, b, c, d = x[k], x[k + 1], x[k + 2], x[k + 3]
        out.append(b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))))
        p += rate(len(out) / SR)
    return out

def gasp(seed, dur, lo=900, hi=2600, inhale=True):
    """a sobbing breath: a ragged, catching rush of air"""
    n = at(dur); R = random.Random(seed)
    b = dsp.biquad(dsp.biquad(dsp.noise(n, seed), SR, "bp", (lo + hi) / 2, 0.5), SR, "hp", lo)
    catch = [1.0 - 0.7 * (math.sin(2 * math.pi * (9 + R.random() * 4) * i / SR) > 0.3) for i in range(n)]  # the breath catches, again and again
    e = dsp.env(n, [(0, 0), (dur * (0.7 if inhale else 0.15), 1), (dur, 0)], SR)
    return dsp.mul(dsp.mul(b, catch), e)

def real_line(line, speaker, seed, pitch, damage, hold):
    """Dec 14 (owner: "doesn't sound human... it needs to be in pain", and should only *almost* be understood): the real
    word recordings, sung out in agony. The vowels are drawn out into a wail, the pitch shakes (a sobbing vibrato) and
    breaks upward mid-word the way a voice cracks when crying, the loudness trembles, there are sobbing gasps before and
    between the words, a low double of the same voice drags under it, and it is muffled and ruined harder than before."""
    R = random.Random(seed)
    words = {"help": ["help", "me"], "look": ["look", "away"], "noo": ["no"]}[line]
    parts = [word(speaker, w) for w in words]
    if any(p is None for p in parts): return None
    sung = []
    for k, w in enumerate(parts):
        last = k == len(parts) - 1
        cut = int(len(w) * (0.22 if words[k] in ("no", "me") else 0.3))   # consonant onset stays; the vowel is drawn out
        w = w[:cut] + stretch(w[cut:], hold if last else 1.25 + R.random() * 0.3, grain=0.07, jitter=0.6, seed=seed + k)
        dur = len(w) / SR
        brk = dur * (0.35 + R.random() * 0.3)                              # where the voice cracks
        wob = drift(int(dur * SR) + SR, R, 5.5 + R.random() * 2, 0.04)    # a sobbing waver that never repeats exactly
        def rate(t, dur=dur, brk=brk, last=last, wob=wob):
            vib = 1 + wob[min(len(wob) - 1, int(t * SR))]
            crack = 1 + (0.32 if last else 0.18) * math.exp(-((t - brk) / 0.07) ** 2)   # the voice breaks up, then falls
            fall = 1 - (0.22 if last else 0.08) * max(0.0, t - brk) / max(0.01, dur - brk)  # and sinks, giving up
            return pitch * vib * crack * fall
        w = varispeed(w, rate)
        shk = drift(len(w), R, 6 + R.random() * 3, 1.0)
        trem = [1 - 0.3 * abs(shk[i]) * min(1, i / at(0.15)) for i in range(len(w))]
        w = dsp.mul(w, trem)
        sung.append(w)
    out = dsp.gain(gasp(seed, 0.45 + R.random() * 0.2), 0.35)             # a sob drawn in before it speaks
    for k, w in enumerate(sung):
        if k: out += dsp.gain(gasp(seed + k, 0.18 + R.random() * 0.12, 1100, 3000, False), 0.3)  # a catch between the words
        out += w
    out += dsp.gain(gasp(seed + 9, 0.6, 700, 2200, False), 0.4)            # and the breath goes out of it in a shudder
    # the same voice an octave-ish down, dragging under it: the monster it is turning into
    low = [0.0] * at(0.03) + dsp.biquad(dsp.resample(out, 0.62), SR, "lp", 1100)   # a little late, so it doesn't phase with the voice
    out = dsp.mix(out, dsp.gain(low[:len(out)] + [0.0] * max(0, len(out) - len(low)), 0.28))
    out = dsp.biquad(out, SR, "lp", 2600 - 600 * damage)                    # muffled: you almost hear the words
    return ruin_voice(out + [0.0] * at(0.4), R, damage, human=True)


# ---- Dec 16: the owner's own downloads (tools/art/sounds/voice/owner_*.wav, see SOURCES.md): real crying and shouting, kept as raw as
# possible (the dictionary words sounded calm). Only muffled, a low double under it, and the stone/cave treatment of ruin_voice.
def owner_clip(tag, pitch, damage, seed, lp=3000, hold=1.0, prefix="owner_"):
    p = os.path.join(VOICE_DIR, "%s%s.wav" % (prefix, tag))
    if not os.path.exists(p): return None
    x, sr = dsp.load(p); x = dsp.to_rate(x, sr, SR) if sr != SR else x
    x = dsp.resample(x, pitch) if pitch != 1.0 else x
    if hold != 1.0: x = stretch(x, hold, grain=0.07, jitter=0.6, seed=seed)     # a short "no" drawn out into "nooo"
    R = random.Random(seed)
    low = [0.0] * at(0.03) + dsp.biquad(dsp.resample(x, 0.7), SR, "lp", 1100)         # a low double a little late: something heavier under the voice
    x = dsp.mix(dsp.norm(x, 0.9), dsp.gain(low[:len(x)] + [0.0] * max(0, len(x) - len(low)), 0.22))
    return ruin_voice(dsp.biquad(x, SR, "lp", lp) + [0.0] * at(0.4), R, damage, human=True)

def whimper(seed, dur, base):
    """a small, high, shaking cry that breaks upward: a person at the back of the stone"""
    R = random.Random(seed); n = at(dur)
    def f0(t): return base * (1 + 0.35 * math.exp(-((t - dur * 0.3) / 0.25) ** 2)) * (1 - 0.2 * t / dur) * (1 + 0.05 * math.sin(2 * math.pi * 7 * t))
    v = dsp.formants(dsp.glottal(n, SR, f0, 0.05, seed), SR, [(420, 8, 1.0), (1700, 10, 0.6), (2600, 12, 0.3)])
    v = dsp.mul(dsp.drive(dsp.norm(v, 0.9), 1.5), dsp.env(n, [(0, 0), (0.15, 1), (dur * 0.6, 0.7), (dur, 0)], SR))
    br = dsp.mul(dsp.biquad(dsp.noise(n, seed + 2), SR, "bp", 2200, 0.6), [0.25 * x for x in dsp.envelope_follow(v, SR, 40)])
    return echo(dsp.biquad(dsp.mix(v, br, stone_hits(n, seed, [dur * 0.5, dur * 0.8], 0.35)), SR, "lp", 5500), [(0.14, 0.2), (0.3, 0.1)])

defs = {}
def add(event, files, **kw):
    defs[event] = dict({"category": "hostile", "max_distance": 48, "sounds": [{"name": "sounds/vc/" + f, "volume": 1.0} for f in files]}, **kw)

write("scream_1", anguish(101, 3.6, 150, 420, HUMAN_A)); write("scream_2", anguish(102, 3.0, 170, 470, HUMAN_O)); write("scream_3", anguish(103, 4.0, 130, 380, HUMAN_A))
write("scream_4", anguish(104, 3.3, 140, 440, HUMAN_O)); write("scream_5", anguish(105, 3.8, 160, 400, HUMAN_A)); write("scream_6", anguish(106, 2.9, 180, 500, HUMAN_O))
_sn = ["scream_%d" % i for i in range(1, 7)]
for _k, (_t, _p) in enumerate([("scream_a", 0.8), ("scream_b", 0.72), ("scream_c", 0.7)]):      # OpenGameArt CC0 screams, pitched down into something that was a person
    _sig = owner_clip(_t, _p, 0.6, 600 + _k, 3600, prefix="oga_")
    if _sig is not None: write("scream_%d" % (7 + _k), _sig); _sn.append("scream_%d" % (7 + _k))
add("vc.cave_critter.scream", _sn, max_distance=96)
write("grind_1", grind(21, 1.3, 0.55)); write("grind_2", grind(22, 1.0, 0.48))
add("vc.cave_critter.grind", ["grind_1", "grind_2"], max_distance=48)
write("roar_1", roar(81, 3.0, 58, 96, 0.0)); write("roar_2", roar(82, 2.4, 66, 110, 2.0)); write("roar_3", roar(83, 3.6, 50, 84, 4.0))
add("vc.cave_critter.roar", ["roar_1", "roar_2", "roar_3"], max_distance=96)
for i, (sd, dur, f) in enumerate([(111, 2.4, 118), (112, 3.0, 104), (113, 2.0, 130), (114, 2.7, 96), (115, 3.2, 112), (116, 2.2, 140)]):
    write("moan_%d" % (i + 1), moan(sd, dur, f))
add("vc.cave_critter.growl", ["moan_%d" % i for i in range(1, 7)], max_distance=40)

write("crit_chitter_1", chitter(31, 0.8, 24, 2.4)); write("crit_chitter_2", chitter(32, 0.55, 30, 2.7)); write("crit_chitter_3", chitter(33, 1.0, 20, 2.2))
add("vc.critter.chitter", ["crit_chitter_1", "crit_chitter_2", "crit_chitter_3"], category="neutral", max_distance=24)
write("crit_skitter_1", skitter(41, 0.35)); write("crit_skitter_2", skitter(42, 0.3))
add("vc.critter.skitter", ["crit_skitter_1", "crit_skitter_2"], category="neutral", max_distance=20)
write("crit_bite_1", bite(51, 0.35)); write("crit_bite_2", bite(52, 0.3))
add("vc.critter.bite", ["crit_bite_1", "crit_bite_2"], max_distance=28)
write("crit_hurt_1", hurt(61, 0.5, 1.7, 1.2)); write("crit_hurt_2", hurt(62, 0.42, 2.0, 1.4))
add("vc.critter.hurt", ["crit_hurt_1", "crit_hurt_2"], max_distance=32)
write("crit_die_1", die(71, 1.2))
add("vc.critter.die", ["crit_die_1"], max_distance=32)


# ---- Dec 18: "Get rid of the old Help me and replace it": voice_help is rebuilt from the owner's two raw recordings
# (30cffacb help-me-horror-cry, 79 s: the quieter pleading stretches; 354c71ef background-help-me, 7 s: very faint and far).
# Excerpts are kept as tools/art/sounds/voice/helpsrc_1-8.wav. Kept human on purpose ("too robotic" before): no crush, no vocoding,
# only a band-limit, a slightly lower pitch, a gate on the noisy ones, and a long cave tail so it reads as far off and scared.
HELP_TAKES = [(1, 0.97), (2, 0.94), (3, 1.0), (4, 0.96), (5, 0.93), (6, 0.98), (7, 1.0), (8, 0.97)]
def distant_help(k, pitch):
    p = os.path.join(VOICE_DIR, "helpsrc_%d.wav" % k)
    if not os.path.exists(p): return None
    x, sr = dsp.load(p); x = dsp.to_rate(x, sr, SR) if sr != SR else x
    x = dsp.resample(x, pitch)
    x = dsp.biquad(dsp.biquad(x, SR, "hp", 190), SR, "lp", 3300)
    env = dsp.envelope_follow(x, SR, 60); pk = max(env) or 1
    x = [v * (1.0 if e > 0.22 * pk else 0.25 + 3.0 * e / pk) for v, e in zip(x, env)]   # a soft gate: the hiss between the words goes down
    x = dsp.drive(dsp.norm(x, 0.9), 1.15)
    x = x + [0.0] * at(0.9)
    return echo(dsp.biquad(x, SR, "lp", 4200), [(0.19, 0.34), (0.41, 0.2), (0.68, 0.1), (1.0, 0.05)])

# each voice line: takes from the real speakers first (VOICE_TAKES); the synthesised ones only fill in for a missing recording
VOICE_TAKES = [("grendelkhan", 0.9, 0.7, 3.0), ("wodencafe", 0.88, 0.75, 3.4), ("she_animates", 0.8, 0.7, 3.2), ("robust_footman", 0.92, 0.8, 3.6),
               ("grendelkhan", 0.8, 0.85, 3.8), ("wodencafe", 0.96, 0.8, 2.8), ("grendelkhan", 0.72, 0.9, 3.4), ("she_animates", 0.9, 0.8, 2.6)]  # a speaker whose files are missing is skipped
OWNER_TAKES = {"help": [("help_a", 0.95, 0.5), ("help_b", 0.9, 0.55), ("help_c", 1.0, 0.5), ("help_d", 0.92, 0.6)],
               "look": [],
               "noo": [("no_a", 0.95, 0.5), ("no_b", 0.9, 0.55), ("wail_a", 0.92, 0.55), ("wail_b", 1.0, 0.5),
                       ("no1", 0.82, 0.5, 4.0), ("no2", 0.78, 0.55, 4.6), ("no4", 0.85, 0.5, 3.6), ("no5", 0.8, 0.6, 4.2)]}
for line in LINES:
    names = []
    if line == "help":
        for k, pt in HELP_TAKES:
            sig = distant_help(k, pt)
            if sig is None: continue
            nm = "voice_help_%d" % (len(names) + 1); names.append(nm); write(nm, sig)
        add("vc.cave_critter.voice_help", names, max_distance=36)
        print(line, len(names), "takes")
        continue
    for k, tk in enumerate(OWNER_TAKES[line]):
        tg, pt, dm = tk[:3]
        sig = owner_clip(tg, pt, dm, 500 + 11 * k, hold=tk[3] if len(tk) > 3 else 1.0, prefix="oga_" if tg.startswith("no") and tg[2:].isdigit() else "owner_")
        if sig is None: continue
        nm = "voice_%s_%d" % (line, len(names) + 1); names.append(nm); write(nm, sig)
    for k, (spk, pitch, dmg, hold) in enumerate(VOICE_TAKES):
        if len(names) >= 10: break
        sig = real_line(line, spk, 300 + 7 * k, pitch, dmg, hold)
        if sig is None: continue
        nm = "voice_%s_%d" % (line, len(names) + 1); names.append(nm); write(nm, sig)
    for k in range(4 - len(names) if len(names) < 4 else 0):
        nm = "voice_%s_%d" % (line, len(names) + 1); names.append(nm)
        write(nm, say_line(line, 200 + k + 10 * len(names), [150, 175, 200, 165][k], [1.0, 1.15, 0.9, 1.05][k], [0.5, 0.8, 0.65, 0.95][k]))
    add("vc.cave_critter.voice_" + line, names, max_distance=40)
    print(line, len(names), "takes")

# ---- Dec 18 (owner, via Master): two sounds for the Critter Hollow.
# hive_roar: "the biofilm lights up and sparkles and the player hears a deafening roar. All of the Cave Critters have woken up and they know
# exactly where you are". Four detuned roars (the real roar recipe, an octave or two down) in unison, the owner's scream recordings under them,
# a sub boom and a stone crack on the attack, a long cave tail. 5.5 s, heard out to 128 blocks.
def hive_roar(seed=900, dur=5.5):
    # Dec 21 (owner: "random loud lighting noises"): the first version had a sub boom, a stone crack and a long low rumble, which is exactly a
    # thunderclap. Now it is all throat: higher roars (the bass is cut at 90 Hz), the owner's wail and monster recordings, two screams from
    # the scream sets under it, no boom, no crack, a short dead cave tail. Still huge: seven voices.
    n = at(dur); layers = []
    for k, (f_lo, f_hi, mf) in enumerate([(86, 138, 0.0), (98, 156, 1.2), (74, 120, 2.4), (112, 176, 3.6)]):
        r = roar(seed + k, dur - 0.5 - 0.1 * k, f_lo, f_hi, mf)
        layers.append(dsp.gain(dsp.pad(r, n), 0.8))
    wails = dsp.drive(tile(dsp.resample(WAIL, 0.62), n, at(0.5)), 5)
    wails = dsp.biquad(dsp.mul(wails, dsp.env(n, [(0, 0), (0.15, 1), (dur * 0.6, 0.8), (dur, 0)], SR)), SR, "lp", 3400)
    mon = dsp.biquad(dsp.drive(tile(dsp.resample(MON_A, 0.55), n, at(0.0)), 4), SR, "lp", 3000)
    mon = dsp.mul(mon, dsp.env(n, [(0, 0), (0.1, 1), (dur * 0.7, 0.8), (dur, 0)], SR))
    human = [dsp.gain(dsp.pad(anguish(seed + 40 + k, dur - 1.0, f0, f1, v), n), 0.55) for k, (f0, f1, v) in enumerate([(120, 330, HUMAN_A), (140, 380, HUMAN_O)])]
    s = dsp.mix(*layers, *human, dsp.gain(wails, 0.7), dsp.gain(mon, 0.6))
    s = dsp.biquad(dsp.biquad(s, SR, "hp", 90), SR, "lp", 6500)
    s = dsp.fold(dsp.norm(s, 0.9), 1.15)
    return echo(s, [(0.09, 0.25), (0.19, 0.14), (0.33, 0.07)])

# hollow ambience: "something eerie like something's wrong but it's still in the background like deafening silence". 34 s, very quiet and sparse:
# a low beating drone (two sines a few hertz apart under a slow breathing swell), a thin band of air, a few glassy notes that are wrong (a
# minor second or a tritone against the drone, slightly flat and sliding down), and now and then a distant stone tick. The long silences ARE the sound.
def hollow_ambience(seed=700, dur=34.0):
    R = random.Random(seed); n = at(dur)
    t = [i / SR for i in range(n)]
    drone = [(math.sin(2 * math.pi * 43.0 * x) + 0.8 * math.sin(2 * math.pi * 46.3 * x) + 0.35 * math.sin(2 * math.pi * 86.5 * x + 1)) for x in t]
    swell = [0.55 + 0.45 * math.sin(2 * math.pi * x / 11.0 - 1.2) for x in t]
    drone = dsp.biquad(dsp.mul(drone, swell), SR, "lp", 220)
    air = dsp.biquad(dsp.biquad(dsp.noise(n, seed + 1), SR, "bp", 1400, 0.4), SR, "lp", 3000)
    air = dsp.mul(air, [0.05 * (0.3 + 0.7 * max(0.0, math.sin(2 * math.pi * x / 7.3 + 2))) for x in t])
    notes = [0.0] * n
    base = 138.6                                                              # C#3, the drone's neighbour
    for k, (t0, ratio, ln) in enumerate([(5.0, 1.0595, 6.0), (13.5, 1.4142, 7.0), (20.5, 1.0595 * 2, 6.5), (27.0, 1.4142 * 1.0, 5.5)]):
        f0 = base * ratio * (1 + R.uniform(-0.01, 0.01)); m = at(ln); i0 = at(t0 + R.uniform(-0.8, 0.8))
        glass = []
        for i in range(m):
            x = i / SR; f = f0 * (1 - 0.012 * x / ln)                          # sliding a little flat as it dies
            glass.append(math.sin(2 * math.pi * f * x) + 0.4 * math.sin(2 * math.pi * f * 2.76 * x) + 0.2 * math.sin(2 * math.pi * f * 5.4 * x))
        glass = dsp.mul(glass, dsp.env(m, [(0, 0), (1.6, 1), (ln * 0.5, 0.4), (ln, 0)], SR))
        for i, v in enumerate(glass):
            if i0 + i < n: notes[i0 + i] += v * 0.18
    ticks = [0.0] * n
    for t0 in (9.2, 17.9, 24.3, 31.1):
        i0 = at(t0 + R.uniform(-0.5, 0.5)); tk = dsp.biquad(dsp.noise(at(0.06), R.randrange(99999)), SR, "bp", 900, 1.2)
        tk = dsp.mul(tk, dsp.env(len(tk), [(0, 1), (0.02, 0.3), (0.06, 0)], SR))
        for i, v in enumerate(tk):
            if i0 + i < n: ticks[i0 + i] += v * 0.35
    s = dsp.mix(dsp.gain(drone, 0.9), air, dsp.gain(dsp.biquad(notes, SR, "hp", 90), 1.0), ticks)
    s = echo(s, [(0.37, 0.35), (0.83, 0.22), (1.4, 0.12)])[:n]
    return dsp.mul(s, dsp.env(n, [(0, 0), (2.5, 1), (dur - 2.5, 1), (dur, 0)], SR))

write("hive_roar_1", hive_roar(900, 5.5)); write("hive_roar_2", hive_roar(950, 6.2))
add("vc.cave_critter.hive_roar", ["hive_roar_1", "hive_roar_2"], max_distance=128)
_amb = dsp.fade(hollow_ambience(700, 30.0), SR, 0.01, 0.01)   # baked quiet: a background bed, peak 0.22
dsp.write(os.path.join(OUT, "hollow_ambience_1.wav"), _amb, SR, peak=0.22); print("hollow_ambience_1 %.1fs" % (len(_amb) / SR))
add("vc.hollow.ambience", ["hollow_ambience_1"], category="ambient", max_distance=48)

# Dec 21 (owner: Cave Critters "huddled up in a corner crying"): a quiet weep for the huddled sleepers only. Same sob recipe as before (weep()),
# but baked soft (peak 0.4, event volume 0.5) and only heard within 16 blocks; a hum under the breath, no stone grit, no loud wail.
for _i, (_sd, _dur, _per, _base) in enumerate([(401, 3.6, 1.5, 118), (402, 4.2, 1.7, 108), (403, 3.2, 1.3, 126), (404, 4.6, 1.9, 112)]):
    _w = dsp.fade(weep(_sd, _dur, _per, _base), SR, 0.03, 0.25)
    dsp.write(os.path.join(OUT, "weep_%d.wav" % (_i + 1)), _w, SR, peak=0.4)
add("vc.cave_critter.weep", ["weep_%d" % i for i in range(1, 5)], max_distance=16)
defs["vc.cave_critter.weep"]["sounds"] = [dict(x, volume=0.5) for x in defs["vc.cave_critter.weep"]["sounds"]]

sd = os.path.join(ROOT, "VillagerCold_RP/sounds/sound_definitions.json")
json.dump({"format_version": "1.14.0", "sound_definitions": defs}, open(sd, "w"), indent=2)
print("wrote", sd)
