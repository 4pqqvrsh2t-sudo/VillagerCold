# Shading rules for 16x16 Minecraft textures (Item thread, Dec 18 2026)

Short, concrete, checked against the real vanilla tiles in `tools/art/vanilla/` and the sources at the bottom. Subtle beats loud (owner).

## Palette
1. **Few colours.** Vanilla tiles use 3-11 colours: stone 4 (v 40/45/49/56 %), sand 6, mud 7, dirt 7 (+3 stray greys), planks 7, cobblestone 6, deepslate 5, snow 3, glass 4. Items: string 3, bow 7. Aim for **4-8, never over ~12**; check with `python3 tools/preview.py out.png tile.png` (prints the colour count and ramp). Exceptions that are tint masks (vanilla grass top has 66 grey values) do not count.
2. **Ramps, not per-pixel maths.** Build a ramp once (dark, mid, base, light, glint) and pick from it. Multiplying every pixel by 0.8 or blending 34% creates dozens of new colours (the hot meteorite had 26 and the lab bench side has 72). To shade something, step one tone up/down the ramp.
3. **Hue-shift the ramp.** Shadows lean cooler/more saturated, lights warmer/less saturated (vanilla dirt: v 34/47/58/72 % at s 53/52/50/50; deepslate shadow is blue-tinted h240, light is neutral). A *straight* (value-only) ramp is fine for rock (stone is pure grey) but dull for everything else. Do not overdo it: "lower saturation with lighter hue shifts looks more natural".
4. **Even steps.** Neighbouring tones differ by about 5-12 points of value; don't mix a 3-point and a 30-point step in one ramp.

## Light and form
5. **Light comes from the top left.** Highlight on the upper-left edge, shadow on the lower-right, a dark outline on items (outline darker than the darkest fill, shaded too). Plants and flowers often have no outline.
6. **Material first.** Decide rough/smooth/wet/dry before drawing; show it with clusters, not noise (rough = broken clusters of 2-4 px, smooth = long runs, wet = a few bright glints).
7. **Entity textures:** top and front brighter than bottom and back.

## Mistakes to avoid
8. **Banding:** pixels lined up from bright to dark in straight lines, staircases or corners ("hugging" an edge). Break the run: vary its length, shift the shade boundary.
9. **Pillow shading** (concentric light->dark) and **pancake shading** (light one side, dark the other, ignoring the shape). Shade the shape's edges, not the whole surface.
10. **Noise adds nothing.** Random speckle only looks like vanilla if it uses the tile's own ramp tones and clusters. No 1-px salt-and-pepper over a flat colour.
11. **Dithering:** vanilla uses it sparingly (checker transitions between two tones). Before dithering ask whether one more tone in the ramp does it better; never dither only in some places.
12. **No mixels:** don't draw finer than the 16x16 grid (no 2x2 cells on a 1x1 tile, no sub-pixel strands). If a detail doesn't fit, drop it.
13. **Jaggies:** diagonals need a consistent step (1-1-1 or 2-2-2), not 1-2-1-3.
14. **Anti-aliasing** by hand only where a curve needs it, with one in-between tone.

## Blocks
15. **Tiling:** a block must look right in a 3x3 wall. Check with `tools/preview.py` (it draws the wall and prints a seam score; above ~1.6 means a visible seam). Do the check with 2-3 tones, before the final shading. Don't let one feature (a crack, a fleck) repeat on a visible grid.
16. **Terrain atlas:** every block tile 16x16; animation = a tall strip registered in `flipbook_textures.json` (`gv.write_flipbook`).
17. Items fit the 16x16 grid with a 1 px margin where the shape allows.

## Our own rules on top
- Recolour vanilla/owner art through its own ramp (map each tone to a tone of the new hue); never blend.
- Owner art is used as given; add only what was asked (faint = ~20% blend, minimum pixels). See memory "subtle by default".
- Leave a base texture's stone/rock pixels untouched when only adding a feature (the hollowed ores).

## Tools that run here
- `tools/preview.py OUT.png tiles...`: 8x contact sheet + 3x3 tiling wall + colour count / ramp / seam score (pure Python).
- `gen_vaccine.py` helpers `read_png`, `write_png`, `write_flipbook`, `tint`; `tools/art/vanilla/` has the reference tiles.
- No Pillow/numpy/ImageMagick is installed and disk is tight (~600 MB), so don't install; palette extraction = `Counter` over the PNG's pixels (see `preview.py`).
- Real vanilla files: `assets.mcasset.cloud/26.3/assets/minecraft/textures/...` or the full bedrock-samples release (`gh release download v1.27.0.22-preview -R Mojang/bedrock-samples`, large).

## Sources
- Blockbench Wiki, **Minecraft Style Guide** (texturing: HSV, ramps and palettes, shading, banding, pillow/pancake shading, dithering, mixels, jaggies, item and block textures, tiling): https://www.blockbench.net/wiki/guides/minecraft-style-guide/
- Planet Minecraft, **Palettes and Hue Shifting**: https://www.planetminecraft.com/blog/tutorial-palettes-and-hue-shifting/
- Planet Minecraft, **Skinning: understanding shading, hue shifting and colors**: https://www.planetminecraft.com/blog/skinning-understanding-shading-hue-shifting-and-colors-5562100/
- Planet Minecraft, **The power of color ... pt 2: lighting and shading**: https://www.planetminecraft.com/blog/the-power-of-color-and-more-----pt-2-lighting-and-shading/
- Minecraft Skins wiki, **Pixel art basics**: https://qqwrxtr.github.io/Minecraft-Skins/tutorials/pixel-art-basics
- Adobe, pixel art colour palettes (ramp steps vs dithering): https://www.adobe.com/uk/products/firefly/discover/pixel-art-colour-palette.html
- Not found: an official Mojang texture style guide or a Jappa guide (searches returned none); the measured tone data above comes from the vanilla tiles themselves.
