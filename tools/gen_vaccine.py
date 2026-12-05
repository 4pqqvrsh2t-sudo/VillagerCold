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
    i, idat = 8, b""
    while i < len(d):
        n = struct.unpack(">I", d[i:i + 4])[0]
        t, c = d[i + 4:i + 8], d[i + 8:i + 8 + n]
        if t == b"IHDR":
            w, h, _, ct = struct.unpack(">IIBB", c[:10])
        if t == b"IDAT":
            idat += c
        i += 12 + n
    raw, bpp = zlib.decompress(idat), {6: 4, 2: 3}[ct]
    st, prev, o, px = w * bpp, bytearray(w * bpp), 0, []
    for _ in range(h):
        f, line = raw[o], bytearray(raw[o + 1:o + 1 + st])
        o += 1 + st
        for x in range(st):
            a = line[x - bpp] if x >= bpp else 0
            b = prev[x]
            c2 = prev[x - bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                pa, pb, pc = abs(b - c2), abs(a - c2), abs(a + b - 2 * c2)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c2)) & 255
        prev = line
        for x in range(w):
            q = tuple(line[x * bpp:x * bpp + bpp])
            px.append(q if bpp == 4 else q + (255,))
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
    c["minecraft:food"] = {"nutrition": 0, "saturation_modifier": "poor", "can_always_eat": True, "using_converts_to": "minecraft:glass_bottle"}
    return j

def large_egg_icon():
    px = [(0, 0, 0, 0)] * 256
    cx, cy, rx, ry = 7.5, 8.2, 5.4, 6.8
    for y in range(16):
        for x in range(16):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            if dy < 0: dx *= 1.0 + 0.35 * -dy  # narrower at the top
            d = dx * dx + dy * dy
            if d > 1.0: continue
            light = 1.12 - 0.3 * ((dy + 1) / 2) - 0.1 * dx
            c = (clamp(238 * light), clamp(214 * light), clamp(172 * light), 255)
            if d > 0.8: c = (clamp(150 * light), clamp(120 * light), clamp(86 * light), 255)
            if (x * 7 + y * 13) % 17 == 0 and d < 0.6: c = (200, 164, 120, 255)  # speckle
            px[y * 16 + x] = c
    return px

