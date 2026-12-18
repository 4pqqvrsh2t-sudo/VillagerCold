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

# ---------------------------------------------------------------- 3+4: silk ground blocks (vanilla tile, greyer and drier, silk strands laid on it)
S_LIGHT, S_BASE, S_DARK = hol.S_LIGHT, hol.S_BASE, (92, 100, 116)

def strands(px, seed, n=3, dark=True):
    """A few short silvery threads lying on the tile: light core, a dark pixel under the lower-right end."""
    px = list(px)
    for k in range(n):
        x, y = int(h(k, 1, seed) * 12), int(h(k, 2, seed) * 12)
        dx, dy = (1, 1) if h(k, 3, seed) > 0.5 else (1, 0)
        for i in range(2 + int(h(k, 4, seed) * 4)):
            put(px, x + i * dx, y + i * dy, S_LIGHT if i % 3 != 2 else S_BASE)
            if dark and i % 2: put(px, x + i * dx, y + i * dy + 1, S_DARK) if px[(y + i * dy + 1) * 16 + min(15, x + i * dx)][:3] != S_LIGHT else None
    return px

def greyer(c, k):   # drained: pull toward grey, then scale
    g = (c[0] + c[1] + c[2]) / 3
    return (clamp((c[0] * 0.55 + g * 0.45) * k), clamp((c[1] * 0.55 + g * 0.45) * k), clamp((c[2] * 0.55 + g * 0.45) * k), 255)

def grass_top():
    return strands([(clamp(c[0] * 0.92), clamp(c[1] * 0.94), clamp(c[2] * 0.84), 255) for c in vt("grass_block_top")], 31, 4)

def grass_side():
    out = []
    for c in vt("grass_block_side"):
        if c[1] > c[0] + 20 and c[1] > c[2] + 20:   # the baked green fringe becomes dry grey-olive
            v = c[1] * 0.82
            out.append((clamp(v * 0.92), clamp(v * 0.94), clamp(v * 0.84), 255))
        else:
            out.append(greyer(c, 0.97))
    return strands(out, 33, 2)

def silk_dirt(): return strands([greyer(c, 0.95) for c in vt("dirt")], 35, 2)
def silk_sand(): return strands([greyer(c, 0.97) for c in vt("sand")], 37, 4)
def silk_red_sand(): return strands([greyer(c, 0.95) for c in vt("red_sand")], 39, 4)
def silk_mud(): return strands([(clamp(c[0] * 1.05), clamp(c[1] * 1.08), clamp(c[2] * 1.15), 255) for c in vt("mud")], 41, 3)
def silk_snow(): return strands([(clamp(c[0] * 0.9), clamp(c[1] * 0.93), clamp(c[2] * 0.97), 255) for c in vt("snow")], 43, 3)

# block id -> (label, name used for the loot (what it drops), face textures: {material key: tile function}, map colour)
SILK_GROUND = {
    "silk_grass": ("Silk Grass Block", "minecraft:dirt", {"up": ("vc_silk_grass_top", grass_top), "down": ("vc_silk_dirt", silk_dirt), "*": ("vc_silk_grass_side", grass_side)}, "#7f8a6c"),
    "silk_sand": ("Silk Sand", "minecraft:sand", {"*": ("vc_silk_sand", silk_sand)}, "#c8c0a4"),
    "silk_red_sand": ("Silk Red Sand", "minecraft:red_sand", {"*": ("vc_silk_red_sand", silk_red_sand)}, "#a8785c"),
    "silk_mud": ("Silk Mud", "minecraft:mud", {"*": ("vc_silk_mud", silk_mud)}, "#4e5260"),
    "silk_snow": ("Silk Snow Block", "minecraft:snow", {"*": ("vc_silk_snow", silk_snow)}, "#dde4ea"),
}
SILK_CHANCE = 0.06

def loot(self_id, base):
    """The vanilla block's drop (grass drops dirt) plus a 6% chance of one Critter Silk; silk touch also gives the block itself.
    (Bedrock has no 'not silk touch' loot condition, so a silk-touch tool gets the block and the plain drop.)"""
    return {"pools": [
        {"rolls": 1, "conditions": [{"condition": "match_tool", "enchantments": [{"enchantments": "silk_touch", "levels": {"min": 1}}]}],
         "entries": [{"type": "item", "name": self_id, "weight": 1}]},
        {"rolls": 1, "entries": [{"type": "item", "name": base, "weight": 1}]},
        {"rolls": 1, "conditions": [{"condition": "random_chance", "chance": SILK_CHANCE}], "entries": [{"type": "item", "name": "vc:critter_silk", "weight": 1}]},
    ]}

def ground_blocks(lang, terrain):
    for ident, (label, base, faces, col) in SILK_GROUND.items():
        mats = {}
        for key, (tex, fn) in faces.items():
            gv.write_png(os.path.join(RP, "textures/blocks", tex + ".png"), 16, 16, fn())
            terrain[tex] = {"textures": "textures/blocks/" + tex}
            mats[key] = hol.mat(tex)
        gh.dump(os.path.join(BP, "blocks", ident + ".json"), hol.block("vc:" + ident, "minecraft:geometry.full_block", mats, 0.6, col, "tile.vc:%s.name" % ident,
                {"minecraft:loot": "loot_tables/blocks/%s.json" % ident}))
        gh.dump(os.path.join(BP, "loot_tables/blocks", ident + ".json"), loot("vc:" + ident, base))
        lang.append("tile.vc:%s.name=%s" % (ident, label))

