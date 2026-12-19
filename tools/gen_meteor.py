#!/usr/bin/env python3
"""Meteor contents: Meteoric Iron (ore-like, dark meteorite rock with pale nickel-iron flecks, drops 3-5 raw iron) and the Hot
Meteorite (still-hot crust: dark rock with glowing cracks, animated, glows at light 8, drops nothing). Pure Python. Run from the repo root:
python3 tools/gen_meteor.py   Built from the real vanilla tiles in tools/art/vanilla (blackstone, basalt, iron ore).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv   # noqa: E402
import gen_hygiene as gh   # noqa: E402
import gen_hollow as hol   # noqa: E402

BP, RP, VAN = gv.BP, gv.RP, gv.VAN
clamp, h, put = gv.clamp, hol.h, hol.put
GROUP = {"category": "nature", "group": "vc:itemGroup.name.meteorite"}
def vt(n): return list(gv.read_png(os.path.join(VAN, n + ".png"))[2])

NI = [(244, 242, 236), (206, 204, 200), (150, 148, 150), (96, 94, 100)]   # nickel-iron: light, base, mid, dark

def rock(k):
    return [(clamp(c[0] * k * 0.95), clamp(c[1] * k * 0.95), clamp(c[2] * k), 255) for c in vt("blackstone")]

def meteoric_tile():
    """Owner: 'supposed to look like deepslate iron, just whiter and shinier since it's pure'. The vanilla deepslate iron ore tile: the
    deepslate stays exactly as it is, only the ore flecks become bright nickel-iron with a lit top-left edge and a few shiny glints."""
    px = vt("deepslate_iron_ore")
    base = vt("deepslate")
    lums = sorted(sum(c[:3]) / 3 for c in px); med = lums[128]
    fleck = set()
    for i, c in enumerate(px):
        lum = sum(c[:3]) / 3
        if max(c[:3]) - min(c[:3]) > 18 or abs(lum - med) > 55: fleck.add(i)
    for i in fleck:
        x, y = i % 16, i // 16
        up, lf = (i - 16) in fleck, (i - 1) in fleck
        dn, rt = (i + 16) in fleck, (i + 1) in fleck
        if not up and not lf: c = NI[0]                   # lit edge
        elif not dn or not rt: c = NI[2] if h(x, y, 5) > 0.4 else NI[3]   # shaded edge
        else: c = NI[0] if h(x, y, 7) > 0.78 else NI[1]   # body, with glints
        put(px, x, y, c)
    return px

RIM_WARM, RIM_HOT = (92, 44, 34), (128, 62, 36)
HOT_L, HOT_B, HOT_D = (255, 214, 96), (246, 120, 30), (176, 48, 22)
def crack_cells():
    """A fixed crack network (pixel-walks), so every frame glows in the same places."""
    cells = set()
    for k in range(3):
        x, y = int(h(k, 1, 12) * 16), int(h(k, 2, 12) * 16)
        for _ in range(11):
            cells.add((x % 16, y % 16))
            r = h(x, y, 13 + k)
            x += (-1, 0, 1, 1, 0)[int(r * 5) % 5]
            y += (1, 1, 0, 1, -1 if r > 0.9 else 1)[int(r * 7) % 5]
    return cells

def hot_frames(n=6):
    cells = crack_cells()
    base = rock(0.95)
    frames = []
    for f in range(n):
        px = list(base)
        for (x, y) in cells:
            ph = (f + (x * 3 + y * 5) % n) % n   # glow pulses roll across the cracks
            lvl = abs(ph - n / 2) / (n / 2)     # 0 dim .. 1 bright
            c = HOT_L if lvl > 0.92 else HOT_B if lvl > 0.55 else HOT_D
            put(px, x, y, c)
            for dx, dy in ((1, 0), (0, 1)):   # warm rim lighting the rock beside a crack
                q = px[min(255, (y + dy) * 16 + min(15, x + dx))]
                if (x + dx, y + dy) not in cells and 0 <= y + dy < 16 and x + dx < 16:
                    if lvl > 0.55: put(px, x + dx, y + dy, RIM_HOT if lvl > 0.92 else RIM_WARM)   # two fixed warm tones, no per-pixel blends
        frames.append(px)
    return frames

def main():
    terrain, lang = {}, []
    gv.write_png(os.path.join(RP, "textures/blocks/vc_meteoric_iron.png"), 16, 16, meteoric_tile())
    terrain["vc_meteoric_iron"] = {"textures": "textures/blocks/vc_meteoric_iron"}
    mi = hol.block("vc:meteoric_iron", "minecraft:geometry.full_block", {"*": hol.mat("vc_meteoric_iron")}, 4.0, "#5a5660", "tile.vc:meteoric_iron.name",
                   {"minecraft:loot": "loot_tables/blocks/meteoric_iron.json", "minecraft:destructible_by_explosion": {"explosion_resistance": 6},
                    "tag:minecraft:is_pickaxe_item_destructible": {}, "tag:minecraft:iron_tier_destructible": {}})
    mi["minecraft:block"]["description"]["menu_category"] = dict(GROUP)
    gh.dump(os.path.join(BP, "blocks", "meteoric_iron.json"), mi)
    gh.dump(os.path.join(BP, "loot_tables/blocks", "meteoric_iron.json"), {"pools": [
        {"rolls": 1, "conditions": [{"condition": "match_tool", "enchantments": [{"enchantments": "silk_touch", "levels": {"min": 1}}]}],
         "entries": [{"type": "item", "name": "vc:meteoric_iron", "weight": 1}]},
        {"rolls": 1, "entries": [{"type": "item", "name": "minecraft:raw_iron", "weight": 1, "functions": [{"function": "set_count", "count": {"min": 3, "max": 5}}]}]}]})
    lang += ["tile.vc:meteoric_iron.name=Meteoric Iron", "itemGroup.name.vc:meteorite=Meteorite"]
    fr = hot_frames()
    gv.write_flipbook("vc_hot_meteorite", fr, 8, list(range(len(fr))))
    terrain["vc_hot_meteorite"] = {"textures": "textures/blocks/vc_hot_meteorite"}
    hm = hol.block("vc:hot_meteorite", "minecraft:geometry.full_block", {"*": hol.mat("vc_hot_meteorite")}, 3.0, "#a04a22",
                   "tile.vc:hot_meteorite.name", {"minecraft:loot": "loot_tables/vc/none.json", "minecraft:light_emission": 8, "minecraft:destructible_by_explosion": {"explosion_resistance": 6}})
    hm["minecraft:block"]["description"]["menu_category"] = dict(GROUP)
    gh.dump(os.path.join(BP, "blocks", "hot_meteorite.json"), hm)
    lang.append("tile.vc:hot_meteorite.name=Hot Meteorite")
    gh.ensure_json_keys(os.path.join(RP, "textures/terrain_texture.json"), "texture_data", terrain)
    gh.ensure_lang(lang)

if __name__ == "__main__":
    main()
