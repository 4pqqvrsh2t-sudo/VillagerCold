#!/usr/bin/env python3
"""Critter Hollow blocks (owner's rare biome): Critter Web, Compressed Web, Web Film, six Depleted Ores, the webbed nest shell,
the Critter Nest and the Pheromone Pouch. One generator writes everything: block JSON, geometry, 16x16 tiles (and flipbooks),
terrain_texture entries and en_US.lang. Pure Python. Run from the repo root:  python3 tools/gen_hollow.py
The depleted ores are the real vanilla ore tiles (tools/art/vanilla) eaten hollow; the web is alloy-silver silk with an oily sheen, drawn
here (not the vanilla cobweb). World generation and behaviour (slowing, bounce/stick, light) are main.js's job, not this file's.
"""
import json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gen_vaccine as gv   # noqa: E402
import gen_hygiene as gh   # noqa: E402

BP, RP, VAN = gv.BP, gv.RP, gv.VAN
clamp = gv.clamp
GROUP = {"category": "nature", "group": "vc:itemGroup.name.critter_hollow"}

def h(x, y, seed=0):
    n = (x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)
    n = (n ^ (n >> 13)) * 1274126177
    return ((n ^ (n >> 16)) & 0xFFFF) / 65535.0

def blank(): return [(0, 0, 0, 0)] * 256
def put(px, x, y, c):
    if 0 <= x < 16 and 0 <= y < 16: px[y * 16 + x] = tuple(c) if len(c) == 4 else tuple(c) + (255,)
def tone(c, k): return (clamp(c[0] * k), clamp(c[1] * k), clamp(c[2] * k), 255)
def vt(name): return list(gv.read_png(os.path.join(VAN, name + ".png"))[2])

def line(px, x0, y0, x1, y1, col, thick=False):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        t = i / n
        x, y = round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t)
        put(px, x, y, col)

# ------------------------------------------------------------ silk palette (alloy: cold grey-silver with an oily sheen)
S_LIGHT, S_BASE, S_MID, S_DARK = (214, 220, 226), (164, 172, 184), (116, 124, 138), (72, 78, 92)
SHEEN = [(150, 178, 190), (170, 150, 190), (150, 190, 170)]   # teal / violet / green oil glints

def strand_colour(x, y, seed):
    """Light upper-left strands, darker toward the lower right, a rare oily glint."""
    r = h(x, y, seed)
    if r > 0.97: return SHEEN[int(h(y, x, seed) * 3) % 3]
    k = (x + y) / 30.0
    if r > 0.7 - 0.3 * (1 - k): return S_LIGHT if k < 0.5 else S_BASE
    return S_BASE if k < 0.6 else S_MID

# ------------------------------------------------------------ web (crossed panes, alpha)
def web_tile():
    """A lopsided orb web: irregular radial threads from an off-centre hub, sagging catch threads between them, oily beads."""
    px = blank()
    cx, cy = 7, 8
    ends = [(1, 0), (9, 0), (15, 2), (15, 9), (12, 15), (4, 15), (0, 11), (0, 4)]
    for ex, ey in ends:
        line(px, cx, cy, ex, ey, S_BASE)
    for r in (4, 8):   # catch threads: arcs that sag toward the lower right
        pts = []
        for i, (ex, ey) in enumerate(ends):
            a = math.atan2(ey - cy, ex - cx)
            rr = r + (h(i, r, 3) - 0.5) * 1.6
            pts.append((round(cx + math.cos(a) * rr), round(cy + math.sin(a) * rr + 0.6)))
        for i in range(len(pts)):
            if h(i, r, 5) > 0.15:
                line(px, *pts[i], *pts[(i + 1) % len(pts)], S_MID)
    for i in range(256):   # shade every strand pixel: light upper left, dark lower right
        if px[i][3]:
            x, y = i % 16, i // 16
            px[i] = tuple(strand_colour(x, y, 11)) + (255,)
    put(px, cx, cy, S_LIGHT); put(px, cx - 1, cy - 1, S_LIGHT); put(px, cx + 1, cy, S_DARK)
    for x, y, c in ((5, 5, 0), (10, 10, 1), (12, 5, 2), (4, 11, 1)):   # oily beads with a glint
        put(px, x, y, SHEEN[c]); put(px, x + 1, y + 1, S_DARK)
    return px

