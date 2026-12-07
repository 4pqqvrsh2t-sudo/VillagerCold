// Villager Cold: hygiene tools. Copper plates and plated blocks, limewash, cloths and the antiseptic bottle, bed sheets
// (which carry germs) and the boiling pot (a cauldron over a campfire or magma block).
// main.js hands in what it owns (the surface map, hand-wiping, the sneeze/touch model) and calls factor() from addSurface.
import { world, system, ItemStack, BlockPermutation } from "@minecraft/server";
import { onUseOn } from "./events.js";
import {
  DAY, TYPES, PLATE_FACTOR, PLATE_CAP, LIME_FACTOR, LIME_USES, LIME_LIFE_DAYS, LIME_SMELL_DAYS, LIME_GONE_DAYS, LIME_CAP,
  SMELL_RADIUS, SMELL_EVERY_TICKS, SMELL_NAUSEA_TICKS, SPRAY_SOAKS, SOAKED_WIPES, CLOTH_DIRT_CHANCE, BED_MAX, SHEET_COLORS, PLATED_BLOCKS,
  PLATE_DENY, PLATE_DENY_ENDS, PLATE_DENY_HAS,
  FLAG_DAYS, FLAG_HOME_R, FLAG_AVOID_MIN, FLAG_AVOID_MAX, FLAG_EVERY_TICKS, FLAG_CAP,
} from "./config.js";

const DIMS = { "minecraft:overworld": "o", "minecraft:nether": "n", "minecraft:the_end": "e" };
const DIM_BY = { o: "minecraft:overworld", n: "minecraft:nether", e: "minecraft:the_end" };
const FACE_BY_NAME = { Down: 0, Up: 1, North: 2, South: 3, West: 4, East: 5 };
const PLATED_IDS = new Set(PLATED_BLOCKS.map((n) => "vc:plated_" + n));
const SHEET_IDS = new Set(SHEET_COLORS.map((c) => "vc:bed_sheet_" + c));
const BOTTLE_STEP = { "vc:water_bottle_red": "vc:water_bottle_brown", "vc:water_bottle_brown": "vc:water_bottle_murky", "vc:water_bottle_murky": "vc:water_bottle" };
// a copper plate (vc:copper_plate_block) or a limewash coat (vc:limewash_coat) is a thin real block in the cell in front of the face it
// covers; its minecraft:block_face state is the face of the covered block it was put on
const PLATE_BLOCK = "vc:copper_plate_block";
const COAT_BLOCK = "vc:limewash_coat";
const FACE_STATE = ["down", "up", "north", "south", "west", "east"]; // by face index
const FACE_OFF = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0]];
const DENY = new Set(PLATE_DENY.map((n) => "minecraft:" + n));
// blocks a plate or limewash can't go on: soil, sand, plants, liquids, snow and ice, small fittings
export function coverable(id) {
  if (!id || id === PLATE_BLOCK || id === COAT_BLOCK || DENY.has(id)) return false;
  const n = id.replace(/^minecraft:/, "");
  if (PLATE_DENY_ENDS.some((e) => n.endsWith(e))) return false;
  return !PLATE_DENY_HAS.some((h) => n.includes(h));
}
const isBed = (id) => id === "minecraft:bed" || (typeof id === "string" && id.endsWith("_bed"));

