#!/usr/bin/env python3
"""Generates the Cave Critter and Critter models and skins.

Run from the repo root:  python3 tools/gen_critters.py
Writes geometry (format 1.16.0, per-face UV) and PNG skins into VillagerCold_RP.
The Critter skin is 2x resolution; the Cave Critter is vanilla 1x, built from tools/art/vanilla tiles.
Also writes the Cave Critter render controller and its rock-eruption animation. Pure Python, no Pillow needed.
"""
import json, math, os, struct, zlib, random

RP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "VillagerCold_RP")
S = 2  # texture pixels per model unit

# ---------------------------------------------------------------- png
def write_png(path, w, h, px):
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        for x in range(w):
            raw.extend(px[y * w + x])
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(data)

# ---------------------------------------------------------------- noise
def h3(ix, iy, iz, seed):
    n = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0

def vnoise(x, y, z, seed):
    ix, iy, iz = math.floor(x), math.floor(y), math.floor(z)
    fx, fy, fz = x - ix, y - iy, z - iz
    fx, fy, fz = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy), fz * fz * (3 - 2 * fz)
    def L(a, b, t): return a + (b - a) * t
    c = [[[h3(ix + i, iy + j, iz + k, seed) for k in (0, 1)] for j in (0, 1)] for i in (0, 1)]
    return L(L(L(c[0][0][0], c[0][0][1], fz), L(c[0][1][0], c[0][1][1], fz), fy),
             L(L(c[1][0][0], c[1][0][1], fz), L(c[1][1][0], c[1][1][1], fz), fy), fx)

def fbm(x, y, z, seed, oct=3):
    a, f, s, n = 1.0, 1.0, 0.0, 0.0
    for o in range(oct):
        s += a * vnoise(x * f, y * f, z * f, seed + o * 17)
        n += a; a *= 0.5; f *= 2.0
    return s / n

