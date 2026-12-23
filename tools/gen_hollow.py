#!/usr/bin/env python3
"""Critter Hollow blocks (owner's rare biome): Critter Web, Compressed Web, Web Film, six Depleted Ores, the webbed nest shell,
the Critter Nest and the Pheromone Pouch. One generator writes everything: block JSON, geometry, 16x16 tiles (and flipbooks),
terrain_texture entries and en_US.lang. Pure Python. Run from the repo root:  python3 tools/gen_hollow.py
The depleted ores are the real vanilla ore tiles (tools/art/vanilla) eaten hollow; the web is alloy-silver silk with an oily sheen, drawn
here (not the vanilla cobweb). World generation and behaviour (slowing, bounce/stick, light) are main.js's job, not this file's.
"""
import json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv   # noqa: E402
import gen_hygiene as gh   # noqa: E402

BP, RP, VAN = gv.BP, gv.RP, gv.VAN
clamp = gv.clamp
GROUP = {"category": "nature", "group": "vc:itemGroup.name.critter_hollow"}

def h(x, y, seed=0):
    n = (x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)
    n = (n ^ (n >> 13)) * 1274126177
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0

def blank(): return [(0, 0, 0, 0)] * 256
def put(px, x, y, c):
    if 0 <= x < 16 and 0 <= y < 16: px[y * 16 + x] = tuple(c) if len(c) == 4 else tuple(c) + (255,)
def tone(c, k): return (clamp(c[0] * k), clamp(c[1] * k), clamp(c[2] * k), 255)
def vt(name): return list(gv.read_png(os.path.join(VAN, name + ".png"))[2])

def line(px, x0, y0, x1, y1, col, thick=False):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        t = i / n
        x, y = round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t)
        put(px, x, y, col)

# ------------------------------------------------------------ silk palette (alloy: cold grey-silver with an oily sheen)
S_LIGHT, S_BASE, S_MID, S_DARK = (214, 220, 226), (164, 172, 184), (116, 124, 138), (72, 78, 92)
SHEEN = [(150, 178, 190), (170, 150, 190), (150, 190, 170)]   # teal / violet / green oil glints

def strand_colour(x, y, seed):
    """Light upper-left strands, darker toward the lower right, a rare oily glint."""
    r = h(x, y, seed)
    if r > 0.97: return SHEEN[int(h(y, x, seed) * 3) % 3]
    k = (x + y) / 30.0
    if r > 0.7 - 0.3 * (1 - k): return S_LIGHT if k < 0.5 else S_BASE
    return S_BASE if k < 0.6 else S_MID

# ------------------------------------------------------------ web (crossed panes, alpha)
def web_tile():
    """A lopsided orb web: irregular radial threads from an off-centre hub, sagging catch threads between them, oily beads."""
    px = blank()
    cx, cy = 7, 8
    ends = [(1, 0), (9, 0), (15, 2), (15, 9), (12, 15), (4, 15), (0, 11), (0, 4)]
    for ex, ey in ends:
        line(px, cx, cy, ex, ey, S_BASE)
    for r in (4, 8):   # catch threads: arcs that sag toward the lower right
        pts = []
        for i, (ex, ey) in enumerate(ends):
            a = math.atan2(ey - cy, ex - cx)
            rr = r + (h(i, r, 3) - 0.5) * 1.6
            pts.append((round(cx + math.cos(a) * rr), round(cy + math.sin(a) * rr + 0.6)))
        for i in range(len(pts)):
            if h(i, r, 5) > 0.15:
                line(px, *pts[i], *pts[(i + 1) % len(pts)], S_MID)
    for i in range(256):   # shade every strand pixel: light upper left, dark lower right
        if px[i][3]:
            x, y = i % 16, i // 16
            px[i] = tuple(strand_colour(x, y, 11)) + (255,)
    put(px, cx, cy, S_LIGHT); put(px, cx - 1, cy - 1, S_LIGHT); put(px, cx + 1, cy, S_DARK)
    for x, y, c in ((5, 5, 0), (10, 10, 1), (12, 5, 2), (4, 11, 1)):   # oily beads with a glint
        put(px, x, y, SHEEN[c]); put(px, x + 1, y + 1, S_DARK)
    return px

