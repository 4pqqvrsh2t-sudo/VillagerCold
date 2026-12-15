#!/usr/bin/env python3
"""Educated Villager and Scientist skins (Dec 14: the owner asked for new skins in the vanilla, shaded style).

Run from the repo root:  python3 tools/gen_villager_skins.py [preview_dir]
Built on the real vanilla villager layers in tools/art/vanilla/villager (base + plains biome + a profession), so the
face, hands and shading are Mojang's own. Each robe is a vanilla robe recoloured tone for tone (its light/base/mid/dark
pixels map onto a new 4-tone ramp), then the extras are drawn in the same few hard tones:
  Educated Villager: a deep blue scholar's robe (from the librarian's), round brass spectacles, a leather book strap
                     across the chest.
  Scientist:         an off-white lab coat (from the cleric's), a dark leather goggle band round the head with green
                     glass lenses, rubber gloves with a green stain, a stained apron hem.
Writes VillagerCold_RP/textures/entity/vc_educated.png and vc_scientist.png (64x64, the geometry.vc_villager layout,
which is vanilla's). Pure Python. Edit and re-run; never hand-edit the PNGs.
"""
import os, struct, sys, zlib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
VAN = os.path.join(ROOT, "tools", "art", "vanilla", "villager")
OUT = os.path.join(ROOT, "VillagerCold_RP", "textures", "entity")


