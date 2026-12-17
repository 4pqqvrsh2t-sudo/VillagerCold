// Villager Cold: every village gets a well. A vanilla-style village well (cobblestone ring, fence posts, slab roof, a water shaft)
// is built on flat natural ground near the village centre if the village has no water within WELL_NEAR_WATER of its centre.
// The well is registered as a water station (type "well"), exactly like one made with the Well Kit.
import * as MC from "@minecraft/server"; // BlockVolume is looked up when used (as in main.js), so a missing class cannot stop the add-on loading
const { world, system } = MC;
import { WELL_QUALITY, STATION_MAX } from "./config.js";

const EVERY_TICKS = 400;
const NEAR_WATER = 16; // a village with water this close already has some
const SEARCH_MAX = 28; // how far from the centre to look for a flat spot
const TRIES = 6;
const VANILLA_Q = 0.65; // a village's own well starts "okay": groundwater, not spotless (it drifts from there like any station)
const VANILLA_R = 44; // how far from the village centre to look for the wells the game itself generated
const GROUND = new Set(["grass_block", "dirt", "coarse_dirt", "podzol", "mycelium", "sand", "red_sand", "gravel", "dirt_path", "grass_path", "stone", "sandstone", "red_sandstone", "terracotta", "mud", "rooted_dirt", "snow", "andesite", "diorite", "granite", "tuff", "deepslate"]);

