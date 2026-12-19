#!/usr/bin/env python3
"""Headless pose renderer: see a Bedrock entity geometry + animation without a device (pure Python, standard library only).

  python3 tools/render_pose.py --mob cave_critter --anim sleep --t 0.6 --out /tmp/pose.png
  python3 tools/render_pose.py --mob cave_critter --anim run:1 --vars spd=5,ph=2.0 --t 0 --views front,side,three --out run.png
  python3 tools/render_pose.py --mob cave_critter --anim attack_c:1 --vars at=0.5 --props vc:hostile=1 --out slam.png
  python3 tools/render_pose.py --mob critter --anim hollow --t 1.0 --out hollow.png
  python3 tools/render_pose.py --mob cave_critter --anim sleep --sheet 0,0.4,0.8,1.2 --out sheet.png   (one row of times)

Reads VillagerCold_RP/models/entity/vc_<mob>.geo.json, animations/vc_<mob>.animation.json and the skin PNG, evaluates the Molang
subset the animations use (math.*, q./query./v./variable. names, ternaries, && || ! comparisons, q.property('x')), samples keyframes
(linear and catmullrom) and draws a z-buffered, textured, face-shaded orthographic view. `--anim a:0.5,b` mixes animations with
weights (controller weights like `v.var == 1` -> pass `--vars var=1` and the weight yourself). Variables: --vars spd=3,ph=1 (v.*),
--q anim_time=1.2 (q.*; anim_time and life_time default to --t), --props vc:hostile=1 (q.property).

CONVENTIONS (confirmed against a screenshot, Dec 18): rotation angles are LEFT-handed for every axis, i.e. a bone with X = -90 swings
forward (-z), X = +30 on a leg puts the foot back, Z positive on the left-hand-side bone (x > 0)... see tools/ANIM_NOTES.md. Order: X first,
then Y, then Z (the vertex is rotated about the pivot by X, then Y, then Z)."""
import sys, os, json, math, zlib, struct, argparse, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
RP = os.path.join(ROOT, "VillagerCold_RP")

# ---------------------------------------------------------------- PNG
def read_png(path):
    d = open(path, "rb").read()
    assert d[:8] == b"\x89PNG\r\n\x1a\n"
    p = 8; idat = b""; w = h = ct = bd = 0; pal = None; trns = None
    while p < len(d):
        n, t = struct.unpack(">I4s", d[p:p + 8]); body = d[p + 8:p + 8 + n]; p += 12 + n
        if t == b"IHDR": w, h, bd, ct = struct.unpack(">IIBB", body[:10])
        elif t == b"PLTE": pal = body
        elif t == b"tRNS": trns = body
        elif t == b"IDAT": idat += body
    raw = zlib.decompress(idat); ch = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[ct]; bpp = max(1, ch * bd // 8); stride = (w * ch * bd + 7) // 8
    out = []; prev = bytearray(stride); q = 0
    for _ in range(h):
        f = raw[q]; line = bytearray(raw[q + 1:q + 1 + stride]); q += 1 + stride
        for i in range(stride):
            a = line[i - bpp] if i >= bpp else 0; b = prev[i]; c = prev[i - bpp] if i >= bpp else 0
            if f == 1: line[i] = (line[i] + a) & 255
            elif f == 2: line[i] = (line[i] + b) & 255
            elif f == 3: line[i] = (line[i] + (a + b) // 2) & 255
            elif f == 4:
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        out.append(line); prev = line
    px = []
    for y in range(h):
        row = []
        for x in range(w):
            if ct == 6: row.append(tuple(out[y][x * 4:x * 4 + 4]))
            elif ct == 2: row.append(tuple(out[y][x * 3:x * 3 + 3]) + (255,))
            elif ct == 0: g = out[y][x]; row.append((g, g, g, 255))
            elif ct == 4: g = out[y][x * 2]; row.append((g, g, g, out[y][x * 2 + 1]))
            elif ct == 3:
                i = out[y][x] if bd == 8 else 0; row.append((pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], trns[i] if trns and i < len(trns) else 255))
        px.append(row)
    return w, h, px

def write_png(path, w, h, rows):
    raw = b"".join(b"\x00" + bytes(c for px in row for c in px) for row in rows)
    def chunk(t, b): return struct.pack(">I", len(b)) + t + b + struct.pack(">I", zlib.crc32(t + b) & 0xffffffff)
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))

