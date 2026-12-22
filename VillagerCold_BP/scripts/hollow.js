// Villager Cold: the Critter Hollow (owner's idea, Dec 16): a rare, very large cavity deep in the earth, slung with Critter web and lit only by
// the pheromone pouch hanging in its middle. It is planned here as a list of block edits [x, y, z, id] that main.js lays down a slice a tick
// (the same way as a meteor site). Pure planning: nothing here touches the world, so the self test can run it on its own.
//
// What it makes (owner's words in quotes):
//   - "a very large cavity in the earth", a dome with a wobbly rim, floor 14+ blocks under the ground and well below sea level, deepslate and tuff.
//   - "sticky cobwebs ... alloy and silky ... everywhere and connected to the ceiling": vc:critter_web strands hung from the roof and slung
//     from the rim piles to the pouch and across the cavity.
//   - "several groups ... piled up and compressed Critter web blocks" where floor, wall and roof meet: vc:critter_web_mass (slime-like).
//   - "in the center is this large oozing pouch": a blob of vc:pheromone_pouch hung from the roof on a web mass stalk.
//   - "nests": at least 3 depleted ores (vc:depleted_*) round a hollowed one filled with web (vc:depleted_ore_webbed), a dry nest fan
//     (vc:critter_nest) holding the Critter Egg (state vc:egg 1), web on top.
//   - "several veins of depleted ore" in the walls.
//   - "tons of Critters and Critter eggs" at the bottom: plan.tp is where the first brood hatches, crowded round the pouch and the nests.
//   - Two ways in: under a random biome (hidden), or a shaft from a meteor pit that goes "down and down", webbier the deeper it goes (opts.shaft).
import { HOLLOW_R, HOLLOW_H, HOLLOW_NESTS, HOLLOW_BROOD, HOLLOW_PILLARS, HOLLOW_BRACES, HOLLOW_ARCHES, HOLLOW_CLIFFS, HOLLOW_POUCHES, HOLLOW_SPIRALS, HOLLOW_FLOOR_VEINS, HOLLOW_HUDDLES, HOLLOW_HUDDLE_SIZE, HOLLOW_ENCASED, BIOFILM_ON_FRAME, BIOFILM_VEINS, BIOFILM_MAX, BIOFILM_HANG_CHANCE, BIOFILM_NERVES, HOLLOW_WATER_CLEAR } from "./config.js";

