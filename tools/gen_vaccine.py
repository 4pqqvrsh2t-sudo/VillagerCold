#!/usr/bin/env python3
"""Generates the vaccine kit: Culture Incubator block + model, Raw Vaccine / Live Culture syringes, Vials, recipes.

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

def vial_icon(fluid):
    """A stoppered glass vial; fluid=None is empty."""
    px = [(0, 0, 0, 0)] * 256
    def put(x, y, c): px[y * 16 + x] = c
    for y in range(2, 5):  # cork
        for x in range(6, 10): put(x, y, (150, 110, 70, 255))
    for x in range(5, 11): put(x, 5, OUT)
    for y in range(6, 14):  # body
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

# ---------------------------------------------------------------- the incubator
# palette: 8x8 cells of 2x2 px in a 16x16 texture
PAL = [
    (176, 128, 64),   # 0 brass
    (116, 80, 44),    # 1 dark brass
    (96, 98, 104),    # 2 iron
    (58, 60, 66),     # 3 dark iron
    (238, 226, 196),  # 4 egg, clean
    (190, 205, 120),  # 5 egg, injected (sickly)
    (120, 220, 90),   # 6 egg, teeming (bright, glows)
    (170, 200, 230),  # 7 egg, neutralised (pale blue)
    (200, 60, 50),    # 8 red knob
]
def pal_uv(i): return [(i % 8) * 2, (i // 8) * 2]

def pal_texture():
    px = [(0, 0, 0, 0)] * 256
    for i, c in enumerate(PAL):
        cx, cy = pal_uv(i)
        for y in range(cy, cy + 2):
            for x in range(cx, cx + 2): px[y * 16 + x] = c + (255,)
    return px

def cube(o, s, col):
    uv = {f: {"uv": pal_uv(col), "uv_size": [1, 1]} for f in ("north", "south", "east", "west", "up", "down")}
    return {"origin": o, "size": s, "uv": uv}

def egg(col):
    return [cube([-1.5, 2, -1.5], [3, 1, 3], col), cube([-2.5, 3, -2.5], [5, 3, 5], col), cube([-2, 6, -2], [4, 1, 4], col), cube([-1, 7, -1], [2, 1, 2], col)]

def geometry():
    base = [cube([-7, 0, -7], [14, 1, 14], 3), cube([-6, 1, -6], [12, 1, 12], 2)]
    for sx in (-6, 5):
        for sz in (-6, 5): base.append(cube([sx, 2, sz], [1, 8, 1], 0))
    for z in (-6, 5): base.append(cube([-6, 10, z], [12, 1, 1], 1))
    for x in (-6, 5): base.append(cube([x, 10, -5], [1, 1, 10], 1))
    for z in (-6, 5): base.append(cube([-6, 4, z], [12, 1, 1], 0))  # cradle bars
    for x in (-6, 5): base.append(cube([x, 4, -5], [1, 1, 10], 0))
    base.append(cube([-1, 11, -1], [2, 1, 2], 8))
    bones = [{"name": "frame", "pivot": [0, 0, 0], "cubes": base}]
    for name, col in (("egg_clean", 4), ("egg_sick", 5), ("egg_grown", 6), ("egg_done", 7)):
        bones.append({"name": name, "pivot": [0, 0, 0], "cubes": egg(col)})
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.vc_incubator", "texture_width": 16, "texture_height": 16}, "bones": bones}]}

def block_json():
    st = "q.block_state('vc:stage')"
    return {
        "format_version": "1.21.60",
        "minecraft:block": {
            "description": {"identifier": "vc:incubator", "menu_category": {"category": "items"}, "states": {"vc:stage": [0, 1, 2, 3, 4]}},
            "components": {
                "minecraft:geometry": {
                    "identifier": "geometry.vc_incubator",
                    "bone_visibility": {"egg_clean": st + " == 1", "egg_sick": st + " == 2", "egg_grown": st + " == 3", "egg_done": st + " == 4"},
                },
                "minecraft:material_instances": {"*": {"texture": "vc_incubator", "render_method": "alpha_test", "ambient_occlusion": False}},
                "minecraft:collision_box": {"origin": [-7, 0, -7], "size": [14, 12, 14]},
                "minecraft:selection_box": {"origin": [-7, 0, -7], "size": [14, 12, 14]},
                "minecraft:destructible_by_mining": {"seconds_to_destroy": 1.0},
                "minecraft:destructible_by_explosion": {"explosion_resistance": 2},
                "minecraft:light_dampening": 0,
                "minecraft:map_color": "#b08040",
                "minecraft:display_name": "tile.vc:incubator.name",
            },
            "permutations": [{"condition": st + " == 3", "components": {"minecraft:light_emission": 5}}],  # a live culture glows faintly
        },
    }

def item_json(ident, stack):
    return {
        "format_version": "1.21.60",
        "minecraft:item": {
            "description": {"identifier": "vc:" + ident, "menu_category": {"category": "items"}},
            "components": {"minecraft:icon": "vc:" + ident, "minecraft:display_name": {"value": "item.vc:%s.name" % ident}, "minecraft:max_stack_size": stack},
        },
    }

def recipe(ident, ingredients, result, count):
    return {
        "format_version": "1.20.10",
        "minecraft:recipe_shapeless": {
            "description": {"identifier": "vc:%s_recipe" % ident},
            "tags": ["crafting_table"],
            "ingredients": [dict(item=i, **({"count": n} if n > 1 else {})) for i, n in ingredients],
            "result": {"item": result, "count": count},
        },
    }

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(obj, f, indent=2)
        f.write("\n")

def main():
    base = os.path.join(ROOT, "tools/serum_syringe_base.png")
    if not os.path.exists(base):  # keep a pristine copy of the shape so re-runs never recolour a recolour
        import shutil
        shutil.copy(os.path.join(RP, "textures/items/serum_syringe.png"), base)
    icons = {
        "raw_vaccine": syringe_icon((236, 188, 70)),   # amber: neutralised, safe
        "live_culture": syringe_icon((120, 210, 70)),  # green: still alive
        "vial": vial_icon(None),
        "vaccine_vial": vial_icon((90, 200, 190)),
    }
    for k, px in icons.items():
        write_png(os.path.join(RP, "textures/items/%s.png" % k), 16, 16, px)
    write_png(os.path.join(RP, "textures/blocks/vc_incubator.png"), 16, 16, pal_texture())
    dump(os.path.join(RP, "models/blocks/incubator.geo.json"), geometry())
    dump(os.path.join(BP, "blocks/incubator.json"), block_json())
    dump(os.path.join(BP, "items/raw_vaccine.json"), item_json("raw_vaccine", 16))
    dump(os.path.join(BP, "items/live_culture.json"), item_json("live_culture", 16))
    dump(os.path.join(BP, "items/vial.json"), item_json("vial", 64))
    dump(os.path.join(BP, "items/vaccine_vial.json"), item_json("vaccine_vial", 1))
    dump(os.path.join(BP, "recipes/incubator.json"), recipe("incubator", [("minecraft:copper_ingot", 2), ("minecraft:iron_ingot", 1), ("minecraft:glass_bottle", 1)], "vc:incubator", 1))
    dump(os.path.join(BP, "recipes/vial.json"), recipe("vial", [("minecraft:glass_bottle", 1)], "vc:vial", 2))

    tp = os.path.join(RP, "textures/terrain_texture.json")
    t = json.load(open(tp))
    t["texture_data"]["vc_incubator"] = {"textures": "textures/blocks/vc_incubator"}
    dump(tp, t)
    ip = os.path.join(RP, "textures/item_texture.json")
    i = json.load(open(ip))
    for k in icons: i["texture_data"]["vc:" + k] = {"textures": "textures/items/" + k}
    dump(ip, i)
    bp = os.path.join(RP, "blocks.json")
    b = json.load(open(bp))
    b["vc:incubator"] = {"sound": "metal"}
    dump(bp, b)
    names = {"tile.vc:incubator.name": "Culture Incubator", "item.vc:raw_vaccine.name": "Raw Vaccine", "item.vc:live_culture.name": "Live Culture",
             "item.vc:vial.name": "Empty Vial", "item.vc:vaccine_vial.name": "Vaccine Vial"}
    lp = os.path.join(RP, "texts/en_US.lang")
    lines = [l for l in open(lp).read().splitlines() if l.split("=")[0] not in names]
    lines += ["%s=%s" % kv for kv in names.items()]
    open(lp, "w").write("\n".join(lines) + "\n")
    print("wrote vaccine kit")

if __name__ == "__main__":
    main()