# ---------------------------------------------------------------- Molang
TOK = re.compile(r"\s*(?:(\d+\.?\d*(?:e[-+]?\d+)?)|([A-Za-z_][A-Za-z_0-9.]*)|('[^']*')|(&&|\|\||==|!=|<=|>=|[-+*/<>!?:(),=;]))")
def tokenize(s):
    out = []; p = 0; s = s.strip()
    while p < len(s):
        m = TOK.match(s, p)
        if not m: raise ValueError("molang: bad char at %d in %r" % (p, s))
        p = m.end(); out.append(next(g for g in m.groups() if g is not None) if m.group(1) is None else float(m.group(1)))
    return out

class Molang:
    def __init__(self, env): self.env = env  # env: dict with 'v', 'q', 'props'
    def run(self, src):
        if isinstance(src, (int, float)): return float(src)
        t = tokenize(src); self.t = t; self.i = 0; val = 0.0
        while self.i < len(t):
            if t[self.i] == ";": self.i += 1; continue
            val = self.stmt()
        return val
    def peek(self): return self.t[self.i] if self.i < len(self.t) else None
    def eat(self): x = self.t[self.i]; self.i += 1; return x
    def stmt(self):
        if self.i + 1 < len(self.t) and isinstance(self.t[self.i], str) and self.t[self.i + 1] == "=" and re.match(r"(v|variable)\.", self.t[self.i]):
            name = self.eat().split(".", 1)[1]; self.eat(); val = self.expr(); self.env["v"][name] = val; return val
        return self.expr()
    def expr(self):
        c = self.orx()
        if self.peek() == "?":
            self.eat(); a = self.expr()
            if self.peek() == ":": self.eat(); b = self.expr()
            else: b = 0.0
            return a if c else b
        return c
    def orx(self):
        a = self.andx()
        while self.peek() == "||": self.eat(); b = self.andx(); a = 1.0 if (a or b) else 0.0
        return a
    def andx(self):
        a = self.cmp()
        while self.peek() == "&&": self.eat(); b = self.cmp(); a = 1.0 if (a and b) else 0.0
        return a
    def cmp(self):
        a = self.add()
        while self.peek() in ("==", "!=", "<", ">", "<=", ">="):
            o = self.eat(); b = self.add()
            a = float({"==": a == b, "!=": a != b, "<": a < b, ">": a > b, "<=": a <= b, ">=": a >= b}[o])
        return a
    def add(self):
        a = self.mul()
        while self.peek() in ("+", "-"):
            o = self.eat(); b = self.mul(); a = a + b if o == "+" else a - b
        return a
    def mul(self):
        a = self.unary()
        while self.peek() in ("*", "/"):
            o = self.eat(); b = self.unary(); a = a * b if o == "*" else (a / b if b else 0.0)
        return a
    def unary(self):
        if self.peek() == "-": self.eat(); return -self.unary()
        if self.peek() == "!": self.eat(); return 0.0 if self.unary() else 1.0
        return self.prim()
    def prim(self):
        x = self.eat()
        if isinstance(x, float): return x
        if x == "(": v = self.expr(); self.eat(); return v
        if isinstance(x, str) and x.startswith("'"): return x[1:-1]
        if self.peek() == "(":
            self.eat(); args = []
            if self.peek() != ")":
                args.append(self.expr())
                while self.peek() == ",": self.eat(); args.append(self.expr())
            self.eat(); return self.call(x, args)
        return self.var(x)
    def var(self, n):
        n = n.replace("variable.", "v.", 1).replace("query.", "q.", 1)
        if n.startswith("v."): return self.env["v"].get(n[2:], 0.0)
        if n.startswith("q."): return self.env["q"].get(n[2:], 0.0)
        if n == "math.pi": return math.pi
        if n == "true": return 1.0
        if n == "false": return 0.0
        return 0.0
    def call(self, n, a):
        n = n.replace("query.", "q.", 1)
        r = math.radians
        f = {"math.sin": lambda: math.sin(r(a[0])), "math.cos": lambda: math.cos(r(a[0])), "math.abs": lambda: abs(a[0]),
             "math.clamp": lambda: max(a[1], min(a[2], a[0])), "math.lerp": lambda: a[0] + (a[1] - a[0]) * a[2],
             "math.max": lambda: max(a[0], a[1]), "math.min": lambda: min(a[0], a[1]), "math.sqrt": lambda: math.sqrt(max(0, a[0])),
             "math.mod": lambda: a[0] % a[1] if a[1] else 0.0, "math.floor": lambda: math.floor(a[0]), "math.ceil": lambda: math.ceil(a[0]),
             "math.round": lambda: round(a[0]), "math.pow": lambda: a[0] ** a[1], "math.random": lambda: (a[0] + a[1]) / 2.0,
             "math.sign": lambda: (a[0] > 0) - (a[0] < 0), "math.exp": lambda: math.exp(a[0]), "math.trunc": lambda: math.trunc(a[0]),
             "q.property": lambda: float(self.env["props"].get(a[0], 0.0)), "q.position": lambda: 0.0}.get(n)
        if f is None: return 0.0
        return float(f())

