#!/usr/bin/env python3
"""Art preview and checks, pure Python (no Pillow here). Usage:  python3 tools/preview.py OUT.png tile1.png tile2.png ...
Writes a contact sheet: each tile at 8x on a dark checker-free backdrop (transparent pixels show magenta-grey), and below it a 3x3
tiling wall at 3x (a block tile must not show its seams or repeat a pattern). Prints per tile: colour count, tone ramp
(value of each colour, dark to light) and a seam score (edge difference vs. normal neighbour difference; >1.6 means a visible seam).
Rules this checks are in tools/art/SHADING.md. Tall flipbook strips are shown frame by frame (first 4 frames)."""
import os, sys, colorsys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv  # noqa: E402

BG = (58, 46, 64)

def lum(c): return (c[0] + c[1] + c[2]) / 3.0

def seam_score(px):
    """mean |difference| across the tile wrap-around edge divided by the mean |difference| between inside neighbours."""
    def d(a, b): return sum(abs(a[k] - b[k]) for k in range(3))
    inside = [d(px[y * 16 + x], px[y * 16 + x + 1]) for y in range(16) for x in range(15)] + [d(px[y * 16 + x], px[(y + 1) * 16 + x]) for y in range(15) for x in range(16)]
    wrap = [d(px[y * 16 + 15], px[y * 16]) for y in range(16)] + [d(px[15 * 16 + x], px[x]) for x in range(16)]
    mi, mw = sum(inside) / len(inside), sum(wrap) / len(wrap)
    return mw / mi if mi else 1.0

def report(name, px):
    solid = [c for c in px if c[3] == 255]
    cols = sorted({c[:3] for c in solid}, key=lum)
    ramp = " ".join("%d" % round(colorsys.rgb_to_hsv(*(v / 255 for v in c))[2] * 100) for c in cols)
    print("%-28s colours %2d  transparent %3d  seam %.2f  ramp(v) %s" % (name, len(cols), 256 - len(solid), seam_score(px) if len(solid) == 256 else 0, ramp[:90]))

def blit(out, W, px, ox, oy, S):
    for y in range(16):
        for x in range(16):
            p = px[y * 16 + x]
            a = p[3] / 255.0
            q = tuple(int(p[k] * a + BG[k] * (1 - a)) for k in range(3)) + (255,)
            for dy in range(S):
                row = (oy + y * S + dy) * W + ox + x * S
                for dx in range(S): out[row + dx] = q

def main():
    if len(sys.argv) < 3:
        print(__doc__); return
    outp, files = sys.argv[1], sys.argv[2:]
    tiles = []
    for f in files:
        w, h, px = gv.read_png(f)
        if w != 16: print(f, "is not 16 wide, skipped"); continue
        for i in range(min(h // 16, 4)):
            t = px[i * 256:(i + 1) * 256]
            tiles.append((os.path.basename(f) + ("" if h == 16 else "#%d" % i), t))
            report(tiles[-1][0], t)
    cols = min(len(tiles), 6)
    rows = (len(tiles) + cols - 1) // cols
    cw, ch = 16 * 8 + 8, 16 * 8 + 16 * 3 * 3 + 16
    W, H = cols * cw, rows * ch
    out = [BG + (255,)] * (W * H)
    for i, (n, t) in enumerate(tiles):
        ox, oy = (i % cols) * cw + 4, (i // cols) * ch + 4
        blit(out, W, t, ox, oy, 8)
        if all(c[3] == 255 for c in t):
            for ty in range(3):
                for tx in range(3): blit(out, W, t, ox + tx * 48, oy + 16 * 8 + 8 + ty * 48, 3)
    gv.write_png(outp, W, H, out)
    print("wrote", outp)

if __name__ == "__main__":
    main()
