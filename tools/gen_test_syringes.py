#!/usr/bin/env python3
"""Test syringes: one per disease, no crafting recipe, creative menu only.

Using one on a villager gives them that disease (sneak = straight to its peak).
Every disease in config.js (STRAINS + TAXONOMY, minus RETIRED) gets one, so
re-run this after adding a disease and the new syringe appears by itself.

Creative menu: one collapsed group per circle (Air, Water, Food, Mobs,
Transformative), like the tool groups, ordered weak -> severe.
The icon is the owner's base_empty_virus_syringe (tools/art), its grey fluid recoloured per circle so the groups are easy to tell apart.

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


# fluid colour per circle
FLUID = {"air": (140, 205, 235), "water": (50, 90, 215), "food": (230, 150, 50), "mobs": (96, 168, 64), "transformative": (152, 64, 196)}


def syringe_icon(circle):
    """The owner's base syringe with its grey fluid tinted in vanilla-potion tones: light on the upper-left edge,
    base in the middle, darker on the lower-right edge, a pale glint beside it; the specks get a light top-left arm."""
    w, h, px = gv.read_png(os.path.join(os.path.dirname(os.path.abspath(__file__)), "art", "base_empty_virus_syringe.png"))
    col = FLUID[circle]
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
    groups = {c: [] for c, _ in CIRCLES}
    for sid in ids:
        groups[tax[sid]["routes"][0]].append(sid)
    entries = []  # (item id, strain, circle, display name)
    for circle, _ in CIRCLES:
        for n, sid in enumerate(sorted(groups[circle], key=lambda s: severity(s, info, tax, order)), 1):
            entries.append(("vc:dx_%s%02d_%s" % (circle[0], n, sid), sid, circle, "Syringe: " + pretty(info[sid]["label"])))

    # items
    for f in glob.glob(os.path.join(BP, "items", "dx_*.json")):
        os.remove(f)
    for iid, sid, circle, name in entries:
        short = iid.split(":")[1]
        item = {
            "format_version": "1.21.60",
            "minecraft:item": {
                "description": {"identifier": iid, "menu_category": {"category": "items", "group": "itemGroup.name.vc_dx_" + circle}},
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
    for circle, _ in CIRCLES:
        gv.write_png(os.path.join(RP, "textures", "items", "dx_%s.png" % circle), 16, 16, syringe_icon(circle))
    for iid, _, circle, _ in entries:
        d["texture_data"][iid] = {"textures": "textures/items/dx_" + circle}
    json.dump(d, open(p, "w"), indent=2)

    # lang
    p = os.path.join(RP, "texts", "en_US.lang")
    lines = [l for l in open(p).read().split("\n") if l and not re.match(r"(item|tile)\.vc:dx_", l) and not l.startswith("itemGroup.name.vc_dx_")]
    for circle, cname in CIRCLES:
        lines.append("itemGroup.name.vc_dx_%s=Test Syringes: %s" % (circle, cname))
    for iid, _, _, name in entries:
        lines.append("item.%s.name=%s" % (iid, name))
        lines.append("tile.%s.name=%s" % (iid, name))
    open(p, "w").write("\n".join(lines) + "\n")

    for iid, sid, circle, name in entries:
        print(circle.ljust(15), iid.ljust(34), name)
    print(len(entries), "test syringes")


main()
