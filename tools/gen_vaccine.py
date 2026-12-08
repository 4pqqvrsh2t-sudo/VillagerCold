#!/usr/bin/env python3
"""Generates the vaccine kit: Culture Incubator (a bottle on an iron ring and legs), Raw Vaccine / Live Culture syringes,
the three vials (glass, iron-sealed, copper-sealed) with their filled forms, the Large Egg item, the Cave Critter Egg block, recipes.

Run from the repo root:  python3 tools/gen_vaccine.py
Writes into both packs and updates terrain_texture.json, item_texture.json, blocks.json and en_US.lang.
Syringe icons are recolours of the existing serum syringe (same shape, new fluid). Pure Python, no Pillow.
"""
import json, os, struct, zlib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BP = os.path.join(ROOT, "VillagerCold_BP")
RP = os.path.join(ROOT, "VillagerCold_RP")

# ---------------------------------------------------------------- png io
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
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)

def read_png(path):
    d = open(path, "rb").read()
    i, idat, plte, trns = 8, b"", b"", b""
    while i < len(d):
        n = struct.unpack(">I", d[i:i + 4])[0]
        t, c = d[i + 4:i + 8], d[i + 8:i + 8 + n]
        if t == b"IHDR":
            w, h, bd, ct = struct.unpack(">IIBB", c[:10])
        if t == b"IDAT":
            idat += c
        if t == b"PLTE":
            plte = c
        if t == b"tRNS":
            trns = c
        i += 12 + n
    raw, bpp = zlib.decompress(idat), {6: 4, 2: 3, 4: 2, 0: 1, 3: 1}[ct]
    bits = bd if ct in (0, 3) else 8
    st, prev, o, px = (w * bits + 7) // 8 if ct in (0, 3) else w * bpp, None, 0, []
    fb = 1 if ct in (0, 3) else bpp  # filter byte distance
    prev = bytearray(st)
    for _ in range(h):
        f, line = raw[o], bytearray(raw[o + 1:o + 1 + st])
        o += 1 + st
        for x in range(st):
            a = line[x - fb] if x >= fb else 0
            b = prev[x]
            c2 = prev[x - fb] if x >= fb else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                pa, pb, pc = abs(b - c2), abs(a - c2), abs(a + b - 2 * c2)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c2)) & 255
        prev = line
        for x in range(w):
            if ct in (0, 3) and bits < 8:
                per = 8 // bits
                v = (line[x // per] >> (8 - bits * (x % per + 1))) & ((1 << bits) - 1)
                q = (v if ct == 3 else v * 255 // ((1 << bits) - 1),)
            else:
                q = tuple(line[x * bpp:x * bpp + bpp])
            if ct == 3:
                k = q[0]
                px.append(tuple(plte[k * 3:k * 3 + 3]) + ((trns[k] if k < len(trns) else 255),))
            elif ct == 4: px.append((q[0], q[0], q[0], q[1]))
            elif ct == 0: px.append((q[0], q[0], q[0], 255))
            else: px.append(q if bpp == 4 else q + (255,))
    return w, h, px

def clamp(v): return max(0, min(255, int(round(v))))

# ---------------------------------------------------------------- item icons
def syringe_icon(fluid):
    """The serum syringe's shape, its blue fluid recoloured."""
    _, _, px = read_png(os.path.join(ROOT, "tools/serum_syringe_base.png"))
    out = []
    for r, g, b, a in px:
        if a and b > r + 40 and b > g:  # the fluid
            k = (b / 255.0) * 1.05
            out.append((clamp(fluid[0] * k), clamp(fluid[1] * k), clamp(fluid[2] * k), a))
        else:
            out.append((r, g, b, a))
    return out

OUT, GLASS, GLASS_HI = (44, 34, 38, 255), (205, 225, 232, 255), (240, 250, 252, 255)
CAPS = {  # cap, band (None = no band), speck
    "glass": ((150, 110, 70), None, None),
    "iron": ((150, 152, 158), (112, 114, 120), None),
    "copper": ((200, 114, 72), (170, 92, 58), (84, 176, 144)),
}

def vial_icon(kind, fluid):
    """A stoppered glass vial; fluid=None is empty. The metal vials have a capped, banded neck."""
    cap, band, speck = CAPS[kind]
    px = [(0, 0, 0, 0)] * 256
    def put(x, y, c): px[y * 16 + x] = c
    for y in range(2, 5):
        for x in range(6, 10): put(x, y, cap + (255,))
    if speck: put(7, 3, speck + (255,))
    for x in range(5, 11): put(x, 5, band + (255,) if band else OUT)
    for y in range(6, 14):
        for x in range(4, 12):
            edge = x in (4, 11) or y == 13
            put(x, y, OUT if edge else GLASS)
    for y in range(6, 13): put(5, y, GLASS_HI)
    for x in range(5, 11): put(x, 6, GLASS_HI)
    if fluid:
        for y in range(8, 13):
            for x in range(5, 11):
                shade = 1.15 if x == 5 else 0.82 if x >= 9 else 1.0
                top = 1.2 if y == 8 else 1.0
                put(x, y, (clamp(fluid[0] * shade * top), clamp(fluid[1] * shade * top), clamp(fluid[2] * shade * top), 255))
    return px


def bottle_icon(fluid, flask=False):
    """A clear bottle holding a sickly liquid (the distilled culture), or a round-bellied flask (the thrown contagion)."""
    px = [(0, 0, 0, 0)] * 256
    def put(x, y, c): px[y * 16 + x] = c
    cork = (150, 110, 70, 255)
    for y in range(1, 3):
        for x in range(6, 10): put(x, y, cork)
    for y in range(3, 6 if flask else 7):  # neck
        for x in (6, 9): put(x, y, OUT)
        for x in (7, 8): put(x, y, GLASS)
    if flask:
        rows = {6: (5, 10), 7: (4, 11), 8: (3, 12), 9: (3, 12), 10: (3, 12), 11: (3, 12), 12: (4, 11), 13: (5, 10)}
    else:
        rows = {7: (4, 11), 8: (4, 11), 9: (4, 11), 10: (4, 11), 11: (4, 11), 12: (4, 11), 13: (4, 11)}
    for y, (a, b) in rows.items():
        for x in range(a, b + 1):
            put(x, y, OUT if x in (a, b) or y == 13 else GLASS)
    for y, (a, b) in rows.items():
        if y > 7 and y < 13:
            put(a + 1, y, GLASS_HI)
            top = 9 if not flask else 8
            if y >= top:
                for x in range(a + 1, b):
                    shade = 1.15 if x == a + 1 else 0.8 if x >= b - 1 else 1.0
                    lift = 1.2 if y == top else 1.0
                    put(x, y, (clamp(fluid[0] * shade * lift), clamp(fluid[1] * shade * lift), clamp(fluid[2] * shade * lift), 255))
    if flask:  # a few bubbles so it reads as dangerous
        put(6, 10, (210, 235, 150, 255)); put(9, 11, (210, 235, 150, 255))
    return px

def food_item_json(ident, stack):
    j = item_json(ident, stack)
    c = j["minecraft:item"]["components"]
    c["minecraft:use_modifiers"] = {"use_duration": 1.6, "movement_modifier": 0.35}
    c["minecraft:use_animation"] = "drink"
    c["minecraft:food"] = {"nutrition": 0, "saturation_modifier": 0.1, "can_always_eat": True, "using_converts_to": "minecraft:glass_bottle"}
    return j

HEN_EGG = {"o": (116, 107, 81), "O": (85, 78, 59), "h": (240, 230, 198), "b": (223, 206, 155), "s": (179, 165, 125), "S": (142, 130, 91)}  # the vanilla egg's colours
def large_egg_icon():
    """The vanilla egg drawn bigger: outline light on the upper left, dark on the lower right; a highlight up-left, shade down-right."""
    import math
    cx, cy, rx, ry = 7.5, 8.0, 6.3, 7.4
    inside = set()
    for y in range(16):
        for x in range(16):
            dx, dy = (x + 0.5 - (cx + 0.5)) / rx, (y + 0.5 - (cy + 0.5)) / ry
            if dy < 0: dx *= 1.0 + 0.28 * -dy  # narrower at the top
            if dx * dx + dy * dy <= 1.0: inside.add((x, y))
    px = [(0, 0, 0, 0)] * 256
    for x, y in inside:
        edge = any((x + a, y + b) not in inside for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        nx, ny = (x - cx) / rx, (y - cy) / ry
        if edge:
            k = "o" if nx + ny < 0.25 else "O"
        else:
            l = -0.7 * nx - 0.7 * ny  # light from the upper left
            k = "h" if l > 0.62 else "b" if l > -0.25 else "s" if l > -0.62 else "S"
        px[y * 16 + x] = HEN_EGG[k] + (255,)
    return px

# ---------------------------------------------------------------- the incubator
# A tile atlas (16x16 tiles, 4 per row) in the vanilla block style: real textured pixels with hard tones, no flat colour.
# Each face samples the top-left of its tile at 1 texel per model pixel. Some tiles are see-through (the block renders with blend).
VAN = os.path.join(ROOT, "tools/art/vanilla")
def vtile(name): return list(read_png(os.path.join(VAN, name + ".png"))[2])
def hz(x, y, seed):
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0
def tint(t, k, a=None): return [(clamp(c[0] * k), clamp(c[1] * k), clamp(c[2] * k), c[3] if a is None else a) for c in t]

def tile_glass():
    g = vtile("glass")  # vanilla's frame and glint; the inside gets a faint tint so the bottle reads
    return [c if c[3] else (205, 232, 240, 36) for c in g]

def tile_water(base, hi, lo, alpha, seed):
    """Vanilla-water-like: horizontal streaks of three tones."""
    t = []
    for y in range(16):
        for x in range(16):
            n = hz(x // 3, y, seed)  # streaky: runs of 3 across
            c = hi if n > 0.8 else lo if n < 0.22 else base
            t.append(c + (alpha,))
    return t

def tile_egg(base, light, mid, dark, fleck, seed):
    t = []
    for y in range(16):
        for x in range(16):
            n = hz(x // 2, y // 2, seed)  # calm, like the vanilla egg: mostly one tone, a few soft patches and flecks
            c = fleck if hz(x, y, seed + 5) > 0.975 else light if n > 0.8 else mid if n < 0.14 else base
            t.append(c + (255,))
    return t

HEN = {"light": (240, 230, 198), "base": (223, 206, 155), "mid": (179, 165, 125), "dark": (142, 130, 91)}  # the vanilla egg's colours
def tile_stone_egg(seed, spots):
    """Critter egg shell: grey stone with pale calcite pits, in the style of the turtle egg's hard-toned speckle."""
    t = []
    for y in range(16):
        for x in range(16):
            n = hz(x // 2, y // 2, seed)
            if spots and hz(x, y, seed + 9) > 0.9: c = (205, 207, 214)
            elif n > 0.78: c = (138, 138, 150)
            elif n < 0.12: c = (92, 92, 104)
            else: c = (114, 114, 126)
            t.append(c + (255,))
    return t

def tile_cork():
    return tint(vtile("oak_planks"), 0.85)

# ---- animated tiles (vanilla-style flipbooks): a tall PNG of N 16x16 frames; flipbook_textures.json plays them.
# The bottle's faces only show the top-left corner of each tile (8x7 for the water, 10x10 for the glass), so the motion lives there.
def lighten(c, k): return (clamp(c[0] + (255 - c[0]) * k), clamp(c[1] + (255 - c[1]) * k), clamp(c[2] + (255 - c[2]) * k), c[3])

def water_frames(base, hi, lo, alpha, seed, n, bubbles, speed, foul=False):
    """The water tile drifting: even rows slide one way, odd rows the other (as the streaks of vanilla water do), with bubbles
    rising through it: [(column, start, size)], `speed` rows per frame. A foul bubble is a dark blob with a pale rim that pops at the top."""
    frames = []
    for f in range(n):
        t = []
        for y in range(16):
            sh = (f * (1 if y % 2 else -1)) % 16
            for x in range(16):
                m = hz(((x + sh) % 16) // 3, y, seed)
                t.append((hi if m > 0.8 else lo if m < 0.22 else base) + (alpha,))
        for (bx, start, size) in bubbles:
            by = 7 - int((f * speed + start) % 9)  # rises from y=7 up through 0, then starts again at the bottom
            if by < 0: continue
            if foul:
                for dx in range(size):
                    for dy in range(size):
                        if 0 <= by + dy < 16: t[(by + dy) * 16 + bx + dx] = lo + (min(255, alpha + 30),)
                t[by * 16 + bx] = lighten(hi + (alpha,), 0.35)
                if by <= 1: t[by * 16 + bx + size] = lighten(hi + (alpha,), 0.7)  # popping at the surface
            else:
                t[by * 16 + bx] = lighten(hi + (min(255, alpha + 60),), 0.55)
                if by + 1 < 16 and size > 1: t[(by + 1) * 16 + bx] = lighten(hi + (alpha,), 0.2)
        frames.append(t)
    return frames

def glass_frames():
    """Still glass, then a glint sweeps diagonally across it now and then (a slow flicker, like light on a bottle)."""
    base = tile_glass()
    frames = [base]
    for k in (3, 6, 9, 12, 15):
        t = list(base)
        for y in range(1, 15):
            for x in range(1, 15):
                if x + y in (k, k + 1) and t[y * 16 + x][3] < 200:
                    t[y * 16 + x] = (236, 249, 252, 120 if x + y == k else 70)
        frames.append(t)
    return frames

WATER_F = water_frames((58, 112, 220), (104, 156, 244), (40, 86, 176), 150, 11, 8, [(2, 0, 1), (5, 4, 1)], 1)
FOUL_F = water_frames((94, 120, 42), (132, 160, 62), (66, 88, 28), 205, 17, 8, [(1, 0, 2), (5, 5, 2)], 1, foul=True)
MILK_F = water_frames((228, 226, 214), (244, 242, 232), (204, 202, 190), 238, 23, 8, [(1, 0, 1), (3, 2, 1), (5, 5, 1), (6, 7, 1)], 2)  # boiling: faster, more bubbles
GLASS_F = glass_frames()
# name -> (frames, ticks per frame, play order)
INC_FLIP = {
    "glass": (GLASS_F, 3, [0] * 8 + [1, 2, 3, 4, 5]),
    "water": (WATER_F, 5, list(range(8))),
    "foul": (FOUL_F, 7, list(range(8))),
    "milk": (MILK_F, 3, list(range(8))),
}

def write_flipbook(name, frames, ticks, order=None):
    """Write textures/blocks/<name>.png as one tall strip and register it in flipbook_textures.json (atlas_tile = <name>)."""
    n = len(frames)
    px = [c for fr in frames for c in fr]
    write_png(os.path.join(RP, "textures/blocks/%s.png" % name), 16, 16 * n, px)
    p = os.path.join(RP, "textures/flipbook_textures.json")
    d = json.load(open(p)) if os.path.exists(p) else []
    d = [e for e in d if e.get("atlas_tile") != name]
    d.append({"flipbook_texture": "textures/blocks/" + name, "atlas_tile": name, "ticks_per_frame": ticks, "frames": order if order is not None else list(range(n)), "blend_frames": False})
    d.sort(key=lambda e: e["atlas_tile"])
    json.dump(d, open(p, "w"), indent=2)

INC_TILES = [
    tint(vtile("iron_block"), 0.9),   # 0 iron
    tint(vtile("iron_block"), 0.58),  # 1 dark iron
    GLASS_F[0],                       # 2 glass (animated: INC_FLIP)
    WATER_F[0],                       # 3 water, clear (animated)
    FOUL_F[0],                        # 4 water, foul (animated)
    MILK_F[0],                        # 5 water, boiled and opaque (animated)
    tile_egg(HEN["base"], HEN["light"], HEN["mid"], HEN["dark"], (200, 170, 118), 31),   # 6 egg
    tile_egg(HEN["base"], HEN["light"], HEN["mid"], HEN["dark"], (176, 140, 92), 37),    # 7 large egg (freckled)
    tile_stone_egg(41, False),        # 8 critter egg
    tile_stone_egg(43, True),         # 9 critter egg, pitted
    tile_cork(),                      # 10 cork
]
EGG_TILES = [tile_stone_egg(41, False), tile_stone_egg(47, False), tile_stone_egg(43, True)]  # the nest block: shell, darker shell, pitted

INC_NAMES = ["iron", "dark", "glass", "water", "foul", "milk", "egg", "egg_large", "critter", "critter_pit", "cork"]
EGG_NAMES = ["shell", "shell_dark", "pits"]
def tile_name(col, names): return names[col]

def cube(o, s, col, names=None):
    """One 16x16 texture per material (the terrain atlas needs every block texture to be 16x16); each face names its material
    instance and samples the top-left of the texture at 1 texel per model pixel."""
    sx, sy, sz = s
    nm = (names or INC_NAMES)[col]
    dims = {"north": (sx, sy), "south": (sx, sy), "east": (sz, sy), "west": (sz, sy), "up": (sx, sz), "down": (sx, sz)}
    uv = {f: {"uv": [0, 0], "uv_size": [min(16, d[0]) or 0.1, min(16, d[1]) or 0.1], "material_instance": nm} for f, d in dims.items()}
    return {"origin": o, "size": s, "uv": uv}

def egg_cubes(kind):
    if kind == 0:
        return [cube([-1, 2.5, -1], [2, 1, 2], 6), cube([-1.5, 3.5, -1.5], [3, 2, 3], 6), cube([-1, 5.5, -1], [2, 1, 2], 6)]
    if kind == 1:
        return [cube([-2, 2.5, -2], [4, 1, 4], 7), cube([-2.5, 3.5, -2.5], [5, 4, 5], 7), cube([-2, 7.5, -2], [4, 1, 4], 7)]
    return [cube([-2.5, 2.5, -2.5], [5, 1, 5], 8), cube([-3, 3.5, -3], [6, 5, 6], 8), cube([-2.5, 8.5, -2.5], [5, 1, 5], 8),
            cube([-3.05, 5, -1], [0.1, 2, 2], 9), cube([1, 6, 3.0], [2, 2, 0.1], 9)]

def geometry():
    frame = []
    for x in (-6, 5):  # four legs up to the ring
        for z in (-6, 5): frame.append(cube([x, 0, z], [1, 7, 1], 1))
    for y in (1, 6):  # a cradle under the bottle and the ring around it
        for z in (-6, 5): frame.append(cube([-6, y, z], [12, 1, 1], 0))
        for x in (-6, 5): frame.append(cube([x, y, -5], [1, 1, 10], 0))
    bottle = [cube([-5, 2, -5], [10, 10, 10], 2), cube([-2, 12, -2], [4, 2, 4], 2), cube([-1.5, 14, -1.5], [3, 1.5, 3], 10)]
    bones = [{"name": "frame", "pivot": [0, 0, 0], "cubes": frame}, {"name": "bottle", "pivot": [0, 0, 0], "cubes": bottle}]
    for name, col in (("water_clear", 3), ("water_foul", 4), ("water_milk", 5)):
        bones.append({"name": name, "pivot": [0, 0, 0], "cubes": [cube([-4, 2.2, -4], [8, 7, 8], col)]})
    for name, kind in (("egg_normal", 0), ("egg_large", 1), ("egg_critter", 2)):
        bones.append({"name": name, "pivot": [0, 0, 0], "cubes": egg_cubes(kind)})
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.vc_incubator", "texture_width": 16, "texture_height": 16}, "bones": bones}]}

def block_json():
    st, eg = "q.block_state('vc:stage')", "q.block_state('vc:egg')"
    return {
        "format_version": "1.21.60",
        "minecraft:block": {
            "description": {"identifier": "vc:incubator", "menu_category": {"category": "items"}, "states": {"vc:stage": [0, 1, 2, 3, 4, 5], "vc:egg": [0, 1, 2]}},
            "components": {
                "minecraft:geometry": {
                    "identifier": "geometry.vc_incubator",
                    "bone_visibility": {
                        "water_clear": "%s >= 1 && %s <= 3" % (st, st), "water_foul": st + " == 4", "water_milk": st + " == 5",
                        "egg_normal": "%s >= 2 && %s == 0" % (st, eg), "egg_large": "%s >= 2 && %s == 1" % (st, eg), "egg_critter": "%s >= 2 && %s == 2" % (st, eg),
                    },
                },
                "minecraft:material_instances": dict({"*": {"texture": "vc_inc_iron", "render_method": "alpha_test"}}, **{n: {"texture": "vc_inc_" + n, "render_method": "blend" if n in ("glass", "water", "foul", "milk") else "alpha_test", "ambient_occlusion": False} for n in INC_NAMES}),
                "minecraft:collision_box": {"origin": [-7, 0, -7], "size": [14, 16, 14]},
                "minecraft:selection_box": {"origin": [-7, 0, -7], "size": [14, 16, 14]},
                "minecraft:destructible_by_mining": {"seconds_to_destroy": 1.0},
                "minecraft:destructible_by_explosion": {"explosion_resistance": 2},
                "minecraft:light_dampening": 0,
                "minecraft:map_color": "#68666c",
                "minecraft:display_name": "tile.vc:incubator.name",
            },
        },
    }

# ---------------------------------------------------------------- the cave critter egg (a nest block)
def egg_cluster():
    cubes = []
    for ox, oz in ((-4, -4), (1, -3), (-2, 1)):
        def c(o, s, col): return cube([ox + o[0], o[1], oz + o[2]], s, col, EGG_NAMES)
        cubes += [c([0, 0, 0], [3, 1, 3], 0), c([-0.5, 1, -0.5], [4, 3, 4], 0), c([0, 4, 0], [3, 1, 3], 0), c([-0.55, 2, 0.5], [0.1, 1, 1.5], 1), c([1, 3, 3.55], [1.5, 1, 0.1], 2)]
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.vc_critter_egg", "texture_width": 16, "texture_height": 16}, "bones": [{"name": "eggs", "pivot": [0, 0, 0], "cubes": cubes}]}]}

def critter_egg_block():
    return {
        "format_version": "1.21.60",
        "minecraft:block": {
            "description": {"identifier": "vc:critter_egg", "menu_category": {"category": "nature"},
                            "traits": {"minecraft:placement_direction": {"enabled_states": ["minecraft:cardinal_direction"]}}},
            "components": {
                "minecraft:geometry": "geometry.vc_critter_egg",
                "minecraft:material_instances": dict({"*": {"texture": "vc_egg_shell", "render_method": "alpha_test"}}, **{n: {"texture": "vc_egg_" + n, "render_method": "alpha_test"} for n in EGG_NAMES}),
                "minecraft:collision_box": {"origin": [-6, 0, -6], "size": [12, 5, 12]},
                "minecraft:selection_box": {"origin": [-6, 0, -6], "size": [12, 5, 12]},
                "minecraft:destructible_by_mining": {"seconds_to_destroy": 0.6},
                "minecraft:map_color": "#7a7a84",
                "minecraft:display_name": "tile.vc:critter_egg.name",
            },
            "permutations": [
                {"condition": "q.block_state('minecraft:cardinal_direction') == '%s'" % d, "components": {"minecraft:transformation": {"rotation": [0, a, 0]}}}
                for d, a in (("north", 0), ("east", 90), ("south", 180), ("west", 270))
            ],
        },
    }


# ---------------------------------------------------------------- the owner's base art (tools/art): every bottle and bowl is built on these
ART = os.path.join(ROOT, "tools/art")
def art(name): return list(read_png(os.path.join(ART, name + ".png"))[2])

def shade(c, k): return (clamp(c[0] * k), clamp(c[1] * k), clamp(c[2] * k), 255)

def bottle_inside(px):
    """The see-through pixels inside the bottle's body (flood fill from the middle)."""
    seen, todo = set(), [(8, 11)]
    while todo:
        x, y = todo.pop()
        if (x, y) in seen or not (0 <= x < 16 and 7 <= y < 16) or px[y * 16 + x][3]: continue
        seen.add((x, y)); todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return seen

# Vanilla potions: the liquid is a grey 4-tone mask (full, light, mid, dark) multiplied by the colour, drawn under the glass.
# It never fills the body flat: a bright streak down the left, darker toward the right and bottom, a dark rim, and glass showing through.
LIQUID = {  # row: {x: tone}
    8: {6: "m", 7: "f", 8: "l", 9: "l", 10: "d"},
    9: {5: "d", 7: "f", 8: "l", 9: "l", 10: "m", 11: "d"},
    10: {5: "m", 6: "l", 7: "f", 8: "l", 9: "l", 10: "m", 11: "d"},
    11: {5: "m", 6: "l", 7: "l", 8: "m", 9: "l", 11: "m"},
    12: {5: "d", 6: "m", 7: "l", 8: "l", 9: "m", 11: "d"},
    13: {6: "d", 7: "m", 8: "m", 10: "d"},
}
TONE = {"f": 1.0, "l": 0.773, "m": 0.604, "d": 0.388}
GLINT = ((10, 11), (10, 12), (9, 13))  # the glass's own reflection on the right, as in vanilla
def bottle(fluid=None, band=None, **_):
    """The owner's empty bottle, with vanilla-style liquid under it; band = (light, mid, dark) metal collar on the rim."""
    glass = art("base_bottle")
    px = [(0, 0, 0, 0)] * 256
    if fluid:
        top = tuple(min(255, c * 1.2) for c in fluid)  # the mask's white is the colour, a touch brighter (dark liquids stay dark)
        for y, row in LIQUID.items():
            for x, t in row.items():
                px[y * 16 + x] = shade(top, TONE[t])
        for x, y in GLINT:
            px[y * 16 + x] = (139, 173, 208, 255) if not px[y * 16 + x][3] else tuple(clamp(c * 0.55 + g * 0.45) for c, g in zip(px[y * 16 + x][:3], (190, 225, 240))) + (255,)
    for i, c in enumerate(glass):
        if c[3]: px[i] = c
    if band:
        l, m, d = band  # a collar one pixel wider than the neck, lit from the left
        for x, c in zip((6, 7, 8, 9, 10), (d, l, m, m, d)): px[5 * 16 + x] = c + (255,)
    return px

# Vanilla stews (mushroom, beetroot): three tones in the bowl's mouth, a pale band across the middle row, darker at the back and the rims.
STEW = {6: {5: "d", 6: "m", 7: "m", 8: "d", 9: "d", 10: "d"},
        7: {3: "m", 4: "l", 5: "l", 6: "l", 7: "l", 8: "l", 9: "m", 10: "m", 11: "m", 12: "d"},
        8: {5: "d", 6: "m", 7: "m", 8: "m", 9: "m", 10: "d"}}
STEW_TONE = {"l": (1.0, 1.08), "m": (0.93, 1.0), "d": (0.8, 0.95)}  # brightness, saturation (lighter = paler)
CHUNKS = ((5, 7), (8, 7), (10, 7), (7, 8))
def bowl(food, bits=None):
    px = art("base_bowl")  # the owner's bowl (the vanilla bowl's palette)
    def tone(c, k, sat):
        g = sum(c) / 3
        return (clamp((g + (c[0] - g) / sat) * k), clamp((g + (c[1] - g) / sat) * k), clamp((g + (c[2] - g) / sat) * k), 255)
    for y, row in STEW.items():
        for x, t in row.items():
            px[y * 16 + x] = tone(food, *STEW_TONE[t])
    if bits:
        for i, (x, y) in enumerate(CHUNKS):
            px[y * 16 + x] = tone(bits, 1.0 if i % 2 == 0 else 0.82, 1.0)
    return px

def syringe_recolour(fluid):
    """The owner's raw-vaccine syringe with its fluid swapped (the fluid = the pixels that differ from the foul one)."""
    raw, foul = art("raw_vaccine"), art("foul_vaccine")
    out = []
    for a, b in zip(raw, foul):
        if a != b and a[3]:
            l = (a[0] + a[1] + a[2]) / 3 / 160.0
            out.append(shade(fluid, max(0.6, min(1.4, l))))
        else: out.append(a)
    return out

IRON = ((216, 216, 216), (170, 170, 170), (112, 112, 112))
COPPER = ((231, 140, 98), (192, 106, 70), (132, 66, 44))

# ---------------------------------------------------------------- items and recipes
def item_json(ident, stack):
    return {
        "format_version": "1.21.60",
        "minecraft:item": {
            "description": {"identifier": "vc:" + ident, "menu_category": {"category": "items"}},
            "components": {"minecraft:icon": "vc:" + ident, "minecraft:display_name": {"value": "item.vc:%s.name" % ident}, "minecraft:max_stack_size": stack},
        },
    }

BUTTONS = ["stone", "polished_blackstone", "wooden", "spruce", "birch", "jungle", "acacia", "dark_oak", "mangrove", "cherry", "bamboo", "pale_oak", "crimson", "warped"]

from recipe_unlock import add_unlock
def _unl(r):
    k = [x for x in r if x != 'format_version'][0]
    add_unlock(r[k]); return r

def shaped(ident, pattern, key, result):
    return _unl({"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": "vc:" + ident}, "tags": ["crafting_table"], "pattern": pattern,
            "key": {k: {"item": v} for k, v in key.items()}, "result": {"item": result, "count": 1}}})

def shapeless(ident, ingredients, result):
    return _unl({"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": "vc:" + ident}, "tags": ["crafting_table"],
            "ingredients": [dict(item=i) for i, n in ingredients for _ in range(n)], "result": {"item": result, "count": 1}}})

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(obj, f, indent=2)
        f.write("\n")

FLUID = (90, 200, 190)
def main():
    base = os.path.join(ROOT, "tools/serum_syringe_base.png")
    if not os.path.exists(base):  # keep a pristine copy of the shape so re-runs never recolour a recolour
        import shutil
        shutil.copy(os.path.join(RP, "textures/items/serum_syringe.png"), base)
    icons = {
        "raw_vaccine": art("raw_vaccine"),  # the owner's art
        "foul_vaccine": art("foul_vaccine"),  # the owner's art
        "live_culture": syringe_recolour((120, 200, 60)),  # green: still alive
        "large_egg": large_egg_icon(),
        "culture_bottle": bottle((128, 176, 52)),
        "contagion_flask": bottle((70, 110, 24)),
        "vial": bottle(),
        "vial_iron": bottle(band=IRON),
        "vial_copper": bottle(band=COPPER),
        "vaccine_vial": bottle(FLUID),
        "vaccine_vial_iron": bottle(FLUID, band=IRON),
        "vaccine_vial_copper": bottle(FLUID, band=COPPER),
    }
    for k, px in icons.items():
        write_png(os.path.join(RP, "textures/items/%s.png" % k), 16, 16, px)
    for old in ("vc_incubator", "vc_critter_egg"):
        f = os.path.join(RP, "textures/blocks/%s.png" % old)
        if os.path.exists(f): os.remove(f)
    for n, t in zip(INC_NAMES, INC_TILES):
        if n in INC_FLIP: write_flipbook("vc_inc_" + n, *INC_FLIP[n])
        else: write_png(os.path.join(RP, "textures/blocks/vc_inc_%s.png" % n), 16, 16, t)
    for n, t in zip(EGG_NAMES, EGG_TILES): write_png(os.path.join(RP, "textures/blocks/vc_egg_%s.png" % n), 16, 16, t)
    dump(os.path.join(RP, "models/blocks/incubator.geo.json"), geometry())
    dump(os.path.join(RP, "models/blocks/critter_egg.geo.json"), egg_cluster())
    dump(os.path.join(BP, "blocks/incubator.json"), block_json())
    dump(os.path.join(BP, "blocks/critter_egg.json"), critter_egg_block())
    for k in ("raw_vaccine", "live_culture"): dump(os.path.join(BP, "items/%s.json" % k), item_json(k, 16))
    dump(os.path.join(BP, "items/large_egg.json"), item_json("large_egg", 16))
    dump(os.path.join(BP, "items/foul_vaccine.json"), item_json("foul_vaccine", 16))
    dump(os.path.join(BP, "items/culture_bottle.json"), food_item_json("culture_bottle", 16))
    dump(os.path.join(BP, "items/contagion_flask.json"), item_json("contagion_flask", 16))
    for suffix in ("", "_iron", "_copper"):
        dump(os.path.join(BP, "items/vial%s.json" % suffix), item_json("vial" + suffix, 16))
        dump(os.path.join(BP, "items/vaccine_vial%s.json" % suffix), item_json("vaccine_vial" + suffix, 1))
    dump(os.path.join(BP, "recipes/incubator.json"), shapeless("incubator_recipe", [("minecraft:glass_bottle", 3), ("minecraft:iron_ingot", 3)], "vc:incubator"))
    for old in ("vial.json",):
        f = os.path.join(BP, "recipes", old)
        if os.path.exists(f): os.remove(f)
    for b in BUTTONS:
        btn = "minecraft:%s_button" % b
        dump(os.path.join(BP, "recipes/vial_%s.json" % b), shaped("vial_" + b, ["B", "G"], {"B": btn, "G": "minecraft:glass_bottle"}, "vc:vial"))
        for metal, suffix in (("iron", "_iron"), ("copper", "_copper")):
            dump(os.path.join(BP, "recipes/vial_%s_%s.json" % (metal, b)),
                 shaped("vial_%s_%s" % (metal, b), [" B ", "NKN", " G "], {"B": btn, "N": "minecraft:%s_nugget" % metal, "K": "minecraft:kelp", "G": "minecraft:glass_bottle"}, "vc:vial" + suffix))

    tp = os.path.join(RP, "textures/terrain_texture.json")
    t = json.load(open(tp))
    for k in ("vc_incubator", "vc_critter_egg"): t["texture_data"].pop(k, None)
    for n in INC_NAMES: t["texture_data"]["vc_inc_" + n] = {"textures": "textures/blocks/vc_inc_" + n}
    for n in EGG_NAMES: t["texture_data"]["vc_egg_" + n] = {"textures": "textures/blocks/vc_egg_" + n}
    dump(tp, t)
    ip = os.path.join(RP, "textures/item_texture.json")
    i = json.load(open(ip))
    for k in icons: i["texture_data"]["vc:" + k] = {"textures": "textures/items/" + k}
    dump(ip, i)
    bp = os.path.join(RP, "blocks.json")
    b = json.load(open(bp))
    b["vc:incubator"] = {"sound": "glass"}
    b["vc:critter_egg"] = {"sound": "stone"}
    dump(bp, b)
    names = {"tile.vc:incubator.name": "Culture Incubator", "tile.vc:critter_egg.name": "Cave Critter Eggs", "item.vc:raw_vaccine.name": "Raw Vaccine",
             "item.vc:live_culture.name": "Live Culture", "item.vc:large_egg.name": "Large Egg", "item.vc:foul_vaccine.name": "Foul Syringe", "item.vc:culture_bottle.name": "Culture Bottle", "item.vc:contagion_flask.name": "Contagion Flask",
             "item.vc:vial.name": "Glass Vial", "item.vc:vial_iron.name": "Iron-Sealed Vial", "item.vc:vial_copper.name": "Copper-Sealed Vial",
             "item.vc:vaccine_vial.name": "Vaccine Vial", "item.vc:vaccine_vial_iron.name": "Iron-Sealed Vaccine Vial", "item.vc:vaccine_vial_copper.name": "Copper-Sealed Vaccine Vial"}
    lp = os.path.join(RP, "texts/en_US.lang")
    lines = [l for l in open(lp).read().splitlines() if l.split("=")[0] not in names]
    lines += ["%s=%s" % kv for kv in names.items()]
    open(lp, "w").write("\n".join(lines) + "\n")
    print("wrote vaccine kit")

if __name__ == "__main__":
    main()
