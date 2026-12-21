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

# ---------------------------------------------------------------- 3+4: silk ground blocks (the vanilla tile with grey silk specks scattered on it)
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

# Owner (Dec 21): the silk ground must be hard to notice and use Minecraft's own colours. Everything is the vanilla tile; the silk is cobweb white/grey.
WEB = [(255, 255, 255), (228, 233, 233), (196, 206, 210)]   # the vanilla cobweb's three tones

def sheen(tile, seed, p, k=0.3, only_green=False):
    """A faint grey sheen: a few pixels pulled part-way toward the cobweb grey (never replaced outright)."""
    out = list(tile)
    for i, c in enumerate(tile):
        x, y = i % 16, i // 16
        if only_green and not (c[1] > c[0] + 14 and c[1] > c[2] + 14): continue
        if h(x, y, seed) < p:
            g = WEB[2]
            out[i] = tuple(clamp(c[j] * (1 - k) + g[j] * k) for j in range(3)) + (255,)
    return out

def roots(tile, seed, n=5, top=7):
    """Thin silk roots in the lower half of a side tile: blended into the dirt at part strength (not drawn solid white), a main root
    that wavers and thins out upward plus short branching rootlets, with gaps; the dirt still reads as vanilla from a distance."""
    out = list(tile)
    def mix(x, y, k):
        if not (0 <= x < 16 and 0 <= y < 16): return
        c = out[y * 16 + x]; g = WEB[2]
        out[y * 16 + x] = tuple(clamp(c[j] * (1 - k) + g[j] * k) for j in range(3)) + (255,)
    for r in range(n):
        x = (2, 7, 12, 4, 9)[r % 5] + int(h(r, 1, seed) * 2)
        y0 = 9 + int(h(r, 2, seed) * 4)
        for y in range(15, y0 - 1, -1):
            if h(x, y, seed + r) > 0.74: x += 1 if h(y, r, seed) > 0.5 else -1
            x = max(0, min(15, x))
            k = 0.42 if y > 12 else 0.32 if y > 10 else 0.24     # fades toward the tip
            if h(x, y, seed + 9) > 0.12: mix(x, y, k)           # gaps
            if y < 15 and y > y0 + 1 and h(x, y, seed + 11) > 0.84:   # a rootlet branching sideways and down
                d = 1 if h(x, y, seed + 12) > 0.5 else -1
                mix(x + d, y + 1, 0.3); mix(x + 2 * d, y + 2, 0.2)
    return out

def specks(tile, seed, p, k=0.55):
    out = list(tile)
    for i, c in enumerate(tile):
        if h(i % 16, i // 16, seed) < p:
            out[i] = tuple(clamp(c[j] * (1 - k) + WEB[1][j] * k) for j in range(3)) + (255,)
    return out

def grass_top():
    # vanilla's top tile is grey (the game tints it by biome); tint it with the same plains green the side fringe is baked in
    t = [(clamp(c[0] * 0.75), clamp(c[1] * 1.18), clamp(c[2] * 0.48), 255) for c in vt("grass_block_top")]
    return sheen(t, 31, 0.07, 0.3)
def grass_side(): return roots(vt("grass_block_side"), 33, 5)
def silk_dirt(): return specks(vt("dirt"), 35, 0.05)
def silk_sand(): return specks(vt("sand"), 37, 0.035, 0.45)
def silk_red_sand(): return specks(vt("red_sand"), 39, 0.04, 0.45)
def silk_mud(): return specks(vt("mud"), 41, 0.05, 0.4)
def silk_snow(): return sheen(vt("snow"), 43, 0.06, 0.45)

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
        "render_controllers": ["controller.render.vc_critter_bow"]}}}
    # a custom item gets no vanilla pull frames (get_animation_frame is the vanilla bow's), so our own controller picks the frame from the draw time
    sc = att["minecraft:attachable"]["description"]["scripts"]
    sc["pre_animation"].append("variable.vc_pull = query.main_hand_item_use_duration > 0.0 ? math.clamp((query.main_hand_item_max_duration - (query.main_hand_item_use_duration - query.frame_alpha + 1.0)) / 20.0, 0.0, 1.0) : 0.0;")
    sc["pre_animation"].append("variable.vc_pull_frame = query.main_hand_item_use_duration > 0.0 ? (variable.vc_pull < 0.34 ? 1 : (variable.vc_pull < 0.67 ? 2 : 3)) : 0;")
    fr = "math.max(query.get_animation_frame, variable.vc_pull_frame)"
    gh.dump(os.path.join(RP, "render_controllers", "critter_bow.render_controllers.json"), {"format_version": "1.10", "render_controllers": {"controller.render.vc_critter_bow": {
        "arrays": {"textures": {"array.bow_texture_frames": ["texture.default", "texture.bow_pulling_0", "texture.bow_pulling_1", "texture.bow_pulling_2"]},
                   "geometries": {"array.bow_geo_frames": ["geometry.default", "geometry.bow_pulling_0", "geometry.bow_pulling_1", "geometry.bow_pulling_2"]}},
        "geometry": "array.bow_geo_frames[%s]" % fr, "materials": [{"*": "variable.is_enchanted ? material.enchanted : material.default"}],
        "textures": ["array.bow_texture_frames[%s]" % fr, "texture.enchanted"]}}})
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
