#!/usr/bin/env python3
"""Generates the hygiene kit (v0.49): Copper Plate, the plated blocks, Cloth / Soaked Cloth / Dirty Cloth, Antiseptic Bottle,
Limewash Bucket and the sixteen Bed Sheets: item and block JSON, recipes, 16x16 icons and tiles, item_texture/terrain_texture
entries and en_US.lang lines. Pure Python, no Pillow. Run from the repo root:  python3 tools/gen_hygiene.py
Plated block tiles are the real vanilla tiles in tools/art/vanilla with four copper plates riveted on. Bottle art is the owner's base bottle.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv  # noqa: E402  (its helpers: png io, the owner's bottle base, shading)

ROOT, BP, RP = gv.ROOT, gv.BP, gv.RP
clamp = gv.clamp
SHEETS = {"white": (233, 236, 236), "orange": (240, 118, 19), "magenta": (189, 68, 179), "light_blue": (58, 175, 217), "yellow": (248, 197, 39),
          "lime": (112, 185, 25), "pink": (237, 141, 172), "gray": (62, 68, 71), "light_gray": (142, 142, 134), "cyan": (21, 137, 145),
          "purple": (121, 42, 172), "blue": (53, 57, 157), "brown": (114, 71, 40), "green": (84, 109, 27), "red": (160, 39, 34), "black": (20, 21, 25)}
PLATED = {"oak_planks": ("Oak Planks", 2.0), "stone": ("Stone", 3.0), "cobblestone": ("Cobblestone", 3.0)}
NAMES = {
    "copper_plate": "Copper Plate", "cloth": "Cloth", "soaked_cloth": "Antiseptic Cloth", "dirty_cloth": "Dirty Cloth",
    "antiseptic_bottle": "Antiseptic Bottle", "limewash_bucket": "Limewash Bucket",
}

def h(x, y, seed=0):
    n = (x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)
    n = (n ^ (n >> 13)) * 1274126177
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0

def blank(): return [(0, 0, 0, 0)] * 256
def put(px, x, y, c):
    if 0 <= x < 16 and 0 <= y < 16: px[y * 16 + x] = tuple(c) if len(c) == 4 else tuple(c) + (255,)
def tone(c, k): return (clamp(c[0] * k), clamp(c[1] * k), clamp(c[2] * k), 255)

# ---------------------------------------------------------------- copper
# the owner's copper plate palette (tools/art/copper_plate_face.png)
CL, CB, CM, CD, CO = (227, 130, 108), (194, 107, 76), (167, 90, 64), (144, 73, 49), (84, 44, 32)
PATINA = (84, 176, 144)

def plate_pixels(px, x0, y0, w, hgt, seed, rivets=True):
    """A riveted copper plate: lit top-left, dark outline and lower-right edge, real per-pixel mottling."""
    for y in range(y0, y0 + hgt):
        for x in range(x0, x0 + w):
            edge = x in (x0, x0 + w - 1) or y in (y0, y0 + hgt - 1)
            if edge:
                c = CO
            elif x == x0 + 1 or y == y0 + 1:
                c = CL
            elif x == x0 + w - 2 or y == y0 + hgt - 2:
                c = CM if h(x, y, seed) > 0.4 else CD
            else:
                r = h(x, y, seed)
                c = CL if r > 0.9 else CM if r < 0.16 else CB
            put(px, x, y, c)
    if rivets and w >= 6 and hgt >= 5:
        for rx, ry in ((x0 + 2, y0 + 2), (x0 + w - 3, y0 + hgt - 3)):
            put(px, rx, ry, CD)
            put(px, rx - 1, ry - 1, CL)
    if w >= 8 and h(x0, y0, seed + 5) > 0.3:
        put(px, x0 + w - 4, y0 + hgt - 3, PATINA)

def art(name):
    return list(gv.read_png(os.path.join(HERE, "art", name + ".png"))[2])

def copper_plate_icon():
    return art("copper_sheet")  # the owner's copper sheet: the plate's item icon

def plate_face():
    """The owner's plate face (tools/art/copper_plate_face.png); its black pixels are the holes (transparent)."""
    return [(0, 0, 0, 0) if p[3] and p[:3] == (0, 0, 0) else p for p in art("copper_plate_face")]