const ORES = ["coal", "iron", "copper", "gold", "redstone", "diamond"];
const WALL = /^minecraft:(stone|deepslate|tuff|granite|diorite|andesite|dirt|gravel|calcite|cobblestone|sandstone|red_sandstone|terracotta|[a-z_]*ore)$/;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function* hollowPlanGen(cx, cz, seed, topAt, typeAt, opts) {
  opts = opts || {};
  // the plan is worked out a slice at a time between game ticks: every hot loop gives the tick back after SLICE_MS (owner, Dec 18: the game lagged
  // whenever a site was made; one slice of the old plan ran for a whole second on a PC, far longer on a phone)
  let T0 = Date.now();
  const SLICE_MS = 3;
  const R0 = rng(seed ^ 0x0110110);
  const rr = (a) => a[0] + R0() * (a[1] - a[0]);
  const pick = (a) => a[Math.floor(R0() * a.length)];
  const sy = topAt(cx, cz);
  if (/water|lava|ice/.test(typeAt(cx, sy, cz))) return null;

  // size and depth: the floor well below the ground (deep dark territory), the roof at least 14 under the surface
  const H = Math.round(rr(HOLLOW_H));
  const Rx = Math.round(rr(HOLLOW_R));
  const Rz = Math.round(rr(HOLLOW_R));
  let floorY = Math.max(-52, Math.min(sy - 70, 24));
  if (floorY + H > sy - 14) floorY = sy - 14 - H;
  if (floorY < -56) return null; // the ground is too low here for a cavity that size
  const p1 = R0() * 6.28, p2 = R0() * 6.28, p3 = R0() * 6.28, p4 = R0() * 6.28, p5 = R0() * 6.28;
  const rim = (th) => 1 + 0.14 * Math.sin(3 * th + p1) + 0.09 * Math.sin(5 * th + p2) + 0.05 * Math.sin(8 * th + p3);
  const d2At = (x, z) => {
    const dx = (x - cx) / Rx, dz = (z - cz) / Rz;
    const r = rim(Math.atan2(dz, dx));
    return (dx * dx + dz * dz) / (r * r);
  };
  const wob = (x, z) => Math.sin(x * 0.35 + p4) * Math.sin(z * 0.31 + p5);
  // each column of the cavity: [floor, ceiling) or null
  const col = new Map();
  const key = (x, z) => x * 65536 + z;
  const colAt = (x, z) => {
    const k = key(x, z);
    if (col.has(k)) return col.get(k);
    const d2 = d2At(x, z);
    let r = null;
    if (d2 < 1) {
      const f = floorY + Math.round(7 * d2 * d2 * d2 + 1.3 * wob(x, z) + 1.3);
      const c = floorY + Math.round(H * Math.pow(Math.sqrt(1 - d2), 0.8) + 0.8 * wob(z, x));
      if (c - f >= 3) r = [f, c];
    }
    col.set(k, r);
    return r;
  };
  const x0 = cx - Math.ceil(Rx * 1.3) - 2, x1 = cx + Math.ceil(Rx * 1.3) + 2;
  const z0 = cz - Math.ceil(Rz * 1.3) - 2, z1 = cz + Math.ceil(Rz * 1.3) + 2;

  const edges = []; // edit lists, in the order they are laid
  const E = [];
  const put = (x, y, z, id) => E.push([x, y, z, id]);
  const inside = (x, y, z) => {
    const c = colAt(x, z);
    return !!c && y >= c[0] && y < c[1];
  };
  const mid = (x, z) => {
    const c = colAt(x, z);
    return c ? c : null;
  };

  // 1. carve, line the floor, seal the liquids round it. A column is one edit [x, y, z, id, yTop] (main.js fills it in one go: a cavity this size
  // would be half a million single blocks). "~" edits only touch liquids and falling blocks, so no water, lava, sand or gravel runs into it.
  let n = 0;
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const c = colAt(x, z);
      if (!c) {
        let near = false;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (colAt(x + dx, z + dz)) near = true;
        if (near) E.push([x, floorY - 1, z, "^minecraft:deepslate", floorY + H + 2]);
        continue;
      }
      E.push([x, c[0], z, "minecraft:air", c[1] - 1]);
      const r = R0();
      put(x, c[0] - 1, z, r < 0.55 ? "minecraft:deepslate" : r < 0.8 ? "minecraft:tuff" : r < 0.93 ? "minecraft:blackstone" : "minecraft:calcite");
      // the shell: no water, gravel or open cave above the roof, below the floor or beside a steep step to the next column
      let hi = c[1] + 1, lo = c[0] - 2;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const o = colAt(x + dx, z + dz);
        if (o) { hi = Math.max(hi, o[1]); lo = Math.min(lo, o[0] - 1); }
      }
      E.push([x, c[1], z, "^minecraft:deepslate", hi]);
      E.push([x, lo, z, "^minecraft:deepslate", c[0] - 2]);
      if ((++n & 15) === 0) if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    }
  }

  // 2. the rock frame (owner, Dec 18): pillars, slanted braces that cross, arches and cliffs left standing in the cavity "like they carved it out".
  // Each is a tube of rock round a curve; the cells are gathered first and laid as vertical runs (one edit per run of one material).
  const rock = new Map(); // "x,y,z" -> rock id
  // cells are keyed by one number (string keys made the plan several times slower, and a phone feels every millisecond of it)
  const K = (x, y, z) => ((x + 8192) * 16384 + (z + 8192)) * 1024 + (y + 128);
  const UK = (k) => { const y = (k % 1024) - 128, q = Math.floor(k / 1024); return [Math.floor(q / 16384) - 8192, y, (q % 16384) - 8192]; };
  const solid = (x, y, z) => !inside(x, y, z) || rock.has(K(x, y, z));
  const deep = (y) => y < 0;
  const stoneAt = (x, y, z) => {
    const h = Math.sin(x * 0.21 + p1) + Math.sin(y * 0.27 + p2) + Math.sin(z * 0.19 + p3);
    return h > 1.1 ? "minecraft:tuff" : h < -1.5 ? "minecraft:cobbled_deepslate" : deep(y) || h > -0.3 ? "minecraft:deepslate" : "minecraft:stone";
  };
  const frame = []; // { pts: [[x,y,z,r]], kind }
  const bez = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  const tube = function* (A, C, B, rOf, kind, tEnd) {
    const len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) * 1.2;
    const steps = Math.ceil(len / Math.max(0.6, rOf(0.5) * 0.45)); // a sphere every half radius is enough to make a smooth tube
    const pts = [];
    const last = Math.round(steps * (tEnd || 1));
    for (let s = 0; s <= last; s++) {
      const t = s / steps;
      const x = bez(A[0], C[0], B[0], t), y = bez(A[1], C[1], B[1], t), z = bez(A[2], C[2], B[2], t);
      const r = rOf(t) * (1 + 0.14 * Math.sin(t * 17 + p4));
      pts.push([x, y, z, r]);
      if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const R = Math.ceil(r);
      for (let dx = -R; dx <= R; dx++)
        for (let dy = -R; dy <= R; dy++)
          for (let dz = -R; dz <= R; dz++) {
            if (dx * dx + dy * dy + dz * dz > r * r) continue;
            const qx = Math.round(x + dx), qy = Math.round(y + dy), qz = Math.round(z + dz);
            if (!inside(qx, qy, qz)) continue;
            const k = K(qx, qy, qz);
            if (!rock.has(k)) rock.set(k, stoneAt(qx, qy, qz));
          }
    }
    frame.push({ pts, kind });
    return pts;
  };
  const ri = (a) => a[0] + Math.floor(R0() * (a[1] - a[0] + 1));
  const floorAt = (x, z) => { const c = colAt(Math.round(x), Math.round(z)); return c ? c[0] - 1 : null; };
  const roofAt = (x, z) => { const c = colAt(Math.round(x), Math.round(z)); return c ? c[1] : null; };
  const spot = (minR, maxR) => { // a point on the floor, between these shares of the radius
    for (let k = 0; k < 30; k++) {
      const th = R0() * 6.283, rad = minR + R0() * (maxR - minR);
      const x = cx + Math.cos(th) * Rx * rad, z = cz + Math.sin(th) * Rz * rad;
      const c = colAt(Math.round(x), Math.round(z));
      if (c && c[1] - c[0] > 12) return [x, z, th];
    }
    return null;
  };
  // pillars: floor to roof, a slight lean, flaring at both ends
  for (let i = ri(HOLLOW_PILLARS); i > 0; i--) {
    const a = spot(0.15, 0.7);
    if (!a) continue;
    const bx = a[0] + (R0() - 0.5) * 8, bz = a[1] + (R0() - 0.5) * 8;
    const f = floorAt(a[0], a[1]), r = roofAt(bx, bz);
    if (f === null || r === null) continue;
    const r0 = 2.6 + R0() * 1.8;
    yield* tube([a[0], f, a[1]], [(a[0] + bx) / 2 + (R0() - 0.5) * 6, (f + r) / 2, (a[1] + bz) / 2 + (R0() - 0.5) * 6], [bx, r + 1, bz], (t) => r0 * (1 + 0.9 * Math.pow(Math.abs(2 * t - 1), 3)), "pillar");
    yield;
  }
  // braces: slanted struts from the floor up to the roof across the cavity
  for (let i = ri(HOLLOW_BRACES); i > 0; i--) {
    const a = spot(0.3, 0.85);
    if (!a) continue;
    const back = a[2] + Math.PI + (R0() - 0.5) * 1.4, run = 22 + R0() * 26;
    let bx = a[0] + Math.cos(back) * run, bz = a[1] + Math.sin(back) * run;
    if (!colAt(Math.round(bx), Math.round(bz))) { bx = (a[0] + cx) / 2; bz = (a[1] + cz) / 2; }
    const f = floorAt(a[0], a[1]), r = roofAt(bx, bz);
    if (f === null || r === null) continue;
    const r0 = 2.2 + R0() * 1.6;
    yield* tube([a[0], f, a[1]], [(a[0] + bx) / 2, f + (r - f) * (0.45 + R0() * 0.2), (a[1] + bz) / 2], [bx, r + 1, bz], (t) => r0 * (1 + 0.7 * Math.pow(Math.abs(2 * t - 1), 4)), "brace");
    yield;
  }
  // arches: floor to floor, high in the middle
  for (let i = ri(HOLLOW_ARCHES); i > 0; i--) {
    const a = spot(0.25, 0.8);
    if (!a) continue;
    const dir = R0() * 6.283, span = 22 + R0() * 22;
    const bx = a[0] + Math.cos(dir) * span, bz = a[1] + Math.sin(dir) * span;
    const fb = floorAt(bx, bz), fa = floorAt(a[0], a[1]);
    if (fa === null || fb === null) continue;
    const mx = (a[0] + bx) / 2, mz = (a[1] + bz) / 2, rm = roofAt(mx, mz);
    if (rm === null) continue;
    const top = Math.min(rm - 4, Math.max(fa, fb) + (rm - Math.max(fa, fb)) * (0.65 + R0() * 0.2));
    const r0 = 2.2 + R0() * 1.4;
    yield* tube([a[0], fa, a[1]], [mx, 2 * top - (fa + fb) / 2, mz], [bx, fb, bz], (t) => r0 * (1 + 0.6 * Math.pow(Math.abs(2 * t - 1), 3)), "arch");
    yield;
  }
  // cliffs: struts that curl up and stop short, flat-topped; the first one holds the pouch that is open to the air
  const cliffTops = [];
  for (let i = ri(HOLLOW_CLIFFS); i > 0; i--) {
    const a = spot(0.2, 0.75);
    if (!a) continue;
    const dir = R0() * 6.283, run = 14 + R0() * 16;
    const bx = a[0] + Math.cos(dir) * run, bz = a[1] + Math.sin(dir) * run;
    const f = floorAt(a[0], a[1]), r = roofAt(bx, bz);
    if (f === null || r === null) continue;
    const r0 = 2.8 + R0() * 1.4, tEnd = 0.45 + R0() * 0.25;
    const pts = yield* tube([a[0], f, a[1]], [a[0] + Math.cos(dir) * run * 0.1, f + (r - f) * 0.7, a[1] + Math.sin(dir) * run * 0.1], [bx, r + 1, bz], (t) => r0 * (1.5 - t * 0.6), "cliff", tEnd);
    cliffTops.push(pts[pts.length - 1]);
    yield;
  }

  // 3. pheromone pouches set inside the frame (owner: "imbedded inside the rock arches", hidden), and one open to the air on top of a cliff
  const pouches = [];
  const pouchCells = new Set();
  const sac = function* (x, y, z, r, open) {
    const R = Math.ceil(r);
    for (let dx = -R; dx <= R; dx++)
      for (let dy = -R; dy <= R; dy++)
        for (let dz = -R; dz <= R; dz++) {
          if (dx * dx + dy * dy * 1.3 + dz * dz > r * r) continue;
          const qx = Math.round(x + dx), qy = Math.round(y + dy), qz = Math.round(z + dz), k = K(qx, qy, qz);
          if (!inside(qx, qy, qz)) continue;
          if (!open && !rock.has(k)) continue; // a hidden one stays inside the rock
          rock.set(k, "vc:pheromone_pouch");
          pouchCells.add(k);
        }
    pouches.push([Math.round(x), Math.round(y), Math.round(z)]);
  };
  if (cliffTops.length) { const t = cliffTops[0]; yield* sac(t[0], t[1] + t[3] * 0.5, t[2], 2.4, true); }
  const hosts = frame.filter((f) => f.kind !== "cliff" || f !== frame.find((g) => g.kind === "cliff"));
  for (let i = ri(HOLLOW_POUCHES), tries = 0; i > 0 && tries < 80 && hosts.length; tries++) {
    const f = pick(hosts);
    const q = f.pts[Math.floor(f.pts.length * (0.25 + R0() * 0.5))];
    if (q[3] < 2.6) continue; // too thin to hide a pouch in
    if (pouches.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 14)) continue;
    yield* sac(q[0], q[1], q[2], Math.min(1.8, q[3] - 1.1), false);
    i--;
  }
  if (!pouches.length) { const c = colAt(cx, cz) || [floorY, floorY + H]; yield* sac(cx, c[0] + 1, cz, 2.4, true); } // never without one
  yield;

  // 4. small spirals of Hollowed ore wound round the frame (owner: "small sets of spirals random in the arches ... of Hollow ore Blocks")
  const DEP = ["coal", "iron", "copper", "gold", "redstone", "diamond", "lapis", "emerald"];
  const depOf = (t, y) => "vc:depleted_" + (y < 0 ? "deepslate_" : "") + t;
  let spirals = 0;
  for (let i = ri(HOLLOW_SPIRALS), tries = 0; i > 0 && tries < 60 && frame.length; tries++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const f = pick(frame);
    if (f.pts.length < 30) continue;
    const s0 = Math.floor(R0() * (f.pts.length - 24));
    const t = pick(DEP.slice(0, 6));
    let ang = R0() * 6.283;
    const turn = (R0() < 0.5 ? 1 : -1) * (0.45 + R0() * 0.25);
    let laid = 0;
    for (let s = s0; s < s0 + 18 + Math.floor(R0() * 10) && s + 1 < f.pts.length; s++) {
      const [x, y, z, r] = f.pts[s], [x2, y2, z2] = f.pts[s + 1];
      // two axes square to the strut's direction
      let ux = x2 - x, uy = y2 - y, uz = z2 - z;
      const ul = Math.hypot(ux, uy, uz) || 1;
      ux /= ul; uy /= ul; uz /= ul;
      let ax = -uz, ay = 0, az = ux;
      if (Math.hypot(ax, az) < 0.2) { ax = 1; ay = 0; az = 0; }
      const al = Math.hypot(ax, ay, az);
      ax /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const rr2 = r - 0.6;
      const qx = Math.round(x + (Math.cos(ang) * ax + Math.sin(ang) * bx) * rr2);
      const qy = Math.round(y + (Math.cos(ang) * ay + Math.sin(ang) * by) * rr2);
      const qz = Math.round(z + (Math.cos(ang) * az + Math.sin(ang) * bz) * rr2);
      const k = K(qx, qy, qz);
      if (rock.has(k) && !pouchCells.has(k)) { rock.set(k, depOf(t, qy)); laid++; }
      ang += turn;
    }
    if (laid > 6) { spirals++; i--; }
  }
  yield;

  // lay the frame: vertical runs of one id per column
  {
    const cols = new Map();
    for (const [k, id] of rock) {
      const [x, y, z] = UK(k);
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const ck = x * 65536 + z;
      if (!cols.has(ck)) cols.set(ck, []);
      cols.get(ck).push([y, id]);
    }
    let m = 0;
    for (const [ck, a] of cols) {
      const x = Math.round(ck / 65536), z = ck - x * 65536;
      a.sort((p, q) => p[0] - q[0]);
      let s0 = 0;
      for (let j = 1; j <= a.length; j++) {
        if (j < a.length && a[j][0] === a[j - 1][0] + 1 && a[j][1] === a[s0][1]) continue;
        const [y0, id] = a[s0], y1 = a[j - 1][0];
        if (y1 > y0) E.push([x, y0, z, id, y1]);
        else E.push([x, y0, z, id]);
        s0 = j;
      }
      if ((++m & 31) === 0) if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    }
  }

  // 5. Hollowed ore veins in the floor, like ordinary ore veins (a short random walk through the floor rock)
  let floorVeins = 0;
  for (let i = ri(HOLLOW_FLOOR_VEINS); i > 0; i--) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const a = spot(0.05, 0.9);
    if (!a) continue;
    const t = pick(DEP);
    let x = Math.round(a[0]), z = Math.round(a[1]);
    const c = colAt(x, z);
    let y = c[0] - 1 - (R0() < 0.4 ? 1 : 0);
    for (let k = 4 + Math.floor(R0() * 7); k > 0; k--) {
      const cc2 = colAt(x, z);
      if (cc2 && y < cc2[0] && y >= cc2[0] - 2 && !rock.has(K(x, y, z))) put(x, y, z, depOf(t, y));
      const d = pick([[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]]);
      x += d[0]; y += d[1]; z += d[2];
    }
    floorVeins++;
  }
  yield;

  // 6. Critter web: now only on the ceiling and some edges (owner, Dec 18: "still there are critter webs hanging from the ceiling")
  const taken = new Set(pouchCells); // cells that are not free air any more
  const piles = [];
  const mass = new Set(); // web mass: the Biofilm can lie on it
  const nPiles = 16 + Math.floor(R0() * 6);
  for (let i = 0; i < nPiles; i++) {
    const th = ((i + R0() * 0.6) / nPiles) * 6.283;
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const rad = 0.8 + R0() * 0.12;
    const x = Math.round(cx + Math.cos(th) * Rx * rim(th) * rad);
    const z = Math.round(cz + Math.sin(th) * Rz * rim(th) * rad);
    const c = colAt(x, z);
    if (!c) continue;
    const roof = i % 3 === 2; // some hang from the roof
    const y = roof ? c[1] - 1 : c[0];
    const r = 2.5 + R0() * 3;
    piles.push({ x, y, z, roof });
    for (let dx = -6; dx <= 6; dx++)
      for (let dy = -4; dy <= 5; dy++)
        for (let dz = -6; dz <= 6; dz++) {
          const v = Math.hypot(dx, dy * (roof ? 1.2 : 1.6), dz);
          if (v > r || (roof ? dy > 0 : dy < -1)) continue;
          const px = x + dx, pz = z + dz, pyy = y + dy, k = K(px, pyy, pz);
          if (inside(px, pyy, pz) && !rock.has(k) && !taken.has(k)) { taken.add(k); mass.add(k); put(px, pyy, pz, "vc:critter_web_mass"); }
        }
  }
  yield;
  const web = new Set();
  const spin = (x, y, z) => {
    const k = K(x, y, z);
    if (solid(x, y, z) || web.has(k) || taken.has(k)) return false;
    web.add(k);
    put(x, y, z, "vc:critter_web");
    return true;
  };
  for (let i = 0; i < 560; i++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const x = Math.round(cx + (R0() * 2 - 1) * Rx), z = Math.round(cz + (R0() * 2 - 1) * Rz);
    const c = colAt(x, z);
    if (!c) continue;
    const len = 3 + Math.floor(R0() * 16);
    for (let k = 1; k <= len; k++) if (!spin(x, c[1] - k, z)) break; // hangs until it meets the frame
  }
  // a little web hanging under the arches and braces too
  for (let i = 0; i < 160 && frame.length; i++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const f = pick(frame), q = pick(f.pts);
    const x = Math.round(q[0]), z = Math.round(q[2]);
    let y = Math.round(q[1] - q[3]);
    while (y > floorY && rock.has(K(x, y, z))) y--;
    for (let k = 0; k < 2 + Math.floor(R0() * 6); k++) if (!spin(x, y - k, z)) break;
  }
  let films = 0;
  for (let i = 0; i < 700; i++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const x = Math.round(cx + (R0() * 2 - 1) * Rx), z = Math.round(cz + (R0() * 2 - 1) * Rz);
    const c = colAt(x, z);
    if (!c || R0() > 0.6) continue;
    const k = K(x, c[1] - 1, z);
    if (web.has(k) || taken.has(k) || rock.has(k)) continue;
    web.add(k);
    E.push([x, c[1] - 1, z, "vc:web_film|down"]); // silk sheets on the roof
    films++;
  }
  yield;

  // 7. Biofilm (owner, Dec 18; redone Dec 21: "I want it to be a solid line from block to block ... like redstone ... I don't want it to be
  // blocky ... a lot of times ... they would stop because it couldn't go on a certain block ... it has to warp around stone a lot").
  // vc:biofilm is multi-face now, like glow lichen: one cell can lie on every rock face round it (state mask, bit 0 vc:d = on the block below,
  // 1 vc:u above, 2 vc:n, 3 vc:s, 4 vc:e, 5 vc:w), so a strand bends round inside corners in one cell and wraps over an outside edge into the
  // next. It is laid as ONE network: nerves are routed (A*, never a greedy walk that gives up) over the rock, web mass, pouches and through
  // web to a pouch or to the network already there; veins branch off the network; the frame is coated from the network outwards, so every
  // piece is joined to the rest. Strands hang from the roof and from under the arches (vc:biofilm_hang).
  const film = new Map(); // key -> mask
  const nerveCells = new Set();
  const D6 = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0]];
  const holds = (x, y, z) => solid(x, y, z) || mass.has(K(x, y, z)) || pouchCells.has(K(x, y, z)); // what it can lie on
  const open = (x, y, z) => inside(x, y, z) && !holds(x, y, z) && !taken.has(K(x, y, z)); // web is no wall to it: it grows over it
  const maskAt = (x, y, z) => { let m = 0; for (let i = 0; i < 6; i++) { const d = D6[i]; if (holds(x + d[0], y + d[1], z + d[2])) m |= 1 << i; } return m; };
  const surfAt = (x, y, z) => (open(x, y, z) ? maskAt(x, y, z) : 0);
  const nbr = [];
  const stepsFrom = (x, y, z) => { // the cells a strand can run on to: along the same face, round an inside corner, or over an outside edge
    nbr.length = 0;
    const m = maskAt(x, y, z);
    for (let i = 0; i < 6; i++) {
      const d = D6[i], nx = x + d[0], ny = y + d[1], nz = z + d[2];
      const m2 = surfAt(nx, ny, nz);
      if (m2 & m) nbr.push([nx, ny, nz, 1]); // they share a face to lie on: the line goes straight on
    }
    for (let i = 0; i < 6; i++) {
      if (!(m & (1 << i))) continue;
      const n = D6[i];
      for (let j = 0; j < 6; j++) {
        const t = D6[j];
        if (n[0] * t[0] + n[1] * t[1] + n[2] * t[2] !== 0 || holds(x + t[0], y + t[1], z + t[2])) continue;
        const bx = x + n[0] + t[0], by = y + n[1] + t[1], bz = z + n[2] + t[2];
        if (surfAt(bx, by, bz)) nbr.push([bx, by, bz, 1.4]); // over the edge, onto the next face of the same block
      }
    }
    return nbr;
  };
  const lay = (k, x, y, z) => { if (!film.has(k)) film.set(k, maskAt(x, y, z)); };
  // a strand from (sx,sy,sz) to near `goal`, or (join) to the network already laid; a binary-heap A* over the surface
  const route = function* (sx, sy, sz, goal, join, maxN) {
    const s0 = K(sx, sy, sz), g = new Map([[s0, 0]]), from = new Map(), heap = [];
    const hh = (x, y, z) => Math.hypot(goal[0] - x, goal[1] - y, goal[2] - z);
    const push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    push(hh(sx, sy, sz), s0);
    let end = s0, endH = hh(sx, sy, sz), n = 0;
    while (heap.length && n < maxN) {
      if ((++n & 127) === 0 && Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const [f, k] = pop();
      const [x, y, z] = UK(k), gk = g.get(k), h = hh(x, y, z);
      if (f - h > gk + 1e-6) continue; // a stale entry
      if (h < endH) { endH = h; end = k; }
      if (h < 4.5 || (join && k !== s0 && film.has(k))) { end = k; break; }
      for (const [nx, ny, nz, c] of stepsFrom(x, y, z)) {
        const k2 = K(nx, ny, nz), g2 = gk + c * (film.has(k2) ? 0.6 : 1); // it likes to run alongside what is there
        if (g.has(k2) && g.get(k2) <= g2) continue;
        g.set(k2, g2); from.set(k2, k);
        push(g2 + hh(nx, ny, nz), k2);
      }
    }
    const out = [];
    for (let k = end; k !== undefined; k = from.get(k)) out.push(k);
    return out;
  };
  const nearestPouch = (x, y, z) => { let b = pouches[0], bd = 1e9; for (const p of pouches) { const d = Math.hypot(p[0] - x, p[1] - y, p[2] - z); if (d < bd) { bd = d; b = p; } } return b; };
  const floorStart = () => {
    for (let t = 0; t < 40; t++) {
      const th = R0() * 6.283, rad = 0.15 + R0() * 0.85;
      const x = Math.round(cx + Math.cos(th) * Rx * rad), z = Math.round(cz + Math.sin(th) * Rz * rad);
      const c = colAt(x, z);
      if (!c) continue;
      const y = R0() < 0.6 ? c[0] : c[0] + Math.floor(R0() * Math.min(8, c[1] - c[0] - 1)); // on the floor, or low on a wall
      if (surfAt(x, y, z)) return [x, y, z];
    }
    return null;
  };
  let nerves = 0;
  const nNerves = ri(BIOFILM_NERVES);
  for (let i = 0, tries = 0; i < nNerves && tries < nNerves * 3; tries++) {
    const s = floorStart();
    if (!s) continue;
    const goal = nearestPouch(s[0], s[1], s[2]);
    const p = yield* route(s[0], s[1], s[2], i < pouches.length ? pouches[i] : goal, i >= pouches.length, 9000); // every pouch gets its own first
    if (p.length < 6) continue;
    for (const k of p) { const [x, y, z] = UK(k); lay(k, x, y, z); nerveCells.add(k); }
    nerves++; i++;
  }
  // every piece of the frame is tied in: a strand from somewhere on it to the network
  for (const f of frame) {
    for (let t = 0; t < 6; t++) {
      const q = pick(f.pts), r = q[3] + 1;
      const x = Math.round(q[0] + (R0() * 2 - 1) * r), y = Math.round(q[1] + (R0() * 2 - 1) * r), z = Math.round(q[2] + (R0() * 2 - 1) * r);
      if (!surfAt(x, y, z)) continue;
      const p = yield* route(x, y, z, nearestPouch(x, y, z), true, 6000);
      for (const k of p) { const [a, b, c] = UK(k); lay(k, a, b, c); nerveCells.add(k); }
      break;
    }
  }
  // veins: thin lines branching off the network, wandering on along the rock (they keep their heading, so they flow rather than scribble)
  const filmKeys = () => [...film.keys()];
  let fk = filmKeys();
  const nVeins = ri(BIOFILM_VEINS);
  for (let v = 0; v < nVeins && fk.length; v++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    let [x, y, z] = UK(pick(fk));
    let hx = R0() * 2 - 1, hy = R0() < 0.35 ? 1 : (R0() * 2 - 1) * 0.6, hz = R0() * 2 - 1; // some climb the walls to the roof
    const len = 8 + Math.floor(R0() * 28);
    for (let s = 0; s < len; s++) {
      let best = null, bs = -1e9;
      for (const [nx, ny, nz] of stepsFrom(x, y, z)) {
        const k = K(nx, ny, nz);
        if (film.has(k) && R0() < 0.85) continue;
        const sc = (nx - x) * hx + (ny - y) * hy + (nz - z) * hz + R0() * 0.9;
        if (sc > bs) { bs = sc; best = [nx, ny, nz]; }
      }
      if (!best) break;
      hx = hx * 0.7 + (best[0] - x) * 0.3; hy = hy * 0.7 + (best[1] - y) * 0.3; hz = hz * 0.7 + (best[2] - z) * 0.3;
      [x, y, z] = best;
      lay(K(x, y, z), x, y, z);
    }
    if ((v & 31) === 31) fk = filmKeys();
  }
  // the frame: "practically all over the place especially on the arches". Grown out from the network over the frame's faces, in broad
  // flowing patches (a smooth noise picks where), so it reads as one living skin over the rock, never loose squares
  const q1 = R0() * 9, q2 = R0() * 9, q3 = R0() * 9;
  const lush = (x, y, z) => Math.sin(x * 0.23 + q1) + Math.sin(y * 0.31 + q2) + Math.sin(z * 0.27 + q3) + Math.sin((x - z) * 0.13 + q1 * 2);
  const onFrame = (x, y, z) => { for (const d of D6) if (rock.has(K(x + d[0], y + d[1], z + d[2]))) return true; return false; };
  const grow = [...film.keys()].filter((k) => { const [x, y, z] = UK(k); return onFrame(x, y, z); });
  const th0 = 2 - 4 * BIOFILM_ON_FRAME; // the share of the frame it covers
  let gi = 0;
  while (gi < grow.length && film.size < BIOFILM_MAX) {
    if ((gi & 255) === 0 && Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const [x, y, z] = UK(grow[gi++]);
    for (const [nx, ny, nz] of stepsFrom(x, y, z)) {
      const k = K(nx, ny, nz);
      if (film.has(k) || !onFrame(nx, ny, nz) || lush(nx, ny, nz) < th0) continue;
      lay(k, nx, ny, nz);
      grow.push(k);
    }
  }
  // strands hanging down: from the roof and from under the frame, where the Biofilm lies only on the rock above
  const hang = new Map(); // key -> 1 for the tip
  for (const [k, m] of film) {
    if (!(m & 2) || m & 1 || nerveCells.has(k) || R0() > BIOFILM_HANG_CHANCE) continue; // it lies on rock above and none below
    const [x, y, z] = UK(k);
    const len = 1 + Math.floor(R0() * 4);
    let n2 = 0;
    for (let d = 1; d <= len; d++) { if (!open(x, y - d, z) || film.has(K(x, y - d, z)) || maskAt(x, y - d, z)) break; n2 = d; }
    if (m === 2) { film.delete(k); hang.set(k, n2 === 0 ? 1 : 0); } // a pure roof cell becomes the top of the strand
    else if (n2 === 0) continue;
    for (let d = 1; d <= n2; d++) hang.set(K(x, y - d, z), d === n2 ? 1 : 0);
  }
  const py = pouches[0][1];
  const cc = colAt(cx, cz) || [floorY, floorY + H];
  const roofC = cc[1];

  // 5. nests on the floor: a pile of depleted ore round a hollowed core that is full of web, a dry fan, web on top, and the egg
  const nests = [];
  const target = Math.round(rr(HOLLOW_NESTS));
  for (let tries = 0; tries < target * 12 && nests.length < target; tries++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const th = R0() * 6.283, rad = Math.sqrt(R0()) * 0.72;
    const x = Math.round(cx + Math.cos(th) * Rx * rad), z = Math.round(cz + Math.sin(th) * Rz * rad);
    const c = colAt(x, z);
    if (!c || Math.hypot(x - cx, z - cz) < 12) continue; // not under the pouch
    if (nests.some((q) => Math.hypot(q[0] - x, q[2] - z) < 6)) continue;
    let flat = true;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const o = colAt(x + dx, z + dz); if (!o || Math.abs(o[0] - c[0]) > 1) flat = false; }
    if (!flat) continue;
    const f = c[0]; // the first air cell above the floor
    let clear = true;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 0; dy <= 2; dy++) if (rock.has(K(x + dx, f + dy, z + dz))) clear = false;
    if (!clear) continue;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (let dy = 0; dy <= 2; dy++) taken.add(K(x + dx, f + dy, z + dz));
    nests.push([x, f, z]);
    const ring = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].sort(() => R0() - 0.5);
    const ores = 3 + Math.floor(R0() * 2); // at least 3 depleted ores
    for (let k = 0; k < ores; k++) {
      const [dx, dz] = ring[k];
      put(x + dx, f, z + dz, depOf(pick(ORES), f));
      if (k === 0 && R0() < 0.6) put(x + dx, f + 1, z + dz, depOf(pick(ORES), f + 1));
    }
    put(x, f, z, "vc:depleted_ore_webbed"); // hollowed out and filled with web
    put(x, f + 1, z, "vc:critter_nest|1"); // the nest on top holds the egg (state vc:egg 1)
    put(x, f + 2, z, "vc:critter_web");
    for (let k = ores; k < ores + 3; k++) { // the dry fan, round the foot of the pile
      const [dx, dz] = ring[k];
      put(x + dx, f, z + dz, "vc:critter_nest");
      if (R0() < 0.6) put(x + dx, f + 1, z + dz, "vc:critter_web");
    }
    yield;
  }

  // the nests took some cells: keep only pieces still joined to the network (bits cut off would just start and stop)
  for (const k of taken) film.delete(k);
  const seenB = new Set();
  for (const k0 of film.keys()) {
    if (seenB.has(k0)) continue;
    const comp = [k0];
    seenB.add(k0);
    for (let i = 0; i < comp.length; i++) {
      if ((i & 1023) === 1023 && Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const [x, y, z] = UK(comp[i]);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        const k = K(x + dx, y + dy, z + dz);
        if (film.has(k) && !seenB.has(k)) { seenB.add(k); comp.push(k); }
      }
    }
    if (comp.length < 40) for (const k of comp) { film.delete(k); hang.delete(k); for (let d = 1; d <= 5; d++) { const [x, y, z] = UK(k); hang.delete(K(x, y - d, z)); } }
  }
  for (const [k, m] of film) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const [x, y, z] = UK(k);
    E.push([x, y, z, "vc:biofilm|" + m]);
  }
  for (const [k, tip] of hang) {
    const [x, y, z] = UK(k);
    if (!taken.has(k)) E.push([x, y, z, "vc:biofilm_hang|" + tip]);
  }
  yield;

  // 6. veins of depleted ore in the walls (they are only set in solid rock: "~" would be wrong here, so they are plain edits kept to the wall)
  const veins = [];
  for (let i = 0; i < 34; i++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const th = R0() * 6.283;
    const wx = Math.round(cx + Math.cos(th) * Rx * rim(th) * 1.03), wz = Math.round(cz + Math.sin(th) * Rz * rim(th) * 1.03);
    const c = colAt(Math.round(cx + Math.cos(th) * Rx * rim(th) * 0.9), Math.round(cz + Math.sin(th) * Rz * rim(th) * 0.9));
    if (!c) continue;
    let x = wx, y = c[0] + 1 + Math.floor(R0() * (c[1] - c[0] - 2)), z = wz;
    const ore = pick(ORES);
    for (let k = 0; k < 8 + Math.floor(R0() * 8); k++) {
      if (!colAt(x, z)) put(x, y, z, depOf(ore, y));
      x += pick([-1, 0, 1]); y += pick([-1, 0, 1]); z += pick([-1, 0, 1]);
    }
    veins.push([wx, y, wz]);
  }

  // 7. the way in from a meteor pit: a bore that goes down and down, with more web the deeper it gets
  let shaft = null;
  if (opts.shaft) {
    const a = opts.shaft;
    const ex = cx + Math.round(Rx * 0.35), ez = cz + Math.round(Rz * 0.1);
    const ec = colAt(ex, ez) || cc;
    const steps = Math.max(8, a.y - ec[1] + 4);
    let lastX = a.x, lastZ = a.z;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const y = Math.round(a.y + (ec[1] + 1 - a.y) * t);
      const x = Math.round(a.x + (ex - a.x) * t + Math.sin(t * 9 + p1) * 2 * Math.sin(t * Math.PI));
      const z = Math.round(a.z + (ez - a.z) * t + Math.cos(t * 7 + p2) * 2 * Math.sin(t * Math.PI));
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) + Math.abs(dz) === 2 && R0() < 0.5) continue; // a rough, round bore
          put(x + dx, y, z + dz, R0() < t * t * 0.55 ? "vc:critter_web" : "minecraft:air");
        }
      if (t > 0.3 && R0() < t * 0.5) put(x + pick([-2, 2]), y, z + pick([-1, 0, 1]), "vc:critter_web_mass"); // lumps of it in the walls
      if (s % 3 === 0 && t > 0.5) for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (R0() < t) put(x + dx, y, z + dz, "vc:critter_web");
      lastX = x; lastZ = z;
    }
    shaft = [lastX, ec[1], lastZ];
    yield;
  }

  // 7b. a hollow found on its own has one or two "dry spots" on the surface (owner, Dec 17): a patch of dried ground over a tunnel that is covered by two
  // layers of dirt. Break them and the tunnel leads "all the way down" to the cavity like a meteor pit: a stair bore (3 wide, one block down per block along)
  // that winds round the outside of the dome, so it stays inside the ticking areas, hugging the rim and entering at the cavity floor. Webbier the deeper it goes.
  const dry = [];
  const PLANT = /(grass|fern|flower|dandelion|poppy|tulip|orchid|allium|azure|oxeye|cornflower|lily|rose|peony|lilac|bush|vine|berry|snow_layer)$/;
  const GROUND = /^minecraft:(grass_block|dirt|coarse_dirt|podzol|mycelium|sand|red_sand|snow|gravel|mud|moss_block|rooted_dirt|stone|sandstone|red_sandstone|[a-z_]*terracotta)$/;
  const groundOf = (x, z) => {
    try {
      let y = topAt(x, z);
      let t = typeAt(x, y, z);
      for (let g = 0; g < 3 && PLANT.test(t); g++) t = typeAt(x, --y, z);
      return GROUND.test(t) ? [y, t] : null;
    } catch (err) {
      return null; // not loaded
    }
  };
  // no silk and no dry spot near water (owner, Dec 18): water is sampled on a 4-block grid, once per grid point
  const wetGrid = new Map();
  const wetAt = (gx, gz) => {
    const k = gx * 65536 + gz;
    if (wetGrid.has(k)) return wetGrid.get(k);
    let w = false;
    try {
      const x = gx * 4, z = gz * 4, y = topAt(x, z);
      w = /water|ice|kelp|seagrass|bubble/.test(typeAt(x, y, z)) || /water/.test(typeAt(x, y + 1, z));
    } catch (err) {}
    wetGrid.set(k, w);
    return w;
  };
  const nearWater = (x, z) => {
    const r = Math.ceil(HOLLOW_WATER_CLEAR / 4), gx = Math.round(x / 4), gz = Math.round(z / 4);
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (wetAt(gx + a, gz + b)) return true;
    return false;
  };
  // 7a. the ground above a standalone hollow turns to silk (owner, Dec 17): greyer, drier, by ground type, thinning out towards the edge. Not under a meteor pit:
  // the crater edits would clash with it.
  const SILK = { "minecraft:grass_block": "vc:silk_grass", "minecraft:podzol": "vc:silk_grass", "minecraft:mycelium": "vc:silk_grass", "minecraft:moss_block": "vc:silk_grass", "minecraft:sand": "vc:silk_sand", "minecraft:red_sand": "vc:silk_red_sand", "minecraft:mud": "vc:silk_mud", "minecraft:snow": "vc:silk_snow" };
  let silked = 0;
  if (!opts.shaft && !opts.noDry) {
    for (let x = cx - Math.ceil(Rx * 1.25); x <= cx + Math.ceil(Rx * 1.25); x++) {
      for (let z = cz - Math.ceil(Rz * 1.25); z <= cz + Math.ceil(Rz * 1.25); z++) {
        const d2 = d2At(x, z);
        if (d2 > 1.5) continue;
        if (R0() > Math.min(1, (1.55 - d2) / 0.9)) continue; // solid in the middle, patchy at the edge
        const g = groundOf(x, z);
        if (!g || !SILK[g[1]] || nearWater(x, z)) continue;
        E.push([x, g[0], z, SILK[g[1]]]);
        silked++;
        try {
          const above = typeAt(x, g[0] + 1, z);
          if (above === "minecraft:short_grass") E.push([x, g[0] + 1, z, "minecraft:short_dry_grass"]);
          else if (above === "minecraft:tall_grass") { E.push([x, g[0] + 1, z, "minecraft:short_dry_grass"]); E.push([x, g[0] + 2, z, "minecraft:air"]); }
        } catch (err) {}
        if ((++n & 15) === 0) if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      }
    }
  }

  if (!opts.shaft && !opts.noDry) {
    const spots = 1 + (R0() < 0.5 ? 1 : 0);
    const th0 = R0() * 6.283;
    for (let sp = 0; sp < 8 && dry.length < spots; sp++) { // a spot near water is given up and the next direction tried
      const th = th0 + sp * (2.2 + R0() * 1.6);
      const ux = Math.cos(th), uz = Math.sin(th);
      let ex = null;
      for (let r = 20; r < 160; r++) {
        const x = Math.round(cx + ux * r), z = Math.round(cz + uz * r);
        if (!colAt(x, z)) break;
        ex = [x, z];
      }
      if (!ex) continue;
      const c0 = colAt(ex[0], ex[1])[0];
      const sign = R0() < 0.5 ? 1 : -1;
      let ax = ex[0] - cx, az = ex[1] - cz; // the point's offset from the middle
      const d0 = Math.sqrt(d2At(ex[0], ex[1])) || 1;
      const path = [];
      let found = null;
      for (let k = 0; k < 150 && !found; k++) {
        if (k <= 8) {
          const f = (1 + 0.12 * (k / 8)) / d0; // straight out through the wall first
          path.push([Math.round(cx + (ex[0] - cx) * f), Math.round(cz + (ex[1] - cz) * f)]);
        } else {
          const len = Math.hypot(ax, az) || 1;
          const nax = ax + (-az / len) * sign;
          az += (ax / len) * sign; // one block along the rim
          ax = nax;
          const f = 1.12 / (Math.sqrt(d2At(cx + ax, cz + az)) || 1);
          ax *= f; az *= f;
          path.push([Math.round(cx + ax), Math.round(cz + az)]);
        }
        const [px, pz] = path[k];
        const g = groundOf(px, pz);
        if (!g || nearWater(px, pz)) { found = false; break; } // unloaded, a tree, water or a rock face we do not want, or too near water
        if (c0 + k + 2 >= g[0] - 2) found = { k, top: g[0], type: g[1] };
      }
      if (!found) continue;
      // seal first (only liquids and falling blocks are touched), then the bore, then web, then the cap
      for (let k = 0; k <= found.k; k++) {
        const [px, pz] = path[k], y = c0 + k;
        for (let dx = -2; dx <= 2; dx++)
          for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) === 2 || Math.abs(dz) === 2) E.push([px + dx, y - 1, pz + dz, "~minecraft:stone", y + 3]);
      }
      for (let k = 0; k <= found.k; k++) {
        const [px, pz] = path[k], y = c0 + k, w = Math.pow(1 - k / (found.k + 1), 1.5) * 0.5; // webbier deeper
        for (let dx = -1; dx <= 1; dx++)
          for (let dz = -1; dz <= 1; dz++) {
            if (Math.abs(dx) + Math.abs(dz) === 2 && R0() < 0.4) continue;
            E.push([px + dx, y, pz + dz, "minecraft:air", y + 2]);
          }
        if (R0() < w * 2) for (let n2 = 0; n2 < 3; n2++) put(px + pick([-1, 0, 1]), y + pick([0, 1, 2]), pz + pick([-1, 0, 1]), R0() < 0.3 ? "vc:critter_web_mass" : "vc:critter_web");
        if (k % 4 === 0 && R0() < w * 2.2) put(px + pick([-2, 2]), y + 1, pz + pick([-1, 0, 1]), "vc:critter_web_mass");
        if (k % 8 === 0 && k) yield;
      }
      const [sx, sz] = path[found.k];
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          const g = groundOf(sx + dx, sz + dz);
          if (!g) continue;
          E.push([sx + dx, g[0] - 1, sz + dz, "minecraft:dirt"]); // two layers of dirt over the mouth
          E.push([sx + dx, g[0], sz + dz, "minecraft:coarse_dirt"]);
          put(sx + dx, g[0] + 1, sz + dz, "minecraft:air");
        }
      // the dried patch round it
      const rad = 3.5 + R0() * 2.5;
      for (let dx = -7; dx <= 7; dx++)
        for (let dz = -7; dz <= 7; dz++) {
          const dd = Math.hypot(dx, dz) + (R0() - 0.5) * 1.6;
          if (dd > rad || (Math.abs(dx) <= 1 && Math.abs(dz) <= 1)) continue;
          const g = groundOf(sx + dx, sz + dz);
          if (!g) continue;
          if (/grass_block|dirt|podzol|mycelium|moss_block/.test(g[1])) put(sx + dx, g[0], sz + dz, "minecraft:coarse_dirt");
          if (R0() < 0.3) put(sx + dx, g[0] + 1, sz + dz, "minecraft:dead_bush");
          else if (/snow_layer/.test(typeAt(sx + dx, g[0] + 1, sz + dz))) continue;
          else put(sx + dx, g[0] + 1, sz + dz, "minecraft:air");
        }
      dry.push([sx, found.top, sz]);
      yield;
    }
  }

  // where the brood hatches and the Cave Critters sleep: crowded round the pouch and the nests, with some further out
  const tp = [];
  const floorPt = (x, z) => {
    const c = colAt(x, z);
    return c && !rock.has(K(x, c[0], z)) && !rock.has(K(x, c[0] + 1, z)) ? [x, c[0], z] : null;
  };
  for (let i = 0; i < HOLLOW_BROOD; i++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    let p = null;
    if (nests.length && R0() < 0.55) {
      const q = pick(nests);
      p = floorPt(q[0] + pick([-3, -2, 2, 3]), q[2] + pick([-3, -2, 2, 3]));
    } else {
      const rad = Math.pow(R0(), 1.6) * 0.8; // most of them near the middle
      const th = R0() * 6.283;
      p = floorPt(Math.round(cx + Math.cos(th) * Rx * rad), Math.round(cz + Math.sin(th) * Rz * rad));
    }
    if (p) tp.push(p);
  }
  // the Cave Critters (owner, Dec 21): "small groups of Cave critters ... like normal just huddled up in a corner crying. Next some of them are
  // incased in the compressed critter web ... frozen alive meaning that parts of their body is exposed and others aren't." A spot is
  // [x, y, z, facing, mode, group]: mode 0 huddled (sleeping, weeping, facing the wall), mode 1 encased (a broken shell of web mass round it).
  // (They used to stand at the web mass piles, so they were spawned inside them.)
  const spots = [];
  const clearCol = (x, y, z) => { for (let dy = 0; dy < 3; dy++) { const k = K(x, y + dy, z); if (!inside(x, y + dy, z) || rock.has(k) || taken.has(k) || pouchCells.has(k) || web.has(k) || hang.has(k)) return false; } return true; };
  const awayFromPiles = (x, z, d) => !piles.some((p) => Math.hypot(p.x - x, p.z - z) < d);
  const used = [];
  const nGroups = ri(HOLLOW_HUDDLES);
  for (let g2 = 0, tries = 0; g2 < nGroups && tries < 60; tries++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const th = R0() * 6.283, out = Math.atan2(Math.sin(th) * Rz, Math.cos(th) * Rx);
    let at = null;
    for (let rad = 0.97; rad > 0.6 && !at; rad -= 0.04) { // as far out as there is floor: into the corner where it meets the wall
      const x = Math.round(cx + Math.cos(th) * Rx * rim(th) * rad), z = Math.round(cz + Math.sin(th) * Rz * rim(th) * rad);
      const c = colAt(x, z);
      if (c && clearCol(x, c[0], z) && awayFromPiles(x, z, 6) && !used.some((u) => Math.hypot(u[0] - x, u[2] - z) < 14)) at = [x, c[0], z];
    }
    if (!at) continue;
    const n = ri(HOLLOW_HUDDLE_SIZE), side = out + Math.PI / 2;
    let placed = 0;
    for (let m = 0; m < n * 3 && placed < n; m++) {
      const o = (placed % 2 ? 1 : -1) * Math.ceil(placed / 2) * 1.6 + (R0() - 0.5) * 0.6, back = (R0() - 0.5) * 1.2;
      const x = Math.round(at[0] + Math.cos(side) * o - Math.cos(out) * back), z = Math.round(at[2] + Math.sin(side) * o - Math.sin(out) * back);
      const c = colAt(x, z);
      if (!c || Math.abs(c[0] - at[1]) > 1 || !clearCol(x, c[0], z) || spots.some((q) => q[0] === x && q[2] === z)) continue;
      spots.push([x, c[0], z, out + (R0() - 0.5) * 0.7, 0, g2]); // huddled together, facing the wall
      placed++;
    }
    if (placed) { used.push(at); g2++; }
  }
  const nEnc = ri(HOLLOW_ENCASED);
  for (let e2 = 0, tries = 0; e2 < nEnc && tries < 80; tries++) {
    if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const th = R0() * 6.283, rad = 0.3 + R0() * 0.55;
    const x = Math.round(cx + Math.cos(th) * Rx * rad), z = Math.round(cz + Math.sin(th) * Rz * rad);
    const c = colAt(x, z);
    if (!c || c[1] - c[0] < 6 || !clearCol(x, c[0], z) || !awayFromPiles(x, z, 9) || spots.some((q) => Math.hypot(q[0] - x, q[2] - z) < 8)) continue;
    const y = c[0];
    for (let dy = 0; dy < 3; dy++) put(x, y + dy, z, "minecraft:air"); // the body
    // the shell: web mass set round it with gaps, thicker at the feet and thinning up the body, so an arm, a shoulder or the face shows
    const tilt = R0() * 6.283;
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = -1; dy <= 3; dy++) {
          if (!dx && !dz && dy >= 0 && dy < 3) continue;
          const a = Math.cos(Math.atan2(dz, dx) - tilt); // one side of it is buried deeper than the other
          const ch = dy <= 0 ? 0.85 : dy === 1 ? 0.6 + 0.25 * a : dy === 2 ? 0.35 + 0.35 * a : 0.3 + 0.3 * a;
          const k = K(x + dx, y + dy, z + dz);
          if (R0() >= ch || !inside(x + dx, y + dy, z + dz) || rock.has(k) || pouchCells.has(k)) continue;
          taken.add(k);
          put(x + dx, y + dy, z + dz, "vc:critter_web_mass");
        }
    for (let k2 = 0; k2 < 6; k2++) { // a few lumps further out, where it was set into the web
      const dx = pick([-2, 2, -2, 2, 0, 1, -1]), dz = pick([-2, 2, 0, 1, -1]);
      if (inside(x + dx, y, z + dz) && !rock.has(K(x + dx, y, z + dz))) put(x + dx, y + (R0() < 0.3 ? 1 : 0), z + dz, "vc:critter_web_mass");
    }
    for (let dy = 0; dy < 3; dy++) taken.add(K(x, y + dy, z));
    spots.push([x, y, z, R0() * 6.283, 1, -1]);
    e2++;
  }
  const midPt = floorPt(cx + Math.round(Rx * 0.25), cz) || [cx, floorY + 1, cz];
  return {
    edits: E,
    chambers: [[midPt[0], midPt[1], midPt[2], Math.round(Math.min(Rx, Rz) * 0.75)]],
    kinds: ["den"],
    spots: [spots],
    y: sy,
    R: Math.max(Rx, Rz),
    D: roofC - floorY,
    meteor: [cx, py, cz],
    imp: "hollow",
    tp,
    biome: "",
    hollow: { pouch: pouches[0], pouches, floorY, films, dry, silked, roofY: roofC, nests, veins, shaft, piles: piles.length, webs: web.size, Rx, Rz, H, frame: frame.map((f) => f.kind), biofilm: film.size, hang: hang.size, nerves, spirals, floorVeins },
  };
}
