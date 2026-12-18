// The Critter Bow, fired from script. A custom item's minecraft:shooter only accepts ammo that carries the (experimental)
// minecraft:projectile item component, and the vanilla arrow does not, so the item has no shooter: it is drawn with the bow
// pose (use_animation "bow") and this file looses the arrow when the player lets go. The +50% speed (CRITTER_BOW_BOOST) is
// (use_duration is 3 s, not the vanilla bow's hour, because a custom item's pull animation is stretched over use_duration)
// applied in main.js, which watches arrows spawned by a player holding vc:critter_bow, so no boost here.
import { world, system, ItemStack } from "@minecraft/server";

const BOW = "vc:critter_bow";
const FULL_DRAW_TICKS = 20; // like the vanilla bow
const MIN_DRAW_TICKS = 3;
const ARROW_SPEED = 3.0; // vanilla full-draw speed
const drawStart = new Map(); // player id -> tick the draw began

function creative(p) {
  try {
    const g = p.getGameMode();
    return g === "Creative" || g === "creative" || g === 1;
  } catch (e) {
    return false;
  }
}

// finds an arrow: the off hand first, then the pack. Returns { container, slot } or null
function findArrow(p) {
  try {
    const eq = p.getComponent("minecraft:equippable");
    const off = eq && eq.getEquipment("Offhand");
    if (off && off.typeId === "minecraft:arrow") return { off: true, eq, stack: off };
  } catch (e) {}
  try {
    const c = p.getComponent("minecraft:inventory").container;
    for (let i = 0; i < c.size; i++) {
      const it = c.getItem(i);
      if (it && it.typeId === "minecraft:arrow") return { container: c, slot: i, stack: it };
    }
  } catch (e) {}
  return null;
}

function useArrow(p, found) {
  const left = found.stack.amount - 1;
  if (found.off) {
    if (left > 0) {
      const s = found.stack.clone();
      s.amount = left;
      found.eq.setEquipment("Offhand", s);
    } else found.eq.setEquipment("Offhand", undefined);
  } else if (left > 0) {
    const s = found.stack.clone();
    s.amount = left;
    found.container.setItem(found.slot, s);
  } else found.container.setItem(found.slot, undefined);
}

function wearBow(p, slot) {
  try {
    const c = p.getComponent("minecraft:inventory").container;
    const it = c.getItem(slot);
    if (!it || it.typeId !== BOW) return;
    const d = it.getComponent("minecraft:durability");
    if (!d) return;
    // unbreaking: each level gives the bow a chance to skip the wear
    let lvl = 0;
    try {
      const en = it.getComponent("minecraft:enchantable");
      const u = en && en.getEnchantment("unbreaking");
      lvl = u ? u.level : 0;
    } catch (e) {}
    if (lvl && Math.random() < lvl / (lvl + 1)) return;
    if (d.damage + 1 >= d.maxDurability) {
      c.setItem(slot, undefined);
      p.dimension.playSound("random.break", p.location);
    } else {
      d.damage = d.damage + 1;
      c.setItem(slot, it);
    }
  } catch (e) {}
}

function loose(p, drawTicks) {
  if (drawTicks < MIN_DRAW_TICKS) return;
  const power = Math.min(1, drawTicks / FULL_DRAW_TICKS);
  const power2 = (power * power + power * 2) / 3; // the vanilla draw curve
  let found = null;
  if (!creative(p)) {
    found = findArrow(p);
    if (!found) return;
  }
  const dir = p.getViewDirection();
  const head = p.getHeadLocation();
  let arrow;
  try {
    arrow = p.dimension.spawnEntity("minecraft:arrow", { x: head.x + dir.x * 0.6, y: head.y - 0.1 + dir.y * 0.6, z: head.z + dir.z * 0.6 });
    const pc = arrow.getComponent("minecraft:projectile");
    pc.owner = p;
    const sp = ARROW_SPEED * power2;
    pc.shoot({ x: dir.x * sp, y: dir.y * sp, z: dir.z * sp });
  } catch (e) {
    console.warn("[Cold] critter bow could not shoot: " + e);
    return;
  }
  if (found) useArrow(p, found);
  wearBow(p, p.selectedSlotIndex);
  try {
    p.dimension.playSound("random.bow", head, { volume: 1, pitch: 0.9 + power * 0.4 });
  } catch (e) {}
}

try {
  world.afterEvents.itemStartUse.subscribe((ev) => {
    if (ev.itemStack && ev.itemStack.typeId === BOW && ev.source) drawStart.set(ev.source.id, system.currentTick);
  });
  const release = (ev) => {
    const p = ev.source;
    if (!p || !ev.itemStack || ev.itemStack.typeId !== BOW) return;
    const t0 = drawStart.get(p.id);
    drawStart.delete(p.id);
    if (t0 === undefined) return;
    loose(p, system.currentTick - t0);
  };
  world.afterEvents.itemReleaseUse.subscribe(release);
  // a draw that runs out its time (use_duration 3 s) ends with a stop or complete event instead of a release
  if (world.afterEvents.itemStopUse) world.afterEvents.itemStopUse.subscribe(release);
  if (world.afterEvents.itemCompleteUse) world.afterEvents.itemCompleteUse.subscribe(release);
} catch (e) {
  console.warn("[Cold] critter bow unavailable: " + e);
}