def coat_tile():
    """Limewash coat: a thin, uneven chalky white over the face, vanilla calcite grain, partly see-through at the brush gaps."""
    cal = list(gv.vtile("calcite"))
    out = []
    for y in range(16):
        for x in range(16):
            c = cal[y * 16 + x]
            lum = (c[0] + c[1] + c[2]) / 3.0
            k = 0.94 + (lum - 200) / 600.0
            col = (clamp(246 * k), clamp(244 * k), clamp(236 * k))
            r = h(x, y, 77)
            if r > 0.94: a = 0  # a few brush gaps
            elif r < 0.25: a = 190
            else: a = 225
            out.append(col + (a,))
    return out

# ---------------------------------------------------------------- cloth
def cloth_icon(kind):
    """The owner's clean cloth (tools/art/clean_cloth.png); soaked and dirty are the same cloth recoloured, with drips or stains."""
    px = art("clean_cloth")
    if kind == "clean":
        return px
    tint, line = ((150, 215, 225), (46, 86, 98)) if kind == "soaked" else ((222, 206, 176), (82, 66, 50))
    out = []
    for p in px:
        if p[3] == 0:
            out.append(p)
        elif p[0] < 120:  # the cloth's dark lower-right edge
            out.append(line + (255,))
        else:
            k = p[0] / 247.0
            out.append(tone(tint, 0.62 + 0.38 * k))
    if kind == "soaked":
        for (x, y, c) in ((10, 11, (92, 180, 200)), (10, 12, (60, 140, 170)), (9, 11, (190, 232, 240))):
            put(out, x, y, c)
    else:
        for (x, y, c) in ((5, 6, (126, 98, 66)), (6, 6, (126, 98, 66)), (6, 7, (102, 78, 52)), (9, 7, (140, 112, 78)), (10, 8, (126, 98, 66)), (11, 8, (102, 78, 52)), (4, 9, (102, 78, 52)), (8, 9, (126, 98, 66))):
            put(out, x, y, c)
    return out

def sheet_icon(col):
    """Folded bed linen: two sheets in a stack, a stitched hem across the middle, a crease down the right third.
    Four tones of the bed's colour (light upper left, base, mid, dark lower right) and a dark outline."""
    px = blank()
    base = SHEETS[col]
    L, B, M, D = tone(base, 1.22), tone(base, 1.0), tone(base, 0.8), tone(base, 0.6)
    O = tone(base, 0.34)
    for x in range(3, 14):  # the sheet underneath, peeking out below
        put(px, x, 13, O)
        put(px, x, 12, M if x % 3 else D)
    x0, y0, x1, y1 = 2, 4, 13, 11
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            edge = x in (x0, x1) or y in (y0, y1)
            if edge: c = O
            elif y == y0 + 1 or x == x0 + 1: c = L
            elif y == y1 - 1 or x == x1 - 1: c = M
            else: c = L if h(x, y, 21) > 0.9 else D if h(x, y, 22) < 0.07 else B
            put(px, x, y, c)
    for x in range(x0 + 2, x1 - 1):  # the hem: a light band with stitches under it
        put(px, x, 7, L)
        put(px, x, 8, M if x % 2 else B)
    for y in range(y0 + 2, y1 - 1):  # the fold
        if y not in (7, 8):
            put(px, 9, y, M)
            put(px, 10, y, L if y % 2 else B)
    put(px, x0 + 1, y0 + 1, tone(base, 1.4))  # glint on the corner
    return px

# ---------------------------------------------------------------- limewash bucket
def bucket_icon():
    px = blank()
    M1, M2, M3, MO = (216, 216, 216), (170, 170, 170), (112, 112, 112), (52, 52, 56)
    LW, LS = (246, 245, 238), (218, 216, 205)
    for y in range(4, 14):  # body tapers
        inset = (y - 4) // 5
        x0, x1 = 3 + inset, 12 - inset
        for x in range(x0, x1 + 1):
            c = MO if x in (x0, x1) or y == 13 else M1 if x == x0 + 1 else M3 if x >= x1 - 1 else M2
            if y == 13 and x not in (x0, x1): c = MO
            put(px, x, y, c)
    for x in range(3, 13): put(px, x, 3, MO)  # rim
    for x in range(4, 12): put(px, x, 3, M1 if x < 8 else M2)
    put(px, 3, 3, MO); put(px, 12, 3, MO)
    for x in range(4, 12): put(px, x, 4, LW if h(x, 4, 5) > 0.3 else LS)  # the limewash filling it
    for x in range(5, 11): put(px, x, 5, LS if h(x, 5, 6) > 0.4 else LW)
    for x in range(3, 13):
        put(px, x, 2, MO if x in (3, 12) else (M2 if x > 7 else M1))
    put(px, 2, 3, MO); put(px, 13, 3, MO)  # ear rings
    return px