# ---------------------------------------------------------------- animation sampling
def lerp3(a, b, f): return [a[i] + (b[i] - a[i]) * f for i in range(3)]

def eval_channel(mol, ch, t, key):
    """one channel (rotation/position/scale) of one bone at time t -> [x, y, z]"""
    if isinstance(ch, (int, float, str)): ch = [ch] * 3 if key == "scale" else ch
    if isinstance(ch, list): return [mol.run(c) for c in ch]
    if isinstance(ch, dict):
        if "vector" in ch: return [mol.run(c) for c in ch["vector"]]
        pts = []
        for k, v in ch.items():
            try: tk = float(k)
            except ValueError: continue
            if isinstance(v, dict): v = v.get("post", v.get("pre", [0, 0, 0]))
            pts.append((tk, [mol.run(c) for c in v] if isinstance(v, list) else [mol.run(v)] * 3, isinstance(ch[k], dict) and ch[k].get("lerp_mode") == "catmullrom"))
        pts.sort(key=lambda p: p[0])
        if not pts: return [0, 0, 0]
        if t <= pts[0][0]: return pts[0][1]
        if t >= pts[-1][0]: return pts[-1][1]
        for i in range(len(pts) - 1):
            if pts[i][0] <= t <= pts[i + 1][0]:
                f = (t - pts[i][0]) / ((pts[i + 1][0] - pts[i][0]) or 1)
                if pts[i][2] or pts[i + 1][2]:   # catmull-rom through the neighbours
                    p0 = pts[max(0, i - 1)][1]; p1 = pts[i][1]; p2 = pts[i + 1][1]; p3 = pts[min(len(pts) - 1, i + 2)][1]
                    return [0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f * f + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * f ** 3) for j in range(3)]
                return lerp3(pts[i][1], pts[i + 1][1], f)
    return [0, 0, 0]

# ---------------------------------------------------------------- geometry
class Bone:
    def __init__(s, d, W, H):
        s.name = d["name"]; s.parent = d.get("parent"); s.pivot = d.get("pivot", [0, 0, 0]); s.rot = d.get("rotation", [0, 0, 0])
        s.cubes = d.get("cubes", []); s.W, s.H = W, H