export function createHygiene(ctx) {
  const plates = new Map(); // "o,x,y,z" -> bit mask of plated faces (bit f)
  const lime = new Map(); // "o,x,y,z,f" -> tick it was applied
  const flags = new Map(); // "o,x,y,z" -> tick the quarantine flag was raised
  const bare = new Set(); // "o,x,y,z" of beds with their sheets stripped (the lower corner of the pair)
  let dirty = false;
  let warnedColor = false;

  // ---------- small helpers
  const bkey = (d, x, y, z) => d + "," + x + "," + y + "," + z;
  const code = (dimId) => DIMS[dimId] || "o";
  const nowTick = () => {
    try {
      return world.getAbsoluteTime();
    } catch (err) {
      return system.currentTick;
    }
  };
  function blockAt(dimId, x, y, z) {
    try {
      return world.getDimension(dimId).getBlock({ x, y, z });
    } catch (err) {
      return undefined;
    }
  }
  const inv = (p) => {
    try {
      return p.getComponent("inventory").container;
    } catch (err) {
      return null;
    }
  };
  const creative = (p) => {
    try {
      return p.getGameMode() === "creative";
    } catch (err) {
      return false;
    }
  };
  const held = (p) => {
    const c = inv(p);
    return c ? c.getItem(p.selectedSlotIndex) : undefined;
  };
  const setHeld = (p, it) => {
    const c = inv(p);
    if (c) c.setItem(p.selectedSlotIndex, it);
  };
  function give(p, it) {
    const c = inv(p);
    const left = c ? c.addItem(it) : it;
    if (left) p.dimension.spawnItem(left, p.location);
  }
  // take one item off the held stack
  function useOne(p) {
    if (creative(p)) return;
    const it = held(p);
    if (!it) return;
    if (it.amount <= 1) setHeld(p, undefined);
    else {
      it.amount -= 1;
      setHeld(p, it);
    }
  }
  // one use of a durable tool; returns true when it is used up (replaced by `broken`, or nothing)
  function wear(p, it, broken) {
    if (creative(p)) return false;
    const d = it.getComponent("durability");
    if (!d) return false;
    if (d.damage + 1 >= d.maxDurability) {
      setHeld(p, broken ? new ItemStack(broken, 1) : undefined);
      return true;
    }
    d.damage += 1;
    setHeld(p, it);
    return false;
  }
  // find (and take) one of an item anywhere in the pack
  function takeFromPack(p, typeId) {
    const c = inv(p);
    if (!c) return false;
    for (let i = 0; i < c.size; i++) {
      const it = c.getItem(i);
      if (it && it.typeId === typeId) {
        if (!creative(p)) {
          if (it.amount <= 1) c.setItem(i, undefined);
          else {
            it.amount -= 1;
            c.setItem(i, it);
          }
        }
        return true;
      }
    }
    return false;
  }

  // ---------- what the model asks: how much of a germ lands on this face?
  function factor(dimId, x, y, z, f, now) {
    let k = 1;
    const d = code(dimId);
    const bk = bkey(d, x, y, z);
    const m = plates.get(bk);
    if (m && (m >> f) & 1) {
      const b = blockAt(dimId, x, y, z);
      if (b && b.isAir) {
        plates.delete(bk); // the block is gone, the plate went with it
        dirty = true;
      } else k = PLATE_FACTOR;
    }
    if (k > PLATE_FACTOR) {
      const o = FACE_OFF[f];
      const nb = blockAt(dimId, x + o[0], y + o[1], z + o[2]);
      if (nb && nb.typeId === PLATE_BLOCK && faceOf(nb) === f) k = PLATE_FACTOR;
    }
    if (k > PLATE_FACTOR && PLATED_IDS.size) {
      const b = blockAt(dimId, x, y, z);
      if (b && PLATED_IDS.has(b.typeId)) k = PLATE_FACTOR;
    }
    const t = lime.get(bk + "," + f);
    if (t !== undefined && (now - t) / DAY < LIME_LIFE_DAYS) k = Math.min(k, LIME_FACTOR);
    return k;
  }
  function faceOf(b) {
    try {
      return FACE_STATE.indexOf(b.permutation.getState("minecraft:block_face"));
    } catch (err) {
      return -1;
    }
  }
  // the thin block in front of face f of (x,y,z), if it is a plate/coat put on that face
  function coverAt(dim, x, y, z, f, typeId) {
    const o = FACE_OFF[f];
    try {
      const nb = dim.getBlock({ x: x + o[0], y: y + o[1], z: z + o[2] });
      return nb && nb.typeId === typeId && faceOf(nb) === f ? nb : null;
    } catch (err) {
      return null;
    }
  }
  function putCoat(dim, x, y, z, f) {
    const o = FACE_OFF[f];
    try {
      const nb = dim.getBlock({ x: x + o[0], y: y + o[1], z: z + o[2] });
      if (nb && nb.isAir) nb.setPermutation(BlockPermutation.resolve(COAT_BLOCK, { "minecraft:block_face": FACE_STATE[f] }));
    } catch (err) {}
  }
  function dropCoat(dimId, x, y, z, f) {
    try {
      const c = coverAt(world.getDimension(dimId), x, y, z, f, COAT_BLOCK);
      if (c) c.setType("minecraft:air");
    } catch (err) {}
  }
  function wipeFace(dimId, x, y, z, f) {
    const key = ctx.faceKey(dimId, x, y, z, f);
    if (ctx.surfaces.delete(key)) ctx.markDirty();
  }

  // ---------- copper plate: a real block (vc:copper_plate_block) placed by the item; checked and fastened in playerPlaceBlock below.
  // Old saves: faces fastened by the first version are still in "plates" and still count in factor().

  // ---------- limewash bucket and the cloths
  function applyLime(p, ev, it) {
    const f = FACE_BY_NAME[ev.blockFace];
    const b = ev.block;
    if (f === undefined || !b || b.isAir || b.isLiquid) return;
    if (!coverable(b.typeId)) return ctx.bar(p, "§7Limewash won't take on " + b.typeId.replace("minecraft:", "").replace(/_/g, " "));
    const d = code(b.dimension.id);
    const key = bkey(d, b.x, b.y, b.z) + "," + f;
    if (!lime.has(key) && lime.size >= LIME_CAP) return ctx.bar(p, "§7Too much limewash in this world");
    lime.set(key, nowTick());
    dirty = true;
    wipeFace(b.dimension.id, b.x, b.y, b.z, f);
    putCoat(b.dimension, b.x, b.y, b.z, f);
    const left = Math.max(0, (it.getComponent("durability") ? it.getComponent("durability").maxDurability : LIME_USES) - ((it.getComponent("durability") || { damage: 0 }).damage + 1));
    const done = wear(p, it, "minecraft:bucket");
    try {
      b.dimension.playSound("block.slime.place", { x: b.x + 0.5, y: b.y + 0.5, z: b.z + 0.5 }, { volume: 0.5, pitch: 0.8 });
    } catch (err) {}
    ctx.bar(p, done ? "§fLimewash used up: fill the bucket and mix it again" : "§fLimewashed §7(" + left + " faces left)");
  }
  function washOff(p, ev, it) {
    let f = FACE_BY_NAME[ev.blockFace];
    let b = ev.block;
    if (f === undefined || !b) return;
    if (b.typeId === COAT_BLOCK) {
      // tapped the coat: wash the face it covers
      f = faceOf(b);
      const o = FACE_OFF[f];
      b = b.dimension.getBlock({ x: b.x - o[0], y: b.y - o[1], z: b.z - o[2] });
      if (!b) return;
    }
    const key = bkey(code(b.dimension.id), b.x, b.y, b.z) + "," + f;
    if (!lime.has(key)) return ctx.bar(p, "§7Nothing to wash off here");
    lime.delete(key);
    dirty = true;
    dropCoat(b.dimension.id, b.x, b.y, b.z, f);
    if (!creative(p) && Math.random() < CLOTH_DIRT_CHANCE) {
      useOne(p);
      give(p, new ItemStack("vc:dirty_cloth", 1));
      ctx.bar(p, "§7Limewash washed off. The cloth is dirty now");
    } else ctx.bar(p, "§7Limewash washed off");
  }
  function soakCloth(p) {
    const last = soakAt.get(p.id) || 0;
    if (system.currentTick - last < 10) return;
    soakAt.set(p.id, system.currentTick);
    const it = held(p);
    if (!it || it.typeId !== "vc:antiseptic_bottle") return;
    if (!takeFromPack(p, "vc:cloth")) return ctx.bar(p, "§7You need a clean cloth to soak");
    const done = wear(p, held(p), "minecraft:glass_bottle");
    give(p, new ItemStack("vc:soaked_cloth", 1));
    ctx.bar(p, done ? "§aCloth soaked. The bottle is empty" : "§aCloth soaked in antiseptic");
  }
  const soakAt = new Map();
  function wipeWith(p, ev, it) {
    const f = FACE_BY_NAME[ev.blockFace];
    const b = ev.block;
    if (f === undefined || !b || b.isAir) return;
    wipeFace(b.dimension.id, b.x, b.y, b.z, f);
    const done = wear(p, it, "vc:dirty_cloth");
    ctx.bar(p, done ? "§7Wiped. The cloth is dirty now" : "§aWiped clean");
  }
  function wipeVillager(p, target, it) {
    if (!TYPES.includes(target.typeId)) return;
    ctx.wipeHands(target);
    const done = wear(p, it, "vc:dirty_cloth");
    ctx.bar(p, done ? "§7Hands wiped. The cloth is dirty now" : "§aWiped their hands clean");
  }

  // ---------- boiling pot: a cauldron of water over a lit campfire or a magma block
  function heated(b) {
    try {
      const u = b.below();
      if (!u) return false;
      if (u.typeId === "minecraft:magma") return true;
      return (u.typeId === "minecraft:campfire" || u.typeId === "minecraft:soul_campfire") && u.permutation.getState("extinguished") === false;
    } catch (err) {
      return false;
    }
  }
  function hasWater(b) {
    try {
      return b.permutation.getState("cauldron_liquid") === "water" && b.permutation.getState("fill_level") > 0;
    } catch (err) {
      return false;
    }
  }
  function boil(p, b, it) {
    if (!hasWater(b)) return;
    if (!heated(b)) return ctx.bar(p, "§7The water isn't hot: put a lit campfire or magma block under the cauldron");
    const id = it.typeId;
    if (id === "vc:dirty_cloth") {
      setHeld(p, new ItemStack("vc:cloth", it.amount));
      ctx.bar(p, "§bBoiled clean: " + it.amount + (it.amount === 1 ? " cloth" : " cloths"));
    } else if (SHEET_IDS.has(id)) {
      const s = sheetOf(it);
      if (!s || s.germ <= 0) return ctx.bar(p, "§7Those sheets are already clean");
      setHeld(p, makeSheet(id, 0, "rhino"));
      ctx.bar(p, "§bBoiled the sheets clean");
    } else if (BOTTLE_STEP[id]) {
      useOne(p);
      give(p, new ItemStack(BOTTLE_STEP[id], 1));
      ctx.bar(p, "§bBoiled: somewhat safer");
    } else return;
    try {
      b.dimension.playSound("random.fizz", { x: b.x + 0.5, y: b.y + 0.5, z: b.z + 0.5 }, { volume: 0.5, pitch: 1.2 });
    } catch (err) {}
  }

  // ---------- bed sheets
  function sheetOf(it) {
    try {
      for (const l of it.getLore() || []) {
        if (!l.startsWith("§8hs|")) continue;
        const q = l.slice(5).split("|");
        return { germ: +q[0] || 0, path: q[1] || "rhino" };
      }
    } catch (err) {}
    return null;
  }
  function makeSheet(typeId, germ, path) {
    const it = new ItemStack(typeId, 1);
    const g = Math.round(germ * 100) / 100;
    it.setLore(["§8hs|" + g + "|" + path, g > 0.05 ? "§cSoiled with germs" : "§7Clean"]);
    return it;
  }
  function bedPair(b) {
    const out = [b];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      try {
        const n = b.dimension.getBlock({ x: b.x + dx, y: b.y, z: b.z + dz });
        if (n && isBed(n.typeId)) {
          out.push(n);
          break;
        }
      } catch (err) {}
    }
    return out;
  }
  function bedKey(pair) {
    const q = pair.slice().sort((a, c) => a.x - c.x || a.z - c.z)[0];
    return bkey(code(q.dimension.id), q.x, q.y, q.z);
  }
  function bedColor(b) {
    try {
      const c = b.permutation.getState("color");
      if (typeof c === "string" && SHEET_COLORS.includes(c)) return c;
    } catch (err) {}
    const m = /^minecraft:([a-z_]+)_bed$/.exec(b.typeId);
    if (m && SHEET_COLORS.includes(m[1])) return m[1];
    return "white";
  }
  function recolor(pair, color) {
    // beds keep their colour in the block's own data, which the scripts may not be able to reach: try, and say so once if not
    let ok = false;
    for (const b of pair) {
      try {
        const st = b.permutation.getAllStates();
        if ("color" in st) {
          b.setPermutation(b.permutation.withState("color", color));
          ok = true;
        } else if (/^minecraft:[a-z_]+_bed$/.test(b.typeId) && b.typeId !== "minecraft:" + color + "_bed") {
          const perm = world.getDimension(b.dimension.id).getBlock(b.location).permutation;
          b.setType("minecraft:" + color + "_bed");
          const nb = b.dimension.getBlock(b.location);
          let np = nb.permutation;
          for (const k of Object.keys(st)) {
            try {
              np = np.withState(k, perm.getState(k));
            } catch (err) {}
          }
          nb.setPermutation(np);
          ok = true;
        }
      } catch (err) {}
    }
    return ok;
  }
  function stripBed(p, b) {
    const pair = bedPair(b);
    const key = bedKey(pair);
    if (bare.has(key)) return ctx.bar(p, "§7This bed has no sheets");
    const color = bedColor(b);
    const now = nowTick();
    let germ = 0;
    let path = "rhino";
    for (const q of pair) {
      const rec = ctx.surfaces.get(ctx.faceKey(q.dimension.id, q.x, q.y, q.z, 1));
      if (rec) {
        const l = ctx.surfLevel(rec, now);
        if (l > germ) {
          germ = l;
          path = ctx.normPath(rec[7]);
        }
      }
      wipeFace(q.dimension.id, q.x, q.y, q.z, 1);
    }
    if (bare.size >= BED_MAX) return ctx.bar(p, "§7Too many bare beds in this world");
    bare.add(key);
    dirty = true;
    give(p, makeSheet("vc:bed_sheet_" + color, germ, path));
    const ok = color === "white" || recolor(pair, "white");
    if (!ok && !warnedColor) {
      warnedColor = true;
      ctx.bar(p, "§7Sheets stripped (this version can't repaint the bed itself)");
    } else ctx.bar(p, germ > 0.05 ? "§cSheets stripped: they carry germs" : "§aSheets stripped");
  }
  function dressBed(p, b, it) {
    const pair = bedPair(b);
    const key = bedKey(pair);
    if (!bare.has(key)) return ctx.bar(p, "§7This bed already has sheets");
    const s = sheetOf(it) || { germ: 0, path: "rhino" };
    bare.delete(key);
    dirty = true;
    const color = it.typeId.slice("vc:bed_sheet_".length);
    if (s.germ > 0.02) ctx.addSurface(b.dimension.id, b.x, b.y, b.z, "soft", s.germ, nowTick(), s.path, 1);
    useOne(p);
    recolor(pair, color);
    ctx.bar(p, s.germ > 0.05 ? "§cBed made with soiled sheets" : "§aBed made");
  }

  // ---------- quarantine flag: sick villagers near it stay in, healthy ones keep away from the door
  function flagStep() {
    if (!flags.size) return;
    const now = nowTick();
    const all = ctx.villagers();
    for (const [k, t0] of flags) {
      const [d, x, y, z] = k.split(",");
      const dimId = DIM_BY[d];
      const b = blockAt(dimId, +x, +y, +z);
      if (b && b.typeId !== "vc:quarantine_flag") {
        flags.delete(k); // the flag was taken down
        dirty = true;
        continue;
      }
      const until = t0 + FLAG_DAYS * DAY;
      if (now >= until) continue; // an old flag does nothing
      for (const L of all) {
        try {
          if (L.e.dimension.id !== dimId || L.e.isSleeping === true) continue;
          const dd = Math.hypot(L.e.location.x - (+x + 0.5), L.e.location.z - (+z + 0.5));
          if (Math.abs(L.e.location.y - +y) > 6) continue;
          if (ctx.isSick(L.st)) {
            if (dd <= FLAG_HOME_R) ctx.quarantine(L, until);
          } else if (dd >= FLAG_AVOID_MIN && dd <= FLAG_AVOID_MAX && !L.st.quar) ctx.avoidPoint(L, +x + 0.5, +z + 0.5, "retreat");
        } catch (err) {}
      }
    }
  }

  // ---------- the smell of old limewash
  function smellStep() {
    const now = nowTick();
    const spots = new Map();
    for (const [k, t] of lime) {
      const age = (now - t) / DAY;
      if (age >= LIME_GONE_DAYS) {
        lime.delete(k);
        dirty = true;
        const [gd, gx, gy, gz, gf] = k.split(",");
        dropCoat(DIM_BY[gd], +gx, +gy, +gz, +gf);
        continue;
      }
      if (age < LIME_SMELL_DAYS) continue;
      const [d, x, y, z] = k.split(",");
      spots.set(d + "," + x + "," + y + "," + z, [d, +x, +y, +z]);
      if (spots.size >= 30) break;
    }
    for (const [d, x, y, z] of spots.values()) {
      try {
        const dim = world.getDimension(DIM_BY[d]);
        for (const e of dim.getEntities({ location: { x: x + 0.5, y: y + 0.5, z: z + 0.5 }, maxDistance: SMELL_RADIUS })) {
          if (e.typeId === "minecraft:player" || TYPES.includes(e.typeId)) e.addEffect("nausea", SMELL_NAUSEA_TICKS, { amplifier: 0, showParticles: false });
        }
      } catch (err) {}
    }
  }

  // ---------- saving
  function load() {
    try {
      const a = world.getDynamicProperty("vc:plates");
      if (typeof a === "string") for (const [d, x, y, z, m] of JSON.parse(a)) plates.set(bkey(d, x, y, z), m);
      const l = world.getDynamicProperty("vc:lime");
      if (typeof l === "string") for (const [d, x, y, z, f, t] of JSON.parse(l)) lime.set(bkey(d, x, y, z) + "," + f, t);
      const fl = world.getDynamicProperty("vc:flags");
      if (typeof fl === "string") for (const [d, x, y, z, t] of JSON.parse(fl)) flags.set(bkey(d, x, y, z), t);
      const s = world.getDynamicProperty("vc:bare");
      if (typeof s === "string") for (const [d, x, y, z] of JSON.parse(s)) bare.add(bkey(d, x, y, z));
    } catch (err) {}
  }
  function save() {
    if (!dirty) return;
    dirty = false;
    try {
      const sp = (k) => k.split(",");
      world.setDynamicProperty("vc:plates", JSON.stringify([...plates].map(([k, m]) => { const q = sp(k); return [q[0], +q[1], +q[2], +q[3], m]; })));
      world.setDynamicProperty("vc:lime", JSON.stringify([...lime].map(([k, t]) => { const q = sp(k); return [q[0], +q[1], +q[2], +q[3], +q[4], t]; })));
      world.setDynamicProperty("vc:flags", JSON.stringify([...flags].map(([k, t]) => { const q = sp(k); return [q[0], +q[1], +q[2], +q[3], t]; })));
      world.setDynamicProperty("vc:bare", JSON.stringify([...bare].map((k) => { const q = sp(k); return [q[0], +q[1], +q[2], +q[3]]; })));
    } catch (err) {}
  }

  // ---------- events
  function start() {
    try {
      onUseOn((ev) => {
        try {
          const p = ev.source;
          if (!p || p.typeId !== "minecraft:player" || !ev.itemStack) return;
          const id = ev.itemStack.typeId;
          const it = held(p);
          if (id === "vc:limewash_bucket" && it) applyLime(p, ev, it);
          else if (id === "vc:cloth") washOff(p, ev, it);
          else if (id === "vc:soaked_cloth" && it) wipeWith(p, ev, it);
          else if (ev.block && ev.block.typeId === "minecraft:cauldron" && it && (id === "vc:dirty_cloth" || SHEET_IDS.has(id) || BOTTLE_STEP[id])) boil(p, ev.block, it);
        } catch (err) {
          console.warn("[Cold] hygiene use error: " + err);
        }
      });
    } catch (err) {}
    try {
      world.afterEvents.itemUse.subscribe((ev) => {
        try {
          if (ev.source && ev.itemStack && ev.itemStack.typeId === "vc:antiseptic_bottle") soakCloth(ev.source);
        } catch (err) {}
      });
    } catch (err) {}
    try {
      world.afterEvents.playerInteractWithEntity.subscribe((ev) => {
        try {
          const it = ev.itemStack;
          if (it && it.typeId === "vc:soaked_cloth") wipeVillager(ev.player, ev.target, held(ev.player) || it);
        } catch (err) {}
      });
    } catch (err) {}
    try {
      // crouch + interact with a bed: strip the sheets (empty hand) or make the bed (holding sheets)
      world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
        const b = ev.block;
        if (!b || !isBed(b.typeId) || !ev.player.isSneaking) return;
        const it = ev.itemStack;
        const dressing = !!it && SHEET_IDS.has(it.typeId);
        if (it && !dressing) return;
        ev.cancel = true;
        if (!ev.isFirstEvent) return;
        const p = ev.player;
        const loc = b.location;
        const dimId = b.dimension.id;
        system.run(() => {
          try {
            const nb = world.getDimension(dimId).getBlock(loc);
            if (!nb || !isBed(nb.typeId)) return;
            if (dressing) {
              const cur = held(p);
              if (cur && SHEET_IDS.has(cur.typeId)) dressBed(p, nb, cur);
            } else stripBed(p, nb);
          } catch (err) {
            console.warn("[Cold] bed sheets error: " + err);
          }
        });
      });
    } catch (err) {}
    try {
      world.afterEvents.playerBreakBlock.subscribe((ev) => {
        try {
          const b = ev.block;
          const d = code(ev.dimension.id);
          const bk = bkey(d, b.x, b.y, b.z);
          if (flags.delete(bk)) dirty = true;
          const m = plates.get(bk);
          if (m) {
            let n = 0;
            for (let f = 0; f < 6; f++) if ((m >> f) & 1) n++;
            plates.delete(bk);
            dirty = true;
            ev.dimension.spawnItem(new ItemStack("vc:copper_plate", n), { x: b.x + 0.5, y: b.y + 0.5, z: b.z + 0.5 });
          }
          for (let f = 0; f < 6; f++) {
            if (lime.delete(bk + "," + f)) dirty = true;
            const pl = coverAt(ev.dimension, b.x, b.y, b.z, f, PLATE_BLOCK);
            if (pl) {
              pl.setType("minecraft:air");
              ev.dimension.spawnItem(new ItemStack("vc:copper_plate", 1), { x: pl.x + 0.5, y: pl.y + 0.5, z: pl.z + 0.5 });
            }
            const ct = coverAt(ev.dimension, b.x, b.y, b.z, f, COAT_BLOCK);
            if (ct) ct.setType("minecraft:air");
          }
        } catch (err) {}
      });
    } catch (err) {}
    try {
      world.afterEvents.playerPlaceBlock.subscribe((ev) => {
        try {
          const b = ev.block;
          if (b.typeId === PLATE_BLOCK) {
            const f = faceOf(b);
            const o = FACE_OFF[f] || [0, 0, 0];
            const host = b.dimension.getBlock({ x: b.x - o[0], y: b.y - o[1], z: b.z - o[2] });
            if (!host || !coverable(host.typeId)) {
              b.setType("minecraft:air");
              if (!creative(ev.player)) give(ev.player, new ItemStack("vc:copper_plate", 1));
              return ctx.bar(ev.player, "§7A copper plate won't hold on " + (host ? host.typeId.replace("minecraft:", "").replace(/_/g, " ") : "that"));
            }
            wipeFace(b.dimension.id, host.x, host.y, host.z, f);
            try {
              b.dimension.playSound("random.anvil_land", { x: b.x + 0.5, y: b.y + 0.5, z: b.z + 0.5 }, { volume: 0.4, pitch: 1.6 });
            } catch (err) {}
            return ctx.bar(ev.player, "§6Copper plate fastened");
          }
          if (b.typeId !== "vc:quarantine_flag") return;
          if (flags.size >= FLAG_CAP) return ctx.bar(ev.player, "§7Too many quarantine flags in this world");
          flags.set(bkey(code(b.dimension.id), b.x, b.y, b.z), nowTick());
          dirty = true;
          ctx.bar(ev.player, "§eQuarantine flag raised: the sick nearby stay in and others keep away for about a week");
        } catch (err) {}
      });
    } catch (err) {}
    system.runInterval(flagStep, FLAG_EVERY_TICKS);
    system.runInterval(smellStep, SMELL_EVERY_TICKS);
    system.runInterval(save, 600);
  }

  return { load, start, factor, wipeFace };
}
