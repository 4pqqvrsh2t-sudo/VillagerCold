"""Generates the real-world-style remedies: edible/drinkable items, their icons, names and shapeless recipes.
The effects live in config.js (RX), keyed by the same ids. Re-run after editing REMEDIES."""
import os, json
import gen_vaccine as gv

BP, RP = gv.BP, gv.RP
OUT, GLASS, HI = gv.OUT, gv.GLASS, gv.GLASS_HI

# id, display name, container it comes back as, liquid/food colour, ingredients [(item, count)]
REMEDIES = [
    ("honey_soother", "Honey and Apple Soother", "bottle", (232, 170, 40), [("honey_bottle", 1), ("apple", 1)]),
    ("elderberry_syrup", "Elderberry Syrup", "bottle", (120, 40, 110), [("honey_bottle", 1), ("sweet_berries", 2)]),
    ("chicken_soup", "Chicken Soup", "bowl", (226, 188, 96), [("bowl", 1), ("cooked_chicken", 1), ("carrot", 1)]),
    ("bone_broth", "Bone Broth", "bowl", (170, 120, 70), [("bowl", 1), ("bone", 1), ("cooked_beef", 1)]),
    ("rehydration_drink", "Rehydration Drink", "bottle", (190, 230, 210), [("glass_bottle", 1), ("sugar", 1), ("dried_kelp", 1), ("melon_slice", 1)]),
    ("charcoal_slurry", "Charcoal Slurry", "bottle", (40, 40, 44), [("glass_bottle", 1), ("charcoal", 1), ("sugar", 1)]),
    ("bark_tea", "Mangrove Bark Tea", "bottle", (150, 90, 60), [("glass_bottle", 1), ("mangrove_roots", 1), ("sugar", 1)]),
    ("poppy_tea", "Poppy Tea", "bottle", (190, 50, 50), [("glass_bottle", 1), ("poppy", 1), ("sugar", 1)]),
    ("mould_broth", "Mould Broth", "bowl", (120, 160, 110), [("bowl", 1), ("bread", 1), ("brown_mushroom", 1), ("sugar", 1)]),
    ("allium_tonic", "Allium Tonic", "bottle", (190, 140, 220), [("honey_bottle", 1), ("allium", 1)]),
    ("vitamin_cordial", "Berry Cordial", "bottle", (240, 190, 70), [("glass_bottle", 1), ("glow_berries", 2), ("sugar", 1)]),
    ("raw_egg_tonic", "Raw Egg Tonic", "bottle", (240, 220, 150), [("glass_bottle", 1), ("egg", 1), ("sugar", 1)]),
    ("lily_tea", "Lily Tea", "bottle", (230, 240, 225), [("honey_bottle", 1), ("lily_of_the_valley", 1)]),
    ("dandelion_tea", "Dandelion Tea", "bottle", (225, 205, 60), [("glass_bottle", 1), ("dandelion", 1), ("sugar", 1)]),
    ("chamomile_tea", "Daisy Tea", "bottle", (235, 215, 140), [("honey_bottle", 1), ("oxeye_daisy", 1)]),
    ("seed_paste", "Pumpkin Seed Paste", "bowl", (200, 160, 60), [("bowl", 1), ("pumpkin_seeds", 3), ("honey_bottle", 1)]),
    ("carrot_mash", "Carrot Mash", "bowl", (230, 120, 30), [("bowl", 1), ("carrot", 3)]),
]

BITS = {"chicken_soup": (236, 214, 170), "bone_broth": (120, 60, 40), "mould_broth": (70, 110, 60), "seed_paste": (240, 230, 190), "carrot_mash": (250, 160, 60)}

def _old_bowl_icon(food):
    px = [(0, 0, 0, 0)] * 256
    def put(x, y, c): px[y * 16 + x] = c
    wood = (120, 84, 50, 255)
    for x in range(3, 13): put(x, 7, OUT)
    for x in range(4, 12):
        put(x, 8, (gv.clamp(food[0] * 1.15), gv.clamp(food[1] * 1.15), gv.clamp(food[2] * 1.15), 255))
    for y in (9, 10):
        for x in range(3, 13):
            edge = x in (3, 12)
            put(x, y, OUT if edge else wood)
    for x in range(4, 12): put(x, 11, wood)
    for x in range(5, 11): put(x, 12, OUT)
    for x in range(3, 13): put(x, 7, OUT)
    for x in (5, 8, 10): put(x, 7, (gv.clamp(food[0] * .9), gv.clamp(food[1] * .9), gv.clamp(food[2] * .9), 255))
    for x in range(4, 12, 2): put(x, 6, (255, 255, 255, 90))  # steam
    return px

def item(rid, conv):
    j = gv.item_json(rid, 16)
    c = j["minecraft:item"]["components"]
    c["minecraft:use_modifiers"] = {"use_duration": 1.6, "movement_modifier": 0.6}
    c["minecraft:use_animation"] = "drink" if conv == "bottle" else "eat"
    c["minecraft:food"] = {"nutrition": 0, "saturation_modifier": "poor", "can_always_eat": True,
                           "using_converts_to": "minecraft:glass_bottle" if conv == "bottle" else "minecraft:bowl"}
    return j

def main():
    ip = os.path.join(RP, "textures/item_texture.json")
    tex = json.load(open(ip))
    names = {}
    for rid, name, conv, col, ing in REMEDIES:
        k = "rx_" + rid
        px = gv.bottle(col) if conv == "bottle" else gv.bowl(col, BITS.get(rid))
        gv.write_png(os.path.join(RP, "textures/items/%s.png" % k), 16, 16, px)
        gv.dump(os.path.join(BP, "items/%s.json" % k), item(k, conv))
        gv.dump(os.path.join(BP, "recipes/%s.json" % k), gv.shapeless(k, [("minecraft:" + i, n) for i, n in ing], "vc:" + k))
        tex["texture_data"]["vc:" + k] = {"textures": "textures/items/" + k}
        names["item.vc:%s.name" % k] = name
    gv.dump(ip, tex)
    lp = os.path.join(RP, "texts/en_US.lang")
    lines = [l for l in open(lp).read().splitlines() if l.split("=")[0] not in names]
    lines += ["%s=%s" % kv for kv in names.items()]
    open(lp, "w").write("\n".join(lines) + "\n")
    print("wrote %d remedies" % len(REMEDIES))

if __name__ == "__main__":
    main()