export function createVillageWells(ctx) {
  const tries = new Map(); // village id -> attempts
  const done = new Set(); // village ids with a well (built or not needed)
  let next = 0;
  const misses = new Map(); // village id -> passes where part of the search area was not loaded

  function top(dim, x, z) {
    try {
      const b = dim.getTopmostBlock({ x, z });
      return b || null;
    } catch (err) {
      return null;
    }
  }
  const natural = (b) => !!b && GROUND.has(b.typeId.replace("minecraft:", ""));

  function hasWaterNear(dim, cx, cz) {
    for (let dx = -NEAR_WATER; dx <= NEAR_WATER; dx += 2) {
      for (let dz = -NEAR_WATER; dz <= NEAR_WATER; dz += 2) {
        try {
          const b = top(dim, cx + dx, cz + dz);
          if (!b) continue;
          if (b.typeId === "minecraft:water" || b.typeId === "minecraft:flowing_water") return true;
          if (b.typeId.includes("cobblestone") && b.below().typeId === "minecraft:water") return true; // a vanilla well's rim
        } catch (err) {} // a cell in a chunk that isn't loaded: skip it
      }
    }
    return false;
  }
  // the closest flat 5x5 of natural ground to the centre, or null
  function findSite(dim, cx, cz) {
    for (let r = 0; r <= SEARCH_MAX; r += 2) {
      for (let dx = -r; dx <= r; dx += 2) {
        for (let dz = -r; dz <= r; dz += 2) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const x = cx + dx;
          const z = cz + dz;
          let y0 = null;
          let ok = true;
          for (let ox = -2; ox <= 2 && ok; ox++) {
            for (let oz = -2; oz <= 2 && ok; oz++) {
              const b = top(dim, x + ox, z + oz);
              if (!natural(b)) ok = false;
              else if (y0 === null) y0 = b.y;
              else if (Math.abs(b.y - y0) > 0) ok = false; // perfectly flat only: the well sits level with the ground
            }
          }
          if (ok) return { x, z, y: y0 };
        }
      }
    }
    return null;
  }
  function set(dim, x, y, z, id) {
    try {
      dim.getBlock({ x, y, z }).setType(id);
    } catch (err) {}
  }
  function build(dim, x, g, z) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        if (!ox && !oz) continue;
        set(dim, x + ox, g, z + oz, (ox + oz) % 2 ? "minecraft:cobblestone" : "minecraft:mossy_cobblestone"); // the ring is level with the ground
        set(dim, x + ox, g - 1, z + oz, "minecraft:cobblestone");
      }
    }
    set(dim, x, g - 2, z, "minecraft:cobblestone");
    set(dim, x, g - 1, z, "minecraft:water");
    set(dim, x, g, z, "minecraft:water");
    for (const [ox, oz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let h = 1; h <= 3; h++) set(dim, x + ox, g + h, z + oz, "minecraft:oak_fence");
    for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) set(dim, x + ox, g + 4, z + oz, "minecraft:oak_slab");
  }

  // The wells the game generates in villages (a cobblestone ring round one shaft of water, often under a roof) were never registered, so they had
  // no water quality at all (owner: "this is a vanilla well and this well should always be ok water quality and will change over time").
  // A water block whose four sides are all cobblestone is a well. Returns how many were adopted.
  function adoptVanilla(dim, v, cx, cz) {
    const t = top(dim, cx, cz);
    if (!t) return { found: 0, missed: 1, cells: 0 };
    let found = 0;
    let missed = 0;
    const cells = [];
    // The cobblestone is searched for, not the water (a lake has thousands of water blocks, a village far fewer cobblestone ones). Scanned in
    // 16-block squares, each on its own: a square in an unloaded chunk is missed (and tried again later), not the whole search.
    for (let sx = cx - VANILLA_R; sx <= cx + VANILLA_R; sx += 16) {
      for (let sz = cz - VANILLA_R; sz <= cz + VANILLA_R; sz += 16) {
        try {
          const vol = new MC.BlockVolume({ x: sx, y: t.y - 6, z: sz }, { x: Math.min(sx + 15, cx + VANILLA_R), y: t.y + 3, z: Math.min(sz + 15, cz + VANILLA_R) });
          for (const loc of dim.getBlocks(vol, { includeTypes: ["minecraft:cobblestone", "minecraft:mossy_cobblestone"] }, true).getBlockLocationIterator()) if (cells.push(loc) >= 8000) break;
        } catch (err) {
          missed++;
        }
      }
    }
    cells.sort((a, b) => b.y - a.y); // the top of each shaft first; the cells below it are the same well (stations within 4 blocks are skipped)
    const why = [];
    const seen = new Set();
    for (const c of cells) {
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        try {
          const w = { x: c.x + dx, y: c.y, z: c.z + dz };
          const key = w.x + "," + w.y + "," + w.z;
          if (seen.has(key)) continue;
          const wb = dim.getBlock(w);
          if (!wb || wb.typeId !== "minecraft:water") continue;
          seen.add(key);
          let ring = true; // water with cobblestone on all four sides: a well shaft
          for (const [ex, ez] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nb = dim.getBlock({ x: w.x + ex, y: w.y, z: w.z + ez });
            if (!nb || !nb.typeId.includes("cobblestone")) { ring = false; break; }
          }
          if (!ring) { why.push("no ring at " + key); continue; }
          if (ctx.stations().some((S) => S.dim === v.d && Math.hypot(S.x - w.x, S.z - w.z) < 4)) { why.push("station near " + key); continue; }
          if (ctx.stations().length >= STATION_MAX) return { found, missed, cells: cells.length, why: ["station max"] };
          ctx.addWell(v.d, w.x, w.y, w.z, VANILLA_Q);
          found++;
        } catch (err) {
          missed++; // a neighbour in an unloaded chunk
        }
      }
    }
    return { found, missed, cells: cells.length, why };
  }

  function wellFor(v) {
    if (done.has(v.id)) return;
    if (system.currentTick % 1 !== 0) return;
    let dim;
    try {
      dim = world.getDimension(v.d);
    } catch (err) {
      return;
    }
    const cx = Math.floor(v.x);
    const cz = Math.floor(v.z);
    if (!top(dim, cx, cz)) return; // not loaded
    const scan = adoptVanilla(dim, v, cx, cz);
    const adopted = scan.found;
    if (adopted) world.sendMessage("\u00a77[Cold] " + ctx.vname(v) + ": " + adopted + " village well" + (adopted > 1 ? "s" : "") + " now count as water (okay quality).");
    // part of the area not loaded yet and no well found: look again later before deciding the village has none (it would build a second one)
    if (!adopted && scan.missed) {
      const m = (misses.get(v.id) || 0) + 1;
      misses.set(v.id, m);
      if (m < 3) return; // about a minute of trying
    }
    if (adopted || ctx.stations().some((S) => S.type === "well" && S.dim === v.d && Math.hypot(S.x - cx, S.z - cz) < 45) || hasWaterNear(dim, cx, cz)) {
      done.add(v.id);
      return;
    }
    const n = (tries.get(v.id) || 0) + 1;
    tries.set(v.id, n);
    const site = findSite(dim, cx, cz);
    if (!site) {
      if (n >= TRIES) done.add(v.id);
      return;
    }
    if (ctx.stations().length >= STATION_MAX) return;
    build(dim, site.x, site.y, site.z);
    ctx.addWell(v.d, site.x, site.y, site.z);
    done.add(v.id);
    world.sendMessage("§7[Cold] " + ctx.vname(v) + " had no water: a well was built at " + site.x + ", " + site.z + ".");
  }

  function start() {
    system.runInterval(() => {
      try {
        // one village per pass, so the world edits never pile up in one tick
        const list = ctx.villages().filter((v) => !done.has(v.id));
        if (list.length) wellFor(list[next++ % list.length]); // round robin (the tick is always a multiple of the interval, so tick % length picked the same village for ever, and one stuck at the front starved the rest)
      } catch (err) {
        console.warn("[Cold] village well error: " + err);
      }
    }, EVERY_TICKS);
  }
  return { start, scan: (v) => { const dim = world.getDimension(v.d); return adoptVanilla(dim, v, Math.floor(v.x), Math.floor(v.z)); } };
}
