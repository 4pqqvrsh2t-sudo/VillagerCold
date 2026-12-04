#!/usr/bin/env python3
"""Generates the Cave Critter and Critter models and skins.

Run from the repo root:  python3 tools/gen_critters.py
Writes geometry (format 1.16.0, per-face UV) and PNG skins into VillagerCold_RP.
Skins are 2x resolution (2 px per model unit). Pure Python, no Pillow needed.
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
FINGERS = [(-1.25, 4.5), (-0.5, 5.0), (0.25, 5.0), (1.0, 4.0)]  # (z, length of the first joint)

def cave_critter():
    m = Model("vc_cave_critter")
    m.bone("root", [0, 0, 0])
    # legs: long, thin, knee joint
    for n, sx in ((0, -1), (1, 1)):
        lx = 1.75 * sx
        m.bone(f"leg{n}", [lx, 24, 0], "root")
        m.cube(f"leg{n}", [lx - 1.25, 12, -1.25], [2.5, 12.5, 2.5])
        m.bone(f"shin{n}", [lx, 12, 0], f"leg{n}")
        m.cube(f"shin{n}", [lx - 1, 1, -1], [2, 11.5, 2])
        m.cube(f"shin{n}", [lx - 1.25, 0, -3.5], [2.5, 1, 4.5], "foot")
    # torso: pelvis, starved waist, a broad heavy ribcage wider than everything below it
    m.bone("body", [0, 24, 0], "root")
    m.cube("body", [-3, 23, -1.5], [6, 3.5, 3])
    m.cube("body", [-2.25, 26.5, -1.25], [4.5, 3, 2.5], "waist")
    m.cube("body", [-4.75, 29.5, -2.25], [9.5, 9, 4.5], "chest")
    m.cube("body", [-3.5, 34, 2.25], [7, 4, 1])
    m.cube("body", [-0.5, 26.5, 1.25], [1, 3, 0.75], "bone")
    m.bone("neck", [0, 38.5, 0], "body")
    m.cube("neck", [-1, 38, -1.5], [2, 4, 2])
    # head: smooth, elongated, near-faceless; separate jaw that drops open
    m.bone("head", [0, 41.5, -0.5], "neck")
    m.cube("head", [-2.75, 43, -3.5], [5.5, 6.5, 5.25], "face")
    m.cube("head", [-2.25, 44, 1.75], [4.5, 5, 1.5])
    m.bone("jaw", [0, 43, 1.25], "head")
    m.cube("jaw", [-2.5, 41, -3.25], [5, 2, 4.5], "jaw")
    # arms: shoulder, upper arm, forearm, hand; four jointed hooked fingers and a thumb
    for n, sx in ((0, -1), (1, 1)):
        def X(x0, w): return x0 if sx < 0 else -(x0 + w)
        m.bone(f"arm{n}", [5.75 * sx, 37.5, 0], "body")
        m.cube(f"arm{n}", [X(-7.25, 3), 35.25, -1.5], [3, 3, 3])
        m.cube(f"arm{n}", [X(-6.75, 2.5), 25, -1.25], [2.5, 11, 2.5])
        m.bone(f"forearm{n}", [5.5 * sx, 25, 0], f"arm{n}")
        m.cube(f"forearm{n}", [X(-6.5, 2), 12, -1], [2, 13.5, 2])
        m.bone(f"hand{n}", [5.5 * sx, 12, 0], f"forearm{n}")
        m.cube(f"hand{n}", [X(-6.5, 2), 9.5, -1.25], [2, 2.5, 2.5])
        for k, (z, ln) in enumerate(FINGERS):
            top = 9.5
            m.bone(f"finger{n}{k}", [5.5 * sx, top, z + 0.25], f"hand{n}", [0, 0, (k - 1.5) * 3 * -sx])
            m.cube(f"finger{n}{k}", [X(-5.75, 0.5), top - ln, z], [0.5, ln, 0.5], "finger")
            m.bone(f"tip{n}{k}", [5.5 * sx, top - ln, z + 0.25], f"finger{n}{k}", [-22, 0, 0])
            m.cube(f"tip{n}{k}", [X(-5.75, 0.5), top - ln - 3.5, z], [0.5, 3.5, 0.5], "nail")
        m.bone(f"thumb{n}", [4.75 * sx, 10, -1], f"hand{n}", [-15, 0, 12 * sx])
        m.cube(f"thumb{n}", [X(-5, 0.5), 6.5, -1.25], [0.5, 3.5, 0.5], "nail")
    # erupted stone: only visible while enraged (render controller part_visibility)
    m.bone("stone_body", [0, 24, 0], "body")
    for o, sz, r in [([-3.5, 32, 2], [2, 2.5, 1.5], [10, 0, 12]), ([1, 35, 3], [2.5, 2, 1.25], [-8, 6, -10]),
                     ([1.75, 30.5, 2], [1.5, 1.5, 1], [0, 15, 20]), ([-3, 29.75, 2], [1.5, 1.5, 1], [15, 0, -15]),
                     ([1.25, 34, -3], [2, 2, 1.25], [-12, 0, 8]), ([-3.5, 31, -2.75], [1.5, 1.5, 1], [10, 10, 0]),
                     ([-5.5, 38, -1.25], [2, 1.75, 2.5], [0, 0, 22]), ([3.5, 38, -1], [2, 1.75, 2], [0, 0, -18]),
                     ([2.25, 24, -1.25], [1.25, 1.5, 1.5], [0, 0, 15]), ([-1, 35.5, 3], [1.75, 2.25, 1], [10, 0, 0]),
                     ([4.25, 32, -0.75], [1, 2, 1.5], [0, 0, -12])]:
        m.cube("stone_body", o, sz, "stone", r)
    m.bone("stone_head", [0, 41.5, -0.5], "head")
    for o, sz, r in [([-2.25, 49, -2], [2, 1.5, 2], [10, 0, 15]), ([0.5, 49.25, -0.5], [1.5, 1.5, 1.5], [-10, 20, -10]),
                     ([2, 45.5, -1.5], [1.25, 2, 2], [0, 0, -18]), ([-3.25, 46.5, -1], [1, 2, 1.5], [0, 0, 20]),
                     ([-1, 45.5, 3], [2, 2, 1.25], [-15, 0, 0]), ([-3, 43.5, -3], [0.75, 1, 1], None),
                     ([0.75, 48, -3.75], [1, 1, 0.75], [20, 0, 0])]:
        m.cube("stone_head", o, sz, "stone", r)
    for n, sx in ((0, -1), (1, 1)):
        def X(x0, w): return x0 if sx < 0 else -(x0 + w)
        m.bone(f"stone_arm{n}", [5.75 * sx, 37.5, 0], f"arm{n}")
        m.cube(f"stone_arm{n}", [X(-7.25, 1), 31, -1.25], [1, 2.5, 1.5], "stone", [0, 0, 18 * sx])
        m.cube(f"stone_arm{n}", [X(-6.25, 1.5), 27, 0.75], [1.5, 1.5, 1.25], "stone", [15, 0, 0])
        m.cube(f"stone_arm{n}", [X(-7.75, 1.5), 37.5, -1.25], [1.5, 1.5, 2], "stone", [0, 0, 25 * sx])
        m.bone(f"stone_fore{n}", [5.5 * sx, 25, 0], f"forearm{n}")
        m.cube(f"stone_fore{n}", [X(-7, 1), 19, -1.25], [1, 2, 1.25], "stone", [0, 0, 15 * sx])
        m.cube(f"stone_fore{n}", [X(-5.75, 1), 15, 0.5], [1, 1.5, 1], "stone", [-15, 0, 0])
        m.cube(f"stone_fore{n}", [X(-6.25, 1.5), 23.5, 0.5], [1.5, 1.5, 1], "stone", [20, 0, 0])
        lx = 1.75 * sx
        m.bone(f"stone_leg{n}", [lx, 24, 0], f"leg{n}")
        m.cube(f"stone_leg{n}", [X(-3.5, 1), 17, -1.5], [1, 2, 1.5], "stone", [0, 0, 15 * sx])
        m.cube(f"stone_leg{n}", [X(-2.5, 1.25), 20, 0.75], [1.25, 1.5, 1], "stone", [12, 0, 0])
        m.bone(f"stone_shin{n}", [lx, 12, 0], f"shin{n}")
        m.cube(f"stone_shin{n}", [X(-3, 1.5), 10.5, -1.75], [1.5, 1.5, 1], "stone", [-15, 0, 0])
        m.cube(f"stone_shin{n}", [X(-3.25, 1), 5, 0.5], [1, 1.5, 1], "stone", [10, 0, 0])
    return m

# pale stone: calcite white over grey stone, with flecks; cracks are near-black with a lit lip so they never blend in
CC_CALCITE, CC_STONE = (230, 228, 222), (160, 158, 154)
CC_CRACK = (24, 21, 23)
STONE_HI, STONE_LO = (140, 137, 132), (88, 86, 84)
PLATE_HI, PLATE_LO = (150, 147, 141), (104, 102, 99)
GUM, TOOTH = (46, 22, 24), (214, 206, 186)

def cc_shader(enraged):
    def sh(kind, face, p, a, b, i, j, pw, ph, c):
        x, y, z = p
        if kind == "stone":
            n = fbm(x * 1.6, y * 1.6, z * 1.6, 91)
            col = mix(STONE_LO, STONE_HI, n)
            if h3(int(x * 4), int(y * 4), int(z * 4), 5) > 0.86: col = mul(col, 0.78)
            if b < 0.25 and face not in ("up", "down"): col = mul(col, 1.12)
            return col
        if kind == "nail":
            return mix((70, 66, 62), (120, 116, 110), b < 0.5 and 0.7 or 0.2)
        # stone body: broad calcite/stone mottling, faint strata, fine flecks
        n = fbm(x * 0.32, y * 0.32, z * 0.32, 7)
        col = mix(CC_STONE, CC_CALCITE, min(1, max(0, (n - 0.3) * 2.2)))
        col = mul(col, 0.96 + 0.06 * math.sin(y * 2.3 + fbm(x * 0.5, y * 0.2, z * 0.5, 4) * 6))   # strata
        f = h3(int(x * S * 1.0 + 999), int(y * S), int(z * S + 999), 13)
        if f > 0.93: col = mul(col, 0.85)          # dark grains
        elif f < 0.06: col = mul(col, 1.07)        # sparkle
        col = mul(col, 0.97 + 0.06 * h3(int(x * S), int(y * S), int(z * S), 2))
        if y < 2.5: col = mix(col, (118, 110, 98), (2.5 - y) / 2.5 * 0.4)          # cave grime on feet
        if kind == "finger": col = mix(col, (196, 192, 184), 0.25)
        if kind == "bone": col = mix(col, (232, 228, 218), 0.4)
        if kind == "waist": col = mul(col, 0.94)
        if kind == "chest" and face in ("north", "east", "west") and not enraged and y < 37 and int(y * S) % 3 == 0:
            col = mul(col, 0.88)                    # ribs under the stone
        if enraged:
            # darker stone plates erupt through: raised, lit from above, outlined
            g1, g2, ch, vec = worley(x * 0.3, y * 0.3, z * 0.3, 33)
            if ch < 0.55:
                plate = mix(PLATE_LO, PLATE_HI, fbm(x * 1.2, y * 1.2, z * 1.2, 44))
                col = mix(plate, col, 0.12 * min(1.0, g1 / 0.8))
                lit = max(-1, min(1, (vec[1] * 0.9 - vec[2] * 0.3) * 1.6))
                col = mul(col, 1.0 + 0.3 * lit)
                if g2 - g1 < 0.11: col = mul(col, 0.8)   # plate rim shadow (cracks stay darker)
        # cracks: cell borders behind a mask, a black core and a pale lip beside it
        f1, f2, _, _ = worley(x * 0.22, y * 0.22, z * 0.22, 21)
        edge = f2 - f1
        mask = fbm(x * 0.2, y * 0.2, z * 0.2, 77)
        cut = 0.04 if not enraged else 0.065
        if mask > (0.52 if not enraged else 0.38):
            if edge < cut: col = CC_CRACK
            elif edge < cut * 1.9: col = mix(mul(col, 1.15), (240, 238, 232), 0.25)
        if enraged:
            g1, g2, ch, _ = worley(x * 0.3, y * 0.3, z * 0.3, 33)
            if ch < 0.55 and g2 - g1 < 0.045: col = CC_CRACK
        if kind == "face" and face == "north":
            col = eye_sockets(i, j, pw, ph, col, 0.42, (10, 8, 10))
        if kind == "face" and face == "down":
            return mouth_inside(i, j, pw, ph, GUM, TOOTH)
        if kind == "jaw" and face == "up":
            return mouth_inside(i, j, pw, ph, GUM, TOOTH)
        if kind == "jaw" and face == "north" and j == 0:
            col = mul(col, 0.5)
        return col
    return sh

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

# ---------------------------------------------------------------- main
def main():
    out_geo = os.path.join(RP, "models", "entity")
    out_tex = os.path.join(RP, "textures", "entity")
    cc = cave_critter()
    th = pack(cc, 64)
    json.dump(build_geo(cc, 64, th, (3, 4, 1.75)), open(os.path.join(out_geo, "vc_cave_critter.geo.json"), "w"), indent=2)
    for name, enr in (("vc_cave_critter", False), ("vc_cave_critter_enraged", True)):
        W, H, px = paint(cc, 64, th, cc_shader(enr))
        write_png(os.path.join(out_tex, name + ".png"), W, H, px)
    cr = critter()
    th2 = pack(cr, 32)
    json.dump(build_geo(cr, 32, th2, (3, 1.5, 0.5)), open(os.path.join(out_geo, "vc_critter.geo.json"), "w"), indent=2)
    W, H, px = paint(cr, 32, th2, cr_shader)
    write_png(os.path.join(out_tex, "vc_critter.png"), W, H, px)
    print("cave critter atlas 64x%d units, critter atlas 32x%d units" % (th, th2))

if __name__ == "__main__":
    main()