def read_png(path):
    d = open(path, "rb").read(); p = 8; idat = b""; pal = trns = None
    while p < len(d):
        n = struct.unpack(">I", d[p:p + 4])[0]; t = d[p + 4:p + 8]; c = d[p + 8:p + 8 + n]; p += 12 + n
        if t == b"IHDR": w, h, bd, ct = struct.unpack(">IIBB", c[:10])
        elif t == b"PLTE": pal = [tuple(c[i:i + 3]) for i in range(0, len(c), 3)]
        elif t == b"tRNS": trns = c
        elif t == b"IDAT": idat += c
    raw = zlib.decompress(idat); bpp = {6: 4, 2: 3, 3: 1, 4: 2, 0: 1}[ct]
    st = (w * bpp * bd + 7) // 8 if bd < 8 else w * bpp
    sb = max(1, bpp * bd // 8)
    out, prev, i = [], bytearray(st), 0
    for y in range(h):
        f = raw[i]; i += 1; line = bytearray(raw[i:i + st]); i += st
        for x in range(st):
            a = line[x - sb] if x >= sb else 0; b = prev[x]; cc = prev[x - sb] if x >= sb else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + (a + b) // 2) & 255
            elif f == 4:
                pp = a + b - cc; pa, pb, pc = abs(pp - a), abs(pp - b), abs(pp - cc)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else cc)) & 255
        prev = line
        for x in range(w):
            if bd < 8:
                bit = x * bd; v = (line[bit // 8] >> (8 - bd - bit % 8)) & ((1 << bd) - 1)
                if ct == 3:
                    out.append(pal[v] + ((trns[v] if trns and v < len(trns) else 255),))
                else:
                    g = v * 255 // ((1 << bd) - 1); out.append((g, g, g, 255))
                continue
            px = line[x * bpp:(x + 1) * bpp]
            if ct == 3: out.append(pal[px[0]] + ((trns[px[0]] if trns and px[0] < len(trns) else 255),))
            elif ct == 6: out.append(tuple(px))
            elif ct == 2: out.append(tuple(px) + (255,))
            elif ct == 4: out.append((px[0], px[0], px[0], px[1]))
            else: out.append((px[0], px[0], px[0], 255))
    return w, h, out


def write_png(path, w, h, px):
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        for x in range(w): raw.extend(px[y * w + x])
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    open(path, "wb").write(data)


class Img:
    def __init__(self, w=64, h=64, px=None):
        self.w, self.h = w, h
        self.px = list(px) if px else [(0, 0, 0, 0)] * (w * h)
    @staticmethod
    def load(name):
        w, h, px = read_png(os.path.join(VAN, name + ".png"))
        im = Img(w, h, px)
        return im if h == 64 else im.pad(64)
    def pad(self, h):
        return Img(self.w, h, self.px + [(0, 0, 0, 0)] * (self.w * (h - self.h)))
    def get(self, x, y): return self.px[y * self.w + x]
    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h: self.px[y * self.w + x] = c if len(c) == 4 else tuple(c) + (255,)
    def over(self, top):
        for i, t in enumerate(top.px):
            if t[3] >= 128: self.px[i] = t[:3] + (255,)
        return self


def lum(c): return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def h2(x, y, seed):
    n = (x * 374761393 + y * 668265263 + seed * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return (n ^ (n >> 16)) / 4294967296


def recolour(im, ramp, region=None, keep=lambda c: False, weave=0):
    """Every opaque pixel (in region, a list of (x0,y0,x1,y1)) is mapped onto ramp by its brightness rank: vanilla's own
    shading survives, only the colour changes. keep(c) leaves a pixel alone (trims, buttons)."""
    cells = [(x, y) for y in range(im.h) for x in range(im.w) if im.get(x, y)[3] >= 128 and (region is None or any(a <= x < c and b <= y < d for a, b, c, d in region)) and not keep(im.get(x, y))]
    if not cells: return im
    ls = sorted(set(round(lum(im.get(x, y))) for x, y in cells))
    lo, hi = ls[0], ls[-1]
    for x, y in cells:
        t = 0 if hi == lo else (lum(im.get(x, y)) - lo) / (hi - lo)
        k = min(len(ramp) - 1, int(t * len(ramp)))
        if weave:  # vanilla cloth has a per-pixel weave: here and there a texel one tone up or down
            r = h2(x, y, weave)
            if r < 0.16 and k > 0: k -= 1
            elif r > 0.86 and k < len(ramp) - 1: k += 1
        im.set(x, y, ramp[k])
    return im


# the villager layout (geometry.vc_villager is vanilla's): head front 8..16 x 8..18; head band row = eyes at y 12
HEAD = (0, 0, 32, 18)
BODY = (16, 20, 40, 38)      # tunic
ROBE = (0, 38, 28, 64)       # the long robe
ARMS = (40, 22, 60, 38)      # the sleeves (the hands bar is 40..64 x 38..46)
LEGS = (0, 22, 16, 38)


CLOTH = [BODY, ROBE, ARMS, LEGS]


def dressed(ramp, legs_ramp=None):
    """The villager with the plains outfit recoloured onto ramp (the plains layer is the clothing mask, so the skin,
    face and hands stay vanilla). Returns (image, mask of cloth cells)."""
    base = Img.load("villager_villager")
    plains = Img.load("villager_type_plains")
    cloth = Img(64, 64)
    for y in range(64):
        for x in range(64):
            c = plains.get(x, y)
            if c[3] >= 128 and any(a <= x < cc and b <= y < d for a, b, cc, d in CLOTH): cloth.set(x, y, c)
    body = Img(64, 64, cloth.px)
    for reg in (BODY, ROBE, ARMS):
        recolour(body, ramp, [reg], weave=7 + reg[0])
    if legs_ramp: recolour(body, legs_ramp, [LEGS], weave=3)
    head = Img(64, 64, plains.px)
    for y in range(64):
        for x in range(64):
            if any(a <= x < cc and b <= y < d for a, b, cc, d in CLOTH): head.set(x, y, (0, 0, 0, 0))
    im = base.over(head).over(body)
    return im, cloth


def educated():
    # deep scholar's blue, 4 hard tones dark -> light; dark trousers
    BLUE = [(24, 28, 62), (36, 46, 92), (50, 64, 124), (70, 88, 154)]
    im, cloth = dressed(BLUE, [(30, 26, 30), (44, 38, 42), (58, 50, 54), (72, 62, 66)])
    # cream piping: the robe's hem all round and the front opening, the tunic's collar (vanilla trims are 1 texel)
    CREAM = [(170, 146, 98), (214, 190, 136), (238, 220, 170)]
    for x in range(0, 28):
        if cloth.get(x, 60)[3]: im.set(x, 60, CREAM[1] if x % 2 else CREAM[2])
        if cloth.get(x, 61)[3]: im.set(x, 61, CREAM[0])
    for y in range(44, 60):
        if cloth.get(9, y)[3]: im.set(9, y, CREAM[1])
        if cloth.get(10, y)[3]: im.set(10, y, CREAM[0])
    for x in range(22, 30):
        if cloth.get(x, 26)[3]: im.set(x, 26, CREAM[2] if x in (22, 29) else CREAM[1])
    # round brass spectacles on the face (head front x 8..15; eyes on row 12)
    BR = [(92, 66, 26), (150, 112, 44), (204, 164, 72)]
    for ex in (9, 13):
        for (dx, dy, k) in [(0, -1, 2), (1, -1, 1), (-1, 0, 1), (2, 0, 0), (0, 1, 0), (1, 1, 0)]:
            im.set(ex + dx, 12 + dy, BR[k])
    im.set(11, 12, BR[1]); im.set(12, 12, BR[0])
    im.set(0, 12, BR[0]); im.set(7, 12, BR[0]); im.set(16, 12, BR[0]); im.set(23, 12, BR[0])  # the arms back to the ears
    # leather book strap across the tunic front (x 22..29, y 26..37), with a brass buckle
    LE = [(58, 36, 20), (92, 58, 32), (124, 82, 46)]
    for k in range(12):
        x, y = 22 + (k * 7) // 11, 26 + k
        im.set(x, y, LE[1]); im.set(x + 1, y, LE[0] if k % 4 else LE[2])
    im.set(26, 31, (204, 164, 72)); im.set(27, 31, (120, 92, 36))
    return im


def scientist():
    COAT = [(150, 152, 150), (188, 190, 186), (216, 218, 212), (236, 236, 230)]
    im, cloth = dressed(COAT, [(40, 42, 48), (56, 58, 66), (72, 74, 82), (88, 90, 98)])
    # coat front: a seam down the middle, buttons, a pocket with a pen
    for y in range(26, 38): im.set(25, y, (150, 152, 150) if y % 3 else (120, 122, 124))
    for y in (27, 30, 33): im.set(26, y, (96, 98, 102))
    for x in (27, 28): im.set(x, 26, (150, 152, 150))
    im.set(28, 25, (40, 60, 120)); im.set(28, 24, (200, 200, 60))  # a blue pen with a brass clip
    # chemical stains on the hem and a sleeve
    STAIN = [(108, 128, 74), (134, 152, 96), (150, 120, 70)]
    for (x, y, k) in [(7, 60, 0), (8, 61, 1), (11, 59, 1), (12, 62, 0), (18, 61, 2), (20, 60, 2), (4, 62, 1), (47, 30, 0), (48, 31, 1)]:
        if cloth.get(x, y)[3]: im.set(x, y, STAIN[k])
    # goggles: a dark leather band right round the head at eye level, green glass over the eyes
    BAND = [(34, 28, 24), (56, 44, 34), (78, 62, 46)]
    for x in range(0, 32):
        im.set(x, 11, BAND[2] if x % 3 == 0 else BAND[1]); im.set(x, 12, BAND[0] if x % 4 == 1 else BAND[1])
    for ex in (9, 13):
        im.set(ex, 11, (150, 210, 150)); im.set(ex + 1, 11, (92, 160, 98))
        im.set(ex, 12, (70, 128, 76)); im.set(ex + 1, 12, (44, 92, 52))
    im.set(8, 10, BAND[2]); im.set(15, 10, BAND[0]); im.set(11, 11, BAND[0]); im.set(12, 11, BAND[0])
    # rubber gloves over the hands (the crossed-arms bar, x 40..64, y 38..46)
    GLOVE = [(48, 66, 54), (68, 92, 74), (96, 124, 100)]
    hands = Img(64, 64)
    for y in range(38, 46):
        for x in range(40, 64):
            if im.get(x, y)[3] and not cloth.get(x, y)[3]: hands.set(x, y, im.get(x, y))
    recolour(hands, GLOVE + [(124, 150, 126)], [(40, 38, 64, 46)])  # the skin's own shading, in rubber
    im.over(hands)
    return im


def upscale(im, k):
    out = Img(im.w * k, im.h * k)
    for y in range(im.h * k):
        for x in range(im.w * k):
            c = im.get(x // k, y // k)
            out.px[y * out.w + x] = c if c[3] else ((200, 200, 200, 255) if (x // 8 + y // 8) % 2 else (230, 230, 230, 255))
    return out


if __name__ == "__main__":
    for name, im in (("vc_educated", educated()), ("vc_scientist", scientist())):
        write_png(os.path.join(OUT, name + ".png"), im.w, im.h, im.px)
        if len(sys.argv) > 1:
            u = upscale(im, 8); write_png(os.path.join(sys.argv[1], name + "_x8.png"), u.w, u.h, u.px)
        print("wrote", name)
