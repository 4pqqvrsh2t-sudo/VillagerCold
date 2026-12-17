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
import { HOLLOW_R, HOLLOW_H, HOLLOW_NESTS, HOLLOW_BROOD } from "./config.js";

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
  const taken = new Set(); // cells holding the pouch or web mass: web never overwrites them
  const put = (x, y, z, id) => E.push([x, y, z, id]);
  const solidPut = (x, y, z, id) => {
    taken.add(x + "," + y + "," + z);
    E.push([x, y, z, id]);
  };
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
        if (near) E.push([x, floorY - 1, z, "~minecraft:deepslate", floorY + H + 1]);
        continue;
      }
      E.push([x, c[0], z, "minecraft:air", c[1] - 1]);
      const r = R0();
      put(x, c[0] - 1, z, r < 0.55 ? "minecraft:deepslate" : r < 0.8 ? "minecraft:tuff" : r < 0.93 ? "minecraft:blackstone" : "minecraft:calcite");
      put(x, c[1], z, "~minecraft:deepslate"); // no water or gravel above the roof
      put(x, c[0] - 2, z, "~minecraft:deepslate");
      if (++n % 40 === 0) yield;
    }
  }
  yield;

  // 2. the pouch: a wet sac hung from the roof on a stalk of web mass, in the middle
  const cc = colAt(cx, cz) || [floorY, floorY + H];
  const roofC = cc[1];
  const py = Math.round(cc[0] + (roofC - cc[0]) * 0.5);
  const pr = [7, 9.5, 7]; // x, y, z radii: a large pouch
  const pouch = [];
  for (let dx = -8; dx <= 8; dx++)
    for (let dy = -11; dy <= 11; dy++)
      for (let dz = -8; dz <= 8; dz++) {
        const v = (dx / pr[0]) ** 2 + (dy / pr[1]) ** 2 + (dz / pr[2]) ** 2 + 0.12 * Math.sin(dx * 1.1 + dz * 0.9 + dy * 0.8);
        if (v < 1) pouch.push([cx + dx, py + dy, cz + dz]);
      }
  for (let y = py + 9; y < roofC; y++) for (const [dx, dz] of y > roofC - 5 ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] : [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) solidPut(cx + dx, y, cz + dz, "vc:critter_web_mass");
  for (const [x, y, z] of pouch) solidPut(x, y, z, "vc:pheromone_pouch");
  yield;

  // 3. piles of compressed web where the floor, wall and roof meet
  const piles = [];
  const nPiles = 30 + Math.floor(R0() * 8);
  for (let i = 0; i < nPiles; i++) {
    const th = ((i + R0() * 0.6) / nPiles) * 6.283;
    const rad = 0.78 + R0() * 0.14;
    const x = Math.round(cx + Math.cos(th) * Rx * rim(th) * rad);
    const z = Math.round(cz + Math.sin(th) * Rz * rim(th) * rad);
    const c = colAt(x, z);
    if (!c) continue;
    const roof = i % 4 === 3; // some hang from the roof
    const y = roof ? c[1] - 1 : c[0];
    const r = 3.5 + R0() * 4;
    piles.push({ x, y, z, roof });
    for (let dx = -8; dx <= 8; dx++)
      for (let dy = -5; dy <= 7; dy++)
        for (let dz = -8; dz <= 8; dz++) {
          const v = Math.hypot(dx, dy * (roof ? 1.2 : 1.6), dz);
          if (v > r || (roof ? dy > 0 : dy < -1)) continue;
          const px = x + dx, pz = z + dz, pyy = y + dy;
          if (inside(px, pyy, pz)) solidPut(px, pyy, pz, "vc:critter_web_mass");
        }
  }
  yield;

  // 4. web: hung from the roof, slung from every pile to the pouch, and across the cavity between piles
  const web = new Set();
  const spin = (x, y, z) => {
    if (!inside(x, y, z)) return;
    const k = x + "," + y + "," + z;
    if (web.has(k) || taken.has(k)) return;
    web.add(k);
    put(x, y, z, "vc:critter_web");
  };
  const line = (a, b, thick) => {
    const steps = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), Math.abs(b.z - a.z)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sag = Math.sin(t * Math.PI) * 2; // a strand sags in the middle
      const x = Math.round(a.x + (b.x - a.x) * t), y = Math.round(a.y + (b.y - a.y) * t - sag), z = Math.round(a.z + (b.z - a.z) * t);
      spin(x, y, z);
      if (thick && R0() < 0.35) spin(x + pick([-1, 0, 1]), y + pick([-1, 0, 1]), z + pick([-1, 0, 1]));
    }
  };
  for (const p of piles) line({ x: p.x, y: p.y + 1, z: p.z }, { x: cx, y: py, z: cz }, true);
  for (let i = 0; i < 34; i++) {
    const a = pick(piles), b = pick(piles);
    if (a !== b) line({ x: a.x, y: a.y + 2 + Math.floor(R0() * 8), z: a.z }, { x: b.x, y: b.y + 2 + Math.floor(R0() * 8), z: b.z }, true);
  }
  for (let i = 0; i < 520; i++) {
    const x = Math.round(cx + (R0() * 2 - 1) * Rx), z = Math.round(cz + (R0() * 2 - 1) * Rz);
    const c = colAt(x, z);
    if (!c) continue;
    const len = 3 + Math.floor(R0() * 18);
    for (let k = 1; k <= len; k++) spin(x, c[1] - k, z);
  }
  yield;

  // 4b. web film: thin silky sheets over the walls and roof (one face of the cell; the block_face state is the face of the wall it lies on)
  let films = 0;
  const FACE_OF = [[1, 0, "west"], [-1, 0, "east"], [0, 1, "north"], [0, -1, "south"]];
  for (let i = 0; i < 3500; i++) {
    const x = Math.round(cx + (R0() * 2 - 1) * Rx * 1.05), z = Math.round(cz + (R0() * 2 - 1) * Rz * 1.05);
    const c = colAt(x, z);
    if (!c || R0() > 0.55) continue;
    const y = c[0] + 1 + Math.floor(R0() * (c[1] - c[0] - 2));
    const k = x + "," + y + "," + z;
    if (web.has(k) || taken.has(k)) continue;
    for (const [dx, dz, face] of FACE_OF) {
      if (colAt(x + dx, z + dz)) continue; // rock on that side: the cavity ends there
      web.add(k);
      E.push([x, y, z, "vc:web_film|" + face]);
      films++;
      break;
    }
  }
  for (let i = 0; i < 700; i++) {
    const x = Math.round(cx + (R0() * 2 - 1) * Rx), z = Math.round(cz + (R0() * 2 - 1) * Rz);
    const c = colAt(x, z);
    if (!c || R0() > 0.6) continue;
    const k = x + "," + (c[1] - 1) + "," + z;
    if (web.has(k) || taken.has(k)) continue;
    web.add(k);
    E.push([x, c[1] - 1, z, "vc:web_film|down"]); // hangs from the roof
    films++;
  }
  yield;

  // 5. nests on the floor: a pile of depleted ore round a hollowed core that is full of web, a dry fan, web on top, and the egg
  const nests = [];
  const target = Math.round(rr(HOLLOW_NESTS));
  for (let tries = 0; tries < target * 12 && nests.length < target; tries++) {
    const th = R0() * 6.283, rad = Math.sqrt(R0()) * 0.72;
    const x = Math.round(cx + Math.cos(th) * Rx * rad), z = Math.round(cz + Math.sin(th) * Rz * rad);
    const c = colAt(x, z);
    if (!c || Math.hypot(x - cx, z - cz) < 12) continue; // not under the pouch
    if (nests.some((q) => Math.hypot(q[0] - x, q[2] - z) < 6)) continue;
    let flat = true;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const o = colAt(x + dx, z + dz); if (!o || Math.abs(o[0] - c[0]) > 1) flat = false; }
    if (!flat) continue;
    const f = c[0]; // the first air cell above the floor
    nests.push([x, f, z]);
    const ring = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].sort(() => R0() - 0.5);
    const ores = 3 + Math.floor(R0() * 2); // at least 3 depleted ores
    for (let k = 0; k < ores; k++) {
      const [dx, dz] = ring[k];
      put(x + dx, f, z + dz, "vc:depleted_" + pick(ORES));
      if (k === 0 && R0() < 0.6) put(x + dx, f + 1, z + dz, "vc:depleted_" + pick(ORES));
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

  // 6. veins of depleted ore in the walls (they are only set in solid rock: "~" would be wrong here, so they are plain edits kept to the wall)
  const veins = [];
  for (let i = 0; i < 34; i++) {
    const th = R0() * 6.283;
    const wx = Math.round(cx + Math.cos(th) * Rx * rim(th) * 1.03), wz = Math.round(cz + Math.sin(th) * Rz * rim(th) * 1.03);
    const c = colAt(Math.round(cx + Math.cos(th) * Rx * rim(th) * 0.9), Math.round(cz + Math.sin(th) * Rz * rim(th) * 0.9));
    if (!c) continue;
    let x = wx, y = c[0] + 1 + Math.floor(R0() * (c[1] - c[0] - 2)), z = wz;
    const id = "vc:depleted_" + pick(ORES);
    for (let k = 0; k < 8 + Math.floor(R0() * 8); k++) {
      if (!colAt(x, z)) put(x, y, z, id);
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
        if (!g || !SILK[g[1]]) continue;
        E.push([x, g[0], z, SILK[g[1]]]);
        silked++;
        try {
          const above = typeAt(x, g[0] + 1, z);
          if (above === "minecraft:short_grass") E.push([x, g[0] + 1, z, "minecraft:short_dry_grass"]);
          else if (above === "minecraft:tall_grass") { E.push([x, g[0] + 1, z, "minecraft:short_dry_grass"]); E.push([x, g[0] + 2, z, "minecraft:air"]); }
        } catch (err) {}
        if (++n % 60 === 0) yield;
      }
    }
  }

  if (!opts.shaft && !opts.noDry) {
    const spots = 1 + (R0() < 0.5 ? 1 : 0);
    const th0 = R0() * 6.283;
    for (let sp = 0; sp < spots; sp++) {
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
        if (!g) { found = false; break; } // unloaded, a tree, water or a rock face we do not want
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
    return c ? [x, c[0], z] : null;
  };
  for (let i = 0; i < HOLLOW_BROOD; i++) {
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
  const spots = [];
  for (const p of piles) {
    if (p.roof) continue;
    const c = colAt(p.x, p.z);
    const toward = Math.atan2(cz - p.z, cx - p.x) + Math.PI; // facing out, to the wall
    if (c) spots.push([p.x, c[1] > 0 ? c[0] : c[0], p.z, toward]);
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
    hollow: { pouch: [cx, py, cz], floorY, films, dry, silked, roofY: roofC, nests, veins, shaft, piles: piles.length, webs: web.size, Rx, Rz, H },
  };
}
