// Villager Cold: pathfinding for villagers and the custom mobs (Cave Critters use tall = 3). A* over the block grid (walk, step up 1, drop up to 3,
// open wooden doors and fence gates; never stand on fences or walls; prefer paths, keep off farmland, edges of lava and hazards),
// planned in small time slices so it never stalls the game. Used for every "walk to X" errand.
import { system } from "@minecraft/server";

const OPEN_WORDS = ["air", "carpet", "door", "gate", "plate", "torch", "sign", "button", "lever", "tallgrass", "tall_grass", "short_grass", "fern", "flower", "tulip", "orchid", "dandelion", "poppy", "sapling", "vine", "snow_layer", "rail", "banner"];
const BLOCKED_WORDS = ["trapdoor", "iron_door", "lava", "fire", "cactus", "magma", "campfire", "berry_bush", "wither_rose", "powder_snow", "pointed_dripstone", "web", "sculk_shrieker"];
// 1.5 blocks tall: nothing can stand on top of them, and they are never a step up
const TALL_WORDS = ["fence", "_wall", "cobblestone_wall"];
const isTall = (id) => TALL_WORDS.some((w) => id.includes(w)) && !id.includes("fence_gate") && !id.includes("wall_") && !id.endsWith("_wall_sign");
// what walking on a floor costs: roads and paths are preferred, crops and farmland avoided (no trampling), soft and wet ground is slower
function floorCost(id) {
  if (id.includes("dirt_path") || id.includes("grass_path")) return 0.7;
  if (id.includes("farmland")) return 4;
  if (id.includes("soul_sand") || id.includes("mud") || id.includes("honey_block") || id.includes("slime")) return 2.5;
  if (id.includes("leaves") || id.includes("hay_block")) return 2;
  return 1;
}
const MIN_FLOOR = 0.7; // cheapest floor, to keep the distance estimate a lower bound
const MAX_NODES = 6000; // expansion limit per plan
const SLICE = 70; // expansions per time slice

export function isLiquid(id) {
  return id.includes("water") || id.includes("lava");
}
export function isOpen(id) {
  if (id === "?" || isLiquid(id)) return false;
  for (const w of BLOCKED_WORDS) if (id.includes(w)) return false;
  for (const w of OPEN_WORDS) if (id.includes(w)) return true;
  return false;
}
const isDoor = (id) => (id.includes("door") && !id.includes("trapdoor") && !id.includes("iron")) || id.includes("fence_gate"); // things they open as they pass

// binary min-heap on f
class Heap {
  constructor() {
    this.a = [];
  }
  push(n) {
    const a = this.a;
    a.push(n);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= a[i].f) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].f < a[m].f) m = l;
        if (r < a.length && a[r].f < a[m].f) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  get size() {
    return this.a.length;
  }
}