# ---------------------------------------------------------------- the incubator
# palette: 8x8 cells of 2x2 px in a 16x16 texture; some cells are see-through (the block renders with blend)
PAL = [
    (104, 106, 112, 255),  # 0 iron
    (62, 64, 70, 255),     # 1 dark iron
    (205, 232, 240, 55),   # 2 glass
    (84, 152, 226, 150),   # 3 water, clear
    (98, 124, 44, 205),    # 4 water, foul
    (232, 230, 220, 238),  # 5 water, boiled and opaque
    (240, 228, 198, 255),  # 6 egg
    (232, 204, 158, 255),  # 7 large egg
    (96, 98, 108, 255),    # 8 critter egg
    (190, 196, 202, 255),  # 9 critter egg spots
    (150, 110, 70, 255),   # 10 cork
]
def pal_uv(i): return [(i % 8) * 2, (i // 8) * 2]

def pal_texture(pal):
    px = [(0, 0, 0, 0)] * 256
    for i, c in enumerate(pal):
        cx, cy = pal_uv(i)
        for y in range(cy, cy + 2):
            for x in range(cx, cx + 2): px[y * 16 + x] = c
    return px

def cube(o, s, col):
    uv = {f: {"uv": pal_uv(col), "uv_size": [1, 1]} for f in ("north", "south", "east", "west", "up", "down")}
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
                "minecraft:material_instances": {"*": {"texture": "vc_incubator", "render_method": "blend", "ambient_occlusion": False}},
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
EGG_PAL = [(122, 122, 132, 255), (78, 78, 92, 255), (180, 182, 190, 255)]
def egg_cluster():
    cubes = []
    for ox, oz in ((-4, -4), (1, -3), (-2, 1)):
        def c(o, s, col): return cube([ox + o[0], o[1], oz + o[2]], s, col)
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
                "minecraft:material_instances": {"*": {"texture": "vc_critter_egg", "render_method": "alpha_test"}},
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

def bottle(fluid=None, bubbles=False, band=None):
    """The base empty bottle; fluid fills the body with vanilla-style shading (light left and top, dark right and bottom, a glint).
    band = (light, mid, dark) paints a metal strip round the neck's rim."""
    px = art("base_bottle")
    if fluid:
        cells = bottle_inside(px)
        xs = [x for x, _ in cells]; ys = [y for _, y in cells]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        for x, y in cells:
            if y < y0 + 1: continue  # a sliver of air at the top
            t = (x - x0) / max(1, x1 - x0)
            k = 1.18 - 0.4 * t
            if y == y0 + 1: k *= 1.15
            if y == y1: k *= 0.8
            px[y * 16 + x] = shade(fluid, k)
        for gx, gy in ((x0 + 1, y0 + 2), (x0 + 1, y0 + 3)):
            if (gx, gy) in cells: px[gy * 16 + gx] = shade(fluid, 1.6)
        if bubbles:
            for gx, gy in ((x0 + 3, y1 - 2), (x1 - 2, y0 + 3), (x0 + 5, y0 + 2)):
                if (gx, gy) in cells: px[gy * 16 + gx] = shade(fluid, 1.9)
    if band:
        l, m, d = band  # a collar one pixel wider than the neck, lit from the left
        for x, c in zip((6, 7, 8, 9, 10), (d, l, m, m, d)): px[5 * 16 + x] = c + (255,)
    return px

# the inside of the bowl: (row, first x, last x)
BOWL_FILL = ((6, 5, 10), (7, 4, 11), (8, 5, 10))
def bowl(food, bits=None):
    """The base bowl filled like a vanilla stew: lighter on top, darker toward the front, with a few chunks."""
    px = art("base_bowl")
    for y, a, b in BOWL_FILL:
        for x in range(a, b + 1):
            k = {6: 1.2, 7: 1.0, 8: 0.82}[y] * (1.06 if x < 8 else 0.94)
            px[y * 16 + x] = shade(food, k)
    if bits:
        for x, y, k in ((6, 7, 1.0), (9, 7, 0.9), (7, 8, 0.8), (8, 6, 1.15)):
            px[y * 16 + x] = shade(bits, k)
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

def shaped(ident, pattern, key, result):
    return {"format_version": "1.20.10", "minecraft:recipe_shaped": {"description": {"identifier": "vc:" + ident}, "tags": ["crafting_table"], "pattern": pattern,
            "key": {k: {"item": v} for k, v in key.items()}, "result": {"item": result, "count": 1}}}

def shapeless(ident, ingredients, result):
    return {"format_version": "1.20.10", "minecraft:recipe_shapeless": {"description": {"identifier": "vc:" + ident}, "tags": ["crafting_table"],
            "ingredients": [dict(item=i, **({"count": n} if n > 1 else {})) for i, n in ingredients], "result": {"item": result, "count": 1}}}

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
        "contagion_flask": bottle((92, 140, 36), bubbles=True),
        "vial": bottle(),
        "vial_iron": bottle(band=IRON),
        "vial_copper": bottle(band=COPPER),
        "vaccine_vial": bottle(FLUID),
        "vaccine_vial_iron": bottle(FLUID, band=IRON),
        "vaccine_vial_copper": bottle(FLUID, band=COPPER),
    }
    for k, px in icons.items():
        write_png(os.path.join(RP, "textures/items/%s.png" % k), 16, 16, px)
    write_png(os.path.join(RP, "textures/blocks/vc_incubator.png"), 16, 16, pal_texture(PAL))
    write_png(os.path.join(RP, "textures/blocks/vc_critter_egg.png"), 16, 16, pal_texture(EGG_PAL))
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
    t["texture_data"]["vc_incubator"] = {"textures": "textures/blocks/vc_incubator"}
    t["texture_data"]["vc_critter_egg"] = {"textures": "textures/blocks/vc_critter_egg"}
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
