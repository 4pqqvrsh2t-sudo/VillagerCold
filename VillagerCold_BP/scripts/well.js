// Villager Cold: every village gets a well. A vanilla-style village well (cobblestone ring, fence posts, slab roof, a water shaft)
// is built on flat natural ground near the village centre if the village has no water within WELL_NEAR_WATER of its centre.
// The well is registered as a water station (type "well"), exactly like one made with the Well Kit.
import { world, system } from "@minecraft/server";
import { WELL_QUALITY, STATION_MAX } from "./config.js";

const EVERY_TICKS = 400;
const NEAR_WATER = 16; // a village with water this close already has some
const SEARCH_MAX = 28; // how far from the centre to look for a flat spot
const TRIES = 6;
const GROUND = new Set(["grass_block", "dirt", "coarse_dirt", "podzol", "mycelium", "sand", "red_sand", "gravel", "dirt_path", "grass_path", "stone", "sandstone", "red_sandstone", "terracotta", "mud", "rooted_dirt", "snow", "andesite", "diorite", "granite", "tuff", "deepslate"]);

export function createVillageWells(ctx) {
  const tries = new Map(); // village id -> attempts
  const done = new Set(); // village ids with a well (built or not needed)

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
    if (ctx.stations().some((S) => S.type === "well" && S.dim === v.d && Math.hypot(S.x - cx, S.z - cz) < 45) || hasWaterNear(dim, cx, cz)) {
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
        if (list.length) wellFor(list[system.currentTick % list.length]);
      } catch (err) {
        console.warn("[Cold] village well error: " + err);
      }
    }, EVERY_TICKS);
  }
  return { start };
}