# ---------------------------------------------------------------- 5: Critter Bow (the vanilla bow, dry chitin limbs and silk string)
BOW_MAP = {(137, 103, 39): (152, 144, 136), (104, 78, 30): (118, 110, 104), (73, 54, 21): (86, 80, 78), (40, 30, 11): (38, 36, 44),
           (68, 68, 68): (86, 96, 116), (107, 107, 107): (130, 142, 162), (150, 150, 150): (166, 178, 198), (177, 177, 177): (190, 200, 216),
           (216, 216, 216): (222, 230, 242), (255, 255, 255): (240, 244, 250)}
def bow_icon(name):
    return [BOW_MAP.get(tuple(c[:3]), tuple(c[:3])) + (255,) if c[3] else (0, 0, 0, 0) for c in vt(name)]

def bow(lang, items):
    for tex, src in (("critter_bow", "item_bow"), ("critter_bow_pulling_0", "item_bow_pulling_0"), ("critter_bow_pulling_1", "item_bow_pulling_1"), ("critter_bow_pulling_2", "item_bow_pulling_2")):
        gv.write_png(os.path.join(RP, "textures/items", tex + ".png"), 16, 16, bow_icon(src))
        items["vc:" + tex] = {"textures": "textures/items/" + tex}
    comp = {"minecraft:icon": "vc:critter_bow", "minecraft:display_name": {"value": "item.vc:critter_bow.name"}, "minecraft:max_stack_size": 1,
            "minecraft:hand_equipped": True, "minecraft:durability": {"max_durability": 384},
            "minecraft:enchantable": {"slot": "bow", "value": 1},
            "minecraft:repairable": {"repair_items": [{"items": ["vc:critter_silk"], "repair_amount": "context.other->query.remaining_durability + 0.12 * context.other->query.max_durability"}]},
            "minecraft:use_modifiers": {"use_duration": 3.0, "movement_modifier": 0.35},
            "minecraft:use_animation": "bow"}
    gh.dump(os.path.join(BP, "items", "critter_bow.json"), {"format_version": "1.21.60", "minecraft:item": {"description": {"identifier": "vc:critter_bow", "menu_category": {"category": "equipment", "group": "minecraft:itemGroup.name.bow"}}, "components": comp}})
    gh.dump(os.path.join(BP, "recipes", "critter_bow.json"), gh.recipe("shaped", "critter_bow", {"pattern": [" ts", "t s", " ts"], "key": {"t": {"item": "minecraft:stick"}, "s": {"item": "vc:critter_silk"}}}, "vc:critter_bow"))
    att = {"format_version": "1.10.0", "minecraft:attachable": {"description": {
        "identifier": "vc:critter_bow",
        "materials": {"default": "entity_alphatest", "enchanted": "entity_alphatest_glint"},
        "textures": {"default": "textures/items/critter_bow", "bow_pulling_0": "textures/items/critter_bow_pulling_0", "bow_pulling_1": "textures/items/critter_bow_pulling_1",
                     "bow_pulling_2": "textures/items/critter_bow_pulling_2", "enchanted": "textures/misc/enchanted_item_glint"},
        "geometry": {"default": "geometry.bow_standby", "bow_pulling_0": "geometry.bow_pulling_0", "bow_pulling_1": "geometry.bow_pulling_1", "bow_pulling_2": "geometry.bow_pulling_2"},
        "animations": {"wield": "animation.bow.wield", "wield_first_person_pull": "animation.bow.wield_first_person_pull"},
        "scripts": {"pre_animation": ["variable.charge_amount = math.clamp((query.main_hand_item_max_duration - (query.main_hand_item_use_duration - query.frame_alpha + 1.0)) / 10.0, 0.0, 1.0f);"],
                    "animate": ["wield", {"wield_first_person_pull": "query.main_hand_item_use_duration > 0.0f && c.is_first_person"}]},
        "render_controllers": ["controller.render.bow"]}}}
    gh.dump(os.path.join(RP, "attachables", "critter_bow.json"), att)
    lang.append("item.vc:critter_bow.name=Critter Bow")

def main():
    lang, items, terrain = [], {}, {}
    # 2 silk
    gv.write_png(os.path.join(RP, "textures/items/critter_silk.png"), 16, 16, silk_icon())
    items["vc:critter_silk"] = {"textures": "textures/items/critter_silk"}
    write_item("critter_silk", {}, "Critter Silk")
    lang.append("item.vc:critter_silk.name=Critter Silk")
    ground_blocks(lang, terrain)
    bow(lang, items)
    gh.ensure_json_keys(os.path.join(RP, "textures/item_texture.json"), "texture_data", items)
    gh.ensure_json_keys(os.path.join(RP, "textures/terrain_texture.json"), "texture_data", terrain)
    gh.ensure_lang(lang)

if __name__ == "__main__":
    main()
