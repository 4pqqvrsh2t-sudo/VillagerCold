#!/usr/bin/env python3
"""Lab bench block textures (top, side, bottom), vanilla style: the real vanilla oak planks tile (tools/art/vanilla) as the wood,
a darker worktop rim, a cabinet with an iron handle, and glassware on top drawn with the potion-bottle tones
(light upper left, base, dark lower right, glint, dark outline). 16x16 each, one file per face (terrain atlas rule).
Run: python3 tools/gen_lab_bench.py
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv

RP = os.path.join(os.path.dirname(HERE), "VillagerCold_RP", "textures", "blocks")


def tone(c, k):
    return (max(0, min(255, int(c[0] * k))), max(0, min(255, int(c[1] * k))), max(0, min(255, int(c[2] * k))), 255)


def put(px, x, y, c):
    if 0 <= x < 16 and 0 <= y < 16:
        px[y * 16 + x] = tuple(c) if len(c) == 4 else tuple(c) + (255,)


def planks(k):
    return [tone(p, k) for p in gv.vtile("oak_planks")]


def frame(px, edge_k=0.5, light_k=1.12, dark_k=0.78):
    """worktop rim: dark outline, light bevel upper left, dark bevel lower right (a re-tone of what is already there)."""
    for i in range(16):
        for (x, y) in ((i, 0), (0, i), (i, 15), (15, i)):
            put(px, x, y, tone(px[y * 16 + x], edge_k))
    for i in range(1, 15):
        put(px, i, 1, tone(px[1 * 16 + i], light_k))
        put(px, 1, i, tone(px[i * 16 + 1], light_k))
        put(px, i, 14, tone(px[14 * 16 + i], dark_k))
        put(px, 14, i, tone(px[i * 16 + 14], dark_k))
    put(px, 1, 1, tone(px[1 * 16 + 1], 1.2))


GLASS_O = (58, 92, 110)      # glass outline
GLASS_L = (206, 238, 246)     # glass glint


def liquid_ramp(base):
    return (tone(base, 1.28), base + (255,), tone(base, 0.8), tone(base, 0.58))


def blob(px, cx, cy, r, base):
    """a flask seen from above: a round glass disc with shaded liquid, drop shadow to the lower right."""
    L, B, M, D = liquid_ramp(base)
    n = int(r) + 2
    for y in range(cy - n, cy + n + 1):
        for x in range(cx - n, cx + n + 1):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if r < d <= r + 1.3 and x + y >= cx + cy - 1:
                put(px, x + 1, y + 1, tone(px[min(15, y + 1) * 16 + min(15, x + 1)], 0.62))  # shadow
    for y in range(cy - n, cy + n + 1):
        for x in range(cx - n, cx + n + 1):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if d <= r:
                lit = (x - cx) + (y - cy)
                put(px, x, y, L if lit < -r * 0.6 else D if lit > r * 0.9 else M if lit > r * 0.2 else B)
            elif d <= r + 0.9:
                put(px, x, y, GLASS_O)
    put(px, cx - 1, cy - 1, GLASS_L)


def tube(px, x, y0, y1, base):
    """a test tube lying along the bench: 2 px wide, outlined, with a glint"""
    L, B, M, D = liquid_ramp(base)
    for y in range(y0, y1 + 1):
        put(px, x - 1, y, GLASS_O)
        put(px, x, y, L if y < y0 + 2 else B)
        put(px, x + 1, y, M if y < y1 else D)
        put(px, x + 2, y, GLASS_O)
        put(px, x + 3, y + 1, tone(px[min(15, y + 1) * 16 + min(15, x + 3)], 0.62))
    put(px, x - 1, y0, tone(GLASS_O, 0.8))
    put(px, x, y0, GLASS_L)
    for xx in range(x - 1, x + 3):
        put(px, xx, y1 + 1, GLASS_O)


def paper(px, x0, y0, w, h):
    for y in range(y0 + 1, y0 + h + 2):
        for x in range(x0 + 1, x0 + w + 2):
            if y == y0 + h + 1 or x == x0 + w + 1:
                put(px, x, y, tone(px[min(15, y) * 16 + min(15, x)], 0.62))
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            edge = x in (x0, x0 + w - 1) or y in (y0, y0 + h - 1)
            put(px, x, y, (84, 72, 62) if edge else (250, 246, 232) if (x + y) % 5 else (226, 220, 204))
    for y in range(y0 + 2, y0 + h - 2, 2):
        for x in range(x0 + 2, x0 + w - 2):
            put(px, x, y, (112, 132, 176))
    put(px, x0 + w - 3, y0 + h - 3, (196, 52, 52))


def top(f=0):
    """frame f of 6: a bubble climbs the green tube and a light flickers across the blue flask"""
    px = planks(0.9)
    frame(px)
    blob(px, 5, 6, 2.6, (60, 112, 224))      # a round flask of blue
    tube(px, 11, 3, 8, (84, 190, 96))
    paper(px, 3, 11, 5, 3)
    by = 8 - f  # the bubble: from the foot of the tube up to its top
    put(px, 11, by, (214, 250, 220))
    put(px, 12, by, tone((84, 190, 96), 1.4))
    put(px, 3 + f % 3, 7, (176, 208, 255))  # a shimmer on the flask's surface
    return px


def side():
    px = planks(1.0)
    for x in range(16):  # the worktop lip across the top
        put(px, x, 0, tone(px[x], 0.5))
        put(px, x, 1, tone(px[16 + x], 1.12))
        put(px, x, 2, tone(px[32 + x], 0.7))
    # the cabinet door, inset
    for y in range(4, 15):
        for x in range(2, 14):
            edge = x in (2, 13) or y in (4, 14)
            if edge:
                c = tone(px[y * 16 + x], 0.48)
            elif x == 3 or y == 5:
                c = tone(px[y * 16 + x], 1.1)
            elif x == 12 or y == 13:
                c = tone(px[y * 16 + x], 0.66)
            else:
                c = tone(px[y * 16 + x], 0.84)
            put(px, x, y, c)
    # iron handle and a little keyhole plate
    put(px, 10, 8, (216, 216, 216))
    put(px, 10, 9, (170, 170, 170))
    put(px, 10, 10, (112, 112, 112))
    put(px, 11, 8, (112, 112, 112))
    put(px, 11, 9, (80, 80, 80))
    put(px, 11, 10, (80, 80, 80))
    # a paper label tucked in the door
    for x in range(4, 8):
        put(px, x, 7, (236, 230, 212))
        put(px, x, 8, (206, 198, 180))
    put(px, 5, 7, (112, 132, 176))
    put(px, 6, 7, (112, 132, 176))
    for x in range(16):  # the dark foot
        put(px, x, 15, tone(px[15 * 16 + x], 0.45))
    for y in range(16):
        put(px, 0, y, tone(px[y * 16], 0.8))
        put(px, 15, y, tone(px[y * 16 + 15], 0.62))
    return px


def bottom():
    px = planks(0.66)
    frame(px, 0.55, 1.05, 0.8)
    return px


def main():
    gv.write_flipbook("vc_lab_bench_top", [top(f) for f in range(6)], 8, [0, 1, 2, 3, 4, 5])
    gv.write_png(os.path.join(RP, "vc_lab_bench_side.png"), 16, 16, side())
    gv.write_png(os.path.join(RP, "vc_lab_bench_bottom.png"), 16, 16, bottom())
    print("lab bench textures written")


if __name__ == "__main__":
    main()
