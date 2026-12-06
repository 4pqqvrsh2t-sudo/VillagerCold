#!/usr/bin/env python3
"""Test syringes: one per disease, no crafting recipe, creative menu only.

Using one on a villager gives them that disease (sneak = straight to its peak).
Every disease in config.js (STRAINS + TAXONOMY, minus RETIRED) gets one, so
re-run this after adding a disease and the new syringe appears by itself.

Creative menu: one collapsed group per circle (Air, Water, Food, Mobs,
Transformative), like the tool groups, ordered weak -> severe.
The icon is the existing syringe (textures/items/syringe) until a new one is made.

Writes: BP/items/dx_*.json, the TEST_SYRINGES block in BP/scripts/config.js,
RP item_texture.json entries and en_US.lang names.
"""
import json, os, re, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP = os.path.join(ROOT, "VillagerCold_BP")
RP = os.path.join(ROOT, "VillagerCold_RP")
CFG = os.path.join(BP, "scripts", "config.js")

CIRCLES = [("air", "Air"), ("water", "Water"), ("food", "Food"), ("mobs", "Mobs"), ("transformative", "Transformative")]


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
    for iid, _, _, _ in entries:
        d["texture_data"][iid] = {"textures": "textures/items/syringe"}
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