// plan a path from the entity's feet to near the goal; done(path | null) is called when finished
export function planPath(dim, start, goal, done, tall = 2) {
  const cache = new Map();
  const typeAt = (x, y, z) => {
    const k = x + "," + y + "," + z;
    let t = cache.get(k);
    if (t === undefined) {
      try {
        const b = dim.getBlock({ x, y, z });
        t = b ? b.typeId : "?";
      } catch (err) {
        t = "?";
      }
      cache.set(k, t);
    }
    return t;
  };
  const open = (x, y, z) => isOpen(typeAt(x, y, z));
  const floorOk = (x, y, z) => {
    const t = typeAt(x, y - 1, z);
    return t !== "?" && !isOpen(t) && !isLiquid(t) && !isTall(t) && !BLOCKED_WORDS.some((w) => t.includes(w));
  };
  // cost of standing at (x,y,z): its floor, plus a little for hugging a drop or a hazard so routes keep off edges and fires
  const cellCost = (x, y, z) => {
    let c = floorCost(typeAt(x, y - 1, z));
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const side = typeAt(x + dx, y - 1, z + dz);
      if (isLiquid(side) && side.includes("lava")) c += 3;
      else if (BLOCKED_WORDS.some((w) => side.includes(w) && w !== "trapdoor" && w !== "iron_door")) c += 0.5;
    }
    return c;
  };
  // `tall` is how many blocks of headroom the walker needs (2 for a villager, 3 for a Cave Critter)
  const clear = (x, y, z) => {
    for (let k = 0; k < tall; k++) if (!open(x, y + k, z)) return false;
    return true;
  };
  const standable = (x, y, z) => clear(x, y, z) && floorOk(x, y, z);
  const key = (x, y, z) => x + "," + y + "," + z;
  const sx = Math.floor(start.x);
  const sy = Math.floor(start.y + 0.05);
  const sz = Math.floor(start.z);
  const gx = Math.floor(goal.x);
  const gz = Math.floor(goal.z);
  const gy = Math.round(goal.y);
  // octile distance (diagonal steps allowed), scaled by the cheapest floor so it never overestimates
  const h = (x, y, z) => {
    const ax = Math.abs(x - gx);
    const az = Math.abs(z - gz);
    return MIN_FLOOR * (Math.max(ax, az) + 0.414 * Math.min(ax, az)) + 0.5 * Math.abs(y - gy);
  };
  const isGoal = (x, y, z) => Math.hypot(x + 0.5 - goal.x, z + 0.5 - goal.z) <= 1.3 && Math.abs(y - gy) <= 2;

  function* run() {
    const heap = new Heap();
    const best = new Map();
    const parent = new Map();
    const startK = key(sx, sy, sz);
    best.set(startK, 0);
    heap.push({ x: sx, y: sy, z: sz, g: 0, f: h(sx, sy, sz) });
    let n = 0;
    let found = null;
    let near = null; // closest node reached, for a partial route when the goal can't be reached
    let nearH = Infinity;
    while (heap.size) {
      const c = heap.pop();
      const ck = key(c.x, c.y, c.z);
      if (c.g > (best.get(ck) ?? Infinity)) continue;
      if (isGoal(c.x, c.y, c.z)) {
        found = c;
        break;
      }
      const hc = h(c.x, c.y, c.z);
      if (hc < nearH) {
        nearH = hc;
        near = c;
      }
      if (++n > MAX_NODES) break;
      if (n % SLICE === 0) yield;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c.x + dx;
        const nz = c.z + dz;
        const cand = [];
        if (standable(nx, c.y, nz)) cand.push([c.y, 1]);
        else {
          if (open(c.x, c.y + tall, c.z) && standable(nx, c.y + 1, nz)) cand.push([c.y + 1, 1.6]); // step up
          else if (clear(nx, c.y, nz)) {
            for (let k = 1; k <= 3; k++) {
              if (!open(nx, c.y - k, nz)) break;
              if (standable(nx, c.y - k, nz)) {
                cand.push([c.y - k, 1 + 0.3 * k]); // drop down
                break;
              }
            }
          }
        }
        for (const [ny, cost] of cand) push(nx, ny, nz, cost);
      }
      // diagonals, only where both sides are clear (no cutting through corners)
      for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        if (standable(c.x + dx, c.y, c.z + dz) && standable(c.x + dx, c.y, c.z) && standable(c.x, c.y, c.z + dz)) push(c.x + dx, c.y, c.z + dz, 1.414);
      }
      function push(nx, ny, nz, cost) {
        {
          const g = c.g + cost * cellCost(nx, ny, nz);
          const nk = key(nx, ny, nz);
          if (g < (best.get(nk) ?? Infinity)) {
            best.set(nk, g);
            parent.set(nk, ck);
            heap.push({ x: nx, y: ny, z: nz, g, f: g + h(nx, ny, nz) });
          }
        }
      }
    }
    // can't get all the way: head for the closest point reached (a fresh plan follows from there)
    if (!found && near && nearH < h(sx, sy, sz) - 3) found = near;
    if (!found) return done(null);
    const out = [];
    let k = key(found.x, found.y, found.z);
    while (k && k !== startK) {
      const [x, y, z] = k.split(",").map(Number);
      const door = isDoor(typeAt(x, y, z)) || isDoor(typeAt(x, y + 1, z));
      out.push({ x: x + 0.5, y, z: z + 0.5, bx: x, by: y, bz: z, door });
      k = parent.get(k);
    }
    out.reverse();
    return done(smooth(out));
  }
  // drop waypoints on a straight, clear stretch so the walk is a line, not a staircase
  function clearLine(a, b) {
    if (a.y !== b.y || a.door || b.door) return false; // a straight line may not cut across crops or hazards the route went round
    const L = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.ceil(L / 0.4);
    for (let i = 1; i < n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n;
      const z = a.z + ((b.z - a.z) * i) / n;
      for (const [ox, oz] of [[0, 0], [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) {
        const cx = Math.floor(x + ox);
        const cz = Math.floor(z + oz);
        if (!standable(cx, a.y, cz) || cellCost(cx, a.y, cz) > 1.5) return false;
      }
    }
    return true;
  }
  function smooth(pts) {
    if (pts.length < 3) return pts;
    const out = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let j = Math.min(pts.length - 1, i + 8);
      while (j > i + 1 && !clearLine(pts[i], pts[j])) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }

  const it = run();
  if (typeof system.runJob === "function") system.runJob(it);
  else {
    let g = 0;
    while (!it.next().done && g++ < 40);
  }
}

function openDoors(dim, wp) {
  for (const y of [wp.by, wp.by + 1]) {
    try {
      const b = dim.getBlock({ x: wp.bx, y, z: wp.bz });
      if (!b || !isDoor(b.typeId)) continue;
      const perm = b.permutation;
      if (perm.getState("open_bit") === true) continue;
      b.setPermutation(perm.withState("open_bit", true));
      system.runTimeout(() => {
        try {
          const b2 = dim.getBlock({ x: wp.bx, y, z: wp.bz });
          if (b2 && isDoor(b2.typeId)) b2.setPermutation(b2.permutation.withState("open_bit", false)); // close it behind them
        } catch (err) {}
      }, 70);
    } catch (err) {}
  }
}

// ---- walking that looks like walking (v0.39, reworked v0.42) ----
// The planner decides the route; the driver walks it every tick: it moves waypoint to waypoint on its own (so a villager
// never overshoots and turns back between checks), eases into its pace, turns its body gradually toward where it is
// going, and keeps vanilla wandering paused the whole time (including while a route is being planned), so the game's
// own AI never gets a gap to pull it somewhere else.
export const WALK_SPEED = 0.065; // blocks per tick (about 1.3 blocks a second, a villager's stroll)
export const drives = new Map(); // entity id -> { e, mode: dir|path|hold, ... , until }
export const noDrive = new Set(); // ids that must not be driven (in danger: the game's own panic takes over)
const HOLD_AMP = 6; // slowness strong enough to stop vanilla walking (7 levels x 15% = no speed)
const LIFE = 14; // ticks a drive lasts without being renewed (callers renew it every 4-5)
function pauseVanilla(e, t) {
  if (t % 5 === 0) e.addEffect("slowness", 16, { amplifier: HOLD_AMP, showParticles: false });
}
export function setDrive(e, dx, dz, speed, up) {
  const d = Math.hypot(dx, dz);
  if (d < 1e-6 || noDrive.has(e.id)) return;
  const cur = drives.get(e.id);
  drives.set(e.id, { e, mode: "dir", dx: dx / d, dz: dz / d, speed, up: !!up || !!(cur && cur.up), sp: cur ? cur.sp : 0, until: system.currentTick + LIFE });
}
// follow a planned path; returns the index of the next waypoint
export function followPath(e, path, target, speed) {
  if (noDrive.has(e.id)) return 0;
  const cur = drives.get(e.id);
  if (cur && cur.mode === "path" && cur.path === path) {
    cur.until = system.currentTick + LIFE;
    cur.speed = speed;
    return cur.i;
  }
  // the route was planned from where it stood when it asked; it may have moved on since: start from the nearest waypoint
  let i0 = 0;
  try {
    const p = e.location;
    let bd = Infinity;
    for (let k = 0; k < path.length; k++) {
      const dd = Math.hypot(path[k].x - p.x, path[k].z - p.z);
      if (dd < bd && Math.abs(path[k].y - p.y) < 1.5) {
        bd = dd;
        i0 = k;
      }
    }
    const a = path[i0];
    const b = path[i0 + 1];
    if (b && (p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z) > 0) i0++; // already past it, heading for the next
  } catch (err) {}
  drives.set(e.id, { e, mode: "path", path, i: i0, tx: target.x, tz: target.z, speed, sp: cur ? cur.sp || 0 : 0, until: system.currentTick + LIFE });
  return i0;
}
// stand still facing a point (while a route is planned, or waiting): vanilla AI stays paused
export function holdStill(e, fx, fz) {
  if (noDrive.has(e.id)) return;
  const cur = drives.get(e.id);
  drives.set(e.id, { e, mode: "hold", fx, fz, sp: 0, yaw: cur ? cur.yaw : undefined, until: system.currentTick + LIFE });
}
export function hopNow(id) {
  const d = drives.get(id);
  if (d) d.up = true;
}
export function stopDrive(id) {
  drives.delete(id);
}
const yawOf = (dx, dz) => (Math.atan2(-dx, dz) * 180) / Math.PI; // Minecraft yaw: 0 faces south (+z), 90 faces west (-x)
function turnToward(d, want) {
  if (d.yaw === undefined) d.yaw = want;
  let diff = ((want - d.yaw + 540) % 360) - 180;
  const step = 22; // degrees per tick: a natural turn, not a snap
  if (Math.abs(diff) > step) diff = Math.sign(diff) * step;
  d.yaw = ((((d.yaw + diff + 180) % 360) + 360) % 360) - 180; // kept in -180..180
  return d.yaw;
}
export function driveTick() {
  const t = system.currentTick;
  for (const [id, d] of drives) {
    const e = d.e;
    if (t > d.until || !e || e.isValid === false || noDrive.has(id)) {
      drives.delete(id);
      continue;
    }
    try {
      const p = e.location;
      const v = typeof e.getVelocity === "function" ? e.getVelocity() : { x: 0, y: 0, z: 0 };
      if (d.yaw === undefined && typeof e.getRotation === "function") d.yaw = e.getRotation().y;
      pauseVanilla(e, t);
      let hx = 0;
      let hz = 0;
      let want = 0;
      let up = 0;
      if (d.mode === "hold") {
        hx = d.fx - p.x;
        hz = d.fz - p.z;
      } else if (d.mode === "dir") {
        hx = d.dx;
        hz = d.dz;
        want = d.speed;
        if (d.up) up = 1;
      } else {
        // walk the path: pass waypoints as they are reached, every tick
        const path = d.path;
        let wp = path[d.i];
        // passed it: already nearer the next waypoint than this one is (a fast mob steps past without landing on it)
        const passed = (w, n) => n && Math.abs(w.y - p.y) < 1.2 && Math.abs(n.y - p.y) < 1.2 && Math.hypot(n.x - p.x, n.z - p.z) < Math.hypot(n.x - w.x, n.z - w.z) - 0.2;
        while (wp && ((Math.hypot(wp.x - p.x, wp.z - p.z) < 0.5 && Math.abs(wp.y - p.y) < 1.2) || passed(wp, path[d.i + 1]))) wp = path[++d.i];
        if (!wp) {
          hx = d.tx - p.x;
          hz = d.tz - p.z;
          const left = Math.hypot(hx, hz);
          want = left < 0.4 ? 0 : Math.min(d.speed, left * 0.25);
        } else {
          if (wp.door && !wp.opened && Math.hypot(wp.x - p.x, wp.z - p.z) < 2.2) {
            wp.opened = true;
            openDoors(e.dimension, wp);
          }
          hx = wp.x - p.x;
          hz = wp.z - p.z;
          const dd = Math.hypot(hx, hz);
          const nx = path[d.i + 1];
          if (nx && dd < 0.8 && Math.abs(nx.y - wp.y) < 0.5) {
            // round the corner instead of stopping on it
            const k = 1 - dd / 0.8;
            hx = hx * (1 - k) + (nx.x - p.x) * k;
            hz = hz * (1 - k) + (nx.z - p.z) * k;
          }
          want = d.speed;
          if (wp.y > p.y + 0.5 && dd < 1.8) up = 1;
        }
        if (d.up) up = 1;
      }
      const len = Math.hypot(hx, hz);
      if (len > 1e-6) {
        hx /= len;
        hz /= len;
        if (typeof e.setRotation === "function") e.setRotation({ x: 0, y: turnToward(d, yawOf(hx, hz)) });
      }
      // ease into the pace (and out of it); slow down while turning sharply
      const facing = d.yaw === undefined ? 1 : Math.max(0.25, Math.cos(((((yawOf(hx, hz) - d.yaw + 540) % 360) - 180) * Math.PI) / 180));
      d.sp = (d.sp || 0) + (want * facing - (d.sp || 0)) * 0.2;
      let vy = 0;
      if (up && e.isOnGround !== false && v.y <= 0.01) {
        vy = 0.5; // a hop, like stepping up onto a block (a little more than a vanilla jump, so a 1-block rise is cleared)
        d.up = false;
        d.hop = t + 7;
      }
      // while it is rising, creep forward: running at the block's face would stop the climb against it
      const k = d.hop && t < d.hop ? 0.3 : 1;
      e.applyImpulse({ x: hx * d.sp * k - v.x, y: vy, z: hz * d.sp * k - v.z });
    } catch (err) {
      drives.delete(id);
    }
  }
}

// One step of walking toward the target. w is a per-villager state object kept by the caller (called every 5 ticks).
// w.unseen (set by the caller) allows a small hop past a snag when no player can see it.
// Returns "wait" while a path is being planned, "path" when following it, "direct" when walking straight.
export function walk(e, target, push, w) {
  const key = Math.round(target.x * 2) + "," + Math.round(target.y) + "," + Math.round(target.z * 2);
  const p = e.location;
  const plan = () => {
    w.state = "plan";
    const stamp = (w.stamp = (w.stamp || 0) + 1);
    planPath(e.dimension, p, target, (path) => {
      if (w.stamp !== stamp) return; // a newer plan replaced this one
      w.path = path && path.length ? path : null;
      w.state = w.path ? "go" : "fail";
    }, w.tall || 2);
  };
  if (w.key !== key) {
    // a small change of target (someone they follow moved) keeps the route it has while the new one is planned
    w.key = key;
    w.legs = 0;
    w.stuck = 0;
    w.replans = 0;
    w.lx = p.x;
    w.lz = p.z;
    if (!w.tgt || Math.hypot(w.tgt.x - target.x, w.tgt.z - target.z) > 3) w.path = null;
    w.tgt = { x: target.x, z: target.z };
    plan();
  }
  const speed = push >= 0.05 ? WALK_SPEED * (push / 0.12) : push; // callers still pass the old push; 0.12 is a normal walk
  if (w.state === "plan" && !w.path) {
    holdStill(e, target.x, target.z); // stop and think: no gap for vanilla wandering to take over
    return "wait";
  }
  if (w.state === "fail" || !w.path) {
    // no route: walk straight for now, but try planning again every ~6 s (a door may have opened, a block been broken)
    w.failN = (w.failN || 0) + 1;
    if (w.failN % 25 === 0) {
      w.replans = 0;
      plan();
    }
    setDrive(e, target.x - p.x, target.z - p.z, speed, false);
    return "direct";
  }
  w.failN = 0;
  const i = followPath(e, w.path, target, speed);
  // a partial route (the goal was out of reach of one plan) ran out short of the target: plan the next leg from here
  const last = w.path[w.path.length - 1];
  if (i >= w.path.length - 1 && Math.hypot(last.x - p.x, last.z - p.z) < 1.5 && Math.hypot(target.x - p.x, target.z - p.z) > 2.5 && (w.legs = (w.legs || 0) + 1) <= 6) {
    w.path = null;
    plan();
    return "wait";
  }
  // stuck? hop, then re-plan; a villager nobody is watching is helped past the snag; only then walk straight
  const moved = Math.hypot(p.x - w.lx, p.z - w.lz);
  w.lx = p.x;
  w.lz = p.z;
  w.stuck = moved < 0.03 ? w.stuck + 1 : 0;
  if (w.stuck === 3) hopNow(e.id);
  if (w.stuck >= 7) {
    w.stuck = 0;
    if (w.replans < 4) {
      w.replans++;
      const wp = w.path[i];
      if (w.replans >= 2 && w.unseen && wp) {
        try {
          e.teleport({ x: wp.x, y: wp.y, z: wp.z }); // nobody can see it: step it past whatever caught it
        } catch (err) {}
      }
      w.path = null;
      stopDrive(e.id);
      plan();
    } else w.state = "fail";
  }
  return "path";
}
