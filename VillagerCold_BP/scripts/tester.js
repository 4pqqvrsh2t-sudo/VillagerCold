// Villager Cold: the Tester's Clipboard (vc:tester, creative menu only, no recipe).
// One button menu for testing on a phone instead of typing /scriptevent commands.
// Any thread adds its own section from main.js: addTestSection("Title", [{ label: "Do a thing", run: (player) => {...} }]).
// Built-in sections: Villagers, Time and speed, Hygiene, Toggles. Owner: Master Thread (see MAIL.md).
import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

export const TESTER_ID = "vc:tester";
const SECTIONS = []; // [{ title, buttons: [{ label, run(player) }] }]

export function addTestSection(title, buttons) {
  const old = SECTIONS.find((s) => s.title === title);
  if (old) old.buttons.push(...buttons);
  else SECTIONS.push({ title, buttons: buttons.slice() });
}

const FACES = { Down: 0, Up: 1, North: 2, South: 3, West: 4, East: 5 };
const FACE_NAME = ["bottom", "top", "north", "south", "west", "east"];

function give(player, list) {
  const inv = player.getComponent("minecraft:inventory").container;
  for (const [id, n] of list) {
    try {
      inv.addItem(new ItemStack(id, n));
    } catch (err) {
      player.sendMessage("§c[Test] could not give " + id);
    }
  }
}

// ctx (from main.js): command(player, "speed", "20") runs a vc: scriptevent; diseases() -> [[sid, name]];
// infect(player, sid, peak); nearest(player) -> villager entity or null; inspect(player); germAt(dimId,x,y,z,face) -> [level, path] or null
export function createTester(ctx) {
  const cmd = (id, msg) => (p) => ctx.command(p, id, msg || "");

  addTestSection("Villagers", [
    { label: "Inspect nearest villager", run: (p) => ctx.inspect(p) },
    { label: "List all villagers", run: cmd("status") },
    {
      label: "Give nearest a disease...",
      run: (p) => {
        const list = ctx.diseases();
        new ModalFormData()
          .title("Give a disease")
          .dropdown("Disease (weak to severe)", list.map((d) => d[1]), { defaultValueIndex: 0 })
          .toggle("Skip straight to the peak", { defaultValue: false })
          .show(p)
          .then((r) => {
            if (r.canceled || !r.formValues) return;
            const [i, peak] = r.formValues;
            ctx.infect(p, list[i][0], !!peak);
          })
          .catch(() => {});
      },
    },
    {
      label: "Set nearest villager's stage...",
      run: (p) => {
        const stages = ["early", "peak", "recovery", "immune", "healthy"];
        new ModalFormData()
          .title("Set stage")
          .dropdown("Stage", stages, { defaultValueIndex: 1 })
          .show(p)
          .then((r) => {
            if (!r.canceled && r.formValues) ctx.command(p, "stage", stages[r.formValues[0]]);
          })
          .catch(() => {});
      },
    },
    { label: "Heal every villager", run: cmd("reset") },
    { label: "Show the disease map", run: cmd("diseases") },
  ]);

  addTestSection("Time and speed", [
    { label: "Skip to morning", run: (p) => p.runCommand("time set day") },
    { label: "Skip to night", run: (p) => p.runCommand("time set night") },
    { label: "Skip 1 day (stages, limewash, flags)", run: (p) => p.runCommand("time add 24000") },
    { label: "Illness speed: realistic (1x)", run: cmd("speed", "1") },
    { label: "Illness speed: fast (20x)", run: cmd("speed", "20") },
    { label: "Spread: normal (1x)", run: cmd("spread", "1") },
    { label: "Spread: high (5x)", run: cmd("spread", "5") },
  ]);

  addTestSection("Hygiene", [
    {
      label: "Germ check: the block face I'm looking at",
      run: (p) => {
        const hit = p.getBlockFromViewDirection({ maxDistance: 8 });
        if (!hit) return p.sendMessage("[Test] Look at a block within 8 blocks.");
        const b = hit.block;
        const f = FACES[hit.face];
        const g = ctx.germAt(p.dimension.id, b.x, b.y, b.z, f);
        const extra = ctx.faceInfo ? ctx.faceInfo(p.dimension.id, b.x, b.y, b.z, f) : "";
        p.sendMessage(
          "§b[Test] " + b.typeId.replace("minecraft:", "") + " " + FACE_NAME[f] + " face: " +
            (g ? "germs " + Math.round(g[0] * 100) + "% (" + g[1] + ")" : "clean") + (extra ? ", " + extra : "")
        );
      },
    },
    {
      label: "Give the hygiene kit",
      run: (p) =>
        give(p, [
          ["vc:copper_plate", 16], ["vc:cloth", 9], ["vc:antiseptic_bottle", 1], ["vc:limewash_bucket", 1],
          ["vc:dirty_cloth", 2], ["vc:quarantine_flag", 2], ["vc:bed_sheet_red", 1],
          ["minecraft:copper_ingot", 8], ["minecraft:white_wool", 2], ["minecraft:calcite", 2], ["minecraft:bone_meal", 8],
          ["minecraft:honey_bottle", 2], ["minecraft:glass_bottle", 2], ["minecraft:water_bucket", 1],
          ["minecraft:cauldron", 1], ["minecraft:campfire", 1], ["minecraft:red_bed", 1],
        ]),
    },
    { label: "Give the old test kit", run: cmd("kit") },
  ]);

  addTestSection("Toggles", [
    { label: "Infection log in chat: on", run: cmd("debug", "on") },
    { label: "Infection log in chat: off", run: cmd("debug", "off") },
    { label: "Status particles: on", run: cmd("fx", "on") },
    { label: "Status particles: off", run: cmd("fx", "off") },
    { label: "Lag report: the slowest repeating jobs (last minute)", run: (p) => ctx.perf().forEach((l) => p.sendMessage(l)) },
    { label: "All commands (help)", run: cmd("help") },
  ]);

  function openSection(p, s) {
    const f = new ActionFormData().title(s.title);
    for (const b of s.buttons) f.button(b.label);
    f.button("§7< Back");
    f.show(p)
      .then((r) => {
        if (r.canceled || r.selection === undefined) return;
        if (r.selection === s.buttons.length) return openMenu(p);
        try {
          s.buttons[r.selection].run(p);
        } catch (err) {
          p.sendMessage("§c[Test] " + err);
        }
      })
      .catch(() => {});
  }
  function openMenu(p) {
    const f = new ActionFormData().title("Tester's Clipboard").body("Villager Cold testing tools. Sections come from every part of the mod.");
    for (const s of SECTIONS) f.button(s.title);
    f.show(p)
      .then((r) => {
        if (!r.canceled && r.selection !== undefined) openSection(p, SECTIONS[r.selection]);
      })
      .catch(() => {});
  }

  world.afterEvents.itemUse.subscribe((ev) => {
    if (ev.itemStack && ev.itemStack.typeId === TESTER_ID) system.run(() => openMenu(ev.source));
  });
  return { openMenu };
}
