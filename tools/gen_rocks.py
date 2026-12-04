#!/usr/bin/env python3
"""Generates the Rocks (loose pebbles): one block + item per rock type.

Run from the repo root:  python3 tools/gen_rocks.py
Writes, for every entry in ROCKS:
  BP  blocks/rocks_<t>.json, items/rocks_<t>.json,
      features/vc_rocks_<t>_scatter.json + _place.json, feature_rules/vc_rocks_<t>.json (if it spawns in caves)
  RP  textures/blocks/vc_rocks_<t>.png (model texture), textures/items/rocks_<t>.png (icon)
and the shared model RP models/blocks/rocks.geo.json, plus the entries in
terrain_texture.json, item_texture.json, blocks.json and en_US.lang.
Pebbles are a touch darker than the rock they come from (a touch lighter for the dark rocks).
Pure Python, no Pillow needed. Edit this script and re-run rather than hand-editing the output.
"""
import json, os, struct, zlib, math

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BP = os.path.join(ROOT, "VillagerCold_BP")
RP = os.path.join(ROOT, "VillagerCold_RP")

# name, display, base colour of the vanilla rock, shade (<1 darker, >1 lighter), speckle colour,
# cave spawn: (y min, y max, tries per chunk, floors it sits on) or None (meteor sites only)
STONEY = ["minecraft:stone", "minecraft:andesite", "minecraft:diorite", "minecraft:granite", "minecraft:gravel", "minecraft:cobblestone", "minecraft:mossy_cobblestone"]
DEEP = ["minecraft:deepslate", "minecraft:tuff", "minecraft:cobbled_deepslate"]
ROCKS = [
    ("stone", "Stone Rocks", (126, 126, 126), 0.86, (100, 100, 100), (0, 120, 10, STONEY)),
    ("cobblestone", "Cobblestone Rocks", (118, 118, 118), 0.84, (80, 80, 80), (0, 120, 3, STONEY)),
    ("andesite", "Andesite Rocks", (136, 136, 138), 0.86, (110, 112, 112), (0, 120, 4, ["minecraft:andesite", "minecraft:stone"])),
    ("diorite", "Diorite Rocks", (190, 190, 192), 0.84, (150, 150, 152), (0, 120, 4, ["minecraft:diorite", "minecraft:stone"])),
    ("granite", "Granite Rocks", (152, 106, 88), 0.86, (120, 80, 66), (0, 120, 4, ["minecraft:granite", "minecraft:stone"])),
    ("deepslate", "Deepslate Rocks", (80, 80, 86), 1.18, (60, 60, 66), (-60, 4, 10, DEEP)),
    ("tuff", "Tuff Rocks", (108, 109, 102), 1.14, (88, 90, 84), (-60, 16, 6, DEEP + ["minecraft:stone"])),
    ("calcite", "Calcite Rocks", (222, 223, 219), 0.86, (196, 198, 194), (-50, 60, 2, ["minecraft:calcite", "minecraft:tuff", "minecraft:stone", "minecraft:deepslate"])),
    ("blackstone", "Blackstone Rocks", (42, 36, 42), 1.3, (28, 24, 30), None),
    ("basalt", "Basalt Rocks", (82, 82, 88), 1.2, (60, 60, 66), None),
]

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
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)

def h2(x, y, seed):
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0

def clamp(v): return max(0, min(255, int(round(v))))
def tone(c, k): return tuple(clamp(v * k) for v in c)