def film_tile():
    """The wall film: a dense sheet. Mostly see-through (faint sheen), strands criss-crossing, a few thick folds."""
    px = blank()
    for y in range(16):
        for x in range(16):
            if h(x // 3, y // 3, 4) > 0.5: put(px, x, y, (190, 198, 208, 46))   # faint silky sheet
    for k in range(4):   # diagonal threads, wavering
        x0 = k * 5 - 6
        for y in range(16):
            x = x0 + y + round(math.sin(y * 0.7 + k) * 1.4)
            put(px, x, y, strand_colour(x, y, 21 + k) + ())
    for k in range(3):   # cross threads
        y0 = k * 6 + 1
        for x in range(16):
            y = y0 + round(math.sin(x * 0.6 + k * 2) * 1.6)
            if h(x, k, 9) > 0.18: put(px, x, y, strand_colour(x, y, 33 + k))
    return px

# ------------------------------------------------------------ compressed web (deep-dark look: dark blue-black layered silk)
M_L, M_B, M_M, M_D, M_O = (112, 126, 144), (70, 80, 98), (46, 54, 70), (28, 34, 46), (16, 20, 30)

def mass_tile():
    """Pressed web: horizontal layered threads, each a row of hard tones with light on its top-left, a dark seam below, and
    short vertical tie threads. Dark and matte like the deep dark."""
    px = blank()
    y = 0
    band = 0
    while y < 16:
        hgt = 2 + int(h(band, 1, 2) * 2)
        for k in range(hgt):
            for x in range(16):
                wob = math.sin((x + band * 5) * 0.55) * 0.9
                yy = y + k + round(wob * 0.0)
                if k == 0: c = M_O if h(x, y, 6) > 0.35 else M_D
                elif k == 1: c = M_L if h(x, y, 7) > 0.8 else (M_B if h(x, y, 8) > 0.3 else M_M)
                else: c = M_M if h(x, y, 9) > 0.45 else M_D
                put(px, x, yy % 16, c)
        y += hgt
        band += 1
    for k in range(9):   # ties between layers
        x = int(h(k, 3, 4) * 16); y0 = int(h(k, 5, 4) * 14)
        for j in range(3): put(px, x, y0 + j, M_B if j == 0 else M_M if j == 1 else M_D)
    for x, y in ((3, 4), (11, 9), (7, 13)):   # a faint oily glint, very rare
        put(px, x, y, (96, 120, 140))
    return px

# ------------------------------------------------------------ depleted ores
ORES = {"coal": ("Coal", "coal_ore", "#4a4a4a"), "iron": ("Iron", "iron_ore", "#7a6a5a"), "copper": ("Copper", "copper_ore", "#6a6a58"),
        "gold": ("Gold", "gold_ore", "#7a7258"), "redstone": ("Redstone", "redstone_ore", "#6a5654"), "diamond": ("Diamond", "diamond_ore", "#586a6a")}
DRY = (0.93, 0.86, 0.76)   # grey-brown, dry

def depleted_tile(ore, seed):
    st = vt("stone")
    orep = vt(ORES[ore][1])
    px = []
    for i in range(256):
        c = st[i]
        px.append((clamp(c[0] * DRY[0] * 0.86), clamp(c[1] * DRY[1] * 0.86), clamp(c[2] * DRY[2] * 0.86), 255))
    flecks = [i for i in range(256) if sum(abs(orep[i][k] - st[i][k]) for k in range(3)) > 70]
    for n, i in enumerate(flecks):
        x, y = i % 16, i // 16
        r = h(x, y, seed)
        if r < 0.55:   # eaten out: a pit, dark with a lit lower-right lip
            put(px, x, y, (50, 42, 36))
            if h(x + 1, y, seed) > 0.4: put(px, x + 1, y, (58, 50, 44))
            lip = px[min(255, (y + 1) * 16 + x)] if y < 15 else None
            if y < 15: put(px, x, y + 1, tone(st[(y + 1) * 16 + x], 0.98))
        else:          # a dull remnant: the ore colour drained
            o = orep[i]
            g = (o[0] + o[1] + o[2]) / 3
            put(px, x, y, (clamp(g * 0.55 + o[0] * 0.2), clamp(g * 0.5 + o[1] * 0.2), clamp(g * 0.45 + o[2] * 0.2)))
    for k in range(3):   # extra weathering pits and cracks in the stone itself
        x, y = int(h(k, 1, seed + 9) * 15), int(h(k, 2, seed + 9) * 15)
        put(px, x, y, (44, 38, 32)); put(px, x + 1, y + 1, tone(st[min(255, (y + 1) * 16 + x + 1)], 0.95))
    for x in range(16):   # dry, dusty highlights on the top-left of rough spots
        for y in range(16):
            if h(x, y, seed + 2) > 0.94: put(px, x, y, (150, 138, 120))
    return px

def webbed_tile():
    """The nest shell: a depleted ore block hollowed out, a dark cavity with silk strung across it."""
    px = depleted_tile("iron", 77)
    for y in range(3, 13):
        for x in range(3, 13):
            d = max(abs(x - 7.5), abs(y - 7.5))
            if d < 5 - h(x, y, 5) * 1.2:
                put(px, x, y, (20, 18, 22) if d > 3 else (12, 12, 16))
    for x in range(3, 13):   # lit rim on the lower-right inside edge
        put(px, x, 12, tone(px[12 * 16 + x][:3], 1.15)) if h(x, 12, 3) > 0.5 else None
    for (a, b, c, d) in ((3, 4, 12, 11), (3, 11, 12, 4), (3, 8, 12, 8), (8, 3, 8, 12)):
        line(px, a, b, c, d, S_BASE)
    for i in range(256):
        x, y = i % 16, i // 16
        if px[i][:3] == S_BASE: px[i] = tuple(strand_colour(x, y, 5)) + (255,)
    put(px, 7, 8, S_LIGHT); put(px, 8, 8, S_LIGHT)
    return px

# ------------------------------------------------------------ nest (dead, dry coral-fan look)
N_L, N_B, N_M, N_D, N_O = (150, 134, 116), (118, 104, 90), (92, 80, 70), (66, 57, 50), (40, 34, 30)

def nest_rib_tile():
    """Top of the nest: a ribbed fan seen from above: ribs radiate from the bottom middle, brittle, dry, dark."""
    px = blank()
    cx, cy = 8, 17
    for y in range(16):
        for x in range(16):
            a = math.atan2(x - cx + 0.5, cy - y)
            d = math.hypot(x - cx + 0.5, cy - y)
            rib = math.sin(a * 11) > 0.1
            c = (N_L if (rib and (x + y) % 5 == 0) else N_B) if rib else N_D
            if d > 14.5 + h(x, y, 8) * 1.5: c = N_O
            if h(x, y, 1) > 0.93: c = N_M
            put(px, x, y, c)
    for k in range(6):   # broken, brittle rib tips
        put(px, int(h(k, 4, 2) * 16), int(h(k, 6, 2) * 6), N_O)
    return px

def nest_side_tile():
    px = blank()
    for y in range(16):
        for x in range(16):
            c = N_B if h(x, y, 3) > 0.35 else N_M
            if y < 2: c = N_L if h(x, y, 4) > 0.5 else N_B
            if y > 12: c = N_D
            if x % 4 == 0 and h(x, y, 6) > 0.3: c = N_D   # vertical ribs
            put(px, x, y, c)
    return px

# ------------------------------------------------------------ pheromone pouch (wet membrane, drips)
P_L, P_B, P_M, P_D, P_O = (232, 140, 150), (176, 84, 108), (132, 58, 88), (92, 40, 66), (58, 24, 46)
OOZE = (236, 190, 84); OOZE_D = (190, 130, 50)

def veins(seed):
    v = set()
    for k in range(4):
        x, y = int(h(k, 1, seed) * 16), int(h(k, 2, seed) * 16)
        for _ in range(9):
            v.add((x % 16, y % 16))
            x += (-1, 0, 1)[int(h(x, y, seed + k) * 3) % 3]
            y += 1
    return v

def pouch_frames(n=8):
    vs = veins(5)
    drips = [(3, 0.0), (9, 0.35), (13, 0.7)]
    frames = []
    for f in range(n):
        px = blank()
        for y in range(16):
            for x in range(16):
                r = h(x, y, 12)
                k = (x + y) / 30.0
                c = P_L if (r > 0.9 and k < 0.6) else P_B if r > 0.25 else P_M
                if k > 0.65 and r > 0.4: c = P_M
                if (x, y) in vs: c = P_D if k > 0.35 else P_M
                if (x + 3 * y) % 11 == 0 and r > 0.5: c = P_O
                put(px, x, y, c)
        # a wet gloss glint that crawls over the membrane
        gx = (f * 2 + 2) % 16
        for dx, dy in ((0, 0), (1, 1), (0, 1)): put(px, (gx + dx) % 16, 4 + dy, P_L)
        put(px, (gx + 8) % 16, 11, P_L)
        # slow ooze drips running down
        for x0, ph in drips:
            t = (f / n + ph) % 1.0
            top = int(t * 22) - 6
            for j in range(0, 5):
                y = top + j
                if 0 <= y < 16:
                    put(px, x0, y, OOZE if j in (3, 4) else OOZE_D if j == 2 else tone(px[y * 16 + x0][:3], 1.12))
            if 0 <= top + 4 < 16:
                put(px, x0, top + 4, OOZE)
                put(px, x0 - 1 if x0 > 0 else x0, top + 3, OOZE_D) if top + 3 >= 0 and top + 3 < 16 else None
        frames.append(px)
    return frames

# ------------------------------------------------------------ geometry
def cube(o, s, mat, uvsize=None):
    sx, sy, sz = s
    dims = {"north": (sx, sy), "south": (sx, sy), "east": (sz, sy), "west": (sz, sy), "up": (sx, sz), "down": (sx, sz)}
    return {"origin": o, "size": s, "uv": {f: {"uv": [0, 0], "uv_size": [min(16, d[0]) or 0.1, min(16, d[1]) or 0.1], "material_instance": mat} for f, d in dims.items()}}

def cross_geometry():
    c1 = {"origin": [-8, 0, -0.05], "size": [16, 16, 0.1], "pivot": [0, 8, 0], "rotation": [0, 45, 0],
          "uv": {f: {"uv": [0, 0], "uv_size": [16, 16]} for f in ("north", "south")}}
    c2 = dict(c1, rotation=[0, -45, 0])
    return {"format_version": "1.12.0", "minecraft:geometry": [{"description": {"identifier": "geometry.vc_critter_web", "texture_width": 16, "texture_height": 16},
            "bones": [{"name": "web", "pivot": [0, 0, 0], "cubes": [c1, c2]}]}]}

def nest_geometry():
    """Three geometries by state vc:egg: 0 empty fan, 1 Cave Critter Egg in it, 2 Large Egg (bigger, creamier). A ribbed fan floor with
    four dried-fan petals splayed round the rim, a little web on the floor, and the egg (the incubator's egg cubes) in the middle."""
    def base():
        c = [cube([-7, 0, -7], [14, 1, 14], "side"), cube([-6, 1, -6], [12, 1, 12], "rib"), cube([-5, 2, -5], [10, 0.5, 10], "rib")]
        for (o, sz, piv, rot) in (([-6, 2.5, -7], [12, 4, 0.8], [0, 2.5, -7], [-16, 0, 0]), ([-6, 2.5, 6.2], [12, 4, 0.8], [0, 2.5, 7], [16, 0, 0]),
                                  ([-7, 2.5, -6], [0.8, 4, 12], [-7, 2.5, 0], [0, 0, 16]), ([6.2, 2.5, -6], [0.8, 4, 12], [7, 2.5, 0], [0, 0, -16])):
            d = cube(o, sz, "rib"); d["pivot"] = piv; d["rotation"] = rot; c.append(d)
        c.append(cube([-4, 2.5, -4.5], [3, 0.1, 5], "web"))
        return c
    def geo(ident, extra):
        return {"description": {"identifier": ident, "texture_width": 16, "texture_height": 16},
                "bones": [{"name": "nest", "pivot": [0, 0, 0], "cubes": base() + extra}]}
    return {"format_version": "1.12.0", "minecraft:geometry": [geo("geometry.vc_critter_nest", []),
            geo("geometry.vc_critter_nest_1", gv.egg_cubes(2)), geo("geometry.vc_critter_nest_2", gv.egg_cubes(1))]}

# ------------------------------------------------------------ block json
def block(ident, geometry, mats, secs, color, name_key, extra=None, collision=True, light_damp=None, perms=None):
    comp = {"minecraft:geometry": geometry, "minecraft:material_instances": mats,
            "minecraft:destructible_by_mining": {"seconds_to_destroy": secs}, "minecraft:map_color": color, "minecraft:display_name": name_key}
    if not collision: comp["minecraft:collision_box"] = False
    if light_damp is not None: comp["minecraft:light_dampening"] = light_damp
    comp.update(extra or {})
    return {"format_version": "1.21.60", "minecraft:block": {"description": {"identifier": ident, "menu_category": dict(GROUP)}, "components": comp}}

def mat(tex, render="opaque"): return {"texture": tex, "render_method": render}

def main():
    terrain, lang = {}, []
    def tile(name, px):
        gv.write_png(os.path.join(RP, "textures/blocks", name + ".png"), 16, 16, px)
        terrain[name] = {"textures": "textures/blocks/" + name}
    # 1 critter web
    tile("vc_hollow_web", web_tile())
    gh.dump(os.path.join(RP, "models/blocks", "critter_web.geo.json"), cross_geometry())
    gh.dump(os.path.join(BP, "blocks", "critter_web.json"), block("vc:critter_web", "geometry.vc_critter_web", {"*": mat("vc_hollow_web", "alpha_test")}, 0.3, "#a4acb8", "tile.vc:critter_web.name",
            {"minecraft:destructible_by_explosion": {"explosion_resistance": 0}, "minecraft:flammable": {"catch_chance_modifier": 5, "destroy_chance_modifier": 20}}, collision=False, light_damp=0))
    lang.append("tile.vc:critter_web.name=Critter Web")
    lang.append("itemGroup.name.vc:critter_hollow=Critter Hollow")
    # 2 compressed web
    tile("vc_hollow_web_mass", mass_tile())
    gh.dump(os.path.join(BP, "blocks", "critter_web_mass.json"), block("vc:critter_web_mass", "minecraft:geometry.full_block", {"*": mat("vc_hollow_web_mass")}, 1.0, "#46505f", "tile.vc:critter_web_mass.name"))
    lang.append("tile.vc:critter_web_mass.name=Compressed Critter Web")
    # 3 web film (a one-face panel, like the limewash coat)
    tile("vc_hollow_web_film", film_tile())
    gh.dump(os.path.join(RP, "models/blocks", "web_film.geo.json"), gh.panel_geometry("geometry.vc_web_film", 0.2))
    wf = gh.panel_block_json("vc:web_film", "geometry.vc_web_film", "vc_hollow_web_film", "blend", 0.2, 0.2, "tile.vc:web_film.name", "#a4acb8")
    wf["minecraft:block"]["description"]["menu_category"] = dict(GROUP)
    gh.dump(os.path.join(BP, "blocks", "web_film.json"), wf)
    lang.append("tile.vc:web_film.name=Web Film")
    # 4 depleted ores
    for i, (ore, (label, _src, col)) in enumerate(ORES.items()):
        tile("vc_hollow_depleted_" + ore, depleted_tile(ore, 100 + i * 7))
        gh.dump(os.path.join(BP, "blocks", "depleted_%s.json" % ore), block("vc:depleted_" + ore, "minecraft:geometry.full_block", {"*": mat("vc_hollow_depleted_" + ore)}, 2.5, col, "tile.vc:depleted_%s.name" % ore,
                {"minecraft:destructible_by_explosion": {"explosion_resistance": 6}}))
        lang.append("tile.vc:depleted_%s.name=Depleted %s Ore" % (ore, label))
    tile("vc_hollow_depleted_webbed", webbed_tile())
    gh.dump(os.path.join(BP, "blocks", "depleted_ore_webbed.json"), block("vc:depleted_ore_webbed", "minecraft:geometry.full_block", {"*": mat("vc_hollow_depleted_webbed")}, 2.0, "#4a4440", "tile.vc:depleted_ore_webbed.name",
            {"minecraft:destructible_by_explosion": {"explosion_resistance": 4}}))
    lang.append("tile.vc:depleted_ore_webbed.name=Webbed Hollow Ore")
    # 5 nest
    tile("vc_hollow_nest_rib", nest_rib_tile()); tile("vc_hollow_nest_side", nest_side_tile())
    gh.dump(os.path.join(RP, "models/blocks", "critter_nest.geo.json"), nest_geometry())
    gh.dump(os.path.join(BP, "blocks", "critter_nest.json"), block("vc:critter_nest", "geometry.vc_critter_nest",
            {"*": mat("vc_hollow_nest_side", "alpha_test"), "side": mat("vc_hollow_nest_side", "alpha_test"), "rib": mat("vc_hollow_nest_rib", "alpha_test"), "web": mat("vc_hollow_web_film", "alpha_test"),
             "critter": mat("vc_inc_critter", "alpha_test"), "critter_pit": mat("vc_inc_critter_pit", "alpha_test"), "egg_large": mat("vc_inc_egg_large", "alpha_test")}, 0.8, "#766a5c", "tile.vc:critter_nest.name",
            {"minecraft:collision_box": {"origin": [-8, 0, -8], "size": [16, 3, 16]}, "minecraft:selection_box": {"origin": [-8, 0, -8], "size": [16, 6, 16]}, "minecraft:light_dampening": 0}))
    nb = json.load(open(os.path.join(BP, "blocks", "critter_nest.json")))
    nb["minecraft:block"]["description"]["states"] = {"vc:egg": [0, 1, 2]}
    nb["minecraft:block"]["permutations"] = [{"condition": "q.block_state('vc:egg') == %d" % n, "components": {"minecraft:geometry": "geometry.vc_critter_nest_%d" % n}} for n in (1, 2)]
    gh.dump(os.path.join(BP, "blocks", "critter_nest.json"), nb)
    lang.append("tile.vc:critter_nest.name=Critter Nest")
    # 6 pheromone pouch (animated, glows a little)
    fr = pouch_frames()
    gv.write_flipbook("vc_hollow_pouch", fr, 6, list(range(len(fr))))
    terrain["vc_hollow_pouch"] = {"textures": "textures/blocks/vc_hollow_pouch"}
    gh.dump(os.path.join(BP, "blocks", "pheromone_pouch.json"), block("vc:pheromone_pouch", "minecraft:geometry.full_block", {"*": mat("vc_hollow_pouch")}, 0.8, "#b0546c", "tile.vc:pheromone_pouch.name",
            {"minecraft:light_emission": 5, "minecraft:destructible_by_explosion": {"explosion_resistance": 1}}))
    lang.append("tile.vc:pheromone_pouch.name=Pheromone Pouch")
    gh.ensure_json_keys(os.path.join(RP, "textures/terrain_texture.json"), "texture_data", terrain)
    gh.ensure_lang(lang)
    print("wrote", len(terrain), "tiles,", len(lang), "names")

if __name__ == "__main__":
    main()
