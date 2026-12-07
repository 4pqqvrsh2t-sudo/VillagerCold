#!/usr/bin/env python3
"""Test syringes: one per disease, no crafting recipe, creative menu only.

Using one on a villager gives them that disease (sneak = straight to its peak).
Every disease in config.js (STRAINS + TAXONOMY, minus RETIRED) gets one, so
re-run this after adding a disease and the new syringe appears by itself.

Creative menu: ONE collapsed group, ordered weak -> severe across all diseases (ids vc:dx_<rank>_<strain>).
Bedrock only collapses its own (vanilla) groups: a custom group string just places items side by side. So the
syringes borrow the vanilla Ominous Bottle group (equipment tab), which is nearly empty.
Every disease has its OWN icon: the owner's base_empty_virus_syringe (tools/art) with the grey fluid tinted in that disease's colour
(DISEASE_COLOUR below; a disease not listed gets a stable colour made from its name).

Writes: BP/items/dx_*.json, the TEST_SYRINGES block in BP/scripts/config.js,
RP item_texture.json entries and en_US.lang names.
"""
import json, os, re, glob, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_vaccine as gv

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP = os.path.join(ROOT, "VillagerCold_BP")
RP = os.path.join(ROOT, "VillagerCold_RP")
CFG = os.path.join(BP, "scripts", "config.js")

CIRCLES = [("air", "Air"), ("water", "Water"), ("food", "Food"), ("mobs", "Mobs"), ("transformative", "Transformative")]


GROUP = "minecraft:itemGroup.name.ominousBottle"
CATEGORY = "equipment"

# fluid colour per disease
DISEASE_COLOUR = {
    "rhino": (200, 225, 150), "influenza": (232, 120, 80), "coronavirus": (150, 160, 230), "adenovirus": (235, 130, 160), "rsv": (130, 200, 210),
    "pertussis": (210, 190, 120), "sars": (200, 60, 70), "measles": (240, 150, 130), "tuberculosis": (110, 120, 130),
    "lepto": (150, 190, 90), "giardia": (190, 160, 90), "hepa": (225, 200, 50), "crypto": (90, 150, 130), "cholera": (70, 120, 70), "typhoid": (170, 110, 60),
    "foodpoison": (150, 200, 60), "staph": (230, 190, 60), "tapeworm": (240, 225, 200), "listeria": (80, 130, 60), "ergotism": (150, 60, 80), "botulism": (60, 90, 50),
    "cattlepox": (240, 170, 170), "ringworm": (190, 90, 50), "catscratch": (220, 120, 60), "psittacosis": (60, 180, 200), "toxoplasmosis": (170, 90, 170), "brucellosis": (170, 140, 90),
    "duskfluke": (90, 70, 170), "sleepwillow": (70, 150, 110), "wanderfever": (120, 200, 230), "ironlung": (150, 150, 160), "wasting": (120, 100, 80), "cave": (130, 60, 120), "rabies": (200, 200, 210),
}


def colour_of(sid):
    if sid in DISEASE_COLOUR:
        return DISEASE_COLOUR[sid]
    import colorsys, zlib
    r, g, b = colorsys.hls_to_rgb((zlib.crc32(sid.encode()) % 360) / 360.0, 0.55, 0.6)
    return (int(r * 255), int(g * 255), int(b * 255))


def syringe_icon(sid):
    """The owner's base syringe with its grey fluid tinted in vanilla-potion tones: light on the upper-left edge,
    base in the middle, darker on the lower-right edge, a pale glint beside it; the specks get a light top-left arm."""
    w, h, px = gv.read_png(os.path.join(os.path.dirname(os.path.abspath(__file__)), "art", "base_empty_virus_syringe.png"))
    col = colour_of(sid)
    tone = lambda k: tuple(max(0, min(255, int(c * k))) for c in col) + (255,)
    light = tuple(int(c + (255 - c) * 0.38) for c in col) + (255,)
    dark, mid = tone(0.62), tone(0.82)
    glint = tuple(int(c + (255 - c) * 0.6) for c in col) + (255,)
    at = lambda x, y: px[y * w + x] if 0 <= x < w and 0 <= y < h else (0, 0, 0, 0)
    fluid = lambda x, y: at(x, y)[3] and at(x, y)[:3] == (105, 106, 106)
    near_fluid = lambda x, y, ds: any(fluid(x + dx, y + dy) for dx, dy in ds)
    out = list(px)
    for y in range(h):
        for x in range(w):
            p = px[y * w + x]
            if not p[3]:
                continue
            if fluid(x, y):
                lit = not fluid(x - 1, y) or not fluid(x, y - 1)
                shade = not fluid(x + 1, y) or not fluid(x, y + 1)
                out[y * w + x] = light if lit and not shade else mid if shade and not lit else base_of(col)  # (lit and shade, or neither) = base
            elif p[:3] == (119, 119, 119) and near_fluid(x, y, [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)]):
                out[y * w + x] = dark
            elif p[:3] == (204, 204, 204) and near_fluid(x, y, [(0, 1), (1, 0), (1, 1)]):
                out[y * w + x] = glint
    return out


