"""Tiny pure-Python audio toolkit (standard library only) for tools/gen_sounds.py: load wavs, resample, filter, distort, mix, write."""
import wave, struct, math, random, array

def load(path):
    w = wave.open(path)
    n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    raw = w.readframes(n)
    if sw == 2:
        d = array.array("h"); d.frombytes(raw); vals = [x / 32768.0 for x in d]
    elif sw == 3:
        vals = []
        for i in range(0, len(raw), 3):
            v = raw[i] | (raw[i + 1] << 8) | (raw[i + 2] << 16)
            if v & 0x800000: v -= 0x1000000
            vals.append(v / 8388608.0)
    elif sw == 4:
        d = array.array("i"); d.frombytes(raw); vals = [x / 2147483648.0 for x in d]
    else:
        raise ValueError("sample width %d" % sw)
    if ch > 1:
        vals = [sum(vals[i:i + ch]) / ch for i in range(0, len(vals), ch)]
    return vals, sr

def write(path, s, sr, peak=0.95):
    m = max((abs(x) for x in s), default=1) or 1
    g = peak / m
    d = array.array("h", [max(-32767, min(32767, int(x * g * 32767))) for x in s])
    w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(d.tobytes()); w.close()

def resample(s, ratio):
    """ratio > 1 plays faster and higher (shorter); cubic interpolation."""
    n = int((len(s) - 3) / ratio)
    out = [0.0] * max(n, 0)
    for i in range(n):
        p = i * ratio; k = int(p); f = p - k
        a, b, c, d = s[k], s[k + 1], s[k + 2], s[k + 3]
        out[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return out

def to_rate(s, sr, new):
    return resample(s, sr / new)

def seg(s, sr, t0, t1):
    return s[int(t0 * sr):int(t1 * sr)]

def rms_map(s, sr, win=0.5):
    n = int(win * sr); out = []
    for i in range(0, len(s) - n, n):
        out.append((i / sr, math.sqrt(sum(x * x for x in s[i:i + n]) / n)))
    return out

def biquad(s, sr, kind, f, q=0.707):
    w0 = 2 * math.pi * min(f, sr * 0.45) / sr; al = math.sin(w0) / (2 * q); c = math.cos(w0)
    if kind == "lp": b0, b1, b2 = (1 - c) / 2, 1 - c, (1 - c) / 2
    elif kind == "hp": b0, b1, b2 = (1 + c) / 2, -(1 + c), (1 + c) / 2
    elif kind == "bp": b0, b1, b2 = al, 0, -al
    else: raise ValueError(kind)
    a0, a1, a2 = 1 + al, -2 * c, 1 - al
    b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0
    x1 = x2 = y1 = y2 = 0.0; out = [0.0] * len(s)
    for i, x in enumerate(s):
        y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        out[i] = y; x2, x1, y2, y1 = x1, x, y1, y
    return out

def formants(s, sr, fl):
    """sum of band-passes: [(freq, q, gain), ...] gives a vowel-like voice from any buzzy source"""
    out = [0.0] * len(s)
    for f, q, g in fl:
        b = biquad(s, sr, "bp", f, q)
        for i, v in enumerate(b): out[i] += v * g
    return out

def drive(s, amt):
    k = 1 + amt
    return [math.tanh(x * k) / math.tanh(k) for x in s]

def fold(s, amt):
    return [math.sin(x * (1 + amt) * 1.57) for x in s]

def crush(s, bits=6, hold=1):
    lv = 2 ** bits; out = []; last = 0.0
    for i, x in enumerate(s):
        if i % hold == 0: last = round(x * lv) / lv
        out.append(last)
    return out

def norm(s, peak=1.0):
    m = max((abs(x) for x in s), default=1) or 1
    return [x * peak / m for x in s]

def gain(s, g): return [x * g for x in s]

def env(n, pts, sr):
    """piecewise-linear envelope; pts = [(seconds, level), ...]"""
    out = [0.0] * n; j = 0
    for i in range(n):
        t = i / sr
        while j + 1 < len(pts) and pts[j + 1][0] <= t: j += 1
        if j + 1 >= len(pts): out[i] = pts[-1][1]
        else:
            t0, v0 = pts[j]; t1, v1 = pts[j + 1]
            out[i] = v0 + (v1 - v0) * ((t - t0) / (t1 - t0) if t1 > t0 else 1)
    return out

def mul(a, b): return [x * y for x, y in zip(a, b)]

def mix(*tracks):
    n = max(len(t) for t in tracks); out = [0.0] * n
    for t in tracks:
        for i, v in enumerate(t): out[i] += v
    return out

def pad(s, n): return s + [0.0] * max(0, n - len(s))

def fade(s, sr, a=0.01, b=0.05):
    n = len(s); out = s[:]
    for i in range(min(int(a * sr), n)): out[i] *= i / (a * sr)
    for i in range(min(int(b * sr), n)): out[n - 1 - i] *= i / (b * sr)
    return out

def envelope_follow(s, sr, ms=20):
    a = math.exp(-1 / (ms / 1000 * sr)); e = 0.0; out = []
    for x in s:
        e = max(abs(x), e * a); out.append(e)
    return out

def noise(n, seed=1):
    r = random.Random(seed); return [r.uniform(-1, 1) for _ in range(n)]

def sine_lfo(n, sr, f, depth=1.0, phase=0.0):
    return [1 + depth * math.sin(2 * math.pi * f * i / sr + phase) for i in range(n)]

def glottal(n, sr, f0_of_t, jitter=0.02, seed=3):
    """a buzzy voice source (sawtooth-like pulse train) following a pitch curve f0_of_t(t)"""
    r = random.Random(seed); ph = 0.0; out = [0.0] * n
    for i in range(n):
        f = f0_of_t(i / sr) * (1 + jitter * r.uniform(-1, 1))
        ph += f / sr
        if ph >= 1: ph -= 1
        out[i] = (1 - 2 * ph) ** 3 if ph < 0.7 else 0.0
    return out

def glide(s, n, ratio_of_t, sr, start=0):
    """read s at a changing speed (a pitch glide): ratio_of_t(seconds) -> speed; returns n samples"""
    out = [0.0] * n; p = float(start); L = len(s) - 4
    for i in range(n):
        if p >= L: break
        k = int(p); f = p - k; a, b, c, d = s[k], s[k + 1], s[k + 2], s[k + 3]
        out[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
        p += ratio_of_t(i / sr)
    return out