# ---------------------------------------------------------------- plated block tiles
def plated_tile(name):
    """The vanilla block under the owner's plate face: the plate's holes show the block."""
    t = list(gv.vtile(name))
    for i, p in enumerate(plate_face()):
        if p[3]: t[i] = p[:3] + (255,)
    return t

def old_plated_tile(name):
    t = list(gv.vtile(name))
    def plate(x0, y0, w, hh, seed):
        for y in range(y0, y0 + hh):
            for x in range(x0, x0 + w):
                edge = x in (x0, x0 + w - 1) or y in (y0, y0 + hh - 1)
                if edge: c = CO
                elif x == x0 + 1 or y == y0 + 1: c = CL
                elif x == x0 + w - 2 or y == y0 + hh - 2: c = CD
                else: c = CL if h(x, y, seed) > 0.88 else CM if h(x, y, seed) < 0.18 else CB
                t[y * 16 + x] = c + (255,)
    plate(5, 1, 6, 3, 41)    # top
    plate(5, 12, 6, 3, 42)   # bottom
    plate(1, 5, 3, 6, 43)    # left
    plate(12, 5, 3, 6, 44)   # right
    for (x, y) in ((6, 2), (9, 2), (6, 13), (9, 13), (2, 6), (2, 9), (13, 6), (13, 9)): t[y * 16 + x] = CD + (255,)
    return t

# ---------------------------------------------------------------- quarantine flag (a yellow flag on a pole, as flown on a quarantined ship)
def flag_cloth_frames(n=4):
    """The flag cloth rippling in the wind: four frames of a travelling wave across the 11x6 cloth the model shows.
    Wool tones (light crest, base, dark trough), the whole hem line rising and falling with the wave."""
    import math
    L, B, D, O = (252, 222, 76), (240, 196, 36), (206, 158, 20), (150, 108, 14)
    frames = []
    for f in range(n):
        t = []
        for y in range(16):
            for x in range(16):
                wave = math.sin(2 * math.pi * x / 8.0 - f * math.pi / 2)
                c = B
                if wave > 0.7 or h(x, y, 61) > 0.9: c = L
                elif wave < -0.7 or h(x, y, 62) < 0.1: c = D
                hem = 4 if wave > -0.25 else 3  # the hem line lifts in the troughs
                if y == hem: c = D
                elif y == 5: c = O if h(x, y, 64) > 0.3 else D
                elif y > hem: c = D
                if y == 0: c = L if h(x, y, 65) > 0.3 or wave > 0 else B
                t.append(c + (255,))
        frames.append(t)
    return frames

def flag_pole_tile():
    base = list(gv.vtile("oak_planks"))
    return [(clamp(c[0] * 0.62), clamp(c[1] * 0.58), clamp(c[2] * 0.5), c[3]) for c in base]

FLAG_NAMES = ["pole", "cloth"]
def flag_geometry():
    pole = gv.cube([-7, 0, -1], [2, 16, 2], 0, FLAG_NAMES)
    knob = gv.cube([-7.5, 16, -1.5], [3, 1, 3], 0, FLAG_NAMES)
    cloth = gv.cube([-5, 9, -0.5], [11, 6, 1], 1, FLAG_NAMES)
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.vc_quarantine_flag", "texture_width": 16, "texture_height": 16},
            "bones": [{"name": "flag", "pivot": [0, 0, 0], "cubes": [pole, knob, cloth]}]}]}

