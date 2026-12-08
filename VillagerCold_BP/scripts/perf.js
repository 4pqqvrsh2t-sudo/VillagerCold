// Villager Cold: lag finder. Import this FIRST in main.js: it wraps system.runInterval / runTimeout / runJob-free callbacks so every repeating job is timed.
// perfReport() lists the most expensive jobs over the last minute (total ms, calls, worst single call). Shown by Tester's Clipboard > Toggles > Lag report.
import { system } from "@minecraft/server";

const stats = new Map(); // label -> { ms, n, max, since }
let enabled = true;
const label = (fn, every) => {
  const src = String(fn).replace(/\s+/g, " ");
  return (fn.name ? fn.name + " " : "") + "(" + every + "t) " + src.slice(0, 70);
};
function wrap(fn, tag) {
  const l = label(fn, tag);
  return function (...a) {
    if (!enabled) return fn.apply(this, a);
    const t0 = Date.now();
    try {
      return fn.apply(this, a);
    } finally {
      const dt = Date.now() - t0;
      let s = stats.get(l);
      if (!s) stats.set(l, (s = { ms: 0, n: 0, max: 0, t: t0 }));
      if (t0 - s.t > 60000) {
        s.ms = 0;
        s.n = 0;
        s.max = 0;
        s.t = t0;
      }
      s.ms += dt;
      s.n++;
      if (dt > s.max) s.max = dt;
    }
  };
}
try {
  const ri = system.runInterval.bind(system);
  system.runInterval = (fn, every) => ri(wrap(fn, every === undefined ? 1 : every), every);
} catch (err) {
  enabled = false; // the host will not let us wrap it: no report, nothing else changes
}
export const perfWorks = () => enabled;
export function perfReport(limit = 8) {
  const rows = [...stats.entries()].filter(([, s]) => Date.now() - s.t < 90000).sort((a, b) => b[1].ms - a[1].ms).slice(0, limit);
  if (!enabled) return ["Lag report unavailable (the game did not allow timing the jobs)."];
  if (!rows.length) return ["No timings yet: play a minute and try again."];
  return rows.map(([l, s]) => "§e" + s.ms + " ms§r in " + s.n + " calls (worst " + s.max + " ms): " + l);
}
