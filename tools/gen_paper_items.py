#!/usr/bin/env python3
"""Paper-and-board item icons, vanilla style (hard tones, light from the upper left, dark outline, darker lower-right edge, small glints):
Clipboard, Notebook (its own icon now, it used to be a copy of the clipboard) and the Tester's Clipboard (vc:tester).
Run: python3 tools/gen_paper_items.py   (writes textures/items/{clipboard,notebook,tester}.png and the vc:tester item_texture key)
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv

RP = os.path.join(os.path.dirname(HERE), "VillagerCold_RP")


def blank():
    return [(0, 0, 0, 0)] * 256


def put(px, x, y, c):
    if 0 <= x < 16 and 0 <= y < 16:
        px[y * 16 + x] = tuple(c) + (255,) if len(c) == 3 else tuple(c)


def tones(base):
    f = lambda k: tuple(max(0, min(255, int(c * k))) for c in base)
    return f(1.22), tuple(base), f(0.8), f(0.55), f(0.3)  # light, base, mid, dark, outline


def slab(px, x0, y0, x1, y1, base, noise=None):
    """a bevelled slab: outline, light top-left edge, base fill, darker bottom-right edge"""
    L, B, M, D, O = tones(base)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if x in (x0, x1) or y in (y0, y1):
                c = O
            elif x == x0 + 1 or y == y0 + 1:
                c = L
            elif x == x1 - 1 or y == y1 - 1:
                c = M
            else:
                c = B
                if noise and gv_hash(x, y, noise) > 0.86:
                    c = L
                elif noise and gv_hash(x, y, noise + 7) < 0.1:
                    c = M
            put(px, x, y, c)


def gv_hash(x, y, seed):
    n = (x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)
    n = (n ^ (n >> 13)) * 1274126177
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0


PAPER = (240, 236, 222)
INK = (92, 112, 164)
RED = (196, 52, 52)
GREEN = (62, 164, 84)
IRON = ((220, 220, 224), (170, 170, 180), (110, 110, 122))
GOLD = ((255, 232, 120), (232, 184, 48), (160, 112, 24))


def clip(px, metal, x0=6, x1=9, y0=0):
    L, B, D = metal
    for y in range(y0, y0 + 3):
        for x in range(x0, x1 + 1):
            edge = x in (x0, x1) or y == y0
            put(px, x, y, (44, 36, 36) if edge else L if (x == x0 + 1 or y == y0 + 1) else B if y == y0 + 1 else D if y == y0 + 2 else B)
    put(px, x0 + 1, y0 + 1, L)
    put(px, x0 + 2, y0 + 1, L)
    put(px, x0 + 1, y0 + 2, B)
    put(px, x0 + 2, y0 + 2, D)


def sheet(px, x0, y0, x1, y1, paper=PAPER):
    L, B, M, D, O = tones(paper)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if x == x0 or y == y0:
                c = L
            elif x == x1 or y == y1:
                c = M
            else:
                c = B
            put(px, x, y, c)


def clipboard():
    px = blank()
    slab(px, 3, 2, 12, 15, (150, 100, 55), noise=3)
    sheet(px, 5, 5, 10, 14)
    for y in (7, 9, 11):
        for x in range(6, 10):
            put(px, x, y, INK)
        put(px, 6, y, tones(INK)[0])
    for x in range(6, 8):
        put(px, x, 13, tones(INK)[0])
    put(px, 9, 13, RED)
    clip(px, IRON, 6, 9, 0)
    return px


def tester():
    px = blank()
    slab(px, 3, 2, 12, 15, (64, 84, 96), noise=11)  # slate board, so it is not mistaken for the clipboard
    sheet(px, 5, 5, 10, 14)
    for i, y in enumerate((7, 10, 13)):  # a checklist: ticks in green, a red cross on the last line
        if i < 2:
            put(px, 6, y, GREEN)
            put(px, 7, y + 1, GREEN)
            put(px, 8, y, tones(GREEN)[0])
            put(px, 9, y - 1, tones(GREEN)[0])
        else:
            put(px, 6, y - 1, RED)
            put(px, 7, y, tones(RED)[2])
            put(px, 6, y + 1, tones(RED)[2])
            put(px, 8, y - 1, tones(RED)[2])
            put(px, 8, y + 1, RED)
    clip(px, GOLD, 6, 9, 0)
    return px


def notebook():
    px = blank()
    slab(px, 3, 1, 13, 14, (52, 112, 128), noise=5)  # a teal cloth cover
    L, B, M, D, O = tones((52, 112, 128))
    for y in range(2, 14):  # spiral binding: iron rings through punched holes, down the left edge
        if y % 2 == 0:
            put(px, 2, y, IRON[1])
            put(px, 3, y, IRON[0])
            put(px, 4, y, IRON[2])
        else:
            put(px, 4, y, D)
    # the label on the cover
    for y in range(3, 8):
        for x in range(6, 12):
            edge = x in (6, 11) or y in (3, 7)
            put(px, x, y, (84, 72, 62) if edge else PAPER if y != 4 else tones(PAPER)[1])
    for x in range(7, 11):
        put(px, x, 5, INK)
    for x in range(7, 10):
        put(px, x, 6, tones(INK)[0])
    # page edges at the bottom and right
    for x in range(5, 13):
        put(px, x, 14, (226, 220, 204) if x % 2 else (250, 246, 232))
        put(px, x, 15, (84, 72, 62))
    for y in range(2, 14):
        put(px, 13, y, O)
    # a pencil tucked in, lower right
    for i in range(5):
        put(px, 9 + i // 2 + (1 if i > 2 else 0), 13 - i, (240, 196, 64) if i % 2 else (212, 160, 40))
    put(px, 13, 8, (236, 130, 130))
    return px


def main():
    for name, px in (("clipboard", clipboard()), ("tester", tester()), ("notebook", notebook())):
        gv.write_png(os.path.join(RP, "textures", "items", name + ".png"), 16, 16, px)
    p = os.path.join(RP, "textures", "item_texture.json")
    d = json.load(open(p))
    t = d["texture_data"]
    t["vc:tester"] = {"textures": "textures/items/tester"}
    t["vc:notebook"] = {"textures": "textures/items/notebook"}
    json.dump(d, open(p, "w"), indent=2)
    print("paper items written")


if __name__ == "__main__":
    main()
