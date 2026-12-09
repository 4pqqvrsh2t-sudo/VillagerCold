// The small Critter's voice (sounds built by tools/gen_sounds.py): it clicks and chatters near players, skitters when it moves,
// bites, shrieks when hurt and crumbles when it dies. Kept out of main.js on purpose.
import { world, system } from "@minecraft/server";

const TYPE = "vc:critter";
const SOUND = { chitter: "vc.critter.chitter", skitter: "vc.critter.skitter", bite: "vc.critter.bite", hurt: "vc.critter.hurt", die: "vc.critter.die" };
const NEAR = 22; // only critters this close to a player make idle noise
const CAP = 5; // at most this many voices per player per pass
const MOVE_EVERY = 12; // ticks between skitter checks
const CHITTER_EVERY = 50; // ticks between chitter checks
let tick = 0;

function play(e, id, pitch, volume) {
  try {
    e.dimension.playSound(id, e.location, { pitch, volume });
  } catch (err) {}
}

export function createCritterSounds() {
  system.runInterval(() => {
    tick += 10;
    const doMove = tick % MOVE_EVERY < 10;
    const doChit = tick % CHITTER_EVERY < 10;
    if (!doMove && !doChit) return;
    for (const p of world.getAllPlayers()) {
      let list;
      try {
        list = p.dimension.getEntities({ type: TYPE, location: p.location, maxDistance: NEAR });
      } catch (err) {
        continue;
      }
      let voices = 0;
      for (const e of list) {
        if (voices >= CAP) break;
        let pack = false;
        try {
          pack = e.getProperty("vc:pack") === true;
        } catch (err) {}
        if (doMove) {
          let sp = 0;
          try {
            const v = e.getVelocity();
            sp = Math.hypot(v.x, v.z);
          } catch (err) {}
          if (sp > 0.06 && Math.random() < (pack ? 0.9 : 0.55)) {
            play(e, SOUND.skitter, 0.9 + Math.random() * 0.3 + Math.min(sp, 0.4), 0.55);
            voices++;
          }
        }
        if (doChit && Math.random() < (pack ? 0.5 : 0.1)) {
          play(e, SOUND.chitter, 0.9 + Math.random() * 0.25, pack ? 0.9 : 0.6);
          voices++;
        }
      }
    }
  }, 10);

  try {
    world.afterEvents.entityHurt.subscribe((ev) => {
      if (ev.hurtEntity && ev.hurtEntity.typeId === TYPE) play(ev.hurtEntity, SOUND.hurt, 0.95 + Math.random() * 0.2, 0.9);
    });
    world.afterEvents.entityDie.subscribe((ev) => {
      const e = ev.deadEntity;
      if (e && e.typeId === TYPE) play(e, SOUND.die, 0.95 + Math.random() * 0.1, 1);
    });
    world.afterEvents.entityHitEntity.subscribe((ev) => {
      const e = ev.damagingEntity;
      if (e && e.typeId === TYPE) play(e, SOUND.bite, 0.9 + Math.random() * 0.25, 1);
    });
  } catch (err) {
    console.warn("[Cold] critter sound hooks unavailable: " + err);
  }
}