def worley(x, y, z, seed):
    """Returns (F1, F2, cell hash, vector to nearest center)."""
    ix, iy, iz = math.floor(x), math.floor(y), math.floor(z)
    best = [(9.0, 0.0, (0, 0, 0)), (9.0, 0.0, (0, 0, 0))]
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1):
                cx, cy, cz = ix + i, iy + j, iz + k
                px = cx + h3(cx, cy, cz, seed)
                py = cy + h3(cx, cy, cz, seed + 1)
                pz = cz + h3(cx, cy, cz, seed + 2)
                d = math.sqrt((x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2)
                v = (h3(cx, cy, cz, seed + 3), d, (x - px, y - py, z - pz))
                if d < best[0][0]:
                    best = [(d, v[0], v[2]), best[0]]
                elif d < best[1][0]:
                    best[1] = (d, v[0], v[2])
    return best[0][0], best[1][0], best[0][1], best[0][2]

def clamp(v): return max(0, min(255, int(round(v))))
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def mul(c, k): return tuple(v * k for v in c)

# ---------------------------------------------------------------- model building
class Model:
    def __init__(self, ident):
        self.ident = ident
        self.bones = []          # dicts in order
        self.cubes = []          # (bone_name, cube dict, kind)

    def bone(self, name, pivot, parent=None, rotation=None):
        b = {"name": name, "pivot": pivot}
        if parent: b["parent"] = parent
        if rotation: b["rotation"] = rotation
        b["cubes"] = []
        self.bones.append(b)
        return name

    def cube(self, bone, origin, size, kind="skin", rotation=None, pivot=None):
        c = {"origin": list(origin), "size": list(size)}
        if rotation:
            c["pivot"] = pivot or [origin[i] + size[i] / 2 for i in range(3)]
            c["rotation"] = rotation
        self.cubes.append((bone, c, kind))

def mx(o, s):
    """Mirror a cube across x=0."""
    return [-(o[0] + s[0]), o[1], o[2]]

def pack(model, atlas_w_units):
    """Box-layout each cube's faces, shelf packed. Returns atlas height in units."""
    items = []
    for idx, (bone, c, kind) in enumerate(model.cubes):
        w, h, d = c["size"]
        fw, fh = 2 * d + 2 * w, d + h
        items.append((fh, fw, idx))
    items.sort(key=lambda t: (-t[0], -t[1]))
    x = y = shelf = 0.0
    for fh, fw, idx in items:
        fw_r = math.ceil(fw * S) / S
        fh_r = math.ceil(fh * S) / S
        if x + fw_r > atlas_w_units:
            x, y, shelf = 0.0, y + shelf, 0.0
        model.cubes[idx][1]["_uv"] = (x, y)
        x += fw_r
        shelf = max(shelf, fh_r)
    total = y + shelf
    hgt = 16
    while hgt < total: hgt *= 2
    return hgt

def faces_of(c):
    """Yields (face, u, v, fw, fh) in units, Bedrock per-face convention."""
    u, v = c["_uv"]
    w, h, d = c["size"]
    return [
        ("east",  u,             v + d, d, h),
        ("north", u + d,         v + d, w, h),
        ("west",  u + d + w,     v + d, d, h),
        ("south", u + 2 * d + w, v + d, w, h),
        ("up",    u + d,         v,     w, d),
        ("down",  u + d + w,     v,     w, d),
    ]

def texel_pos(c, face, a, b):
    """Approximate rest-pose 3D point for face-local fractions a (across), b (down)."""
    (x0, y0, z0), (w, h, d) = c["origin"], c["size"]
    if face == "north": return (x0 + w * (1 - a), y0 + h * (1 - b), z0)
    if face == "south": return (x0 + w * a, y0 + h * (1 - b), z0 + d)
    if face == "east":  return (x0, y0 + h * (1 - b), z0 + d * (1 - a))
    if face == "west":  return (x0 + w, y0 + h * (1 - b), z0 + d * a)
    if face == "up":    return (x0 + w * (1 - a), y0 + h, z0 + d * b)
    return (x0 + w * (1 - a), y0, z0 + d * b)

FACE_LIGHT = {"up": 1.08, "down": 0.68, "north": 1.0, "south": 0.9, "east": 0.94, "west": 0.94}

def build_geo(model, tw, th, bounds):
    bones = []
    by_name = {}
    for b in model.bones:
        nb = {k: v for k, v in b.items() if k != "cubes"}
        nb["cubes"] = []
        by_name[b["name"]] = nb
        bones.append(nb)
    for bone, c, kind in model.cubes:
        out = {k: v for k, v in c.items() if not k.startswith("_")}
        uv = {}
        for face, u, v, fw, fh in faces_of(c):
            if face == "up":
                uv[face] = {"uv": [u + fw, v + fh], "uv_size": [-fw, -fh]}
            elif face == "down":
                uv[face] = {"uv": [u + fw, v], "uv_size": [-fw, fh]}
            else:
                uv[face] = {"uv": [u, v], "uv_size": [fw, fh]}
        out["uv"] = uv
        by_name[bone]["cubes"].append(out)
    for nb in bones:
        if not nb["cubes"]: del nb["cubes"]
    return {
        "format_version": "1.16.0",
        "minecraft:geometry": [{
            "description": {
                "identifier": "geometry." + model.ident,
                "texture_width": tw, "texture_height": th,
                "visible_bounds_width": bounds[0], "visible_bounds_height": bounds[1],
                "visible_bounds_offset": [0, bounds[2], 0],
            },
            "bones": bones,
        }],
    }

def paint(model, tw, th, shader):
    W, H = tw * S, th * S
    px = [(0, 0, 0, 0)] * (W * H)
    for bone, c, kind in model.cubes:
        for face, u, v, fw, fh in faces_of(c):
            pw, ph = round(fw * S), round(fh * S)
            for j in range(ph):
                for i in range(pw):
                    a, b = (i + 0.5) / pw, (j + 0.5) / ph
                    p = texel_pos(c, face, a, b)
                    col = shader(kind, face, p, a, b, i, j, pw, ph, c)
                    col = mul(col, FACE_LIGHT[face])
                    X, Y = round(u * S) + i, round(v * S) + j
                    if 0 <= X < W and 0 <= Y < H:
                        px[Y * W + X] = (clamp(col[0]), clamp(col[1]), clamp(col[2]), 255)
    return W, H, px

# ---------------------------------------------------------------- shared face features
def eye_sockets(i, j, pw, ph, col, rows, dark, glint=None):
    """Two small sunken eyes, symmetric. rows: (top_row_frac)."""
    cy = int(ph * rows)
    for ex in (pw // 2 - 3, pw // 2 + 1):
        # shadowed brow area
        if ex <= i <= ex + 1 and j == cy - 1:
            col = mul(col, 0.7)
        if ex <= i <= ex + 1 and j == cy + 1:
            col = mul(col, 0.85)
        if ex <= i <= ex + 1 and j == cy:
            col = dark
            if glint and i == ex + (1 if ex < pw // 2 else 0):
                col = glint
    return col

def mouth_inside(i, j, pw, ph, gum, tooth):
    edge = min(i, j, pw - 1 - i, ph - 1 - j)
    if edge == 0 and (i + j) % 2 == 0:
        return tooth
    if edge == 0:
        return mix(tooth, gum, 0.55)
    return mul(gum, 0.75 + 0.25 * (1 - min(edge, 3) / 3))

# ---------------------------------------------------------------- CAVE CRITTER
# Vanilla-style: 1 texel per model unit, skins built from the real vanilla block textures in tools/art/vanilla
# (calcite skin, grey stone mottles, cobblestone/deepslate rock), hard tones and pixel-walk cracks.
CS = 1  # texture pixels per model unit for the Cave Critter
FINGERS = [(-1.25, 4.5), (-0.5, 5.0), (0.25, 5.0), (1.0, 4.0)]  # (z, length of the first joint)
ROCKS = []  # (bone name, delay) filled by cave_critter(): every erupting rock, for the animations

def rock(m, parent, base, size, back, side, delay):
    """A stone shard erupting from the skin. Its bone pivots at the base, so scaling it grows it out of the body.
    back > 0 leans it backwards (+z), side > 0 leans it toward +x."""
    name = "rock%d" % len(ROCKS)
    bx, by, bz = base
    w, l, d = size
    m.bone(name, [bx, by, bz], parent, [-back, 0, -side])
    m.cube(name, [bx - w / 2, by - 2, bz - d / 2], [w, l + 2, d], "rock")      # rooted 2 deep in the body
    tw, td = max(1, w - 1), max(1, d - 1)
    tl = max(1, round(l * 0.55))
    j = 0.5 if len(ROCKS) % 2 else -0.5
    if w - tw < 1: j = 0
    m.cube(name, [bx - tw / 2 + j * 0.5, by + l, bz - td / 2], [tw, tl, td], "rock_tip")
    if l >= 4 and w >= 2:   # a jagged spur on the bigger shards
        m.cube(name, [bx + (w / 2 if j >= 0 else -w / 2 - 1), by + l * 0.4, bz - 0.5], [1, 2, 1], "rock_tip")
    ROCKS.append((name, delay))

def cave_critter():
    ROCKS.clear()
    m = Model("vc_cave_critter")
    m.bone("root", [0, 0, 0])
    # legs: long and thin under the heavy top, knee joint
    for n, sx in ((0, -1), (1, 1)):
        lx = 2 * sx
        m.bone(f"leg{n}", [lx, 24, 0], "root")
        m.cube(f"leg{n}", [lx - 1.5, 12, -1.5], [3, 12.5, 3])
        m.bone(f"shin{n}", [lx, 12, 0], f"leg{n}")
        m.cube(f"shin{n}", [lx - 1, 1, -1], [2, 11.5, 2])
        m.cube(f"shin{n}", [lx - 1.5, 0, -3.5], [3, 1, 5], "foot")
    # torso: a V. Stepped layers from a starved waist up to huge shoulders, like a carved statue
    m.bone("body", [0, 24, 0], "root")
    m.cube("body", [-3.5, 23, -2], [7, 3, 4])                       # pelvis
    m.cube("body", [-2, 26, -1.5], [4, 3, 3], "waist")              # waist
    m.cube("body", [-3, 29, -2], [6, 2, 4], "waist")                # lower ribs
    m.cube("body", [-4.5, 31, -3], [9, 2, 6], "chest")              # ribcage
    m.cube("body", [-6, 33, -3.5], [12, 3, 7], "chest")             # upper chest
    m.cube("body", [-7.5, 36, -3.5], [15, 2.5, 7], "chest")         # shoulder yoke
    m.cube("body", [-4, 38.5, -2], [8, 1.5, 4.5], "chest")          # trapezius
    m.cube("body", [-5, 33.5, -4], [4.5, 2.5, 0.5], "pec")        # pectoral slabs
    m.cube("body", [0.5, 33.5, -4], [4.5, 2.5, 0.5], "pec")
    m.cube("body", [-5.5, 32.5, 3.5], [4, 4.5, 0.5], "blade")         # shoulder blades
    m.cube("body", [1.5, 32.5, 3.5], [4, 4.5, 0.5], "blade")
    m.cube("body", [-0.5, 26, 1.5], [1, 6, 0.5], "bone")             # spine knuckles
    m.bone("neck", [0, 39.5, 0], "body")
    m.cube("neck", [-1, 39, -1.5], [2, 4, 2.5])
    # head: smooth, elongated, near-faceless; separate jaw that drops open
    m.bone("head", [0, 42.5, -0.5], "neck")
    m.cube("head", [-3, 44, -3.5], [6, 7, 5], "face")
    m.cube("head", [-2.5, 45, 1.5], [5, 5, 1])
    m.bone("jaw", [0, 44, 1], "head")
    m.cube("jaw", [-2.5, 42, -3.25], [5, 2, 4.25], "jaw")
    # arms: hung from the shoulder yoke; upper arm, forearm, hand; four jointed hooked fingers and a thumb
    for n, sx in ((0, -1), (1, 1)):
        def X(x0, w): return x0 if sx < 0 else -(x0 + w)
        m.bone(f"arm{n}", [8 * sx, 37.5, 0], "body")
        m.cube(f"arm{n}", [X(-10.5, 4), 34.5, -2], [4, 4, 4], "chest")       # shoulder cap
        m.cube(f"arm{n}", [X(-9.25, 2.5), 25, -1.25], [2.5, 10, 2.5])
        m.bone(f"forearm{n}", [8 * sx, 25, 0], f"arm{n}")
        m.cube(f"forearm{n}", [X(-9, 2), 12, -1], [2, 13.5, 2])
        m.bone(f"hand{n}", [8 * sx, 12, 0], f"forearm{n}")
        m.cube(f"hand{n}", [X(-9, 2), 9.5, -1.25], [2, 2.5, 2.5])
        for k, (z, ln) in enumerate(FINGERS):
            top = 9.5
            m.bone(f"finger{n}{k}", [8 * sx, top, z + 0.25], f"hand{n}", [0, 0, (k - 1.5) * 3 * -sx])
            m.cube(f"finger{n}{k}", [X(-8.25, 0.5), top - ln, z], [0.5, ln, 0.5], "finger")
            m.bone(f"tip{n}{k}", [8 * sx, top - ln, z + 0.25], f"finger{n}{k}", [-22, 0, 0])
            m.cube(f"tip{n}{k}", [X(-8.25, 0.5), top - ln - 3.5, z], [0.5, 3.5, 0.5], "nail")
        m.bone(f"thumb{n}", [7.25 * sx, 10, -1], f"hand{n}", [-15, 0, 12 * sx])
        m.cube(f"thumb{n}", [X(-7.5, 0.5), 6.5, -1.25], [0.5, 3.5, 0.5], "nail")

    # ---- erupted stone: real 3D shards, only while enraged (render controller part_visibility + scale animation)
    m.bone("stone_body", [0, 24, 0], "body")
    back = [  # (base, size, lean back, lean side, delay): a ridge of shards bursting out of the back
        ((0, 37.5, 3.5), (3, 8, 3), 38, 0, 0.0),
        ((-2.5, 35.5, 3.5), (3, 7, 2), 48, -20, 0.08),
        ((2.5, 36, 3.5), (2, 7, 3), 46, 22, 0.1),
        ((0, 33.5, 3.5), (2, 6, 2), 58, 3, 0.14),
        ((-4.5, 37.5, 3.5), (3, 5, 2), 32, -36, 0.18),
        ((5, 37, 3.5), (2, 5, 3), 34, 38, 0.2),
        ((-1.5, 31.5, 2.5), (2, 4, 2), 66, -12, 0.24),
        ((1.5, 30.5, 2.5), (2, 3, 2), 72, 14, 0.28),
        ((0, 39.5, 2), (2, 5, 2), 20, 0, 0.05),
        ((-4, 33.5, 3.5), (2, 4, 2), 62, -30, 0.3),
        ((4, 33, 3.5), (2, 4, 2), 58, 32, 0.32),
        ((0, 28, 2), (1, 3, 1), 78, 0, 0.36),
    ]
    for base, size, bk, sd, dl in back:
        rock(m, "stone_body", base, size, bk, sd, dl)
    rock(m, "stone_body", (-3, 34.5, -3.5), (2, 2, 2), -75, -10, 0.4)       # one breaking through the chest
    m.bone("stone_head", [0, 42.5, -0.5], "head")
    for base, size, bk, sd, dl in [((0, 51, 0.5), (2, 4, 2), 28, 0, 0.3),
                                    ((-2, 50.5, 0.5), (2, 3, 2), 16, -26, 0.34),
                                    ((2, 50.5, 1), (2, 3, 2), 32, 28, 0.36),
                                    ((0, 48, 2.5), (2, 3, 2), 70, 0, 0.32)]:
        rock(m, "stone_head", base, size, bk, sd, dl)
    for n, sx in ((0, -1), (1, 1)):
        m.bone(f"stone_arm{n}", [8 * sx, 37.5, 0], f"arm{n}")
        for base, size, bk, sd, dl in [((9 * sx, 38.5, 0.5), (3, 5, 2), 18, 26 * sx, 0.12),
                                        ((9.5 * sx, 37.5, 1.5), (2, 4, 2), 46, 38 * sx, 0.16)]:
            rock(m, f"stone_arm{n}", base, size, bk, sd, dl)
        m.bone(f"stone_fore{n}", [8 * sx, 25, 0], f"forearm{n}")
        rock(m, f"stone_fore{n}", (8 * sx, 24, 1), (2, 4, 2), 72, 0, 0.36)   # elbow spike
        rock(m, f"stone_fore{n}", (8.5 * sx, 19, 1), (1, 3, 1), 60, 25 * sx, 0.42)
        lx = 2 * sx
        m.bone(f"stone_leg{n}", [lx, 24, 0], f"leg{n}")
        rock(m, f"stone_leg{n}", (lx, 20, 1.5), (2, 3, 2), 62, 12 * sx, 0.5)
        m.bone(f"stone_shin{n}", [lx, 12, 0], f"shin{n}")
        rock(m, f"stone_shin{n}", (lx, 9, 1), (1, 2, 1), 66, 0, 0.58)
    return m

# ---- texel-aligned layout: every face gets whole texels, so the sub-unit fingers still get a clean pixel
def cpack(model, atlas_w):
    items = []
    for idx, (bone, c, kind) in enumerate(model.cubes):
        w, h, d = (math.ceil(v * CS) for v in c["size"])
        items.append((d + h, 2 * d + 2 * w, idx))
    items.sort(key=lambda t: (-t[0], -t[1]))
    x = y = shelf = 0
    for fh, fw, idx in items:
        if x + fw > atlas_w * CS:
            x, y, shelf = 0, y + shelf, 0
        model.cubes[idx][1]["_px"] = (x, y)
        x += fw
        shelf = max(shelf, fh)
    hgt = 16
    while hgt * CS < y + shelf: hgt *= 2
    return hgt

def cfaces(c):
    """(face, px_u, px_v, pw, ph, true width units, true height units)"""
    u, v = c["_px"]
    w, h, d = c["size"]
    W, H, D = (math.ceil(t * CS) for t in (w, h, d))
    return [("east", u, v + D, D, H, d, h), ("north", u + D, v + D, W, H, w, h),
            ("west", u + D + W, v + D, D, H, d, h), ("south", u + 2 * D + W, v + D, W, H, w, h),
            ("up", u + D, v, W, D, w, d), ("down", u + D + W, v, W, D, w, d)]

def cbuild_geo(model, tw, th, bounds):
    for bone, c, kind in model.cubes:
        uv = {}
        for face, u, v, pw, ph, fw, fh in cfaces(c):
            U, V = u / CS, v / CS
            if face == "up":
                uv[face] = {"uv": [U + fw, V + fh], "uv_size": [-fw, -fh]}
            elif face == "down":
                uv[face] = {"uv": [U + fw, V], "uv_size": [-fw, fh]}
            else:
                uv[face] = {"uv": [U, V], "uv_size": [fw, fh]}
        c["_uv_out"] = uv
    geo = build_geo_raw(model, tw, th, bounds)
    return geo

def build_geo_raw(model, tw, th, bounds):
    bones, by_name = [], {}
    for b in model.bones:
        nb = {k: v for k, v in b.items() if k != "cubes"}
        nb["cubes"] = []
        by_name[b["name"]] = nb
        bones.append(nb)
    for bone, c, kind in model.cubes:
        out = {k: v for k, v in c.items() if not k.startswith("_")}
        out["uv"] = c["_uv_out"]
        by_name[bone]["cubes"].append(out)
    for nb in bones:
        if not nb["cubes"]: del nb["cubes"]
    return {"format_version": "1.16.0", "minecraft:geometry": [{
        "description": {"identifier": "geometry." + model.ident, "texture_width": tw, "texture_height": th,
                        "visible_bounds_width": bounds[0], "visible_bounds_height": bounds[1],
                        "visible_bounds_offset": [0, bounds[2], 0]},
        "bones": bones}]}

# ---- vanilla tiles
VAN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "art", "vanilla")

def read_png(path):
    d = open(path, "rb").read(); p = 8; idat = b""; pal = trns = None
    while p < len(d):
        n = struct.unpack(">I", d[p:p + 4])[0]; t = d[p + 4:p + 8]; c = d[p + 8:p + 8 + n]; p += 12 + n
        if t == b"IHDR": w, h, bd, ct = struct.unpack(">IIBB", c[:10])
        elif t == b"PLTE": pal = [tuple(c[i:i + 3]) for i in range(0, len(c), 3)]
        elif t == b"tRNS": trns = c
        elif t == b"IDAT": idat += c
    raw = zlib.decompress(idat); bpp = {6: 4, 2: 3, 3: 1, 4: 2, 0: 1}[ct]
    st = (w * bpp * bd + 7) // 8 if bd < 8 else w * bpp
    sb = max(1, bpp * bd // 8)
    out, prev, i = [], bytearray(st), 0
    for y in range(h):
        f = raw[i]; i += 1; line = bytearray(raw[i:i + st]); i += st
        for x in range(st):
            a = line[x - sb] if x >= sb else 0; b = prev[x]; cc = prev[x - sb] if x >= sb else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                pp = a + b - cc; pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - cc)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else cc)) & 255
        prev = line
        for x in range(w):
            if bd < 8:
                bit = x * bd; v = (line[bit // 8] >> (8 - bd - bit % 8)) & ((1 << bd) - 1)
                px = [v if ct == 3 else v * 255 // ((1 << bd) - 1)]
            else:
                px = line[x * bpp:(x + 1) * bpp]
            if ct == 3: out.append(pal[px[0]])
            elif ct in (2, 6): out.append(tuple(px[:3]))
            else: out.append((px[0],) * 3)
    return w, h, out

TILES = {}
def tile(name, x, y):
    if name not in TILES:
        TILES[name] = read_png(os.path.join(VAN, name + ".png"))
    w, h, px = TILES[name]
    return px[(y % h) * w + (x % w)]

def remap(col, src, dst):
    """Swap a vanilla tile's tone for the matching tone of another ramp (keeps vanilla's pixel pattern)."""
    lum = sum(col) / 3
    k = min(range(len(src)), key=lambda i: abs(src[i] - lum))
    return dst[k]

STONE_L = [143, 127, 116, 104]                                            # vanilla stone ramp
SKIN_GREY = [(196, 195, 190), (178, 177, 172), (164, 163, 159), (148, 147, 144)]  # stone ramp lifted pale
PLATE = [(128, 127, 128), (104, 103, 104), (88, 87, 89), (70, 69, 72)]     # erupted plates (cobble ramp, darker)
COB_L = [181, 166, 136, 110, 97, 82]
CRACK, CRACK_DEEP, LIP = (52, 49, 54), (30, 27, 31), (247, 247, 242)
CC_GUM, CC_TOOTH = (58, 26, 30), (222, 216, 196)

def cc_faces(enraged):
    """Paints one face: returns a ph x pw grid of colours."""
    def paint_face(kind, face, c, u, v, pw, ph, ci):
        rnd = random.Random(ci * 31 + "neswud".index(face[0]) * 7 + (99 if enraged else 0))
        g = [[None] * pw for _ in range(ph)]
        pos = lambda i, j: texel_pos(c, face, (i + 0.5) / pw, (j + 0.5) / ph)
        if kind in ("rock", "rock_tip"):
            for j in range(ph):
                for i in range(pw):
                    X, Y = u + i, v + j
                    col = tile("cobblestone" if kind == "rock" else "deepslate", X, Y)
                    if kind == "rock": col = mul(col, 0.82)
                    if face == "up": col = mul(col, 1.12)
                    if j == ph - 1 and face not in ("up", "down"): col = mul(col, 0.8)
                    if i == pw - 1 and pw > 1 and face not in ("up", "down"): col = mul(col, 0.88)
                    g[j][i] = col
            return g
        if kind == "nail":
            for j in range(ph):
                for i in range(pw):
                    g[j][i] = (58, 55, 58) if j > ph * 0.5 else (96, 93, 94)
            return g
        cell = {}
        for j in range(ph):
            for i in range(pw):
                X, Y = u + i, v + j
                x, y, z = pos(i, j)
                col = tile("calcite", X, Y)
                # grey stone showing through in broad mottles
                if fbm(x * 0.18, y * 0.18, z * 0.18, 7) > 0.56:
                    col = remap(tile("stone", X + 5, Y + 3), STONE_L, SKIN_GREY)
                if y < 3: col = mul(col, 0.86)                      # grime on the feet
                if kind == "waist" and face != "up": col = mul(col, 0.93)
                if kind == "finger": col = mul(col, 0.95)
                if kind == "bone": col = tile("calcite", X + 3, Y)
                if enraged:
                    # plates of darker stone breaking through the skin, cobblestone-cut
                    g1, g2, ch, _ = worley(x * 0.24, y * 0.24, z * 0.24, 33)
                    if ch < 0.38 and not (kind == "face" and face == "north"):
                        cell[(i, j)] = ch
                        col = remap(tile("cobblestone", X, Y), COB_L, PLATE[:1] + PLATE + PLATE[3:])
                g[j][i] = col
        # plate rims: outline where a plate meets skin, light top-left / dark bottom-right like cobblestone
        if enraged:
            for (i, j), ch in cell.items():
                up = cell.get((i, j - 1)); lf = cell.get((i - 1, j))
                dn = cell.get((i, j + 1)); rt = cell.get((i + 1, j))
                if dn != ch or rt != ch: g[j][i] = PLATE[3] if (dn is None or rt is None) else CRACK
                elif up != ch or lf != ch: g[j][i] = mul(PLATE[0], 1.15)
        # cracks: pixel walks with a pale lip on their upper-left side (vanilla cracked stone bricks)
        area = pw * ph
        n_cracks = int(area / (30 if enraged else 70) + rnd.random())
        if kind in ("finger", "bone") or pw < 2 or ph < 2: n_cracks = 0
        for _ in range(n_cracks):
            i, j = rnd.randrange(pw), rnd.randrange(ph)
            di = rnd.choice((-1, 1))
            steps = rnd.randint(3, 6 if not enraged else 9)
            for s_ in range(steps):
                if not (0 <= i < pw and 0 <= j < ph): break
                g[j][i] = CRACK_DEEP if enraged and s_ % 3 == 1 else CRACK
                if j - 1 >= 0 and g[j - 1][i] not in (CRACK, CRACK_DEEP): g[j - 1][i] = LIP if not enraged or (i, j - 1) not in cell else mul(PLATE[0], 1.2)
                r = rnd.random()
                if r < 0.3: j += 1
                elif r < 0.8: i += di; j += 1
                else: i += di
                if rnd.random() < 0.15: di = -di
        # faces
        if kind == "face" and face == "north":
            cx = pw // 2
            ey = 3
            for ex in (cx - 2, cx + 1):
                g[ey - 1][ex] = mul(g[ey - 1][ex], 0.78)            # brow shadow
                g[ey][ex] = (12, 10, 12)                             # tiny black eyes
                g[ey + 1][ex] = mul(g[ey + 1][ex], 0.88)
            g[ph - 1] = [mul(col, 0.8) for col in g[ph - 1]]          # under the cheekbones
        if (kind == "face" and face == "down") or (kind == "jaw" and face == "up"):
            for j in range(ph):
                for i in range(pw):
                    edge = min(i, j, pw - 1 - i, ph - 1 - j)
                    g[j][i] = (CC_TOOTH if (i + j) % 2 == 0 else mul(CC_TOOTH, 0.8)) if edge == 0 else mul(CC_GUM, 0.8 if edge > 1 else 1)
        if kind == "jaw" and face == "north":
            g[0] = [mul(col, 0.6) for col in g[0]]
        # vanilla edge shading: a darker bottom row and right column on side faces, a lit top row
        if face not in ("up", "down") and kind not in ("finger",):
            if ph > 2: g[ph - 1] = [mul(col, 0.88) for col in g[ph - 1]]
            if ph > 3: g[0] = [mul(col, 1.05) if col not in (CRACK, CRACK_DEEP) else col for col in g[0]]
        if face == "down": g = [[mul(col, 0.9) for col in row] for row in g]
        return g
    return paint_face

def cpaint(model, tw, th, painter):
    W, H = tw * CS, th * CS
    px = [(0, 0, 0, 0)] * (W * H)
    for ci, (bone, c, kind) in enumerate(model.cubes):
        for face, u, v, pw, ph, fw, fh in cfaces(c):
            g = painter(kind, face, c, u, v, pw, ph, ci)
            for j in range(ph):
                for i in range(pw):
                    X, Y = u + i, v + j
                    if 0 <= X < W and 0 <= Y < H:
                        col = g[j][i]
                        px[Y * W + X] = (clamp(col[0]), clamp(col[1]), clamp(col[2]), 255)
    return W, H, px

# ---------------------------------------------------------------- CRITTER
def critter():
    m = Model("vc_critter")
    m.bone("body", [0, 6, 0])
    m.cube("body", [-2, 5, -3.5], [4, 3, 4], "chest")
    m.cube("body", [-1.5, 5.25, 0.5], [3, 2.5, 3.5])
    m.cube("body", [-0.5, 7.5, -3.25], [1, 1, 7], "bone")
    m.bone("head", [0, 7, -3.5], "body")
    m.cube("head", [-1.75, 6, -7], [3.5, 3, 3.5], "face")
    m.bone("jaw", [0, 6, -4], "head")
    m.cube("jaw", [-1.5, 5, -6.75], [3, 1, 3], "jaw")
    # four spindly limbs, upper part splayed out and up, lower part bent down to the ground
    # hip{n} only yaws the limb outward/forward so leg and shin bend in one plane
    legs = [(0, -1, -2.25, -40), (1, 1, -2.25, 40), (2, -1, 2.25, 40), (3, 1, 2.25, -40)]
    for n, sx, z, yaw in legs:
        px = 1.75 * sx
        m.bone(f"hip{n}", [px, 6.5, z], "body", [0, yaw, 0])
        m.bone(f"leg{n}", [px, 6.5, z], f"hip{n}", [0, 0, -40 * sx])
        o = [px - 6, 6, z - 0.5] if sx < 0 else [px, 6, z - 0.5]
        m.cube(f"leg{n}", o, [6, 1, 1])
        ex = px - 6 if sx < 0 else px + 6
        m.bone(f"shin{n}", [ex, 6.5, z], f"leg{n}", [0, 0, 120 * sx])
        o = [ex - 10.5, 6.125, z - 0.375] if sx < 0 else [ex, 6.125, z - 0.375]
        m.cube(f"shin{n}", o, [10.5, 0.75, 0.75])
    return m

GUM, TOOTH = (46, 22, 24), (214, 206, 186)
CR_HI, CR_LO = (242, 240, 235), (214, 212, 206)

def cr_shader(kind, face, p, a, b, i, j, pw, ph, c):
    x, y, z = p
    n = fbm(x * 0.6, y * 0.6, z * 0.6, 51)
    col = mix(CR_LO, CR_HI, n)
    col = mix(col, (200, 204, 212), 0.18 * fbm(x * 2, y * 2, z * 2, 9))   # cold bluish shade
    r = abs(fbm(x * 0.45, y * 0.45, z * 0.45, 61, 2) - 0.5)
    if r < 0.016: col = mix(col, (128, 126, 124), 0.85)
    elif r < 0.03: col = mul(col, 0.93)
    if kind == "bone": col = mix(col, (236, 230, 214), 0.4)
    if kind == "chest" and face in ("east", "west", "down") and int(z * S) % 3 == 0: col = mul(col, 0.88)
    if kind == "face" and face == "north":
        col = eye_sockets(i, j, pw, ph, col, 0.45, (10, 10, 12))
    if kind == "face" and face == "down": return mouth_inside(i, j, pw, ph, GUM, TOOTH)
    if kind == "jaw" and face == "up": return mouth_inside(i, j, pw, ph, GUM, TOOTH)
    if kind == "jaw" and face == "north" and j == 0: col = mul(col, 0.6)
    return col

def write_rocks(cc):
    """Render controller (rocks only show while enraged) and the eruption animation: every rock bone grows
    out of the skin from its base, staggered from the spine outwards, overshoots, then settles."""
    groups = [b["name"] for b in cc.bones if b["name"].startswith("stone_")]
    vis = [{"*": True}] + [{g: "query.property('vc:hostile')"} for g in groups] + \
          [{r: "query.property('vc:hostile')"} for r, _ in ROCKS]
    rc = {"format_version": "1.8.0", "render_controllers": {"controller.render.vc_cave_critter": {
        "arrays": {"textures": {"Array.skin": ["Texture.default", "Texture.enraged"]}},
        "geometry": "Geometry.default",
        "materials": [{"*": "Material.default"}],
        "textures": ["Array.skin[query.property('vc:hostile') ? 1 : 0]"],
        "part_visibility": vis,
        "overlay_color": {"r": 0.15, "g": 0.15, "b": 0.18, "a": "query.property('vc:hardened') ? 0.45 : 0.0"}}}}
    json.dump(rc, open(os.path.join(RP, "render_controllers", "vc_cave_critter.render_controllers.json"), "w"), indent=2)
    bones = {}
    for r, d in ROCKS:
        t = "(v.rage_t - %.2f)" % d
        grow = "math.clamp(%s * 4, 0, 1) + math.clamp(1 - math.abs(%s - 0.35) * 5, 0, 1) * 0.3" % (t, t)
        # once grown: a slow grinding shiver, bigger while hardened
        e = "(%s) * (q.property('vc:hardened') ? 1.25 : 1) + math.sin(q.life_time * 300 + %d) * 0.03" % (grow, int(d * 900))
        bones[r] = {"scale": [e, e, e]}
    anim = {"format_version": "1.8.0", "animations": {"animation.vc_cave_critter.rocks": {"loop": True, "bones": bones}}}
    json.dump(anim, open(os.path.join(RP, "animations", "vc_cave_critter_rocks.animation.json"), "w"), indent=2)

# ---------------------------------------------------------------- main
def main():
    out_geo = os.path.join(RP, "models", "entity")
    out_tex = os.path.join(RP, "textures", "entity")
    cc = cave_critter()
    th = cpack(cc, 128)
    json.dump(cbuild_geo(cc, 128, th, (4, 4, 1.75)), open(os.path.join(out_geo, "vc_cave_critter.geo.json"), "w"), indent=2)
    for name, enr in (("vc_cave_critter", False), ("vc_cave_critter_enraged", True)):
        W, H, px = cpaint(cc, 128, th, cc_faces(enr))
        write_png(os.path.join(out_tex, name + ".png"), W, H, px)
    write_rocks(cc)
    cr = critter()
    th2 = pack(cr, 32)
    json.dump(build_geo(cr, 32, th2, (3, 1.5, 0.5)), open(os.path.join(out_geo, "vc_critter.geo.json"), "w"), indent=2)
    W, H, px = paint(cr, 32, th2, cr_shader)
    write_png(os.path.join(out_tex, "vc_critter.png"), W, H, px)
    print("cave critter atlas 64x%d units, critter atlas 32x%d units" % (th, th2))

if __name__ == "__main__":
    main()
