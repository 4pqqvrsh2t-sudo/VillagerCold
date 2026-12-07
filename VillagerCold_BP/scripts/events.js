// Villager Cold: "use an item on a block". world.afterEvents.itemUseOn was deprecated for removal in @minecraft/server 2.0
// (we use 2.9), so subscribing to it silently did nothing. onUseOn uses it if the game still has it,
// otherwise beforeEvents.playerInteractWithBlock (first click only), deferred one tick so the handler may change the world.
// The handler gets { source, block, blockFace, itemStack, faceLocation }, the same shape itemUseOn had.
import { world, system } from "@minecraft/server";

export function onUseOn(cb) {
  const native = world.afterEvents && world.afterEvents.itemUseOn;
  if (native) return native.subscribe(cb);
  world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
    if (!ev.isFirstEvent || !ev.itemStack) return;
    const e = { source: ev.player, block: ev.block, blockFace: ev.blockFace, itemStack: ev.itemStack, faceLocation: ev.faceLocation };
    system.run(() => {
      try {
        cb(e);
      } catch (err) {
        console.warn("[Cold] use-on handler error: " + err);
      }
    });
  });
}