def load_geo(path):
    g = json.load(open(path))["minecraft:geometry"][0]
    desc = g["description"]; W, H = desc.get("texture_width", 64), desc.get("texture_height", 64)
    return {b["name"]: Bone(b, W, H) for b in g["bones"]}, W, H

def rotate(p, pv, rot):
    """left-handed rotation about the pivot, X first, then Y, then Z (angles in degrees)"""
    x, y, z = p[0] - pv[0], p[1] - pv[1], p[2] - pv[2]
    a = math.radians(rot[0]); y, z = y * math.cos(a) + z * math.sin(a), z * math.cos(a) - y * math.sin(a)
    a = math.radians(rot[1]); x, z = x * math.cos(a) - z * math.sin(a), z * math.cos(a) + x * math.sin(a)
    a = math.radians(rot[2]); x, y = x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a)
    return [x + pv[0], y + pv[1], z + pv[2]]

def pose(bones, anims, env):
    """-> {bone: (rotation[3], position[3], scale[3])}, animations summed (bind pose rotation added)"""
    mol = Molang(env); out = {n: [list(b.rot), [0, 0, 0], [1, 1, 1]] for n, b in bones.items()}
    for adef, w in anims:
        t = env["q"].get("anim_time", 0.0)
        if adef.get("loop") is False or adef.get("animation_length"): t = min(t, adef.get("animation_length", t))
        for bn, ch in adef.get("bones", {}).items():
            if bn not in out: continue
            if adef.get("override_previous_animation"): out[bn] = [list(bones[bn].rot), [0, 0, 0], [1, 1, 1]]
            if "rotation" in ch:
                r = eval_channel(mol, ch["rotation"], t, "rotation"); out[bn][0] = [out[bn][0][i] + r[i] * w for i in range(3)]
            if "position" in ch:
                r = eval_channel(mol, ch["position"], t, "position"); out[bn][1] = [out[bn][1][i] + r[i] * w for i in range(3)]
            if "scale" in ch:
                r = eval_channel(mol, ch["scale"], t, "scale"); out[bn][2] = [out[bn][2][i] * (1 + (r[i] - 1) * w) for i in range(3)]
    return out

FACES = {  # name -> (top-left corner (as cube fractions), u axis, v axis, normal)
    "north": ((1, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, -1)), "south": ((0, 1, 1), (1, 0, 0), (0, -1, 0), (0, 0, 1)),
    "east": ((1, 1, 1), (0, 0, -1), (0, -1, 0), (1, 0, 0)), "west": ((0, 1, 0), (0, 0, 1), (0, -1, 0), (-1, 0, 0)),
    "up": ((0, 1, 0), (1, 0, 0), (0, 0, 1), (0, 1, 0)), "down": ((0, 0, 1), (1, 0, 0), (0, 0, -1), (0, -1, 0))}

def box_uv(u, v, sx, sy, sz):
    return {"up": ([u + sz, v], [sx, sz]), "down": ([u + sz + sx, v], [sx, sz]), "east": ([u, v + sz], [sz, sy]), "north": ([u + sz, v + sz], [sx, sy]),
            "west": ([u + sz + sx, v + sz], [sz, sy]), "south": ([u + 2 * sz + sx, v + sz], [sx, sy])}

def world_chain(bones, name, posed):
    """transform stack (leaf first) for a bone: [(pivot, rot, pos, scale), ...]"""
    st = []; n = name
    while n:
        b = bones[n]; r, p, s = posed[n]; st.append((b.pivot, r, p, s)); n = b.parent
    return st

def xform(pt, stack):
    for pv, r, pos, sc in stack:
        pt = [pv[i] + (pt[i] - pv[i]) * sc[i] for i in range(3)]
        pt = rotate(pt, pv, r); pt = [pt[i] + pos[i] for i in range(3)]
    return pt