def flag_block_json():
    return {"format_version": "1.21.60", "minecraft:block": {
        "description": {"identifier": "vc:quarantine_flag", "menu_category": {"category": "items"},
                        "traits": {"minecraft:placement_direction": {"enabled_states": ["minecraft:cardinal_direction"]}}},
        "components": {
            "minecraft:geometry": "geometry.vc_quarantine_flag",
            "minecraft:material_instances": {"*": {"texture": "vc_flag_pole", "render_method": "alpha_test"},
                                             "pole": {"texture": "vc_flag_pole", "render_method": "alpha_test"},
                                             "cloth": {"texture": "vc_flag_cloth", "render_method": "alpha_test"}},
            "minecraft:collision_box": {"origin": [-7, 0, -1], "size": [2, 16, 2]},
            "minecraft:selection_box": {"origin": [-7, 0, -2], "size": [14, 16, 4]},
            "minecraft:destructible_by_mining": {"seconds_to_destroy": 0.5},
            "minecraft:light_dampening": 0,
            "minecraft:map_color": "#f0c424",
            "minecraft:display_name": "tile.vc:quarantine_flag.name"},
        "permutations": [{"condition": "q.block_state('minecraft:cardinal_direction') == '%s'" % d, "components": {"minecraft:transformation": {"rotation": [0, a, 0]}}}
                         for d, a in (("north", 0), ("east", 90), ("south", 180), ("west", 270))]}}

# ---------------------------------------------------------------- copper plate and limewash coat blocks
# A thin panel in the cell in front of the face it covers. minecraft:block_face = the face of the covered block that was clicked,
# so the panel sits on the side of its cell that touches that block. Geometry and boxes use world axes (+x east, +z south).
def panel_box(face, t):
    return {"up": ([-8, 0, -8], [16, t, 16]), "down": ([-8, 16 - t, -8], [16, t, 16]),
            "north": ([-8, 0, 8 - t], [16, 16, t]), "south": ([-8, 0, -8], [16, 16, t]),
            "east": ([-8, 0, -8], [t, 16, 16]), "west": ([8 - t, 0, -8], [t, 16, 16])}[face]

FACES6 = ["down", "up", "north", "south", "west", "east"]

def panel_geometry(ident, t):
    """One geometry per face (geometry.<ident>_<face>); the block swaps between them by block state (bone_visibility with block
    states is not reliable, and showing all six panels at once overlapped). Each is a single thin cube with UVs that match its size."""
    geos = []
    for f in FACES6:
        o, sz = panel_box(f, t)
        big = [i for i in range(3) if sz[i] > 4]  # the two long axes
        def face(d):
            w, h = {"up": (sz[0], sz[2]), "down": (sz[0], sz[2]), "north": (sz[0], sz[1]), "south": (sz[0], sz[1]), "east": (sz[2], sz[1]), "west": (sz[2], sz[1])}[d]
            return {"uv": [0, 0], "uv_size": [w, h]}
        geos.append({"description": {"identifier": "%s_%s" % (ident, f), "texture_width": 16, "texture_height": 16},
                     "bones": [{"name": "panel", "pivot": [0, 0, 0], "cubes": [{"origin": o, "size": sz, "uv": {d: face(d) for d in ("north", "south", "east", "west", "up", "down")}}]}]})
    return {"format_version": "1.12.0", "minecraft:geometry": geos}

def panel_block_json(ident, geo, tex, render, secs, t, name_key, color):
    return {"format_version": "1.21.60", "minecraft:block": {
        "description": {"identifier": ident, "menu_category": {"category": "none"},
                        "traits": {"minecraft:placement_position": {"enabled_states": ["minecraft:block_face"]}}},
        "components": {
            "minecraft:geometry": geo + "_up",
            "minecraft:material_instances": {"*": {"texture": tex, "render_method": render}},
            "minecraft:collision_box": False,
            "minecraft:destructible_by_mining": {"seconds_to_destroy": secs},
            "minecraft:light_dampening": 0,
            "minecraft:map_color": color,
            "minecraft:display_name": name_key},
        "permutations": [{"condition": "q.block_state('minecraft:block_face') == '%s'" % f,
                          "components": {"minecraft:geometry": "%s_%s" % (geo, f),
                                         "minecraft:selection_box": dict(zip(("origin", "size"), panel_box(f, max(t, 1))))}} for f in FACES6]}}

