#!/usr/bin/env python3
"""Critter Hollow part 2: Critter Silk, the silk ground blocks and their loot tables, the nest container states, the Critter Bow.
One generator, pure Python. Run from the repo root:  python3 tools/gen_silk.py   (tools/gen_hollow.py draws the older hollow blocks.)
Everything is built from the real vanilla tiles in tools/art/vanilla, recoloured and re-shaded (recolours count as new art).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv   # noqa: E402
import gen_hygiene as gh   # noqa: E402
import gen_hollow as hol   # noqa: E402

BP, RP, VAN = gv.BP, gv.RP, gv.VAN
clamp, h, put, tone = gv.clamp, hol.h, hol.put, hol.tone
def vt(n): return list(gv.read_png(os.path.join(VAN, n + ".png"))[2])
GROUP = hol.GROUP

# ---------------------------------------------------------------- 2: critter silk (the vanilla string, silvery grey-blue)
SILK = {(247, 247, 247): (222, 230, 242), (219, 219, 219): (166, 178, 198), (47, 69, 71): (52, 62, 82)}
def silk_icon():
    px = []
    for c in vt("item_string"):
        px.append(SILK.get(tuple(c[:3]), tuple(c[:3])) + (255,) if c[3] else (0, 0, 0, 0))
    for x, y, c in ((10, 3, (170, 196, 210)), (5, 9, (190, 170, 210)), (11, 12, (170, 206, 190))):   # faint oil glints
        if px[y * 16 + x][3]: px[y * 16 + x] = c + (255,)
    return px

def write_item(ident, comp_extra, name, group=None, stack=64, category="items", extra_desc=None):
    comp = {"minecraft:icon": "vc:" + ident, "minecraft:display_name": {"value": "item.vc:%s.name" % ident}, "minecraft:max_stack_size": stack}
    comp.update(comp_extra)
    desc = {"identifier": "vc:" + ident, "menu_category": {"category": category}}
    gh.dump(os.path.join(BP, "items", ident + ".json"), {"format_version": "1.21.60", "minecraft:item": {"description": desc, "components": comp}})

def main():
    lang, items, terrain = [], {}, {}
    # 2 silk
    gv.write_png(os.path.join(RP, "textures/items/critter_silk.png"), 16, 16, silk_icon())
    items["vc:critter_silk"] = {"textures": "textures/items/critter_silk"}
    write_item("critter_silk", {}, "Critter Silk")
    lang.append("item.vc:critter_silk.name=Critter Silk")
    gh.ensure_json_keys(os.path.join(RP, "textures/item_texture.json"), "texture_data", items)
    gh.ensure_json_keys(os.path.join(RP, "textures/terrain_texture.json"), "texture_data", terrain)
    gh.ensure_lang(lang)

if __name__ == "__main__":
    main()