def inv_xform(pt, stack):
    """world point -> the bone's local frame (undoes xform: translate, rotate, scale, from the root down)"""
    for pv, r, pos, sc in reversed(stack):
        pt = [pt[i] - pos[i] for i in range(3)]
        x, y, z = pt[0] - pv[0], pt[1] - pv[1], pt[2] - pv[2]
        a = -math.radians(r[2]); x, y = x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a)
        a = -math.radians(r[1]); x, z = x * math.cos(a) - z * math.sin(a), z * math.cos(a) + x * math.sin(a)
        a = -math.radians(r[0]); y, z = y * math.cos(a) + z * math.sin(a), z * math.cos(a) - y * math.sin(a)
        pt = [pv[0] + x / (sc[0] or 1), pv[1] + y / (sc[1] or 1), pv[2] + z / (sc[2] or 1)]
    return pt

def clip_report(bones, posed, victims=("head", "jaw"), movers=("arm", "forearm", "hand", "finger", "tip", "thumb"), shrink=0.25):
    """points on every mover cube (corners, edge and face centres) that lie inside a victim bone's cubes: [(mover bone, victim, depth)]"""
    found = {}
    for vn in [n for n in bones if n in victims]:
        vst = world_chain(bones, vn, posed)
        for mn, mb in bones.items():
            if not mb.cubes or not mn.startswith(movers) or mn == vn: continue
            mst = world_chain(bones, mn, posed)
            for c in mb.cubes:
                o, sz = c["origin"], c["size"]
                for fx in (0, .5, 1):
                    for fy in (0, .5, 1):
                        for fz in (0, .5, 1):
                            w = xform([o[0] + sz[0] * fx, o[1] + sz[1] * fy, o[2] + sz[2] * fz], mst)
                            l = inv_xform(w, vst)
                            for vc in bones[vn].cubes:
                                vo, vs = vc["origin"], vc["size"]
                                d = min(min(l[i] - vo[i] - shrink, vo[i] + vs[i] - shrink - l[i]) for i in range(3))
                                if d > 0:
                                    k = (mn, vn); found[k] = max(found.get(k, 0), round(d, 2))
    return sorted((m, v, d) for (m, v), d in found.items())

def build_tris(bones, posed, tex, tw, th):
    sx_, sy_ = tex[0] / tw, tex[1] / th; tris = []
    hidden = ()
    for name, b in bones.items():
        if name.startswith(("rock", "stone")) and not SHOW_ROCKS: continue
        st = world_chain(bones, name, posed)
        if not b.cubes: continue
        for c in b.cubes:
            o = c["origin"]; s = c["size"]; inf = c.get("inflate", 0)
            o = [o[i] - inf for i in range(3)]; s = [s[i] + 2 * inf for i in range(3)]
            uv = c.get("uv"); faces = box_uv(uv[0], uv[1], *[int(x) for x in s]) if isinstance(uv, list) else None
            for fn, (tl, ua, va, nm) in FACES.items():
                if isinstance(uv, dict):
                    if fn not in uv: continue
                    fu = (uv[fn]["uv"], uv[fn].get("uv_size", [0, 0]))
                else: fu = faces[fn]
                def P(a, bb):  # point on the face at (a,b) in 0..1 across u,v
                    return [o[i] + s[i] * (tl[i] + ua[i] * a + va[i] * bb) for i in range(3)]
                quad = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)]
                if "rotation" in c:
                    cp = c.get("pivot", [0, 0, 0]); quad = [rotate(q, cp, c["rotation"]) for q in quad]
                    nmv = rotate(nm, [0, 0, 0], c["rotation"])
                else: nmv = nm
                quad = [xform(q, st) for q in quad]; n0 = xform([nmv[0], nmv[1], nmv[2]], [(b0, r, p, sc) for (b0, r, p, sc) in st])  # normal approx below
                a0 = xform([0, 0, 0], st); nn = [n0[i] - a0[i] for i in range(3)]
                l = math.sqrt(sum(x * x for x in nn)) or 1; nn = [x / l for x in nn]
                u0, v0 = fu[0]; uw, vh = fu[1]
                if c.get("mirror") and not isinstance(uv, dict): pass
                uvq = [((u0 + uw * a) * sx_, (v0 + vh * bb) * sy_) for a, bb in ((0, 0), (1, 0), (1, 1), (0, 1))]
                tris.append((quad, uvq, nn))
    return tris