def film_tile():
    """The wall film: a dense sheet. Mostly see-through (faint sheen), strands criss-crossing, a few thick folds."""
    px = blank()
    for y in range(16):
        for x in range(16):
            if h(x // 3, y // 3, 4) > 0.5: put(px, x, y, (190, 198, 208, 46))   # faint silky sheet
    for k in range(4):   # diagonal threads, wavering
        x0 = k * 5 - 6
        for y in range(16):
            x = x0 + y + round(math.sin(y * 0.7 + k) * 1.4)
            put(px, x, y, strand_colour(x, y, 21 + k) + ())
    for k in range(3):   # cross threads
        y0 = k * 6 + 1
        for x in range(16):
            y = y0 + round(math.sin(x * 0.6 + k * 2) * 1.6)
            if h(x, k, 9) > 0.18: put(px, x, y, strand_colour(x, y, 33 + k))
    return px

# ------------------------------------------------------------ compressed web (deep-dark look: dark blue-black layered silk)
M_L, M_B, M_M, M_D, M_O = (112, 126, 144), (70, 80, 98), (46, 54, 70), (28, 34, 46), (16, 20, 30)

def mass_tile():
    """Pressed web: horizontal layered threads, each a row of hard tones with light on its top-left, a dark seam below, and
    short vertical tie threads. Dark and matte like the deep dark."""
    px = blank()
    y = 0
    band = 0
    while y < 16:
        hgt = 2 + int(h(band, 1, 2) * 2)
        for k in range(hgt):
            for x in range(16):
                wob = math.sin((x + band * 5) * 0.55) * 0.9
                yy = y + k + round(wob * 0.0)
                if k == 0: c = M_O if h(x, y, 6) > 0.35 else M_D
                elif k == 1: c = M_L if h(x, y, 7) > 0.8 else (M_B if h(x, y, 8) > 0.3 else M_M)
                else: c = M_M if h(x, y, 9) > 0.45 else M_D
                put(px, x, yy % 16, c)
        y += hgt
        band += 1
    for k in range(9):   # ties between layers
        x = int(h(k, 3, 4) * 16); y0 = int(h(k, 5, 4) * 14)
        for j in range(3): put(px, x, y0 + j, M_B if j == 0 else M_M if j == 1 else M_D)
    for x, y in ((3, 4), (11, 9), (7, 13)):   # a faint oily glint, very rare
        put(px, x, y, (96, 120, 140))
    return px

# ------------------------------------------------------------ hollowed ores (ids stay vc:depleted_*; the owner's name is "Hollowed")
# id suffix -> (label, vanilla ore tile, map colour, silk drop min/max: rarer ore, more silk)
ORES = {"coal": ("Coal", "coal_ore", "#555555", (2, 3)), "iron": ("Iron", "iron_ore", "#6b6b6b", (2, 4)), "copper": ("Copper", "copper_ore", "#656565", (2, 3)),
        "gold": ("Gold", "gold_ore", "#6e6e6e", (3, 5)), "redstone": ("Redstone", "redstone_ore", "#666666", (3, 4)), "lapis": ("Lapis", "lapis_ore", "#656565", (2, 4)),
        "emerald": ("Emerald", "emerald_ore", "#666666", (4, 6)), "diamond": ("Diamond", "diamond_ore", "#686868", (4, 6)),
        "nether_gold": ("Nether Gold", "nether_gold_ore", "#5a3a3a", (3, 5))}
for _o in ("coal", "iron", "copper", "gold", "redstone", "lapis", "emerald", "diamond"):   # deepslate twins: a little more silk
    _l, _t, _c, (_a, _b) = ORES[_o]
    ORES["deepslate_" + _o] = ("Deepslate " + _l, "deepslate_" + _t, "#4a4a4e", (_a, _b + 1))

def hollowed_tile(ore_tile, seed, web=True, plain=None, exact=None):
    """The owner's design (their own 16x16 of a hollowed coal ore, tools/art/owner_hollowed_coal.png): the vanilla ore tile with only the
    ore flecks replaced by soft grey pits (the same three greys the owner used, scaled to the rock). Every stone pixel stays exactly as
    vanilla. `exact` = use a finished tile as it is. Then very faint silk threads on the edges and two corners; subtle on purpose."""
    o = list(exact) if exact else vt(ore_tile)
    if not exact:
        lum = [(c[0] + c[1] + c[2]) / 3 for c in o]
        med = sorted(lum)[128]
        if plain:   # a coloured rock (netherrack): the flecks are what differs from the plain rock tile
            pl = vt(plain)
            fleck = {i for i in range(256) if sum(abs(o[i][k] - pl[i][k]) for k in range(3)) > 40}
        else:
            dev = 45 if med > 100 else 55
            fleck = {i for i in range(256) if max(o[i][:3]) - min(o[i][:3]) > 18 or abs(lum[i] - med) > dev}
        k = med / 127.0
        for i in fleck:
            x, y = i % 16, i // 16
            lit = (x == 0 or y == 0 or (i - 1) not in fleck or (i - 16) not in fleck)
            g = (87 if h(x, y, seed) > 0.68 else 81) if lit else 61
            if plain:   # keep the rock's own hue
                t = pl[i]; m = max(1, (t[0] + t[1] + t[2]) / 3)
                o[i] = (clamp(g * k * 0.95 * t[0] / m), clamp(g * k * 0.95 * t[1] / m), clamp(g * k * 0.95 * t[2] / m), 255)
            else:
                o[i] = (clamp(g * k), clamp(g * k), clamp(g * k), 255)
    px = [tuple(c[:3]) + (255,) for c in o]
    if web:
        def thread(x, y):
            c = px[y * 16 + x]
            px[y * 16 + x] = (clamp(c[0] * 0.78 + 200 * 0.22), clamp(c[1] * 0.78 + 208 * 0.22), clamp(c[2] * 0.78 + 218 * 0.22), 255)
        for edge in range(4):   # a thread hugging each edge, in and out of the stone
            st = int(h(edge, 1, seed + 5) * 10); ln = 3 + int(h(edge, 2, seed + 5) * 3)
            for j in range(ln):
                p = min(15, st + j); q = 1 if (j % 3 == 2) else 0
                x, y = [(p, q), (p, 15 - q), (q, p), (15 - q, p)][edge]
                thread(x, y)
        for cx, cy, sx, sy in ((0, 0, 1, 1), (15, 15, -1, -1)):   # two small corner webs
            for dx, dy in ((1, 0), (2, 1), (1, 2), (3, 0), (0, 3)):
                if h(dx, dy, seed + 7) > 0.35: thread(cx + dx * sx, cy + dy * sy)
    return px

def webbed_tile():
    """The nest shell: a hollowed ore block opened up, a dark cavity with silk strung across it."""
    px = hollowed_tile("iron_ore", 77, web=False)
    for y in range(3, 13):
        for x in range(3, 13):
            d = max(abs(x - 7.5), abs(y - 7.5))
            if d < 5 - h(x, y, 5) * 1.2:
                put(px, x, y, (20, 18, 22) if d > 3 else (12, 12, 16))
    for (a, b, c, d) in ((3, 4, 12, 11), (3, 11, 12, 4), (3, 8, 12, 8), (8, 3, 8, 12)):
        line(px, a, b, c, d, S_BASE)
    for i in range(256):
        x, y = i % 16, i // 16
        if px[i][:3] == S_BASE: px[i] = tuple(strand_colour(x, y, 5)) + (255,)
    put(px, 7, 8, S_LIGHT); put(px, 8, 8, S_LIGHT)
    return px

# ------------------------------------------------------------ nest: the real vanilla dead coral fan, a little darker and drier
def fan_sprite():
    """vanilla dead brain coral fan, 16x16 with transparency, darkened and dried (and a hair greyer)."""
    out = []
    for c in vt("dead_brain_coral_fan"):
        if c[3] == 0: out.append((0, 0, 0, 0)); continue
        out.append((clamp(c[0] * 0.8), clamp(c[1] * 0.78), clamp(c[2] * 0.76), 255))
    return out

def fan_floor():
    """Opaque tile for the nest floor: the fan's own tones, laid in ribs radiating from the bottom middle like the fan itself."""
    cols = [c for c in fan_sprite() if c[3]]
    cols.sort(key=lambda c: c[0] + c[1] + c[2])
    px = blank()
    for y in range(16):
        for x in range(16):
            a = math.atan2(x - 7.5, 16 - y)
            rib = int((a + 1.6) * 5.2)
            r = h(rib, y // 3, 6)
            c = cols[int(min(0.99, r * 0.7 + (y / 16.0) * 0.25) * len(cols))]
            put(px, x, y, c)
    return px

def fan_side():
    """Rim of the nest: the same fan colours as vertical grain."""
    cols = sorted([c for c in fan_sprite() if c[3]], key=lambda c: c[0] + c[1] + c[2])
    px = blank()
    for y in range(16):
        for x in range(16):
            c = cols[int(min(0.99, h(x, y // 4, 9) * 0.8) * len(cols))]
            put(px, x, y, c)
    return px

# ------------------------------------------------------------ pheromone pouch (wet membrane, drips)
P_L, P_B, P_M, P_D, P_O = (232, 140, 150), (176, 84, 108), (132, 58, 88), (92, 40, 66), (58, 24, 46)
OOZE = (236, 190, 84); OOZE_D = (190, 130, 50)

def veins(seed):
    v = set()
    for k in range(4):
        x, y = int(h(k, 1, seed) * 16), int(h(k, 2, seed) * 16)
        for _ in range(9):
            v.add((x % 16, y % 16))
            x += (-1, 0, 1)[int(h(x, y, seed + k) * 3) % 3]
            y += 1
    return v

def pouch_frames(n=8):
    rock = vt("stone")
    vs = veins(5)
    drips = [(3, 0.0), (9, 0.35), (13, 0.7)]
    frames = []
    for f in range(n):
        px = blank()
        for y in range(16):
            for x in range(16):
                r = h(x, y, 12)
                k = (x + y) / 30.0
                c = P_L if (r > 0.9 and k < 0.6) else P_B if r > 0.25 else P_M
                if k > 0.65 and r > 0.4: c = P_M
                if (x, y) in vs: c = P_D if k > 0.35 else P_M
                if (x + 3 * y) % 11 == 0 and r > 0.5: c = P_O
                put(px, x, y, c)
        # a wet gloss glint that crawls over the membrane
        gx = (f * 2 + 2) % 16
        for dx, dy in ((0, 0), (1, 1), (0, 1)): put(px, (gx + dx) % 16, 4 + dy, P_L)
        put(px, (gx + 8) % 16, 11, P_L)
        # slow ooze drips running down
        for x0, ph in drips:
            t = (f / n + ph) % 1.0
            top = int(t * 22) - 6
            for j in range(0, 5):
                y = top + j
                if 0 <= y < 16:
                    put(px, x0, y, OOZE if j in (3, 4) else OOZE_D if j == 2 else tone(px[y * 16 + x0][:3], 1.12))
            if 0 <= top + 4 < 16:
                put(px, x0, top + 4, OOZE)
                put(px, x0 - 1 if x0 > 0 else x0, top + 3, OOZE_D) if top + 3 >= 0 and top + 3 < 16 else None
        # set into rock: a stone frame with a ragged lip round the sac (the sac is a hole in the arch's stone)
        for y in range(16):
            for x in range(16):
                dx, dy = (x - 7.5) / 7.5, (y - 7.5) / 6.8
                d = dx * dx + dy * dy + (h(x, y, 31) - 0.5) * 0.55
                if d > 0.78:
                    rc = rock[y * 16 + x]
                    px[y * 16 + x] = (rc[0], rc[1], rc[2], 255)
                elif d > 0.62:   # shadowed lip where the sac meets the stone
                    c = px[y * 16 + x]
                    px[y * 16 + x] = (c[0] * 6 // 10, c[1] * 6 // 10, c[2] * 6 // 10, 255)
        frames.append(px)
    return frames

# ------------------------------------------------------------ biofilm (glowing blue-violet strands, redstone-dust style; yellow rare signal)
# Palette: the amethyst / end-rod family (vanilla tones). Per lit state: (core highlight, core, halo, halo dark). Yellow = glowstone/gold tones.
BIO = {
    0: ((167, 122, 226), (123, 86, 187), (84, 56, 140), (56, 38, 98)),
    1: ((203, 168, 255), (167, 122, 226), (123, 86, 187), (84, 56, 140)),
    2: ((240, 226, 255), (203, 168, 255), (167, 122, 226), (123, 86, 187)),
    3: ((255, 240, 168), (255, 214, 96), (214, 150, 52), (150, 96, 34)),
}
BIO_LIGHT = {0: 2, 1: 4, 2: 6, 3: 9}

def biofilm_cells():
    """An irregular mesh of thin strands, like the web film but denser: 2 fixed points on every edge (4 and 11, so neighbouring tiles
    join), ~6 uneven interior knots, each edge point runs to a nearby knot and the knots tie to each other, every strand wavering one pixel.
    No straight crosses, no filled areas. Returns (core, halo) sets."""
    core, halo = set(), set()
    edge = [(0, 4), (0, 11), (15, 4), (15, 11), (4, 0), (11, 0), (4, 15), (11, 15)]
    knots = [(int(2 + h(k, 1, 91) * 11), int(2 + h(k, 2, 91) * 11)) for k in range(6)]
    def strand(p, q, seed):
        (x0, y0), (x1, y1) = p, q
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        j = int(h(x0 + y1, y0 + x1, seed) * 3) - 1   # one bend, a pixel off
        pts = []
        for i in range(n + 1):
            t = i / n
            bend = j * (1 - abs(2 * t - 1)) * (1.0 if min(x0, x1, y0, y1) > 0 or True else 0)
            if abs(x1 - x0) >= abs(y1 - y0): pts.append((round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t + bend)))
            else: pts.append((round(x0 + (x1 - x0) * t + bend), round(y0 + (y1 - y0) * t)))
        for (x, y) in pts: core.add((max(0, min(15, x)), max(0, min(15, y))))
    for e in edge:   # each edge point to its nearest knot, the second nearest for half of them
        ds = sorted(knots, key=lambda k: (k[0] - e[0]) ** 2 + (k[1] - e[1]) ** 2)
        strand(e, ds[0], 3)
        if h(e[0], e[1], 95) > 0.5: strand(e, ds[1], 4)
    for i, k in enumerate(knots):   # knots tie to their nearest neighbours
        ds = sorted((q for q in knots if q != k), key=lambda q: (q[0] - k[0]) ** 2 + (q[1] - k[1]) ** 2)
        strand(k, ds[0], 5 + i)
        if h(k[0], k[1], 96) > 0.45: strand(k, ds[1], 20 + i)
    for (x, y) in list(core):   # sparse halo beside strands, away from the tile edge so joins stay a clean line
        if not (1 <= x <= 14 and 1 <= y <= 14): continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in core and 1 <= q[0] <= 14 and 1 <= q[1] <= 14 and h(q[0], q[1], 75) > 0.72: halo.add(q)
    return core, halo

def biofilm_tile(state):
    C1, C2, H1, H2 = BIO[state]
    core, halo = biofilm_cells()
    px = blank()
    for (x, y) in halo:
        put(px, x, y, H2 if (x + y) % 2 else H1)
    for (x, y) in core:
        bright = h(x, y, 77) > 0.74
        put(px, x, y, C1 if bright else C2)
    return px

def hang_tile(state, tip):
    """Strands hanging from the top edge (fixed columns 3, 8, 12 so stacked pieces join), drooping and wavering; the tip piece ends in beads."""
    C1, C2, H1, H2 = BIO[state]
    px = blank()
    for col, ph, end in ((3, 1.0, 11), (8, 2.2, 15), (12, 3.4, 8)):
        for y in range(16):
            if tip and y > end: break
            x = col + round(math.sin(y * 0.3 + ph) * 1.1) if 2 < y < 14 else col
            put(px, x, y, C1 if h(x, y, 81) > 0.82 else C2)
            if (y % 3 == 1) and h(col, y, 83) > 0.3: put(px, x + 1, y, H1) if px[y * 16 + min(15, x + 1)][3] == 0 else None
        if tip:
            x = col + round(math.sin(end * 0.3 + ph) * 1.1)
            put(px, x, end + 1, C1); put(px, x, end + 2, H1)
    return px

def sheet_geometry(mask):
    """One thin sheet per set face (bits d u n s e w). 'On the solid block below' = a sheet on the cell floor, etc."""
    order = [("d", "up"), ("u", "down"), ("n", "south"), ("s", "north"), ("e", "west"), ("w", "east")]   # state -> gh.panel_box key
    cubes = []
    draw = mask or 1   # never an empty model: with no face set it was invisible and the phone cut away the blocks behind it
    for i, (st, key) in enumerate(order):
        if draw >> i & 1:
            o, sz = gh.panel_box(key, 0.2)
            dims = {"north": (sz[0], sz[1]), "south": (sz[0], sz[1]), "east": (sz[2], sz[1]), "west": (sz[2], sz[1]), "up": (sz[0], sz[2]), "down": (sz[0], sz[2])}
            cubes.append({"origin": o, "size": sz, "uv": {d: {"uv": [0, 0], "uv_size": list(dims[d])} for d in dims}})
    return {"description": {"identifier": "geometry.vc_biofilm_%d" % mask, "texture_width": 16, "texture_height": 16},
            "bones": [{"name": "film", "pivot": [0, 0, 0], "cubes": cubes}]}

def sheet_box(mask):
    order = ["up", "down", "south", "north", "west", "east"]
    lo, hi = [8, 8, 8], [-8, -8, -8]
    for i, key in enumerate(order):
        if mask >> i & 1:
            o, sz = gh.panel_box(key, 1)
            for a in range(3):
                lo[a] = min(lo[a], o[a]); hi[a] = max(hi[a], o[a] + sz[a])
    return {"origin": lo, "size": [hi[a] - lo[a] for a in range(3)]}

# ------------------------------------------------------------ geometry
def cube(o, s, mat, uvsize=None):
    sx, sy, sz = s
    dims = {"north": (sx, sy), "south": (sx, sy), "east": (sz, sy), "west": (sz, sy), "up": (sx, sz), "down": (sx, sz)}
    return {"origin": o, "size": s, "uv": {f: {"uv": [0, 0], "uv_size": [min(16, d[0]) or 0.1, min(16, d[1]) or 0.1], "material_instance": mat} for f, d in dims.items()}}

def cross_geometry():
    c1 = {"origin": [-8, 0, -0.05], "size": [16, 16, 0.1], "pivot": [0, 8, 0], "rotation": [0, 45, 0],
          "uv": {f: {"uv": [0, 0], "uv_size": [16, 16]} for f in ("north", "south")}}
    c2 = dict(c1, rotation=[0, -45, 0])
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.vc_critter_web", "texture_width": 16, "texture_height": 16},
            "bones": [{"name": "web", "pivot": [0, 0, 0], "cubes": [c1, c2]}]}]}

def nest_geometry():
    """Three geometries by state vc:egg: 0 empty fan, 1 Cave Critter Egg in it, 2 Large Egg (bigger, creamier). A dried coral fan floor,
    and four real dead-coral-fan sprites standing round the rim, leaning outward like a bowl; the egg (the incubator's cubes) in the middle."""
    def base():
        c = [cube([-7, 0, -7], [14, 1, 14], "side"), cube([-6, 1, -6], [12, 1.5, 12], "rib")]
        def petal(o, sz, piv, rot):
            f = {"uv": [0, 0], "uv_size": [16, 16], "material_instance": "fan"}
            return {"origin": o, "size": sz, "pivot": piv, "rotation": rot, "uv": {"north": dict(f), "south": dict(f)}}
        c.append(petal([-6, 2.5, -6.9], [12, 9, 0.1], [0, 2.5, -6.9], [-18, 0, 0]))
        c.append(petal([-6, 2.5, 6.8], [12, 9, 0.1], [0, 2.5, 6.9], [18, 0, 0]))
        c.append(petal([-6.9, 2.5, -6], [0.1, 9, 12], [-6.9, 2.5, 0], [0, 0, 18]))
        c[-1]["uv"] = {"east": c[-1]["uv"]["north"], "west": c[-1]["uv"]["south"]}
        c.append(petal([6.8, 2.5, -6], [0.1, 9, 12], [6.9, 2.5, 0], [0, 0, -18]))
        c[-1]["uv"] = {"east": c[-1]["uv"]["north"], "west": c[-1]["uv"]["south"]}
        c.append(cube([-4, 2.55, -4.5], [3, 0.1, 5], "web"))
        return c
    def geo(ident, extra):
        return {"description": {"identifier": ident, "texture_width": 16, "texture_height": 16},
                "bones": [{"name": "nest", "pivot": [0, 0, 0], "cubes": base() + extra}]}
    return {"format_version": "1.12.0", "minecraft:geometry": [geo("geometry.vc_critter_nest", []),
            geo("geometry.vc_critter_nest_1", gv.egg_cubes(2)), geo("geometry.vc_critter_nest_2", gv.egg_cubes(1))]}

# ------------------------------------------------------------ block json
def block(ident, geometry, mats, secs, color, name_key, extra=None, collision=True, light_damp=None, perms=None):
    comp = {"minecraft:geometry": geometry, "minecraft:material_instances": mats,
            "minecraft:destructible_by_mining": {"seconds_to_destroy": secs}, "minecraft:map_color": color, "minecraft:display_name": name_key}
    if not collision: comp["minecraft:collision_box"] = False
    if light_damp is not None: comp["minecraft:light_dampening"] = light_damp
    comp.update(extra or {})
    return {"format_version": "1.21.60", "minecraft:block": {"description": {"identifier": ident, "menu_category": dict(GROUP)}, "components": comp}}

def mat(tex, render="opaque"): return {"texture": tex, "render_method": render}

def set_lang(lines):
    """Add or update lang lines (the owner renamed Depleted to Hollowed, so existing keys must change)."""
    path = os.path.join(RP, "texts/en_US.lang")
    txt = open(path, encoding="utf-8").read().split("\n")
    for l in lines:
        k = l.split("=", 1)[0]
        for i, old in enumerate(txt):
            if old.split("=", 1)[0] == k:
                txt[i] = l; break
        else:
            if txt and txt[-1] == "": txt.insert(len(txt) - 1, l)
            else: txt.append(l)
    open(path, "w", encoding="utf-8").write("\n".join(txt))

def main():
    terrain, lang = {}, []
    def tile(name, px):
        gv.write_png(os.path.join(RP, "textures/blocks", name + ".png"), 16, 16, px)
        terrain[name] = {"textures": "textures/blocks/" + name}
    # 1 critter web
    tile("vc_hollow_web", web_tile())
    gh.dump(os.path.join(RP, "models/blocks", "critter_web.geo.json"), cross_geometry())
    gh.dump(os.path.join(BP, "blocks", "critter_web.json"), block("vc:critter_web", "geometry.vc_critter_web", {"*": mat("vc_hollow_web", "alpha_test")}, 0.3, "#a4acb8", "tile.vc:critter_web.name",
            {"minecraft:destructible_by_explosion": {"explosion_resistance": 0}, "minecraft:flammable": {"catch_chance_modifier": 5, "destroy_chance_modifier": 20}}, collision=False, light_damp=0))
    lang.append("tile.vc:critter_web.name=Critter Web")
    lang.append("itemGroup.name.vc:critter_hollow=Critter Hollow")
    # 2 compressed web
    tile("vc_hollow_web_mass", mass_tile())
    gh.dump(os.path.join(BP, "blocks", "critter_web_mass.json"), block("vc:critter_web_mass", "minecraft:geometry.full_block", {"*": mat("vc_hollow_web_mass")}, 1.0, "#46505f", "tile.vc:critter_web_mass.name"))
    lang.append("tile.vc:critter_web_mass.name=Compressed Critter Web")
    # 3 web film (a one-face panel, like the limewash coat)
    tile("vc_hollow_web_film", film_tile())
    gh.dump(os.path.join(RP, "models/blocks", "web_film.geo.json"), gh.panel_geometry("geometry.vc_web_film", 0.2))
    wf = gh.panel_block_json("vc:web_film", "geometry.vc_web_film", "vc_hollow_web_film", "blend", 0.2, 0.2, "tile.vc:web_film.name", "#a4acb8")
    wf["minecraft:block"]["description"]["menu_category"] = dict(GROUP)
    gh.dump(os.path.join(BP, "blocks", "web_film.json"), wf)
    lang.append("tile.vc:web_film.name=Web Film")
    # 4 hollowed ores (ids stay vc:depleted_*; every ore except quartz and ancient debris)
    def silk_loot(self_id, lo, hi):
        return {"pools": [
            {"rolls": 1, "conditions": [{"condition": "match_tool", "enchantments": [{"enchantments": "silk_touch", "levels": {"min": 1}}]}],
             "entries": [{"type": "item", "name": self_id, "weight": 1}]},
            {"rolls": 1, "entries": [{"type": "item", "name": "vc:critter_silk", "weight": 1, "functions": [{"function": "set_count", "count": {"min": lo, "max": hi}}]}]}]}
    for i, (ore, (label, src, col, (lo, hi))) in enumerate(ORES.items()):
        tile("vc_hollow_depleted_" + ore, hollowed_tile(src, 100 + i * 7, plain="netherrack" if ore == "nether_gold" else None,
             exact=list(gv.read_png(os.path.join(HERE, "art/owner_hollowed_coal.png"))[2]) if ore == "coal" else None))
        gh.dump(os.path.join(BP, "blocks", "depleted_%s.json" % ore), block("vc:depleted_" + ore, "minecraft:geometry.full_block", {"*": mat("vc_hollow_depleted_" + ore)}, 2.5, col, "tile.vc:depleted_%s.name" % ore,
                {"minecraft:destructible_by_explosion": {"explosion_resistance": 6}, "minecraft:loot": "loot_tables/blocks/depleted_%s.json" % ore}))
        gh.dump(os.path.join(BP, "loot_tables/blocks", "depleted_%s.json" % ore), silk_loot("vc:depleted_" + ore, lo, hi))
        lang.append("tile.vc:depleted_%s.name=Hollowed %s Ore" % (ore, label))
    tile("vc_hollow_depleted_webbed", webbed_tile())
    gh.dump(os.path.join(BP, "blocks", "depleted_ore_webbed.json"), block("vc:depleted_ore_webbed", "minecraft:geometry.full_block", {"*": mat("vc_hollow_depleted_webbed")}, 2.0, "#4a4440", "tile.vc:depleted_ore_webbed.name",
            {"minecraft:destructible_by_explosion": {"explosion_resistance": 4}, "minecraft:loot": "loot_tables/blocks/depleted_ore_webbed.json"}))
    gh.dump(os.path.join(BP, "loot_tables/blocks", "depleted_ore_webbed.json"), silk_loot("vc:depleted_ore_webbed", 2, 3))
    lang.append("tile.vc:depleted_ore_webbed.name=Webbed Hollowed Ore")
    # 5 nest
    tile("vc_hollow_nest_rib", fan_floor()); tile("vc_hollow_nest_side", fan_side()); tile("vc_hollow_nest_fan", fan_sprite())
    gh.dump(os.path.join(RP, "models/blocks", "critter_nest.geo.json"), nest_geometry())
    gh.dump(os.path.join(BP, "blocks", "critter_nest.json"), block("vc:critter_nest", "geometry.vc_critter_nest",
            {"*": mat("vc_hollow_nest_side", "alpha_test"), "side": mat("vc_hollow_nest_side", "alpha_test"), "rib": mat("vc_hollow_nest_rib", "alpha_test"), "fan": mat("vc_hollow_nest_fan", "alpha_test"), "web": mat("vc_hollow_web_film", "alpha_test"),
             "critter": mat("vc_inc_critter", "alpha_test"), "critter_pit": mat("vc_inc_critter_pit", "alpha_test"), "egg_large": mat("vc_inc_egg_large", "alpha_test")}, 0.8, "#766a5c", "tile.vc:critter_nest.name",
            {"minecraft:collision_box": {"origin": [-8, 0, -8], "size": [16, 3, 16]}, "minecraft:selection_box": {"origin": [-8, 0, -8], "size": [16, 6, 16]}, "minecraft:light_dampening": 0}))
    nb = json.load(open(os.path.join(BP, "blocks", "critter_nest.json")))
    nb["minecraft:block"]["description"]["states"] = {"vc:egg": [0, 1, 2]}
    nb["minecraft:block"]["permutations"] = [{"condition": "q.block_state('vc:egg') == %d" % n, "components": {"minecraft:geometry": "geometry.vc_critter_nest_%d" % n}} for n in (1, 2)]
    gh.dump(os.path.join(BP, "blocks", "critter_nest.json"), nb)
    lang.append("tile.vc:critter_nest.name=Critter Nest")
    # 5b biofilm: multi-face like glow lichen / sculk vein. Six bool states (a sheet lying on the solid block in that direction:
    # d below, u above, n/s/e/w beside) and vc:lit 0..3 (dormant, pulse, signal head, YELLOW signal head). One geometry per face combination.
    for st in range(4):
        tile("vc_biofilm_%d" % st, biofilm_tile(st))
    gh.dump(os.path.join(RP, "models/blocks", "biofilm.geo.json"), {"format_version": "1.12.0", "minecraft:geometry": [sheet_geometry(m) for m in range(64)]})
    bits = ["d", "u", "n", "s", "e", "w"]
    perms = []
    for m in range(64):
        cond = " && ".join("q.block_state('vc:%s') == %s" % (b, "true" if m >> i & 1 else "false") for i, b in enumerate(bits))
        perms.append({"condition": cond, "components": {"minecraft:geometry": "geometry.vc_biofilm_%d" % m, "minecraft:selection_box": sheet_box(m) if m else {"origin": [-8, 0, -8], "size": [16, 1, 16]}}})
    for st in range(4):
        perms.append({"condition": "q.block_state('vc:lit') == %d" % st, "components": {"minecraft:light_emission": BIO_LIGHT[st],
                      "minecraft:material_instances": {"*": {"texture": "vc_biofilm_%d" % st, "render_method": "alpha_test"}}}})
    bf = {"format_version": "1.21.60", "minecraft:block": {
        "description": {"identifier": "vc:biofilm", "menu_category": dict(GROUP), "states": dict({"vc:" + b: [False, True] for b in bits}, **{"vc:lit": [0, 1, 2, 3]})},
        "components": {"minecraft:geometry": "geometry.vc_biofilm_1", "minecraft:material_instances": {"*": {"texture": "vc_biofilm_0", "render_method": "alpha_test"}},
                       "minecraft:collision_box": False, "minecraft:destructible_by_mining": {"seconds_to_destroy": 0.1}, "minecraft:light_dampening": 0,
                       "minecraft:light_emission": BIO_LIGHT[0], "minecraft:map_color": "#7b56bb", "minecraft:display_name": "tile.vc:biofilm.name"},
        "permutations": perms}}
    gh.dump(os.path.join(BP, "blocks", "biofilm.json"), bf)
    lang.append("tile.vc:biofilm.name=Biofilm")
    # 5c hanging biofilm: a cross model of strands drooping from the roof, vc:lit 0..3 and vc:tip (the bottom piece ends in beads)
    for st in range(4):
        tile("vc_biofilm_hang_%d" % st, hang_tile(st, False)); tile("vc_biofilm_hang_tip_%d" % st, hang_tile(st, True))
    cg = cross_geometry(); cg["minecraft:geometry"][0]["description"]["identifier"] = "geometry.vc_biofilm_hang"
    gh.dump(os.path.join(RP, "models/blocks", "biofilm_hang.geo.json"), cg)
    hp = []
    for st in range(4):
        for tip in (False, True):
            hp.append({"condition": "q.block_state('vc:lit') == %d && q.block_state('vc:tip') == %s" % (st, "true" if tip else "false"),
                       "components": {"minecraft:light_emission": BIO_LIGHT[st], "minecraft:material_instances": {"*": {"texture": "vc_biofilm_hang_%s%d" % ("tip_" if tip else "", st), "render_method": "alpha_test"}}}})
    bh = {"format_version": "1.21.60", "minecraft:block": {
        "description": {"identifier": "vc:biofilm_hang", "menu_category": dict(GROUP), "states": {"vc:lit": [0, 1, 2, 3], "vc:tip": [False, True]}},
        "components": {"minecraft:geometry": "geometry.vc_biofilm_hang", "minecraft:material_instances": {"*": {"texture": "vc_biofilm_hang_0", "render_method": "alpha_test"}},
                       "minecraft:collision_box": False, "minecraft:destructible_by_mining": {"seconds_to_destroy": 0.1}, "minecraft:light_dampening": 0,
                       "minecraft:light_emission": BIO_LIGHT[0], "minecraft:map_color": "#7b56bb", "minecraft:display_name": "tile.vc:biofilm_hang.name"},
        "permutations": hp}}
    gh.dump(os.path.join(BP, "blocks", "biofilm_hang.json"), bh)
    lang.append("tile.vc:biofilm_hang.name=Hanging Biofilm")
    # 6 pheromone pouch (animated, glows a little)
    fr = pouch_frames()
    gv.write_flipbook("vc_hollow_pouch", fr, 6, list(range(len(fr))))
    terrain["vc_hollow_pouch"] = {"textures": "textures/blocks/vc_hollow_pouch"}
    gh.dump(os.path.join(BP, "blocks", "pheromone_pouch.json"), block("vc:pheromone_pouch", "minecraft:geometry.full_block", {"*": mat("vc_hollow_pouch")}, 0.8, "#b0546c", "tile.vc:pheromone_pouch.name",
            {"minecraft:light_emission": 5, "minecraft:destructible_by_explosion": {"explosion_resistance": 1}}))
    lang.append("tile.vc:pheromone_pouch.name=Pheromone Pouch")
    gh.ensure_json_keys(os.path.join(RP, "textures/terrain_texture.json"), "texture_data", terrain)
    set_lang(lang)
    print("wrote", len(terrain), "tiles,", len(lang), "names")

if __name__ == "__main__":
    main()
