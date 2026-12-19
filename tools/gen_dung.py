#!/usr/bin/env python3
"""vc_dung block tile: the vanilla dirt tile's own pixel layout (so it has real clumps, no noise) mapped onto a 5-tone dung ramp.
The old tile had 254 colours of per-pixel noise. Run from the repo root: python3 tools/gen_dung.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import gen_vaccine as gv
RAMP = [(30, 20, 14), (50, 35, 22), (72, 51, 31), (98, 71, 42), (128, 96, 58)]   # dark .. light, warm browns
def main():
    px = list(gv.read_png(os.path.join(gv.VAN, "dirt.png"))[2])
    lums = sorted(sum(c[:3]) for c in px)
    cuts = [lums[int(len(px) * q)] for q in (0.12, 0.38, 0.68, 0.92)]
    out = []
    for c in px:
        l = sum(c[:3]); k = sum(1 for t in cuts if l >= t)
        out.append(RAMP[k] + (255,))
    gv.write_png(os.path.join(gv.RP, "textures/blocks/vc_dung.png"), 16, 16, out)
if __name__ == "__main__": main()