def raster(tris, tex, W, H, yaw, pitch, scale, cx, cy, size):
    cyw, syw, cp, sp = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), math.cos(math.radians(pitch)), math.sin(math.radians(pitch))
    def cam(p):  # model x east, y up, z south; camera looks along -z at yaw 0 (front view = seen from -z)
        x, y, z = p[0], p[1], p[2]
        x, z = x * cyw + z * syw, -x * syw + z * cyw
        y, z = y * cp - z * sp, y * sp + z * cp
        return x, y, z
    img = [[(34, 36, 44)] * size for _ in range(size)]; zb = [[1e9] * size for _ in range(size)]
    light = (0.35, 0.8, -0.5); ll = math.sqrt(sum(x * x for x in light)); light = [x / ll for x in light]
    tw_, th_, px = tex
    for quad, uvq, nn in tris:
        pts = [cam(q) for q in quad]
        n = cam(nn); n0 = cam([0, 0, 0]); n = [n[i] - n0[i] for i in range(3)]
        if n[2] > 0.001: continue   # back face (normal pointing away from the camera)
        shade = 0.45 + 0.55 * max(0.0, -(n[0] * light[0] * -1 + n[1] * light[1] + n[2] * light[2] * -1)) if False else 0.5 + 0.5 * max(0.0, n[0] * -light[0] + n[1] * light[1] - n[2] * light[2])
        sc = [(cx + p[0] * scale, cy - p[1] * scale, p[2]) for p in pts]
        for tri in ((0, 1, 2), (0, 2, 3)):
            (x0, y0, z0), (x1, y1, z1), (x2, y2, z2) = [sc[i] for i in tri]
            den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
            if abs(den) < 1e-9: continue
            xs = (min(x0, x1, x2), max(x0, x1, x2)); ys = (min(y0, y1, y2), max(y0, y1, y2))
            for py in range(max(0, int(ys[0])), min(size, int(ys[1]) + 1)):
                for pxx in range(max(0, int(xs[0])), min(size, int(xs[1]) + 1)):
                    a = ((y1 - y2) * (pxx + .5 - x2) + (x2 - x1) * (py + .5 - y2)) / den; b = ((y2 - y0) * (pxx + .5 - x2) + (x0 - x2) * (py + .5 - y2)) / den; c = 1 - a - b
                    if a < -0.001 or b < -0.001 or c < -0.001: continue
                    z = a * z0 + b * z1 + c * z2
                    if z >= zb[py][pxx]: continue
                    u = a * uvq[tri[0]][0] + b * uvq[tri[1]][0] + c * uvq[tri[2]][0]; v = a * uvq[tri[0]][1] + b * uvq[tri[1]][1] + c * uvq[tri[2]][1]
                    t = px[min(th_ - 1, max(0, int(v)))][min(tw_ - 1, max(0, int(u)))]
                    if t[3] < 128: continue
                    zb[py][pxx] = z; img[py][pxx] = (int(t[0] * shade), int(t[1] * shade), int(t[2] * shade))
    return img

def fit(tris, yaw, pitch, size):
    """scale and centre that keep the whole model in view (one fixed scale per call, so a sheet of poses is comparable)"""
    cyw, syw, cp, sp = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)), math.cos(math.radians(pitch)), math.sin(math.radians(pitch))
    xs = []; ys = []
    for quad, _, _ in tris:
        for p in quad:
            x = p[0] * cyw + p[2] * syw; z = -p[0] * syw + p[2] * cyw; y = p[1] * cp - z * sp
            xs.append(x); ys.append(y)
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    sc = 0.9 * size / max(x1 - x0, y1 - y0, 1)
    return sc, size / 2 - (x0 + x1) / 2 * sc, size / 2 + (y0 + y1) / 2 * sc

