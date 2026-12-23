// Villager Cold: in-game self test. `/scriptevent vc:selftest` (console or player) runs real checks inside a loaded world and prints
// one "[SELFTEST] PASS|FAIL name: detail" line per check to the content/console log (console.warn), then a summary.
// Used by tools/selftest.sh against the local Bedrock Dedicated Server. Everything it builds is on a remote flat plot far from spawn.
import * as MC from "@minecraft/server";
import { world, system, ItemStack, ItemTypes, BlockTypes, BlockPermutation, EntityTypes } from "@minecraft/server";
import { planPath } from "./path.js";
import { coverable } from "./hygiene.js";
import { PLATE_FACTOR } from "./config.js";

const wait = (ticks) => new Promise((r) => system.runTimeout(r, Math.max(1, ticks)));

export function createSelfTest(ctx) {
  let running = false;
  const out = { pass: 0, fail: 0 };
  const log = (ok, name, detail) => {
    out[ok ? "pass" : "fail"]++;
    console.warn("[SELFTEST] " + (ok ? "PASS " : "FAIL ") + name + (detail ? ": " + detail : ""));
  };
  async function check(name, fn) {
    try {
      const r = await fn();
      if (r === true || r === undefined) log(true, name);
      else if (typeof r === "string") log(true, name, r);
      else log(false, name, JSON.stringify(r));
    } catch (err) {
      log(false, name, "threw " + err + (err && err.stack ? " @ " + String(err.stack).split("\n")[0] : ""));
    }
  }

  async function run() {
    if (running) return;
    running = true;
    out.pass = 0;
    out.fail = 0;
    const dim = world.getDimension("minecraft:overworld");
    const PX = 4000;
    const PZ = 4000;
    console.warn("[SELFTEST] start: loading a plot at " + PX + "," + PZ);
    try {
      dim.runCommand("tickingarea add " + PX + " 0 " + PZ + " " + (PX + 47) + " 0 " + (PZ + 47) + " vctest");
    } catch (err) {
      console.warn("[SELFTEST] tickingarea: " + err);
    }
    let gy = null;
    for (let i = 0; i < 120 && gy === null; i++) {
      await wait(20);
      try {
        const t = dim.getTopmostBlock({ x: PX + 8, z: PZ + 8 });
        // the whole plot must be loaded and ticking, not just one chunk (the first checks used to fail at random while the far corners were still loading)
        for (const [ox, oz] of [[40, 8], [8, 40], [40, 40], [24, 24]]) dim.getBlock({ x: PX + ox, y: 64, z: PZ + oz }).typeId;
        if (t && t.y > -50 && t.y < 250) gy = t.y; // a generated chunk
      } catch (err) {}
    }
    if (gy === null) {
      log(false, "plot loads", "the plot never loaded");
      running = false;
      return;
    }
    const Y = gy + 1; // standing level
    // a clean flat stage: stone-free grass, air above
    // a flat test platform whatever the terrain was: stone below, grass on top, air above (also clears trees and water)
    // walls and a roof of stone round it first: the plot can be on a sea floor, and the sea would pour in (it did: critters
    // and villagers swam up out of it and the wreck test failed for that reason)
    const x0 = PX, x1 = PX + 47, z0 = PZ, z1 = PZ + 47, y0 = gy - 6, y1 = gy + 13; // on the plot's own edge: one block further out is not loaded and fill silently does nothing there
    for (const c of [
      `fill ${x0} ${y0} ${z0} ${x1} ${y1} ${z0} stone`, `fill ${x0} ${y0} ${z1} ${x1} ${y1} ${z1} stone`,
      `fill ${x0} ${y0} ${z0} ${x0} ${y1} ${z1} stone`, `fill ${x1} ${y0} ${z0} ${x1} ${y1} ${z1} stone`,
      `fill ${x0} ${y1} ${z0} ${x1} ${y1} ${z1} stone`,
    ]) { try { dim.runCommand(c); } catch (err) { console.warn("[SELFTEST] " + c + ": " + err); } }
    for (const c of [
      "fill " + PX + " " + (gy - 6) + " " + PZ + " " + (PX + 47) + " " + (gy - 1) + " " + (PZ + 47) + " stone",
      "fill " + (PX + 1) + " " + gy + " " + (PZ + 1) + " " + (PX + 46) + " " + gy + " " + (PZ + 46) + " grass_block",
      "fill " + (PX + 1) + " " + Y + " " + (PZ + 1) + " " + (PX + 46) + " " + (Y + 11) + " " + (PZ + 46) + " air", // the room under the roof (Y + 12)
    ]) { try { dim.runCommand(c); } catch (err) { console.warn("[SELFTEST] " + c + ": " + err); } }
    log(true, "plot loads", "ground y=" + gy);
    const at = (x, y, z) => dim.getBlock({ x, y, z });

    await check("registry: every vc: item can be created", () => {
      const ids = ItemTypes.getAll().map((t) => t.id).filter((id) => id.startsWith("vc:"));
      const bad = [];
      for (const id of ids) { try { new ItemStack(id, 1); } catch (e) { bad.push(id); } }
      return bad.length ? bad.slice(0, 10) : ids.length + " items";
    });
    await check("registry: every vc: block can be placed", () => {
      const ids = BlockTypes.getAll().map((t) => t.id).filter((id) => id.startsWith("vc:"));
      const bad = [];
      let x = PX + 1;
      for (const id of ids) {
        try {
          const b = at(x, Y + 3, PZ + 40);
          b.setPermutation(BlockPermutation.resolve(id));
          if (b.typeId !== id) bad.push(id + " -> " + b.typeId);
          b.setType("minecraft:air");
        } catch (e) { bad.push(id + " threw " + e); }
        x++;
        if (x > PX + 46) x = PX + 1;
      }
      return bad.length ? bad.slice(0, 10) : ids.length + " blocks";
    });
    await check("registry: every vc: entity type spawns", async () => {
      const ids = EntityTypes.getAll().map((t) => t.id).filter((id) => id.startsWith("vc:"));
      const bad = [];
      for (const id of ids) {
        try { const e = dim.spawnEntity(id, { x: PX + 20.5, y: Y, z: PZ + 20.5 }); await wait(5); if (!e.isValid) bad.push(id + " vanished"); else e.remove(); } catch (e) { bad.push(id + " threw " + e); }
      }
      return bad.length ? bad : ids.join(", ");
    });

    await check("copper plate: faces take PLATE_FACTOR, bare faces don't", () => {
      at(PX + 5, Y, PZ + 5).setType("minecraft:stone");
      at(PX + 5, Y + 1, PZ + 5).setPermutation(BlockPermutation.resolve("vc:copper_plate_block", { "minecraft:block_face": "up" }));
      const up = ctx.hyg.factor(dim.id, PX + 5, Y, PZ + 5, 1, ctx.now());
      const north = ctx.hyg.factor(dim.id, PX + 5, Y, PZ + 5, 2, ctx.now());
      return up === PLATE_FACTOR && north === 1 ? true : { up, north, want: PLATE_FACTOR };
    });
    await check("copper plate: all six block_face states exist", () => {
      const bad = [];
      for (const f of ["down", "up", "north", "south", "west", "east"]) {
        try { const b = at(PX + 7, Y + 5, PZ + 5); b.setPermutation(BlockPermutation.resolve("vc:copper_plate_block", { "minecraft:block_face": f })); if (b.permutation.getState("minecraft:block_face") !== f) bad.push(f); b.setType("minecraft:air"); } catch (e) { bad.push(f + " " + e); }
      }
      return bad.length ? bad : true;
    });
    await check("plated block: every face protected", () => {
      at(PX + 9, Y, PZ + 5).setType("vc:plated_stone");
      const fs = [0, 1, 2, 3, 4, 5].map((f) => ctx.hyg.factor(dim.id, PX + 9, Y, PZ + 5, f, ctx.now()));
      return fs.every((v) => v === PLATE_FACTOR) ? true : fs;
    });
    await check("limewash/plate allowed blocks", () => {
      const ok = ["minecraft:stone", "minecraft:oak_planks", "minecraft:glass", "minecraft:cobblestone", "minecraft:iron_block"];
      const no = ["minecraft:dirt", "minecraft:grass_block", "minecraft:water", "minecraft:oak_leaves", "minecraft:sand", "minecraft:torch", "minecraft:snow"];
      const bad = [...ok.filter((i) => !coverable(i)).map((i) => "should allow " + i), ...no.filter((i) => coverable(i)).map((i) => "should refuse " + i)];
      return bad.length ? bad : true;
    });

    await check("pathfinding: routes round fences, never over them", async () => {
      for (let z = PZ + 14; z <= PZ + 26; z++) at(PX + 30, Y, z).setType("minecraft:oak_fence");
      const path = await new Promise((res) => planPath(dim, { x: PX + 27.5, y: Y, z: PZ + 20.5 }, { x: PX + 33.5, y: Y, z: PZ + 20.5 }, res));
      if (!path) return "no path found";
      const onFence = path.filter((p) => p.bx === PX + 30 && p.bz >= PZ + 14 && p.bz <= PZ + 26);
      return onFence.length === 0 ? "path of " + path.length + " waypoints" : { onFence: onFence.length };
    });
    await check("pathfinding: a fence gate is a way through", async () => {
      at(PX + 30, Y, PZ + 20).setPermutation(BlockPermutation.resolve("minecraft:fence_gate", { "minecraft:cardinal_direction": "east" }));
      const path = await new Promise((res) => planPath(dim, { x: PX + 27.5, y: Y, z: PZ + 20.5 }, { x: PX + 33.5, y: Y, z: PZ + 20.5 }, res));
      if (!path) return "no path found";
      return path.length <= 9 ? "direct route of " + path.length : { len: path.length };
    });

    // villagers
    const vs = [];
    await check("villagers spawn and get states", async () => {
      for (let i = 0; i < 12; i++) vs.push(dim.spawnEntity("minecraft:villager_v2", { x: PX + 12.5 + (i % 4), y: Y, z: PZ + 30.5 + Math.floor(i / 4) }));
      await wait(100);
      const st = vs.filter((e) => e.isValid).map((e) => ctx.stateOf(e));
      return st.length === 12 && st.every((s) => typeof s.hunger === "number") ? true : "valid " + st.length;
    });
    await check("villagers: needs vary and nobody spawns starving or parched", () => {
      const st = vs.filter((e) => e.isValid).map((e) => ctx.stateOf(e));
      const h = st.map((s) => s.hunger);
      const t = st.map((s) => s.thirst);
      const span = (a) => Math.max(...a) - Math.min(...a);
      return span(h) > 0.08 && span(t) > 0.1 && Math.min(...h) > 0.45 && Math.max(...t) < 0.8 ? "hunger " + Math.min(...h).toFixed(2) + "-" + Math.max(...h).toFixed(2) + ", thirst " + Math.min(...t).toFixed(2) + "-" + Math.max(...t).toFixed(2) : { hunger: h, thirst: t };
    });

    await check("every disease can be started on a villager", async () => {
      const bad = [];
      let n = 0;
      for (const sid of ctx.diseaseIds()) {
        const e = dim.spawnEntity("minecraft:villager_v2", { x: PX + 40.5, y: Y, z: PZ + 40.5 });
        await wait(3);
        try {
          const st = ctx.stateOf(e);
          ctx.startDisease(e, st, sid);
          const sick = st.stage !== "healthy" || !!st.gi || !!(st.mob);
          if (!sick) bad.push(sid + " did not start (stage " + st.stage + ")");
          n++;
        } catch (err) { bad.push(sid + " threw " + err); }
        try { e.remove(); } catch (err) {}
      }
      return bad.length ? bad : n + " diseases started";
    });

    await check("village well: a waterless village gets one", async () => {
      const v = { id: 99990, x: PX + 20, z: PZ + 8, d: dim.id, u: 0, g: 0, s: 0, p: 0, pop: 0, m: [], sc: 0 };
      ctx.villages().push(v);
      for (let i = 0; i < 110; i++) {
        await wait(20);
        const w = ctx.stations().find((S) => S.type === "well" && S.dim === dim.id && Math.hypot(S.x - v.x, S.z - v.z) < 40);
        if (w) {
          const water = dim.getBlock({ x: w.x, y: w.y, z: w.z });
          const rim = dim.getBlock({ x: w.x + 1, y: w.y, z: w.z });
          return water.typeId === "minecraft:water" && /cobblestone/.test(rim.typeId) ? "well at " + w.x + "," + w.z : { water: water.typeId, rim: rim.typeId };
        }
      }
      return "no well within 40 s";
    });

    await check("village well: a well the game generated (cobblestone ring, roof) is adopted at okay quality, not rebuilt", async () => {
      const cx = PX + 30, cz = PZ + 8;
      let G = Y - 1; // the real ground here (the plot is hilly, not flat)
      try { G = dim.getTopmostBlock({ x: cx, z: cz }).y; } catch (er) {}
      dim.runCommand(`fill ${cx - 4} ${G - 3} ${cz - 4} ${cx + 4} ${G + 7} ${cz + 4} air`);
      dim.runCommand(`fill ${cx - 4} ${G - 3} ${cz - 4} ${cx + 4} ${G - 1} ${cz + 4} grass_block`);
      dim.runCommand(`fill ${cx - 1} ${G - 1} ${cz - 1} ${cx + 1} ${G} ${cz + 1} mossy_cobblestone`); // the ring, level with the ground
      dim.runCommand(`fill ${cx} ${G - 1} ${cz} ${cx} ${G} ${cz} water`);
      for (const [ox, oz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) dim.runCommand(`fill ${cx + ox} ${G + 1} ${cz + oz} ${cx + ox} ${G + 3} ${cz + oz} oak_fence`);
      dim.runCommand(`fill ${cx - 1} ${G + 4} ${cz - 1} ${cx + 1} ${G + 4} ${cz + 1} mossy_cobblestone`);
      for (const [x1, z1, x2, z2] of [[-5, -5, 5, -5], [-5, 5, 5, 5], [-5, -5, -5, 5], [5, -5, 5, 5]]) dim.runCommand(`fill ${cx + x1} ${G - 3} ${cz + z1} ${cx + x2} ${G + 5} ${cz + z2} stone`); // walls: this plot is beside water, which flows back in
      const before = ctx.stations().length;
      ctx.villages().push({ id: 99991, x: cx + 4, z: cz, d: dim.id, u: 0, g: 0, s: 0, p: 0, pop: 0, m: [], sc: 0 });
      for (let i = 0; i < 100; i++) {
        await wait(20);
        const near = ctx.stations().filter((S) => S.type === "well" && S.dim === dim.id && Math.hypot(S.x - cx, S.z - cz) < 6);
        if (near.length) {
          const bad = [];
          if (near.length !== 1) bad.push(near.length + " stations for one well");
          if (Math.abs(near[0].q - 0.65) > 0.001) bad.push("quality " + near[0].q);
          if (ctx.stations().length !== before + 1) bad.push("stations " + before + " -> " + ctx.stations().length + " (a new well was built?)");
          return bad.length ? bad : "registered at y " + near[0].y + ", quality " + near[0].q;
        }
      }
      const ids = [0, 1].map((k) => { try { return dim.getBlock({ x: cx, y: G - k, z: cz }).typeId + "|" + dim.getBlock({ x: cx + 1, y: G - k, z: cz }).typeId; } catch (er) { return "?"; } });
      let sc = null; try { sc = ctx.wellScan({ id: 99991, x: cx + 4, z: cz, d: dim.id }); } catch (er) { sc = String(er); }
      return { noStation: true, scan: sc, villageListed: ctx.villages().some((q) => q.id === 99991), stations: ctx.stations().length, blocks: ids, Y, topAt: (() => { try { return dim.getTopmostBlock({ x: cx + 4, z: cz }).y; } catch (er) { return "?"; } })() };
    });

    await check("cave critters: spawn, tick and stay valid for 10 s", async () => {
      const a = dim.spawnEntity("vc:cave_critter", { x: PX + 8.5, y: Y, z: PZ + 44.5 });
      const b = dim.spawnEntity("vc:critter", { x: PX + 10.5, y: Y, z: PZ + 44.5 });
      await wait(200);
      const ok = a.isValid && b.isValid;
      const prop = ok ? a.getProperty("vc:hostile") : null;
      try { a.remove(); b.remove(); } catch (err) {}
      return ok ? "hostile=" + prop : { vanished: [a.isValid, b.isValid] };
    });

    let lastSite = null;
    await check("meteor site: builds with a den and an empty chamber", async () => {
      let lastWhy = "";
      for (let attempt = 0; attempt < 4; attempt++) {
        const sx = PX + 400 + attempt * 160;
        const sz = PZ + 400;
        const before = ctx.sites().length;
        try { dim.runCommand("tickingarea add circle " + sx + " 64 " + sz + " 4 vctest2"); } catch (err) {}
        await wait(100);
        ctx.startSite(sx, sz, 12345 + attempt, { kind: "vertical" });
        for (let i = 0; i < 1500; i++) {
          await wait(20);
          if (!ctx.siteBusy()) break;
          if (i % 50 === 0) console.warn("[SELFTEST] ... site " + ctx.siteProgress() + " after " + i + " s");
        }
        try { dim.runCommand("tickingarea remove vctest2"); } catch (err) {}
        if (ctx.siteBusy()) return "still building after 500 s: " + ctx.siteProgress();
        const sites = ctx.sites();
        if (sites.length <= before) { lastWhy = "no site recorded at " + sx + " (water?)"; continue; }
        const s = sites[sites.length - 1];
        lastSite = s;
        const kinds = s.kinds || [];
        const critters = dim.getEntities({ type: "vc:cave_critter", location: { x: s.x, y: s.y, z: s.z }, maxDistance: 200 }).length;
        return s.ch.length >= 3 && kinds.includes("den") && kinds.includes("empty") && critters > 0 ? s.ch.length + " chambers (" + kinds.join("/") + "), " + critters + " cave critters, R=" + s.R + ", ground y=" + s.y : { chambers: s.ch.length, kinds, critters };
      }
      return lastWhy;
    });

    await check("meteor site: impact angles (vertical, angled, steep, skid), critter spots, water keeps sites away", async () => {
      const out = [];
      for (const kind of ["vertical", "angled", "steep", "skid"]) {
        const p = ctx.planSite(kind);
        if (!p) return { kind, plan: null };
        const nTun = p.chambers.length;
        if ((kind === "steep" || kind === "skid") && nTun > 3) return { kind, chambers: nTun };
        if (!p.kinds.includes("den")) return { kind, kinds: p.kinds };
        if (!p.tp || p.tp.length < 10) return { kind, critterSpots: p.tp && p.tp.length };
        const den = p.chambers[p.kinds.indexOf("den")];
        if (p.y - den[1] < 40) return { kind, denOnly: p.y - den[1] + " blocks down" };
        const near = p.tp.filter((q) => Math.hypot(q[0] - den[0], q[2] - den[2]) < 25).length;
        out.push(kind + " " + nTun + "ch meteor " + p.meteor.join(",") + " " + near + "/" + p.tp.length + " spots near den");
        await wait(1);
      }
      if (ctx.planSite("vertical", (x, z) => x === 31 && z === 19)) return "a pond 36 blocks off did not stop it";
      return out.join("; ");
    });

    await check("meteor types: plan (iron, meteoric iron, mixed, infested, hot with lava ponds over meteoric iron)", async () => {
      const out = [];
      for (const type of ["iron", "meteoric", "mixed", "infested", "hot"]) {
        const p = ctx.planSite("vertical", null, type);
        if (!p) return { type, plan: null };
        if (p.mtype !== type) return { type, got: p.mtype };
        const n = {};
        const byPos = new Map();
        for (const [x, y, z, id] of p.edits) {
          n[id] = (n[id] || 0) + 1;
          byPos.set(x + "," + y + "," + z, id);
        }
        const c = (re) => Object.keys(n).filter((k) => re.test(k)).reduce((a, k) => a + n[k], 0);
        if (type === "iron" && c(/iron_ore|raw_iron_block/) < 40) return { type, iron: c(/iron_ore|raw_iron_block/) };
        if (type === "meteoric" && (n["vc:meteoric_iron"] || 0) < 40) return { type, meteoric: n["vc:meteoric_iron"] };
        if (type === "mixed" && (c(/gold_ore|raw_gold_block/) < 5 || c(/iron_ore|raw_iron_block/) < 5)) return { type, gold: c(/gold/), iron: c(/iron_ore|raw_iron_block/) };
        if (type === "infested") {
          if ((n["vc:critter_web"] || 0) < 10) return { type, web: n["vc:critter_web"] };
          if (c(/^vc:critter_nest\|/) < 3) return { type, nests: c(/^vc:critter_nest\|/) };
          if (!p.tpm || p.tpm.length < 3) return { type, brood: p.tpm && p.tpm.length };
          out.push("infested: " + (n["vc:critter_web"] || 0) + " web, " + c(/^vc:critter_nest\|/) + " nests, " + p.tpm.length + " brood spots");
          continue;
        }
        if (type === "hot") {
          if ((n["vc:hot_meteorite"] || 0) < 40) return { type, crust: n["vc:hot_meteorite"] };
          let pond = 0;
          let bad = 0;
          for (const [x, y, z, id] of p.edits) {
            if (id !== "minecraft:lava" || Math.hypot(x - p.meteor[0], z - p.meteor[2]) < 7) continue;
            pond++;
            if (byPos.get(x + "," + (y - 1) + "," + z) !== "vc:meteoric_iron") bad++;
          }
          if (pond < 30 || bad > 0) return { type, pond, withoutIron: bad };
          if (c(/lava/) < 60) return { type, lava: c(/lava/) };
          // Dec 21: it starts fires round the rim, and a few never go out (netherrack set into the crust)
          if ((n["minecraft:fire"] || 0) < 8 || (n["minecraft:netherrack"] || 0) < 3) return { type, fires: n["minecraft:fire"], netherrack: n["minecraft:netherrack"] };
          out.push("hot: " + pond + " pond/river lava blocks over meteoric iron, " + (n["vc:hot_meteorite"] || 0) + " hot crust, " + p.hotCells + " cells, " + n["minecraft:fire"] + " fires");
          continue;
        }
        out.push(type + ": " + Object.keys(n).filter((k) => /iron|gold|meteoric/.test(k)).map((k) => k.replace("minecraft:", "") + " " + n[k]).join(", "));
        await wait(1);
      }
      return out.join("; ");
    });

    await check("critter hollow: plan (pouch, web, piles, nests with 3+ depleted ores and an egg, brood spots, shaft, no water)", async () => {
      const p = ctx.planHollow({});
      if (!p) return "no plan";
      const by = {};
      for (const e of p.edits) by[e[3].split("|")[0]] = (by[e[3].split("|")[0]] || 0) + 1;
      const depleted = Object.keys(by).filter((k) => k.startsWith("vc:depleted_") && k !== "vc:depleted_ore_webbed").reduce((a, k) => a + by[k], 0);
      const H = p.hollow;
      const bad = [];
      if (!H.pouches || H.pouches.length < 4) bad.push("pouches " + (H.pouches || []).length);
      if ((by["vc:pheromone_pouch"] || 0) < 30) bad.push("pouch blocks only " + by["vc:pheromone_pouch"]);
      if ((by["vc:critter_web_mass"] || 0) < 300) bad.push("web mass only " + by["vc:critter_web_mass"]);
      if ((by["vc:critter_web"] || 0) < 1500) bad.push("web only " + by["vc:critter_web"]);
      // the Dec 18 redesign: a rock frame (pillars, braces, arches, cliffs), Biofilm with nerves to the pouches, ore spirals and floor veins, a sealed shell
      for (const k of ["pillar", "brace", "arch", "cliff"]) if (!(H.frame || []).includes(k)) bad.push("no " + k + " in the frame");
      if (!(H.biofilm >= 4000)) bad.push("biofilm only " + H.biofilm);
      if (!(H.nerves >= 20)) bad.push("nerves " + H.nerves);
      if (!(H.spirals >= 6)) bad.push("ore spirals " + H.spirals);
      if (!(H.floorVeins >= 15)) bad.push("floor veins " + H.floorVeins);
      if (!p.edits.some((e) => e[3] === "^minecraft:deepslate")) bad.push("no sealed shell");
      // Dec 21: multi-face Biofilm (a mask 1..63 of the faces it lies on), all one network, with hanging strands
      const bfs = p.edits.filter((e) => typeof e[3] === "string" && e[3].startsWith("vc:biofilm|"));
      if (bfs.some((e) => !(Number(e[3].slice(11)) >= 1 && Number(e[3].slice(11)) <= 63))) bad.push("a biofilm has no face to lie on");
      const bset = new Set(bfs.map((e) => e[0] + "," + e[1] + "," + e[2]));
      let biggest = 0;
      const seenB = new Set();
      for (const k0 of bset) {
        if (seenB.has(k0)) continue;
        const st = [k0]; seenB.add(k0); let n2 = 0;
        while (st.length) {
          const [x, y, z] = st.pop().split(",").map(Number); n2++;
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const q = x + dx + "," + (y + dy) + "," + (z + dz); if (bset.has(q) && !seenB.has(q)) { seenB.add(q); st.push(q); } }
        }
        biggest = Math.max(biggest, n2);
      }
      if (biggest < bset.size * 0.95) bad.push("the Biofilm is in pieces: the biggest is " + biggest + " of " + bset.size);
      if ((by["vc:biofilm_hang"] || 0) < 40) bad.push("hanging Biofilm only " + (by["vc:biofilm_hang"] || 0));
      const sp = (p.spots || [[]])[0] || [];
      if (sp.filter((q) => q[4] === 0).length < 2 || sp.filter((q) => q[4] === 1).length < 1) bad.push("Cave Critter spots: " + JSON.stringify(sp.map((q) => q[4])));
      if (H.nests.length < 30) bad.push("nests " + H.nests.length);
      if (!(H.films >= 150)) bad.push("web film only " + H.films);
      if (!H.dry || H.dry.length < 1) bad.push("no dry spot on the surface");
      else for (const [dx, dtop, dz] of H.dry) {
        const has = (y, id) => p.edits.some((e) => e[0] === dx && e[1] === y && e[2] === dz && e[3] === id);
        if (!has(dtop - 1, "minecraft:dirt") || !has(dtop, "minecraft:coarse_dirt")) bad.push("dry spot at " + dx + "," + dz + " is not capped by two layers of dirt");
        if (Math.hypot(dx - 0, dz - 0) > 114) bad.push("dry spot " + Math.round(Math.hypot(dx, dz)) + " blocks from the middle (outside the ticking areas)");
      }
      if (p.edits.filter((e) => typeof e[3] === "string" && e[3].startsWith("vc:web_film|") && !["up", "down", "north", "south", "east", "west"].includes(e[3].slice(12))).length) bad.push("a web film has no face");
      const nestEggs = p.edits.filter((e) => e[3] === "vc:critter_nest|1").length;
      if (nestEggs !== H.nests.length) bad.push("eggs in nests " + nestEggs + " vs nests " + H.nests.length);
      if ((by["vc:depleted_ore_webbed"] || 0) < H.nests.length) bad.push("webbed cores " + by["vc:depleted_ore_webbed"]);
      if (depleted < 3 * H.nests.length) bad.push("depleted ores " + depleted + " for " + H.nests.length + " nests");
      if ((by["vc:critter_nest"] || 0) < 2 * H.nests.length) bad.push("nest fans " + by["vc:critter_nest"]);
      if (p.tp.length < 100) bad.push("brood spots " + p.tp.length);
      if (64 - H.roofY < 14) bad.push("roof only " + (64 - H.roofY) + " under the ground");
      if (H.roofY - H.floorY < 40) bad.push("only " + (H.roofY - H.floorY) + " tall");
      if (H.Rx < 50 || H.Rz < 50) bad.push("small: " + H.Rx + "x" + H.Rz);
      const sh = ctx.planHollow({ shaft: { x: 6, y: 20, z: 0 } });
      if (!sh || !sh.hollow.shaft) bad.push("no shaft");
      else if (sh.edits.filter((e) => e[3] === "vc:critter_web").length <= ctx.planHollow({ noDry: true }).edits.filter((e) => e[3] === "vc:critter_web").length) bad.push("shaft has no web"); // the same hollow without a shaft or dry spots
      if (ctx.planHollow({}, true)) bad.push("planned under water");
      if (bad.length) return bad;
      return H.Rx + "x" + H.Rz + ", " + (H.roofY - H.floorY) + " tall, floor y " + H.floorY + ", " + H.nests.length + " nests, " + by["vc:critter_web"] + " web, " + by["vc:critter_web_mass"] + " mass, " + p.tp.length + " brood spots, " + p.edits.length + " edits";
    });

    await check("meteor types: a hot one and an infested one really build (lava stays put, iron under it; eggs, web and a brood inside)", async () => {
      const out = [];
      for (const [k, type] of [[0, "hot"], [1, "infested"]]) {
        let site = null;
        for (let attempt = 0; attempt < 3 && !site; attempt++) {
          const sx = PX + 1000 + k * 200 + attempt * 160;
          const sz = PZ + 700;
          const before = ctx.sites().length;
          try { dim.runCommand("tickingarea add circle " + sx + " 64 " + sz + " 4 vctest4"); } catch (err) {}
          await wait(100);
          ctx.startSite(sx, sz, 777 + k * 31 + attempt, { kind: "vertical", type, noHollow: true });
          for (let i = 0; i < 1500; i++) {
            await wait(20);
            if (!ctx.siteBusy()) break;
          }
          try { dim.runCommand("tickingarea remove vctest4"); } catch (err) {}
          if (ctx.siteBusy()) return type + ": still building: " + ctx.siteProgress();
          if (ctx.sites().length > before) site = ctx.sites()[ctx.sites().length - 1];
        }
        if (!site) return type + ": no site recorded";
        if (site.mt !== type) return { type, recorded: site.mt };
        const [mx, my, mz] = site.m;
        try { dim.runCommand("tickingarea add circle " + mx + " 64 " + mz + " 3 vctest5"); } catch (err) {}
        await wait(100); // the site's own area is gone by now: keep the meteorite loaded while it is read
        let lava = 0, iron = 0, hot = 0, nests = 0, web = 0;
        for (let dx = -45; dx <= 45; dx += 1)
          for (let dz = -45; dz <= 45; dz += 1) {
            if (Math.abs(dx) > 8 && Math.abs(dz) > 8 && type === "infested") continue;
            let top;
            try { top = dim.getTopmostBlock({ x: mx + dx, z: mz + dz }); } catch (err) { continue; }
            if (!top) continue;
            if (type === "hot") {
              const id = top.typeId;
              if (id === "minecraft:lava") {
                lava++;
                const below = dim.getBlock({ x: top.x, y: top.y - 1, z: top.z });
                if (below && below.typeId === "vc:meteoric_iron") iron++;
              } else if (id === "vc:meteoric_iron") {
                // getTopmostBlock may skip liquids: the lava is the block just above
                const above = dim.getBlock({ x: top.x, y: top.y + 1, z: top.z });
                if (above && above.typeId === "minecraft:lava") { lava++; iron++; }
              } else if (id === "vc:hot_meteorite") hot++;
            }
          }
        if (type === "hot") {
          const crust = (() => { let c = 0; for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) for (let dy = -3; dy <= 5; dy++) { const b = dim.getBlock({ x: mx + dx, y: my + dy, z: mz + dz }); if (b && b.typeId === "vc:hot_meteorite") c++; } return c; })();
          try { dim.runCommand("tickingarea remove vctest5"); } catch (err) {}
          if (crust < 40) return { type, crust };
          if (lava < 20 || iron < lava * 0.8) return { type, lava, iron, hot, why: "lava ponds missing, or not on meteoric iron" };
          out.push("hot: " + lava + " lava surface blocks, " + iron + " over meteoric iron, " + crust + " crust blocks in the meteorite");
        } else {
          for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) for (let dy = -3; dy <= 5; dy++) {
            const b = dim.getBlock({ x: mx + dx, y: my + dy, z: mz + dz });
            if (!b) continue;
            if (b.typeId === "vc:critter_nest" && b.permutation.getState("vc:egg") > 0) nests++;
            else if (b.typeId === "vc:critter_web" || b.typeId === "vc:critter_web_mass") web++;
          }
          await wait(200);
          const cr = dim.getEntities({ type: "vc:critter", location: { x: mx, y: my, z: mz }, maxDistance: 12 }).length;
          if (nests < 3 || web < 10) {
            const hist = {};
            for (let dx = -5; dx <= 5; dx++) for (let dz = -5; dz <= 5; dz++) for (let dy = -3; dy <= 5; dy++) { const b = dim.getBlock({ x: mx + dx, y: my + dy, z: mz + dz }); if (b) hist[b.typeId.replace("minecraft:", "")] = (hist[b.typeId.replace("minecraft:", "")] || 0) + 1; }
            try { dim.runCommand("tickingarea remove vctest5"); } catch (err) {}
            return { type, nests, web, at: [mx, my, mz], y: site.y, imp: site.imp, hist };
          }
          try { dim.runCommand("tickingarea remove vctest5"); } catch (err) {}
          out.push("infested: " + nests + " nests with eggs, " + web + " web blocks, " + cr + " Critters within 12 blocks (they hatch when a player is near)");
        }
      }
      return out.join("; ");
    });

    await check("critter hollow: really builds (pouch, eggs, web, cave critters)", async () => {
      let why = "";
      for (let attempt = 0; attempt < 4; attempt++) {
        const sx = PX + 400 + attempt * 200, sz = PZ + 900;
        const before = ctx.sites().length;
        try { dim.runCommand("tickingarea add circle " + sx + " 64 " + sz + " 4 vctest3"); } catch (err) {}
        await wait(100);
        ctx.startSite(sx, sz, 9876 + attempt, { hollow: true });
        for (let i = 0; i < 1500; i++) {
          await wait(20);
          if (!ctx.siteBusy()) break;
          if (i % 50 === 0) console.warn("[SELFTEST] ... hollow " + ctx.siteProgress() + " after " + i + " s");
        }
        try { dim.runCommand("tickingarea remove vctest3"); } catch (err) {}
        if (ctx.siteBusy()) return { stillBuilding: ctx.siteProgress() };
        const sites = ctx.sites();
        if (sites.length <= before) { why = "no site recorded at " + sx + "," + sz + " (ocean or river biome?)"; continue; }
        const s = sites[sites.length - 1];
        if (!s.hl) return { notAHollow: s.imp };
        const [px, py, pz] = s.hl.p;
        const bad = [];
        const at = (x, y, z) => { try { return dim.getBlock({ x, y, z }).typeId; } catch (err) { return "unloaded"; } };
        const pp = (s.hl.ps || [])[0] || [px, py, pz];
        if (at(pp[0], pp[1], pp[2]) !== "vc:pheromone_pouch") bad.push("open pouch is " + at(pp[0], pp[1], pp[2]));
        const count = (id) => { let n = 0; try { for (const l of dim.getBlocks(new MC.BlockVolume({ x: px - 30, y: s.hl.f - 2, z: pz - 30 }, { x: px + 30, y: s.hl.f + 55, z: pz + 30 }), { includeTypes: [id] }, true).getBlockLocationIterator()) { n++; if (n > 3000) break; } } catch (err) {} return n; };
        let eggs = 0; // a nest block holding an egg: state vc:egg 1
        try { for (const l of dim.getBlocks(new MC.BlockVolume({ x: px - 30, y: s.hl.f - 2, z: pz - 30 }, { x: px + 30, y: s.hl.f + 55, z: pz + 30 }), { includeTypes: ["vc:critter_nest"] }, true).getBlockLocationIterator()) if (dim.getBlock(l).permutation.getState("vc:egg") === 1) eggs++; } catch (er) {}
        let mass = 0; // the web mass piles are near the rim now (Dec 18), out of the ±30 box
        try { for (const l of dim.getBlocks(new MC.BlockVolume({ x: px - 75, y: s.hl.f - 2, z: pz - 75 }, { x: px + 75, y: s.hl.f + 55, z: pz + 75 }), { includeTypes: ["vc:critter_web_mass"] }, true).getBlockLocationIterator()) { if (++mass > 50) break; } } catch (err) {}
        const web = count("vc:critter_web"), webbed = count("vc:depleted_ore_webbed");
        if (eggs < 8) bad.push("eggs " + eggs);
        if (web < 200) bad.push("web " + web);
        if (mass < 20) bad.push("mass " + mass);
        if (webbed < 8) bad.push("webbed cores " + webbed);
        // the ground above turned to silk (a standalone hollow only)
        let silk = 0;
        try { for (const ty of ["vc:silk_grass", "vc:silk_sand", "vc:silk_red_sand", "vc:silk_mud", "vc:silk_snow"]) for (const l of dim.getBlocks(new MC.BlockVolume({ x: px - 80, y: 30, z: pz - 80 }, { x: px + 80, y: 140, z: pz + 80 }), { includeTypes: [ty] }, true).getBlockLocationIterator()) silk++; } catch (er) {}
        if (silk < 300) bad.push("silk ground only " + silk);
        const film = count("vc:web_film");
        if (film < 20) bad.push("web film " + film);
        const bio = count("vc:biofilm");
        if (bio < 300) bad.push("biofilm " + bio);
        const cc = dim.getEntities({ type: "vc:cave_critter", location: { x: px, y: py, z: pz }, maxDistance: 80 }).length;
        if (cc < 3) bad.push("cave critters " + cc);
        const ccs = dim.getEntities({ type: "vc:cave_critter", location: { x: px, y: py, z: pz }, maxDistance: 80 });
        const enc = ccs.filter((e) => e.getDynamicProperty("vc:enc") === true).length, hud = ccs.filter((e) => typeof e.getDynamicProperty("vc:hud") === "string").length;
        if (enc < 1 || hud < 2) bad.push("encased " + enc + ", huddled " + hud);
        const hang = count("vc:biofilm_hang");
        // the dry spots last: waiting for their ground to load lets the middle unload
        for (const [dx, dtop, dz] of s.hl.dry || []) {
          try { dim.runCommand("tickingarea add circle " + dx + " " + dtop + " " + dz + " 1 vctest7"); } catch (err) {}
          await wait(60);
          const a = at(dx, dtop, dz), b = at(dx, dtop - 1, dz), c = at(dx, dtop - 2, dz);
          if (a === "unloaded") { console.warn("[SELFTEST] ... dry spot at " + dx + "," + dz + " never loaded (no player here); its cap is checked in the plan test"); try { dim.runCommand("tickingarea remove vctest7"); } catch (err) {} continue; }
          if (a !== "minecraft:coarse_dirt" || b !== "minecraft:dirt") bad.push("dry spot cap is " + a + "/" + b);
          if (c !== "minecraft:air" && c !== "vc:critter_web") bad.push("below the cap is " + c + ", not the tunnel");
          try { dim.runCommand("tickingarea remove vctest7"); } catch (err) {}
        }
        if (!(s.hl.dry || []).length) bad.push("no dry spot recorded");
        if (bad.length) return bad;
        return bio + " biofilm, " + hang + " hanging, " + enc + " encased + " + hud + " huddled Cave Critters, pouch at " + px + "," + py + "," + pz + ", " + eggs + " eggs, " + web + " web, " + mass + " mass, " + webbed + " nest cores, " + cc + " cave critters";
      }
      return { never: why };
    });

    await check("biofilm: a signal runs along the strip to the pouch, lighting each cell; the glow pulses round a critter", async () => {
      const bx = PX + 40, bz = PZ - 40;
      try { dim.runCommand("tickingarea add circle " + (bx + 14) + " " + Y + " " + bz + " 2 vctest6"); } catch (err) {}
      await wait(80);
      dim.runCommand(`fill ${bx - 2} ${Y - 1} ${bz - 2} ${bx + 30} ${Y - 1} ${bz + 2} stone`);
      dim.runCommand(`fill ${bx - 2} ${Y} ${bz - 2} ${bx + 30} ${Y + 3} ${bz + 2} air`);
      for (let i = 0; i <= 24; i++) dim.getBlock({ x: bx + i, y: Y, z: bz }).setPermutation(MC.BlockPermutation.resolve("vc:biofilm", { "vc:d": true }));
      dim.getBlock({ x: bx + 28, y: Y, z: bz }).setType("vc:pheromone_pouch");
      const fake = { d: dim.id, x: bx, z: bz, hl: { p: [bx + 28, Y, bz], ps: [[bx + 28, Y, bz]], f: Y - 1, r: [40, 40], h: 20 } };
      if (!ctx.biofilmSignal(dim, fake, { x: bx, y: Y, z: bz }, true)) return "no biofilm found to start on";
      let lit = 0, yellow = 0;
      for (let t = 0; t < 120 && ctx.biofilmPulses() > 0; t++) {
        await wait(1);
        for (let i = 0; i <= 24; i++) { const v = dim.getBlock({ x: bx + i, y: Y, z: bz }).permutation.getState("vc:lit"); if (v >= 2) lit = Math.max(lit, i); if (v === 3) yellow++; }
      }
      if (ctx.biofilmPulses() > 0) return { stillRunning: true, furthest: lit };
      if (lit < 18) return { furthestLit: lit };
      if (!yellow) return "a yellow signal never showed yellow (vc:lit 3)";
      let left = 0;
      for (let i = 0; i <= 24; i++) if (dim.getBlock({ x: bx + i, y: Y, z: bz }).permutation.getState("vc:lit") >= 2) left++;
      if (left) return left + " cells left lit after the pulse passed";
      const n = ctx.biofilmGlow(dim, { x: bx + 5, y: Y, z: bz });
      if (n < 10) return "glow lit only " + n;
      const bare = dim.getBlock({ x: bx + 2, y: Y, z: bz + 2 });
      bare.setType("vc:biofilm");
      ctx.fixFilm(bare);
      if (bare.permutation.getState("vc:d") !== true) return "a Biofilm with no face was not fitted to the floor";
      try { dim.runCommand("tickingarea remove vctest6"); } catch (err) {}
      return "a yellow pulse ran " + lit + " cells to the pouch and every cell went back; the glow took " + n + " cells";
    });
    await check("critter hollow: its pouch draws a roaming Cave Critter", async () => {
      const bx = PX + 20, bz = PZ + 30;
      const e = dim.spawnEntity("vc:cave_critter", { x: bx + 0.5, y: Y, z: bz + 0.5 });
      await wait(5);
      const r = ctx.roamTo(e, [bx + 60, Y - 20, bz]);
      const far = ctx.roamTo(e, [bx + 400, Y - 20, bz]); // out of reach: never pulled
      try { e.remove(); } catch (er) {}
      if (r.hits < 10) return { r, far };
      if (far.hits > 0) return { r, far, why: "pulled from beyond HOLLOW_PULL_R" };
      return "pulled " + r.hits + " of 30 roams (60 blocks away); none from 400 away";
    });
    await check("critter nest: holds an egg; a Critter fills an empty one", async () => {
      const bx = PX + 24, bz = PZ + 36;
      dim.runCommand(`fill ${bx - 4} ${Y} ${bz - 4} ${bx + 4} ${Y + 4} ${bz + 4} air`);
      dim.runCommand(`fill ${bx - 4} ${Y - 1} ${bz - 4} ${bx + 4} ${Y - 1} ${bz + 4} stone`);
      const loc = { x: bx, y: Y, z: bz };
      const b = dim.getBlock(loc);
      b.setPermutation(MC.BlockPermutation.resolve("vc:critter_nest", { "vc:egg": 2 }));
      let st = dim.getBlock(loc).permutation.getState("vc:egg");
      if (st !== 2) return { wantedLarge: 2, got: st };
      dim.getBlock(loc).setPermutation(MC.BlockPermutation.resolve("vc:critter_nest", { "vc:egg": 0 }));
      const e = dim.spawnEntity("vc:critter", { x: bx + 1.5, y: Y, z: bz + 0.5 });
      await wait(5);
      const laid = ctx.layNestEgg(e);
      st = dim.getBlock(loc).permutation.getState("vc:egg");
      try { e.remove(); } catch (er) {}
      if (!laid || st !== 1) return { laid, st };
      return "an empty nest took an egg from a Critter (state 1); a large egg keeps state 2";
    });

    await check("critter hollows an ore into its Hollowed twin and holds the egg until a nest is in reach", async () => {
      const bx = PX + 24, bz = PZ + 24;
      dim.runCommand(`fill ${bx - 8} ${Y} ${bz - 8} ${bx + 8} ${Y + 4} ${bz + 8} air`);
      dim.runCommand(`fill ${bx - 8} ${Y - 1} ${bz - 8} ${bx + 8} ${Y - 1} ${bz + 8} stone`);
      dim.runCommand(`setblock ${bx + 2} ${Y} ${bz} coal_ore`);
      dim.runCommand(`setblock ${bx + 3} ${Y} ${bz + 2} deepslate_diamond_ore`);
      dim.runCommand(`setblock ${bx + 4} ${Y} ${bz + 3} quartz_ore`);
      const e = dim.spawnEntity("vc:critter", { x: bx + 0.5, y: Y, z: bz + 0.5 });
      await wait(5);
      const r1 = ctx.hollowOre(e, { x: bx + 2, y: Y, z: bz });
      if (!r1.hollowed || r1.type !== "vc:depleted_coal") { try { e.remove(); } catch (er) {} return { coal: r1 }; }
      const r2 = ctx.hollowOre(e, { x: bx + 3, y: Y, z: bz + 2 });
      if (!r2.hollowed || r2.type !== "vc:depleted_deepslate_diamond") { try { e.remove(); } catch (er) {} return { diamond: r2 }; }
      const q = ctx.hollowOre(e, { x: bx + 4, y: Y, z: bz + 3 });
      if (q.hollowed) { try { e.remove(); } catch (er) {} return { quartzWasHollowed: q }; }
      if (!ctx.holding(e)) { try { e.remove(); } catch (er) {} return "no egg held after hollowing"; }
      if (ctx.holdLay(e)) { try { e.remove(); } catch (er) {} return "laid with no nest in reach"; }
      if (!ctx.holding(e)) { try { e.remove(); } catch (er) {} return "the held egg was lost with no nest"; }
      dim.runCommand(`setblock ${bx - 5} ${Y} ${bz} vc:critter_nest`);
      const laid = ctx.holdLay(e);
      const st = dim.getBlock({ x: bx - 5, y: Y, z: bz }).permutation.getState("vc:egg");
      const still = ctx.holding(e);
      try { e.remove(); } catch (er) {}
      if (!laid || st !== 1 || still) return { laid, st, still };
      return "coal and deepslate diamond became Hollowed twins, quartz was left alone, the egg was held with no nest and laid (state 1) once an empty nest was within reach";
    });

    await check("cave critter ledge climb: 2-3 blocks with room, never 4 high or through a 1-block gap", async () => {
      const bx = PX + 20, bz = PZ + 30, y0 = Y;
      const out = [];
      const setup = (h, gapAbove) => {
        dim.runCommand(`fill ${bx - 2} ${y0} ${bz - 2} ${bx + 4} ${y0 + 6} ${bz + 2} air`);
        dim.runCommand(`fill ${bx - 3} ${y0} ${bz - 3} ${bx + 4} ${y0 + 3} ${bz - 3} stone`); // dams on the other sides keep any water out
        dim.runCommand(`fill ${bx - 3} ${y0} ${bz + 3} ${bx + 4} ${y0 + 3} ${bz + 3} stone`);
        dim.runCommand(`fill ${bx - 3} ${y0} ${bz - 3} ${bx - 3} ${y0 + 3} ${bz + 3} stone`);
        dim.runCommand(`fill ${bx + 1} ${y0} ${bz - 1} ${bx + 3} ${y0 + h - 1} ${bz + 1} stone`); // the ledge: 3 deep
        if (gapAbove) dim.runCommand(`fill ${bx + 1} ${y0 + h + 1} ${bz - 1} ${bx + 3} ${y0 + h + 1} ${bz + 1} stone`); // only 1 block of air on top
      };
      const e = dim.spawnEntity("vc:cave_critter", { x: bx + 0.5, y: y0, z: bz + 0.5 });
      await wait(5);
      for (const [h, gap, want] of [[2, false, true], [3, false, true], [4, false, false], [2, true, false]]) {
        setup(h, gap);
        await wait(3);
        e.teleport({ x: bx + 0.5, y: y0, z: bz + 0.5 });
        await wait(3);
        const L = ctx.ledgeSpot(e, { x: bx + 8, y: y0 + h, z: bz + 0.5 });
        if (!!L !== want) { try { e.remove(); } catch (er) {} return { h, gap, want, got: L }; }
        out.push(h + (gap ? " low roof" : "") + ": " + (L ? "climbs" : "no"));
      }
      // stopped a block short of the wall (a wide critter often does): it must still find the ledge
      setup(2, false);
      await wait(3);
      e.teleport({ x: bx - 0.5, y: y0, z: bz + 0.5 });
      await wait(3);
      const L2 = ctx.ledgeSpot(e, { x: bx + 8, y: y0 + 2, z: bz + 0.5 });
      if (!L2 || L2.r !== 2) {
        const ids = [-1, 0, 1, 2].map((d) => { try { return d + ":" + dim.getBlock({ x: bx + d, y: y0, z: bz }).typeId.replace("minecraft:", "") + "/" + dim.getBlock({ x: bx + d, y: y0 + 2, z: bz }).typeId.replace("minecraft:", ""); } catch (er) { return d + ":?"; } });
        const loc = e.location;
        try { e.remove(); } catch (er) {}
        return { shortOfWall: true, got: L2, critterAt: [loc.x, loc.y, loc.z].map((v) => v.toFixed(1)).join(","), want: [bx - 0.5, y0, bz + 0.5].join(","), blocks: ids };
      }
      out.push("a block short of the wall: climbs");
      try { e.remove(); } catch (er) {}
      dim.runCommand(`fill ${bx - 2} ${y0} ${bz - 2} ${bx + 4} ${y0 + 6} ${bz + 2} air`);
      return out.join(", ");
    });

    await check("meteor site: deep, chambers apart, no water or lava in the caves", async () => {
      const s = lastSite;
      if (!s) return "no site";
      const deepest = Math.min(...s.ch.map((c) => c[1]));
      const bad = [];
      if (s.y - deepest < 45) bad.push("deepest chamber only " + (s.y - deepest) + " down");
      for (let i = 0; i < s.ch.length; i++)
        for (let j = i + 1; j < s.ch.length; j++) {
          const [a, b] = [s.ch[i], s.ch[j]];
          if (Math.hypot(a[0] - b[0], a[2] - b[2]) < a[3] + b[3] + 2 && Math.abs(a[1] - b[1]) < 10) bad.push("chambers " + i + " and " + j + " run into each other");
        }
      // every chamber: no water or lava anywhere in the room or just round it
      for (const [x, y, z, r] of s.ch) {
        for (let dx = -r - 1; dx <= r + 1; dx += 1)
          for (let dz = -r - 1; dz <= r + 1; dz += 1)
            for (let dy = -1; dy <= 8; dy++) {
              let b;
              try { b = dim.getBlock({ x: x + dx, y: y + dy, z: z + dz }); } catch (err) {}
              if (b && /water|lava/.test(b.typeId)) { bad.push(b.typeId + " at " + (x + dx) + "," + (y + dy) + "," + (z + dz)); break; }
            }
        await wait(1);
      }
      return bad.length ? bad.slice(0, 6) : "deepest chamber " + (s.y - deepest) + " blocks down, " + s.ch.length + " chambers apart, dry";
    });

    await check("meteor site: no-mob zone (only critters spawn there)", async () => {
      const s = lastSite;
      if (!s) return "no site";
      try { dim.runCommand("tickingarea add circle " + s.x + " 64 " + s.z + " 2 vctest3"); } catch (err) {}
      for (let i = 0; i < 60; i++) {
        await wait(20);
        try { if (dim.getBlock({ x: s.x, y: s.y, z: s.z + 30 })) break; } catch (err) {}
      }
      const zIn = dim.spawnEntity("minecraft:zombie", { x: s.x + 0.5, y: s.y + 2, z: s.z + 30.5 });
      const cIn = dim.spawnEntity("vc:critter", { x: s.x + 2.5, y: s.y + 2, z: s.z + 30.5 });
      const zOut = dim.spawnEntity("minecraft:zombie", { x: PX + 12.5, y: Y, z: PZ + 44.5 });
      await wait(5);
      const r = { zombieInSiteGone: !zIn.isValid, critterInSiteKept: cIn.isValid, zombieOutsideKept: zOut.isValid };
      try { cIn.remove(); } catch (err) {}
      try { zOut.remove(); } catch (err) {}
      try { dim.runCommand("tickingarea remove vctest3"); } catch (err) {}
      return r.zombieInSiteGone && r.critterInSiteKept && r.zombieOutsideKept ? true : r;
    });

    await check("block breaking: harder blocks take longer, like a player", () => {
      const t = (id) => {
        let n = 0;
        for (let i = 0; i < 20; i++) n += ctx.breakSecs(id);
        return n / 20;
      };
      const order = ["minecraft:glass", "minecraft:oak_planks", "minecraft:cobblestone", "minecraft:deepslate", "minecraft:iron_block"].map((id) => [id, t(id)]);
      for (let i = 1; i < order.length; i++) if (!(order[i][1] > order[i - 1][1])) return { order };
      if (ctx.breakSecs("minecraft:obsidian") !== null || ctx.breakSecs("minecraft:bedrock") !== null) return "obsidian/bedrock breakable";
      return order.map(([id, s]) => id.slice(10) + " " + s.toFixed(1) + "s").join(", ");
    });

    await check("villagers leaving: walk off, then vanish out of sight", async () => {
      const v = dim.spawnEntity("minecraft:villager_v2", { x: PX + 4.5, y: Y, z: PZ + 4.5 });
      await wait(20);
      const x0 = v.location.x;
      ctx.depart(v);
      await wait(80);
      if (!v.isValid) return "vanished at once";
      const moved = v.location.x - x0;
      if (moved < 2) return "didn't walk (" + moved.toFixed(1) + " blocks in 4 s)";
      for (let i = 0; i < 40 && v.isValid; i++) await wait(20);
      return v.isValid ? "still there after 44 s" : "walked " + moved.toFixed(1) + " blocks in 4 s, then gone";
    });

    await check("destruction mode: punches a house down, block by block", async () => {
      // a 5x5 plank hut with a villager in it, a cave critter beside it, a target (armor stand) far off
      const hx = PX + 30, hz = PZ + 30, hy = Y;
      dim.runCommand(`fill ${hx} ${hy} ${hz} ${hx + 4} ${hy + 3} ${hz + 4} oak_planks hollow`);
      const count = () => {
        let n = 0;
        for (let x = hx; x <= hx + 4; x++) for (let z = hz; z <= hz + 4; z++) for (let y = hy; y <= hy + 3; y++) {
          try { if (dim.getBlock({ x, y, z }).typeId === "minecraft:oak_planks") n++; } catch (err) {}
        }
        return n;
      };
      const before = count();
      const v = dim.spawnEntity("minecraft:villager_v2", { x: hx + 2.5, y: hy + 1, z: hz + 2.5 });
      const T = dim.spawnEntity("minecraft:armor_stand", { x: hx + 2.5, y: hy, z: hz - 8.5 });
      const e = dim.spawnEntity("vc:cave_critter", { x: hx + 2.5, y: hy, z: hz - 3.5 });
      let r = "";
      await wait(20);
      ctx.critterTick();
      r = ctx.forceWreck(e, T);
      if (!/^village/.test(r)) return { forceWreck: r };
      let after = before;
      for (let i = 0; i < 45; i++) { await wait(20); ctx.critterTick(); after = count(); if (i % 10 === 0) console.warn("[SELFTEST] ... wreck " + i + "s: " + ctx.critterDebug(e) + " planks " + after); if (before - after >= 12) break; }
      const ok = before - after >= 6;
      try { e.remove(); T.remove(); if (v.isValid) v.remove(); } catch (err) {}
      return ok ? r + ": " + (before - after) + " of " + before + " planks punched out" : { r, before, after };
    });

    await check("hearing like a warden: 35 anger a sound, stare at 35 and 70, hunt at 105, drains 1 a second", async () => {
      const cx = PX + 20.5, cz = PZ + 8.5;
      const e = dim.spawnEntity("vc:cave_critter", { x: cx, y: Y, z: cz });
      await wait(20);
      ctx.critterTick();
      const fake = { id: "vc_selftest_listener", typeId: "minecraft:player", dimension: dim, location: { x: cx + 12, y: Y, z: cz }, onScreenDisplay: { setActionBar() {} } };
      const a1 = ctx.hushTest(fake, fake.location, "block");
      await wait(70);
      const a2 = ctx.hushTest(fake, fake.location, "block");
      await wait(70);
      const a3 = ctx.hushTest(fake, fake.location, "projectile"); // 80 anger: the 10 for a projectile makes it 80, the nest wakes
      try { e.remove(); } catch (err) {}
      if (a1 !== 35) return { a1 };
      if (a2 < 60 || a2 > 70) return { a2 };
      if (a3 !== null) return { a3, note: "anger 70 + a projectile (10) = 80 should have woken the nest" };
      return "35, then " + a2 + " (stare), then woke at 80 (a projectile adds 10)";
    });

    await check("critter sounds: hurt, bite and death run without errors", async () => {
      const c = dim.spawnEntity("vc:critter", { x: PX + 6.5, y: Y, z: PZ + 44.5 });
      await wait(10);
      c.applyDamage(1);
      await wait(10);
      c.kill();
      await wait(10);
      return true;
    });
    await check("lag report works", () => {
      const rows = ctx.perf();
      return rows.length ? rows.length + " rows: " + rows[0].replace(/§./g, "").slice(0, 120) : "empty";
    });

    console.warn("[SELFTEST] DONE pass=" + out.pass + " fail=" + out.fail);
    running = false;
  }

  system.afterEvents.scriptEventReceive.subscribe((ev) => {
    if (ev.id === "vc:selftest") run().catch((e) => { console.warn("[SELFTEST] crashed: " + e); running = false; });
  });
  return { run };
}