def base_of(col):
    return tuple(col) + (255,)


def parse_config():
    src = open(CFG).read()
    # STRAINS: id / label / mild flag, read block by block
    ids = [(m.start(), m.group(1)) for m in re.finditer(r'\bid: "([a-z0-9_]+)", short:', src)]
    info = {}
    for i, (pos, sid) in enumerate(ids):
        end = ids[i + 1][0] if i + 1 < len(ids) else len(src)
        block = src[pos:end]
        label = re.search(r'label: "([^"]+)"', block)
        info[sid] = {"label": label.group(1) if label else sid, "mild": bool(re.search(r"\bmild: true", block))}
    tax = {}
    for m in re.finditer(r'^  ([a-z0-9_]+): \{ cat: "(\w+)", routes: \[([^\]]*)\](.*)\},$', src, re.M):
        sid, cat, routes, rest = m.groups()
        tax[sid] = {"cat": cat, "routes": [r.strip().strip('"') for r in routes.split(",") if r.strip()], "deadly": "deadly: true" in rest}
    retired = set(re.findall(r'"(\w+)"', re.search(r"export const RETIRED = new Set\(\[([^\]]*)\]", src).group(1)))
    order = re.search(r"export const STRAIN_ORDER = \[([^\]]*)\]", src).group(1)
    order = re.findall(r'"(\w+)"', order)
    return info, tax, retired, order


def severity(sid, info, tax, order):
    t = tax[sid]
    s = (1 if t["cat"] != "common" else 0) + (2 if t["deadly"] else 0) - (1 if info[sid]["mild"] else 0)
    return (s, order.index(sid) if sid in order else 999)


def pretty(label):
    return label.split(" (")[0].strip()


def main():
    info, tax, retired, order = parse_config()
    ids = [s for s in tax if s in info and s not in retired]
    ranked = sorted(ids, key=lambda sid: severity(sid, info, tax, order))
    entries = []  # (item id, strain, circle, display name), weakest first
    for n, sid in enumerate(ranked, 1):
        entries.append(("vc:dx_%02d_%s" % (n, sid), sid, tax[sid]["routes"][0], "Syringe: " + pretty(info[sid]["label"])))

    # items
    for f in glob.glob(os.path.join(BP, "items", "dx_*.json")):
        os.remove(f)
    for iid, sid, circle, name in entries:
        short = iid.split(":")[1]
        item = {
            "format_version": "1.21.60",
            "minecraft:item": {
                "description": {"identifier": iid, "menu_category": {"category": CATEGORY, "group": GROUP}},
                "components": {"minecraft:icon": iid, "minecraft:display_name": {"value": "item.%s.name" % iid}, "minecraft:max_stack_size": 1},
            },
        }
        json.dump(item, open(os.path.join(BP, "items", short + ".json"), "w"), indent=2)

    # config.js block
    src = open(CFG).read()
    block = "// <test-syringes> written by tools/gen_test_syringes.py\nexport const TEST_SYRINGES = {\n" + "".join('  "%s": "%s",\n' % (i, s) for i, s, _, _ in entries) + "};\n// </test-syringes>"
    if "// <test-syringes>" in src:
        src = re.sub(r"// <test-syringes>.*?// </test-syringes>", lambda m: block, src, flags=re.S)
    else:
        src = src.rstrip("\n") + "\n\n" + block + "\n"
    open(CFG, "w").write(src)

    # item textures: the pre-existing syringe icon
    p = os.path.join(RP, "textures", "item_texture.json")
    d = json.load(open(p))
    for k in [k for k in d["texture_data"] if k.startswith("vc:dx_")]:
        del d["texture_data"][k]
    for f in glob.glob(os.path.join(RP, "textures", "items", "dx_*.png")):
        os.remove(f)
    for iid, sid, _, _ in entries:
        gv.write_png(os.path.join(RP, "textures", "items", "dx_%s.png" % sid), 16, 16, syringe_icon(sid))
        d["texture_data"][iid] = {"textures": "textures/items/dx_" + sid}
    json.dump(d, open(p, "w"), indent=2)

    # lang
    p = os.path.join(RP, "texts", "en_US.lang")
    lines = [l for l in open(p).read().split("\n") if l and not re.match(r"(item|tile)\.vc:dx_", l) and not l.startswith("itemGroup.name.vc_dx_")]
    for iid, _, _, name in entries:
        lines.append("item.%s.name=%s" % (iid, name))
        lines.append("tile.%s.name=%s" % (iid, name))
    open(p, "w").write("\n".join(lines) + "\n")

    for iid, sid, circle, name in entries:
        print(circle.ljust(15), iid.ljust(34), name)
    print(len(entries), "test syringes")


main()