# ---------------------------------------------------------------- json
def item_json(ident, stack, durability=None):
    comp = {"minecraft:icon": "vc:" + ident, "minecraft:display_name": {"value": "item.vc:%s.name" % ident}, "minecraft:max_stack_size": stack}
    if durability: comp["minecraft:durability"] = {"max_durability": durability}
    return {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": "vc:" + ident, "menu_category": {"category": "items"}}, "components": comp}}

def block_json(name, secs):
    return {"format_version": "1.21.60", "minecraft:block": {
        "description": {"identifier": "vc:plated_" + name, "menu_category": {"category": "construction"}},
        "components": {
            "minecraft:geometry": "minecraft:geometry.full_block",
            "minecraft:material_instances": {"*": {"texture": "vc_plated_" + name, "render_method": "opaque"}},
            "minecraft:destructible_by_mining": {"seconds_to_destroy": secs},
            "minecraft:destructible_by_explosion": {"explosion_resistance": 6},
            "minecraft:map_color": "#b8704a",
            "minecraft:display_name": "tile.vc:plated_%s.name" % name}}}

from recipe_unlock import add_unlock
def _unlocked(r):
    k = [x for x in r if x != 'format_version'][0]
    add_unlock(r[k]); return r

def recipe(kind, ident, body, result, count=1):
    return _unlocked({"format_version": "1.20.10", "minecraft:recipe_" + kind: dict({"description": {"identifier": "vc:" + ident}, "tags": ["crafting_table"]}, **body, result={"item": result, "count": count})})

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(obj, f, indent=2); f.write("\n")

def ensure_json_keys(path, section, entries):
    d = json.load(open(path))
    for k, v in entries.items(): d[section][k] = v
    dump(path, d)

def ensure_lang(lines):
    path = os.path.join(RP, "texts/en_US.lang")
    txt = open(path, encoding="utf-8").read()
    have = {l.split("=", 1)[0] for l in txt.split("\n") if "=" in l}
    add = [l for l in lines if l.split("=", 1)[0] not in have]
    if add:
        if not txt.endswith("\n"): txt += "\n"
        open(path, "w", encoding="utf-8").write(txt + "\n".join(add) + "\n")

def main():
    icons = {"copper_plate": copper_plate_icon(), "cloth": cloth_icon("clean"), "soaked_cloth": cloth_icon("soaked"), "dirty_cloth": cloth_icon("dirty"),
             "antiseptic_bottle": gv.bottle((214, 176, 64), band=gv.COPPER), "limewash_bucket": bucket_icon()}
    items = {"copper_plate": item_json("copper_plate", 64), "cloth": item_json("cloth", 16), "soaked_cloth": item_json("soaked_cloth", 1, 8),
             "dirty_cloth": item_json("dirty_cloth", 16), "antiseptic_bottle": item_json("antiseptic_bottle", 1, 6), "limewash_bucket": item_json("limewash_bucket", 1, 25)}
    names = dict(NAMES)
    for col in SHEETS:
        ident = "bed_sheet_" + col
        icons[ident] = sheet_icon(col)
        items[ident] = item_json(ident, 1)
        names[ident] = col.replace("_", " ").title() + " Bed Sheets"
    items["copper_plate"]["minecraft:item"]["components"]["minecraft:block_placer"] = {"block": "vc:copper_plate_block", "replace_block_item": False}
    for ident, obj in items.items(): dump(os.path.join(BP, "items", ident + ".json"), obj)
    for ident, px in icons.items(): gv.write_png(os.path.join(RP, "textures/items", ident + ".png"), 16, 16, px)
    ensure_json_keys(os.path.join(RP, "textures/item_texture.json"), "texture_data", {"vc:" + i: {"textures": "textures/items/" + i} for i in icons})
    lang = ["item.vc:%s.name=%s" % (i, n) for i, n in names.items()]

    terrain = {}
    for name, (label, secs) in PLATED.items():
        dump(os.path.join(BP, "blocks", "plated_" + name + ".json"), block_json(name, secs))
        gv.write_png(os.path.join(RP, "textures/blocks", "vc_plated_" + name + ".png"), 16, 16, plated_tile(name))
        terrain["vc_plated_" + name] = {"textures": "textures/blocks/vc_plated_" + name}
        lang.append("tile.vc:plated_%s.name=Copper-Plated %s" % (name, label))
        dump(os.path.join(BP, "recipes", "plated_" + name + ".json"),
             recipe("shaped", "plated_" + name, {"pattern": [" P ", "PXP", " P "], "key": {"P": {"item": "vc:copper_plate"}, "X": {"item": "minecraft:" + name}}}, "vc:plated_" + name))
    dump(os.path.join(BP, "blocks", "quarantine_flag.json"), flag_block_json())
    dump(os.path.join(RP, "models/blocks", "quarantine_flag.geo.json"), flag_geometry())
    gv.write_png(os.path.join(RP, "textures/blocks", "vc_copper_plate_face.png"), 16, 16, plate_face())
    gv.write_png(os.path.join(RP, "textures/blocks", "vc_limewash_coat.png"), 16, 16, coat_tile())
    terrain["vc_copper_plate_face"] = {"textures": "textures/blocks/vc_copper_plate_face"}
    terrain["vc_limewash_coat"] = {"textures": "textures/blocks/vc_limewash_coat"}
    dump(os.path.join(RP, "models/blocks", "copper_plate.geo.json"), panel_geometry("geometry.vc_copper_plate", 1))
    dump(os.path.join(RP, "models/blocks", "limewash_coat.geo.json"), panel_geometry("geometry.vc_limewash_coat", 0.2))
    dump(os.path.join(BP, "blocks", "copper_plate_block.json"), panel_block_json("vc:copper_plate_block", "geometry.vc_copper_plate", "vc_copper_plate_face", "alpha_test", 0.4, 1, "item.vc:copper_plate.name", "#c26b4c"))
    dump(os.path.join(BP, "blocks", "limewash_coat.json"), panel_block_json("vc:limewash_coat", "geometry.vc_limewash_coat", "vc_limewash_coat", "blend", 0.2, 0.2, "tile.vc:limewash_coat.name", "#f4f2ea"))
    lang.append("tile.vc:copper_plate_block.name=Copper Plate")
    lang.append("tile.vc:limewash_coat.name=Limewash")
    gv.write_flipbook("vc_flag_cloth", flag_cloth_frames(), 6, [0, 1, 2, 3])
    gv.write_png(os.path.join(RP, "textures/blocks", "vc_flag_pole.png"), 16, 16, flag_pole_tile())
    terrain["vc_flag_cloth"] = {"textures": "textures/blocks/vc_flag_cloth"}
    terrain["vc_flag_pole"] = {"textures": "textures/blocks/vc_flag_pole"}
    lang.append("tile.vc:quarantine_flag.name=Quarantine Flag")
    dump(os.path.join(BP, "recipes", "quarantine_flag.json"),
         recipe("shaped", "quarantine_flag", {"pattern": ["WW", "S ", "S "], "key": {"W": {"item": "minecraft:yellow_wool"}, "S": {"item": "minecraft:stick"}}}, "vc:quarantine_flag"))
    ensure_json_keys(os.path.join(RP, "textures/terrain_texture.json"), "texture_data", terrain)
    ensure_lang(lang)

    R = {
        "copper_plate": recipe("shapeless", "copper_plate", {"ingredients": [{"item": "minecraft:copper_ingot"}]}, "vc:copper_plate", 2),
        "cloth": recipe("shapeless", "cloth", {"ingredients": [{"tag": "minecraft:wool"}]}, "vc:cloth", 9),
        "antiseptic_bottle": recipe("shapeless", "antiseptic_bottle", {"ingredients": [{"item": "minecraft:glass_bottle"}, {"item": "minecraft:honey_bottle"}, {"item": "minecraft:copper_ingot"}]}, "vc:antiseptic_bottle"),
        "limewash_bucket": recipe("shapeless", "limewash_bucket", {"ingredients": [{"item": "minecraft:water_bucket"}, {"item": "minecraft:calcite"}, {"item": "minecraft:bone_meal"}, {"item": "minecraft:bone_meal"}]}, "vc:limewash_bucket"),
    }
    for ident, obj in R.items(): dump(os.path.join(BP, "recipes", ident + ".json"), obj)
    print("wrote", len(items), "items,", len(PLATED), "plated blocks,", len(R) + len(PLATED), "recipes")

if __name__ == "__main__":
    main()