# ---------------------------------------------------------------- textures
def block_texture(base, shade, speck, seed):
    """16x16 mottled stone: the pebbles' faces sample from this."""
    b = tone(base, shade)
    s = tone(speck, shade)
    px = []
    for y in range(16):
        for x in range(16):
            n = h2(x, y, seed)
            m = h2(x // 2, y // 2, seed + 7)
            k = 0.88 + 0.2 * m + 0.08 * (n - 0.5)
            c = tone(b, k)
            if n > 0.86:
                c = s
            elif n < 0.07:
                c = tone(b, 1.12)
            px.append(c + (255,))
    return px

# the icon: a little pile of pebbles (x, y, w, h), drawn back to front
ICON_PEBBLES = [(2, 6, 5, 4), (9, 4, 5, 4), (6, 9, 6, 5), (1, 11, 4, 3), (11, 10, 4, 4)]

def icon_texture(base, shade, speck, seed):
    b = tone(base, shade)
    px = [(0, 0, 0, 0)] * 256
    for i, (x0, y0, w, h) in enumerate(ICON_PEBBLES):
        cx, cy = x0 + (w - 1) / 2, y0 + (h - 1) / 2
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                dx, dy = (x - cx) / (w / 2), (y - cy) / (h / 2)
                if dx * dx + dy * dy > 1.05:
                    continue  # round the corners
                edge = dx * dx + dy * dy > 0.55
                light = 1.18 - 0.32 * ((dy + 1) / 2) - 0.08 * dx  # lit from the top left
                c = tone(b, light * (0.94 + 0.12 * h2(x, y, seed + i)))
                if h2(x, y, seed + 31) > 0.85:
                    c = tone(speck, shade * light)
                if edge and dy > 0.2:
                    c = tone(c, 0.72)  # shadowed underside
                px[y * 16 + x] = c + (255,)
        # outline so the pile reads on any slot background
    out = list(px)
    for y in range(16):
        for x in range(16):
            if px[y * 16 + x][3]:
                continue
            if any(0 <= x + a < 16 and 0 <= y + c < 16 and px[(y + c) * 16 + x + a][3] for a, c in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y * 16 + x] = tone(b, 0.4) + (255,)
    return out

# ---------------------------------------------------------------- model
# loose pebbles on the block floor: origin, size (pixels), y rotation, uv
PEBBLES = [
    ([-5, 0, -5], [3, 1.5, 2], 22.5, [0, 0]),
    ([2, 0, -6], [2, 1, 2], 0, [6, 0]),
    ([2.5, 0, 1], [3, 2, 3], 45, [0, 4]),
    ([-4, 0, 3], [2, 1, 2.5], -22.5, [8, 4]),
    ([-1, 0, -1.5], [1.5, 1, 1.5], 0, [0, 10]),
    ([5, 0, 5], [1.5, 1, 1], 22.5, [6, 10]),
    ([-6.5, 0, -0.5], [1, 1, 1], 0, [10, 10]),
    ([0, 0, 5.5], [1, 0.5, 1], 0, [12, 0]),
]

def geometry():
    cubes = []
    for o, s, r, uv in PEBBLES:
        c = {"origin": o, "size": s, "uv": uv}
        if r:
            c["pivot"] = [o[0] + s[0] / 2, 0, o[2] + s[2] / 2]
            c["rotation"] = [0, r, 0]
        cubes.append(c)
    return {
        "format_version": "1.12.0",
        "minecraft:geometry": [{
            "description": {"identifier": "geometry.vc_rocks", "texture_width": 16, "texture_height": 16,
                            "visible_bounds_width": 2, "visible_bounds_height": 1, "visible_bounds_offset": [0, 0.5, 0]},
            "bones": [{"name": "rocks", "pivot": [0, 0, 0], "cubes": cubes}],
        }],
    }

# ---------------------------------------------------------------- behaviour files
def block_json(t):
    return {
        "format_version": "1.21.60",
        "minecraft:block": {
            "description": {
                "identifier": "vc:rocks_" + t,
                "menu_category": {"category": "none"},
                # turned on placing (and at random when the world lays them down) so piles don't all match
                "traits": {"minecraft:placement_direction": {"enabled_states": ["minecraft:cardinal_direction"]}},
            },
            "components": {
                "minecraft:geometry": "geometry.vc_rocks",
                "minecraft:material_instances": {"*": {"texture": "vc_rocks_" + t, "render_method": "alpha_test", "ambient_occlusion": False}},
                "minecraft:collision_box": False,
                "minecraft:selection_box": {"origin": [-7, 0, -7], "size": [14, 2, 14]},
                "minecraft:destructible_by_mining": {"seconds_to_destroy": 0.1},
                "minecraft:destructible_by_explosion": {"explosion_resistance": 0},
                "minecraft:light_dampening": 0,
                "minecraft:placement_filter": {"conditions": [{"allowed_faces": ["up"]}]},
                "minecraft:display_name": "tile.vc:rocks_" + t + ".name",
                "minecraft:map_color": "#%02x%02x%02x" % dict((r[0], tone(r[2], r[3])) for r in ROCKS)[t],
            },
            "permutations": [
                {"condition": "q.block_state('minecraft:cardinal_direction') == '%s'" % d, "components": {"minecraft:transformation": {"rotation": [0, a, 0]}}}
                for d, a in (("north", 0), ("east", 90), ("south", 180), ("west", 270))
            ],
        },
    }

def item_json(t):
    return {
        "format_version": "1.21.60",
        "minecraft:item": {
            "description": {"identifier": "vc:rocks_" + t, "menu_category": {"category": "nature"}},
            "components": {
                "minecraft:icon": "vc:rocks_" + t,
                "minecraft:display_name": {"value": "tile.vc:rocks_" + t + ".name"},
                "minecraft:max_stack_size": 64,
                "minecraft:block_placer": {"block": "vc:rocks_" + t, "replace_block_item": True},
            },
        },
    }

def feature_files(t, spawn):
    y0, y1, tries, floors = spawn
    place = {
        "format_version": "1.21.60",
        "minecraft:single_block_feature": {
            "description": {"identifier": "vc:rocks_%s_place" % t},
            "places_block": [{"block": {"name": "vc:rocks_" + t, "states": {"minecraft:cardinal_direction": d}}, "weight": 1} for d in ("north", "east", "south", "west")],
            "enforce_placement_rules": False,
            "enforce_survivability_rules": False,
            "may_attach_to": {"min_sides_must_attach": 1, "bottom": floors},
            "may_replace": ["minecraft:air", "minecraft:cave_air"],
        },
    }
    scatter = {
        "format_version": "1.21.60",
        "minecraft:scatter_feature": {
            "description": {"identifier": "vc:rocks_%s_scatter" % t},
            "places_feature": "vc:rocks_%s_place" % t,
            "iterations": tries,
            "x": {"distribution": "uniform", "extent": [0, 15]},
            "z": {"distribution": "uniform", "extent": [0, 15]},
            "y": {"distribution": "uniform", "extent": [y0, y1]},
        },
    }
    rule = {
        "format_version": "1.21.60",
        "minecraft:feature_rules": {
            "description": {"identifier": "vc:rocks_" + t, "places_feature": "vc:rocks_%s_scatter" % t},
            "conditions": {
                "placement_pass": "after_underground_pass",
                "minecraft:biome_filter": [{"test": "has_biome_tag", "operator": "==", "value": "overworld"}],
            },
            "distribution": {"iterations": 1, "x": 0, "y": 0, "z": 0},
        },
    }
    return place, scatter, rule

# ---------------------------------------------------------------- write
def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        json.dump(obj, f, indent=2)
        f.write("\n")

def load(path, default):
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    return default

def main():
    dump(os.path.join(RP, "models/blocks/rocks.geo.json"), geometry())
    terrain = load(os.path.join(RP, "textures/terrain_texture.json"), None)
    items = load(os.path.join(RP, "textures/item_texture.json"), None)
    blocks = load(os.path.join(RP, "blocks.json"), {"format_version": [1, 1, 0]})
    lang_path = os.path.join(RP, "texts/en_US.lang")
    with open(lang_path) as f:
        lang = [l for l in f.read().splitlines() if not l.startswith("tile.vc:rocks_")]
    for i, (t, name, base, shade, speck, spawn) in enumerate(ROCKS):
        seed = 101 + i * 13
        write_png(os.path.join(RP, "textures/blocks/vc_rocks_%s.png" % t), 16, 16, block_texture(base, shade, speck, seed))
        write_png(os.path.join(RP, "textures/items/rocks_%s.png" % t), 16, 16, icon_texture(base, shade, speck, seed))
        terrain["texture_data"]["vc_rocks_" + t] = {"textures": "textures/blocks/vc_rocks_" + t}
        items["texture_data"]["vc:rocks_" + t] = {"textures": "textures/items/rocks_" + t}
        blocks["vc:rocks_" + t] = {"sound": "gravel"}
        lang.append("tile.vc:rocks_%s.name=%s" % (t, name))
        dump(os.path.join(BP, "blocks/rocks_%s.json" % t), block_json(t))
        dump(os.path.join(BP, "items/rocks_%s.json" % t), item_json(t))
        if spawn:
            place, scatter, rule = feature_files(t, spawn)
            dump(os.path.join(BP, "features/vc_rocks_%s_place.json" % t), place)
            dump(os.path.join(BP, "features/vc_rocks_%s_scatter.json" % t), scatter)
            dump(os.path.join(BP, "feature_rules/vc_rocks_%s.json" % t), rule)
    dump(os.path.join(RP, "textures/terrain_texture.json"), terrain)
    dump(os.path.join(RP, "textures/item_texture.json"), items)
    dump(os.path.join(RP, "blocks.json"), blocks)
    with open(lang_path, "w") as f:
        f.write("\n".join(lang) + "\n")
    print("wrote", len(ROCKS), "rock types")

if __name__ == "__main__":
    main()