# ---------------------------------------------------------------- CLI
SHOW_ROCKS = False
SKINS = {"cave_critter": ["textures/entity/vc_cave_critter.png"], "critter": ["textures/entity/vc_critter.png"]}

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--mob", default="cave_critter"); ap.add_argument("--anim", default="")
    ap.add_argument("--t", type=float, default=0.0); ap.add_argument("--vars", default=""); ap.add_argument("--q", default=""); ap.add_argument("--props", default="")
    ap.add_argument("--views", default="front,side,three"); ap.add_argument("--size", type=int, default=240); ap.add_argument("--sheet", default="")
    ap.add_argument("--skin", default=""); ap.add_argument("--enraged", action="store_true", help="enraged skin and the stone shards"); ap.add_argument("--out", default="pose.png"); ap.add_argument("--list", action="store_true"); ap.add_argument("--clip", action="store_true", help="report hand/finger/arm cubes that poke into the head or body at each time")
    a = ap.parse_args()
    bones, gw, gh = load_geo(os.path.join(RP, "models/entity/vc_%s.geo.json" % a.mob))
    adefs = json.load(open(os.path.join(RP, "animations/vc_%s.animation.json" % a.mob)))["animations"]
    if a.list: print("\n".join(k.split(".")[-1] for k in adefs)); return
    global SHOW_ROCKS
    SHOW_ROCKS = a.enraged
    if a.enraged and not a.skin: a.skin = os.path.join(RP, "textures/entity/vc_%s_enraged.png" % a.mob)
    skin = a.skin or os.path.join(RP, SKINS.get(a.mob, ["textures/entity/vc_%s.png" % a.mob])[0])
    tw, th, px = read_png(skin); tex = (tw, th, px)
    anims = []
    for part in [p for p in a.anim.split(",") if p]:
        n, _, w = part.partition(":"); key = "animation.vc_%s.%s" % (a.mob, n)
        if key not in adefs: sys.exit("no animation %s (use --list)" % n)
        anims.append((adefs[key], float(w or 1)))
    def kv(s): return {k.strip(): float(v) for k, _, v in (x.partition("=") for x in s.split(",") if x)}
    vv = {"spd": 0.0, "ph": 0.0, "at": 0.0, "var": 0.0, "seed": 3.0}; vv.update(kv(a.vars))
    props = kv(a.props)
    views = {"front": (0, 8), "side": (90, 8), "three": (35, 14), "back": (180, 8), "top": (0, 70)}
    times = [float(x) for x in a.sheet.split(",")] if a.sheet else [a.t]
    cols = []
    for t in times:
        q = {"anim_time": t, "life_time": t}; q.update(kv(a.q))
        posed = pose(bones, anims, {"v": dict(vv), "q": q, "props": props})
        if a.clip:
            rep = clip_report(bones, posed, ("head", "jaw")) + clip_report(bones, posed, ("body",), movers=("hand", "finger", "tip", "thumb", "forearm"))
            print("t=%.2f clip: %s" % (t, "none" if not rep else "; ".join("%s in %s by %.2f" % r for r in rep)))
        tris = build_tris(bones, posed, tex, gw, gh)
        for vn in (a.sheet and ["three"] or [v for v in a.views.split(",") if v]):
            yaw, pitch = views[vn]
            sc, cx, cy = fit(tris, yaw, pitch, a.size)
            cols.append(raster(tris, tex, a.size, a.size, yaw, pitch, sc, cx, cy, a.size))
    rows = [sum((c[y] for c in cols), []) for y in range(a.size)]
    write_png(a.out, a.size * len(cols), a.size, rows)
    print("wrote", a.out, "%dx%d" % (a.size * len(cols), a.size))

if __name__ == "__main__":
    main()
