// Villager Cold v0.1 - realistic common cold for villagers (Bedrock Script API)
// Stages: healthy -> incubating -> early -> peak -> recovery -> immune (short) -> healthy
// Spread: sneezes/coughs only (surface/hand spread comes in a later version).

import "./perf.js"; // first: it times every repeating job (lag report in the Tester's Clipboard)
import { world, system, ItemStack, BlockPermutation } from "@minecraft/server";
import * as MC from "@minecraft/server"; // for the newer classes (BlockVolume, BlockTypes), looked up when used so a missing one cannot stop the add-on loading
import { DAY, TYPES, STAGE_DAYS, NEXT, CONTAG, RATES, SEVERITY, SNEEZE, COUGH, BABY_SUSCEPTIBILITY, SEEKER_SUSCEPTIBILITY, SEEKER_CHANCE, EXTREME_CHANCE, GERM_BOOST, FIT_CHANCE, PERCEIVE, LEVELS, MEMORY_DAYS, REP_DAYS, SIM_RADIUS, SCAN_TICKS, STRESS_RAIN, STRESS_COLD, STRESS_SLEEPLESS, STRESS_DECAY, STRESS_SLEEP_DECAY, STRESS_FED, ACQUIRED_DAYS, HARD_LIFE_DAYS, SOFT_LIFE_DAYS, TOUCH_CHANCE, FACE_TOUCH_SECS, HAND_INFECT, REST_BONUS, SICKDAY_CHANCE, WELL_QUALITY, CISTERN_MAX, CISTERN_LOW, POUR_UNITS, STATION_RANGE, STATION_MAX, BOTTLE_EVERY, BOTTLE_BATCH, BOTTLE_STOCK_MAX, RIVER_SEARCH, STALE_PER_DAY, FORGE, HUNGER_PER_DAY, HUNGRY_AT, SATED_AT, STRESS_HUNGRY, LARDER_RANGE, LARDER_MAX, CRAFT_MIN_WHEAT, KEEP_BREAD, TAKE_HOME_CHANCE, ERRAND_TICKS, FOOD_VALUE, DRINK_STRESS, IRRITATION, GI_BASE, STRAINS, STRAIN_ORDER, BREATH_BASE, TOUCH_BASE, sdef, normPath, NORO, RELATED, NORO_SEV_CONTAG, GI_SEVERITY_DAYS, VIRAL_WATER, SPLASH_RADIUS, SPLASH_BASE, PUDDLE_INFECT_DAYS, PUDDLE_TOUCH, AIR_SYDNEY, BURST_SYDNEY, FOOD_INFECT, STRESS_DEHYDRATION, RUNOFF_PER_PUDDLE, BIOME_RULES, PUDDLE_DAYS, CLEAN_GERM, CLEAN_CHANCE, VOMIT_PERCEIVE, FP_DAYS, QUARANTINE_DAYS, GOSSIP_DAYS, GOSSIP_RADIUS, GOSSIP_BONUS, LONELY_TICKS, WATER_SEARCH, NIGHT_COUGH, DISTURB_RADIUS, DISTURB_STRESS, REFUSE_TRADE, APPETITE_TARGET, APPETITE_SEV, HARD_BLOCKS, WELL_MAX, WELL_SEEP_PER_DAY, BREAK_CHANCE, STUMBLE_CHANCE, WAKE_CHANCE, DEADLY_WEAK_IMMUNE, WEAK_LIFE_MAX, ANIMALS, ANIMAL_INFECT_CHANCE, ANIMAL_SPILLOVER, TAINT_INFECT, FEAR_RADIUS, BLEED_EVERY, RAW_MEATS, BUDGET_MS, SURFACE_CAP, STALE_TICKS, VILLAGE_LINK, WORKERS_MIN, WORKERS_CRISIS, ONE_NEED_HARDSHIP, NEGLECT_RAMP, UNSUP_DECLINE, LEAVE_BASE, STAY_DEATH_AFTER, STAY_DEATH_CHANCE, TREK_MAX, TREK_SUCCESS, DEPART_DIST, DEPART_MIN_DIST, DEPART_SEEN_R, DEPART_MAX_SECS, TRANSIT_TICKS_PER_BLOCK, ROAD_SPEED, ROAD_MIN, ROAD_MAX, ROAD_CHANCE, ROADS_MAX, ROAD_TILES_PER_SEC, ROAD_TILES_PER_DAY, VILLAGE_SAME, CELL, CELL_MIN_TILES, AID_MAX, AID_KEEP_PER_VILLAGER, GHOST_RANGE, VILLAGES_MAX, TRANSIT_MAX, PATH_CONVERTIBLE, PATH_IDS, ROUTES, CATEGORIES, TAXONOMY, RETIRED, RAW_COOKED, TAPEWORM_MEATS, COOK_BLOCKS, COOK_RANGE, RAW_FOODPOISON, RAW_TAPEWORM, STAPH_CROSS, CUT_FORGE_CHANCE, CUT_DAYS, LEPTO_QUALITY, LEPTO_WADE, CAVE_CUT_HIT, CAVE_DIE, CAVE_TURN, CAVE_FOOD_INFECT, CAVE_HANDS_INFECT, CAVE_FARM_DAYS, CAVE_FARM_CELL, CAVE_SEARCH, CAVE_ATTACK, CAVE_SAFE_FOOD, ZOMBIE_TYPES, CROP_BLOCKS, WATER_GIARDIA, WATER_HEPA, ANIMAL_INFECT_MILD, ANIMAL_SEED_MILD, ANIMAL_SPILL_MILD, CAT_STRAINS, CAT_WILD_INFECT, CAT_VILLAGE_DIST, CAT_WILD_CAP, CAT_WILD_CHANCE, CAVE_NIGHT_FROM, CAVE_NIGHT_TO, CAVE_PATH_FACTOR, CAVE_CLUSTER_WEIGHT, CAVE_SITE_SCATTER, PROF_EVENTS, CAVE_SHADE_RANGE, AREA_CAP, AREA_CHUNKS, VISIT_RADIUS, AREA_VISITED_LOAD, AREA_VISITED_DROP, AREA_RING_MIN, AREA_RING_MAX, AREA_RING_DROP, AREA_EVERY, WATER_CHOLERA, WATER_CRYPTO, WATER_TYPHOID, WATER_FLUKE, CARRIER_HANDS, LISTERIA_DAYS, LISTERIA_OLD, BOTULISM_DAYS, BOTULISM_OLD, ERGOT_DAYS, ERGOT_OLD, RABIES_DIE, RABIES_BITE, RABIES_BITE_RATE, WASTING_TURN, FLUKE_RANGE, MOB_STRAINS, TRADER_GIFT, TRADER_RANGE, TRADER_GIVE_DIST, TRADER_POTION, IRON_DUST, POOP_ANIMALS, POOP_EVERY_DAYS, POOP_BLOCK_CHANCE, POOP_RADIUS, POOP_TAINT, POOP_TAINT_MAX, POOP_PUFF_DROP, DIP_DAYS, POOP_LIFE_DAYS, POOP_RAIN_SPEED, POOP_FARMER_CLEAR, POOP_MAX, POOP_RANGE, STAIN_BUTCHER, STAIN_FARMER, STAIN_OTHER, RINSE_CHANCE, STAIN_RED_Q, STAIN_BROWN_Q, STAIN_GREY_Q, STAIN_SHOW, STAIN_DECAY_FLOW, STAIN_DECAY_STILL, MIX_DIRTY_BIAS, LEAK_Q, TABLET_Q, DRINK_RINSE, LINGER, CLOUD_OUT_HALF, CLOUD_HALF_OPEN, CLOUD_BASE, CLOUD_RADIUS, CLOUD_MAX, CLOUD_MERGE, CONE, INDOOR_WALLS, WALL_REACH, POP_PLOT_FEEDS, POP_ITEMS_PER_HEAD, POP_WATER_PER_HEAD, POP_EXTRA_MID, POP_EXTRA_BIG, BED_SCAN_DAYS, BREED_UPKEEP_PER_DAY, BREED_URGENT_GAP, BREED_URGENT_SHARE, BREED_URGENT_PER_GAP, BREED_URGENT_MIN, BREED_URGENT_MAX, BREED_COOLDOWN_DAYS, BREED_COOLDOWN_URGENT, BREED_HUNGER_MIN, BREED_WEAK_MAX, BREED_STRESS_MAX, BREED_PAIR_RANGE, COURT_SECS, BIRTH_FOOD, BREED_DAY_SHARE, BABY_BASE_SPREAD, ROUGH_FROM, ROUGH_TO, ROUGH_RATE, ROUGH_CEIL, ROUGH_SLEEP, ROUGH_RANGE, RESETTLE_DAYS, RESETTLE_CHANCE, STUB_ADOPT_DAYS, STUB_STAY, ELDER_AGE_DAYS, ELDER_SPAWN, ELDER_MIN, ELDER_IMMUNE, TRUST_PERSONAL, TRUST_CHAT, TRUST_GIFT, TRUST_CAUGHT, TRUST_THREAT, TRUST_WITNESS, TRUST_HIT, TRUST_HELP, ROAD_WORD, GULLIBLE_TRUE, LIE_FIND_PER_DAY, BELIEF_SPREAD, PERSUADE_COOL_DAYS, THREAT_COMPLY_DAYS, NOTEBOOK_MAX, FOLK_MYTH_CHANCE, MISSING_MINUTES, MISSING_ASSUME_DAYS, DANGER_RADIUS, DANGER_SECS, GOSSIP_MIN_SECS, ZOMBIE_CONVERT_KEEP, EDU_TYPE, SCI_TYPE, EDU_VILLAGE_CHANCE, LAB_VILLAGE_CHANCE, SCI_BENCH_RANGE, SCI_BENCH_SECS, READ_WINDOWS, READ_CHANCE, READ_SECS, READ_STRESS, SCI_ASK_SECS, SCI_SAMPLE_BASE, SCI_REFUSE_COOL_DAYS, SCI_BENCH_WORK_SECS, SCI_TREAT_BASE, REMEDY_WAIT_DAYS, REMEDY_STAGE_CUT, REMEDY_HARM_STRESS, REMEDY_LOG_MAX, REMEDY_BASES, KIT_START, KIT_MAX, NEEDLE_RISK, NEEDLE_RISK_BY, RINSE_CLEAR, RINSE_CLEAR_BY, RINSE_LOAD, STERILE_FAIL_BY, SYRINGE_BREAK, KIT_LOSS_PER_DAY, KIT_ASK_DAYS, KIT_PAY, TEACH_STERILE_BASE, HECK_VILLAGE_CHANCE, HECK_TRUST, HECK_THREATS, HECK_LIES, HECK_FAILS, HECK_CRISIS, HECK_PERSUADE, HECK_EVERY_SECS, HECK_RANGE, HECK_MYTH, HECK_TRUST_HIT, HECK_STRESS, HECK_DRAG, SERUM_DAYS, PLAYER_BLOOD_BASE, CRITTER_TYPE, METEOR_CELL, METEOR_CELL_CHANCE, METEOR_DIST, METEOR_EDITS_PER_TICK, CRATER_R, SCORCH_R, DEBRIS, CAVERN_R, CRATER_DEPTH, TUNNELS, TUNNEL_LEN, CHAMBERS, CHAMBER_R, TUNNEL_DROP, TUNNEL_GAP, TUNNEL_VGAP, SITE_NOMOB_R, METEOR_WATER_CLEAR, METEOR_BIOME_DENY, METEOR_BIOME_BLOCKS, CRITTERS_PER_CHAMBER, CRITTER_WAKE_R, CRITTER_CALM_SECS, CRITTER_ROAM_CHANCE, CRITTER_ROAM_R, CRITTER_SEE_LIGHT, CRITTER_LIGHT_SITE_R, LIGHT_BLOCKS, RAGE_WINDUP_SECS, RAGE_PUSH, RAGE_DAMAGE, RAGE_GIVE_UP, RAGE_HARD_SECS, RAGE_AGONY_SECS, RAGE_SPRINT_SECS, RAGE_STALK_HEALTH, RAGE_BREAK_NIGHT_SECS, RAGE_STUCK_SECS, CHASE_BPS, SMASH_MAX_SECS, SMASH_COOLDOWN_SECS, SMASH_BREAKS_PER_SEC, LIGHT_SCAN_EVERY, LIGHT_FAR_R, HUNT_BPS, DESTROY_AFTER_SECS, DESTROY_MAX_SECS, DESTROY_BORED, DESTROY_FIND_R, DESTROY_SWEEP, DESTROY_VILLAGE_R, DESTROY_VILLAGE_MARGIN, DESTROY_VILLAGE_SECS, DESTROY_TRAVEL_R, LEDGE_HEIGHTS, LEDGE_TICKS, RAGE_NATIVE_R, RAGE_PREY_TAG, SMASH_SWING_TICKS, SMASH_DEPTH, SMASH_SHAKE, CRITTER_SEE_LIGHT_ROOFED, CRITTER_LIGHT_EVERY_SECS, RAGE_SWIPE_KNOCK, RAGE_STIR, GRAB_R, BREAK_SECS, PUNCH_REACH, WRECK_SPEED, PUNCH_SPLASH, SMALL_TYPE, CRITTERS_AT_SITE, CRITTER_CAP, CRITTER_SUN_SECS, CRITTER_SHADE_SECS, CRITTER_RETREAT_AT, CRITTER_PACK, CRITTER_BITE, CRITTER_ORE_EVERY_SECS, CRITTER_ORE_R, CRITTER_ORE_PER_HATCH, CRITTER_SPENT_COAL, HUSH_HEAR_R, HUSH_TRIES, HUSH_GAP_SECS, HUSH_FORGET_SECS, HUSH_STARE_R, HUSH_MUSIC_EVERY_SECS, HUSH_STEP_CHANCE, HUSH_ANNOY, HUSH_ANNOY_PROJECTILE, HUSH_ANGRY_AT, HUSH_ANGER_MAX, HUSH_ANGER_DECAY, HUSH_LISTEN_ANGRY, HUSH_TWIST_MAX, LURE_CHANCE, LURE_R, LURE_GAP_SECS, METEOR_TYPE_ODDS, METEOR_BUDGET_MS, INFESTED_CRITTERS, HOT_BURN_EVERY, ORE_TWIN, CRITTER_HOLLOW_SECS, CRITTER_NEST_REACH, CRITTER_FLOOR_EGGS, ROCK_BLOCKS, CRITTER_SUN_DAMAGE, ROCKS_CHAMBER, ROCKS_TUNNEL, ROCKS_PIT, ROCKS_SNEAK_VIBRATION, VAX_WATER_BOTTLES, VAX_GROW_DAYS, VAX_FEED_WINDOW, VAX_BOIL_SECS, VAX_EGG_DOSES, VAX_EGG_KIND, VAX_VIAL_MAX, VAX_SHELF, VAX_MAX_ADJUVANTS, VAX_EXEMPT, VAX_BASE, GORGE_SEEDS, GORGE_DAYS, GORGE_ITEMS, CRITTER_EGG_SECS, CRITTER_EGG_CAP, CRITTER_LAY_ANIM_SECS, CRITTER_JOIN_R, VAX_COLD_RATES, VAX_COLD_CHESTS, VAX_SCAN_SECS, VAX_COLD_CAP_DAYS, VAX_WEAK_BELOW, ADJUVANTS, DISTIL_BASES, FLASK_BASE, FLASK_HEAT, FLASK_MAX, FLASK_RADIUS, FLASK_BREW_SECS, DRINK_SICK_SECS, DRINK_SICK, PATHOGEN, RX, TEST_SYRINGES, LIGHT_REWAKE_SECS } from "./config.js";
import { hollowPlanGen } from "./hollow.js";
import { CRITTER_BOW_BOOST, SILK_STEP_SOUND, SILK_MOTES, HOLLOW_PULL_R, HOLLOW_CELL_CHANCE, HOLLOW_UNDER_METEOR, HOLLOW_CRITTERS, HOLLOW_CRITTER_CAP, HOLLOW_CAVE_CRITTERS, WEB_SLOW, MASS_BOUNCE, MASS_STICK_TICKS } from "./config.js";
import { BIOFILM_GLOW_R, BIOFILM_GLOW_SECS, BIOFILM_GLOW_MAX, SIGNAL_STEP_TICKS, SIGNAL_MAX_STEPS, SIGNAL_YELLOW_CHANCE, HIVE_PH_WAKE, HIVE_PH_KILL, HIVE_PH_DECAY, HIVE_PH_AT, BIOFILM_IDLE_CHANCE, HOLLOW_AMBIENCE_TICKS, HOT_SMOKE_PAD, HOT_HAZE_PAD, HOT_ASH, HOT_DUST, HOT_STEAM, HOT_WATER_PAD, HOT_SNOW_PAD, HOT_TREE_PAD, HOT_FIRE_CHANCE, HOT_FIRE_PAD, HOT_ETERNAL, ENCASED_BREAK_TICKS, HUDDLE_WEEP_SECS } from "./config.js";
import { REGION_BY_MARK, REGIONS, PERSONALITIES, PERSONALITY_BITS, ELDER_BITS, BABBLE, SYMPTOMS, FOOD_WORDS, MYTHS, GOAL_MYTH, LIES, TRUST_WORDS, TALES, STORIES, CONF_TAILS, PERSON_DESC, REGION_TALK, PASTIMES } from "./talk_data.js";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { createHygiene } from "./hygiene.js";
import { createTester, addTestSection } from "./tester.js";
import { perfReport } from "./perf.js";
import { createSelfTest } from "./selftest.js";
import { createCritterSounds } from "./critter_sounds.js";
import "./critter_bow.js"; // the Critter Bow looses its arrows from script (see that file)
import { onUseOn } from "./events.js";
import { VC_VERSION } from "./version.js";
import { createVillageWells } from "./well.js";
import { walk, setDrive, stopDrive, driveTick, WALK_SPEED, noDrive, holdStill, isOpen } from "./path.js";

// ---------- Settings (saved in the world) ----------
const CFG = { speed: 1, spread: 1, debug: true, fx: true, water: -1, sample: 0, animals: true }; // water: -1 = quality from biome, 0-1 = tester override

function loadCfg() {
  try {
    const raw = world.getDynamicProperty("vc:cfg");
    if (typeof raw === "string") Object.assign(CFG, JSON.parse(raw));
  } catch (e) {}
}
function saveCfg() {
  try {
    world.setDynamicProperty("vc:cfg", JSON.stringify(CFG));
  } catch (e) {}
}

// runtime-only state (not saved per villager)
const surfaces = new Map(); // "dim:x,y,z:face" -> [level, tick, lifeDays, dimId, x, y, z, path, face]  (face 0 down, 1 up, 2 north, 3 south, 4 west, 5 east)
const envCache = new Map(); // villager id -> { outdoors, raining }
const scanAt = new Map(); // villager id -> tick of last environment scan
const lastSaved = new Map(); // villager id -> last saved JSON (skip identical writes)
const rest = new Map(); // villager id -> { day, on, bed, placed }
const lamps = new Map(); // player id -> tick the UV lamp turns off
const lastSeen = new Map(); // villager id -> tick last simulated
let slow = 0; // how many recent ticks went over the time budget
const walkers = new Map(); // villager id -> pathfinding state
const breaks = new Map(); // villager id -> tick a sick villager's rest break ends
const stations = []; // wells and cisterns
const nextBottle = new Map();
const forgeCache = new Map();
let stationsDirty = false;
const larders = []; // [{ dim, cx, cy, cz, tx, ty, tz }]  chest and crafting table
const errands = new Map(); // villager id -> { kind, L, phase, until }
const errandCool = new Map();
const hungerAt = new Map(); // villager id -> tick they get round to eating
const drinking = new Map(); // villager id -> { spot, until } walking to water to drink
const drinkCooldown = new Map();
const waterCache = new Map(); // area key -> { base, biome, t }
const puddles = new Map(); // "dim:x,y,z" -> { dim, x, y, z, t, placed }  (vomit)
const cleaning = new Map(); // villager id -> { key, until }
const washing = new Map(); // villager id -> { x, z, until } heading to water
const washCooldown = new Map();
const lonely = new Map(); // villager id -> { n, t } how often others stepped away from them lately
const heard = new Map(); // villager id -> Map(sick villager id -> tick last seen/heard)
let messDirty = false;
const caveFarms = new Map(); // "dim:cx,cz" -> tick it was tainted (a zombie with a cut walked on the crops)
const caveSites = new Map(); // "dim:x,y,z" -> { x, y, z, dim, n } caves where sick villagers went: others are drawn to the smell
const caveLarders = new Map(); // "dim:x,y,z" -> tick (tainted larder: raw food from it can start cave critter disease)
let caveDirty = false;
const profMap = new Map(); // villager skin id -> the "become" event that gives that profession (learned once, see learnProfessions)
let profLearned = false;
const caveWait = new Map(); // cave area name -> { x, z, dim, t } sick villagers waiting at a cave keep it loaded until their end
const areas = new Map(); // ticking area name -> { x, z, dim, kind, id } areas this mod holds right now
let areasCleaned = false;
let playerPos = [];
let surfDirty = false;
// village state (see the Villages section below); declared here so the startup load can reach it
let vil = { n: 1, v: [] }; // saved: villages { id, x, z, d (dimension), u (hardship), g (ghost), s (struggling flag), p (peak population), pop, m (missing needs) }
let roads = []; // saved: { a, b, s (seed), i (tiles laid), done }
let transit = []; // saved: villagers on the road { s (their saved state), nm, to, at, via }
const roadCells = new Set(); // saved as vc:cells: grid cells that hold a road
const cellTiles = new Map(); // runtime: cell -> Set of path tiles a player laid
const homeBed = new Map(); // villager id -> { x, z, has }
const rough = new Map(); // homeless villager id -> { day, spot, q, laid, walk, alarm } (tonight's sleeping spot)
let shelterAt = 0;
let shelterUsed = 0;
let gone = []; // saved vc:gone: [n, name, village id, tick, kind d|l|c|m, [witness n], region]
let rosters = {}; // saved vc:ro: village id -> { n: [name, minutes unseen, region] }
const courts = []; // pairs walking up to each other: { a, b (entity ids), vid (village), start, until, n }
const FARM_CROPS = new Set(["minecraft:wheat", "minecraft:carrots", "minecraft:potatoes", "minecraft:beetroot"]);
let nextVillageCheck = 0;
let villageGroups = [];
let pathId = "minecraft:grass_path";
let connCache = null;
let cellsDirty = false;
let roadsDirty = false;
let wellsApi = null; // the village wells module (well.js); the self test asks it to scan

system.run(() => {
  // wait until the world is ready
  loadCfg();
  loadSurfaces();
  hyg.load();
  hyg.start();
  wellsApi = createVillageWells({
    stations: () => stations,
    villages: () => vil.v,
    vname: (v) => vname(v),
    addWell: (dimId, x, y, z, q) => {
      stations.push({ type: "well", dim: dimId, x, y, z, level: 6, q: q ?? WELL_QUALITY, viral: 0, bottles: 0, tpour: 0, tseep: nowTicks(), born: nowTicks() - 3 * DAY });
      saveStations();
    },
  });
  wellsApi.start();
  loadPuddles();
  loadLarders();
  loadStations();
  loadPoops();
  loadVillages();
  loadGone();
  loadCave();
  loadProf();
});

// ---------- Helpers ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

function nowTicks() {
  try {
    return world.getAbsoluteTime();
  } catch (e) {
    return system.currentTick;
  }
}
function dbg(msg) {
  if (CFG.debug) world.sendMessage("\u00a77[Cold] " + msg);
}
function stageLen(stage, sid) {
  const r = (STRAINS[sid || "rhino"] || STRAINS.rhino).days[stage];
  return (rnd(r[0], r[1]) * DAY) / Math.max(0.01, CFG.speed);
}
function rollSeverity(n, sid, baby) {
  const d = STRAINS[sid || "rhino"] || STRAINS.rhino;
  // earlier related infections make it milder; strain and age shift it up or down
  const r = Math.random() * (1 - 0.15 * Math.min(3, n || 0)) + d.sevUp + (baby ? d.babySevUp : 0);
  if (r < 0.1) return "silent";
  if (r < 0.45) return "mild";
  if (r < 0.85) return "moderate";
  return "rough";
}
function isBaby(e) {
  try {
    return e.getComponent("minecraft:is_baby") !== undefined;
  } catch (err) {
    return false;
  }
}
function headPos(e, baby) {
  const p = e.location;
  return { x: p.x, y: p.y + (baby ? 0.8 : 1.5), z: p.z };
}

// ---------- Per-villager state ----------
const cache = new Map(); // entity id -> state

function nextNumber() {
  let n = 0;
  try {
    n = Number(world.getDynamicProperty("vc:count")) || 0;
  } catch (e) {}
  n++;
  try {
    world.setDynamicProperty("vc:count", n);
  } catch (e) {}
  return n;
}
function saveState(e, st) {
  try {
    const j = JSON.stringify(st, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v)); // 3 decimals keeps saves small
    if (lastSaved.get(e.id) === j) return; // nothing changed, skip the write
    e.setDynamicProperty("vc:data", j);
    lastSaved.set(e.id, j);
  } catch (err) {}
}

function rollTraits(st) {
  st.seeker = Math.random() < SEEKER_CHANCE;
  st.extreme = !st.seeker && Math.random() < EXTREME_CHANCE;
  // normal avoidance spans 0 to 0.9; only extreme villagers are exactly 1.0; Seekers have none
  st.avoid = st.seeker ? 0 : st.extreme ? 1 : Math.round(Math.random() * 90) / 100;
  st.stub = Math.round(Math.random() * 100) / 100; // stubbornness: 0 open to new things, 1 conservative
}
function ensureTraits(st) {
  let changed = false;
  if (typeof st.avoid !== "number") {
    rollTraits(st);
    changed = true;
  }
  if (typeof st.stub !== "number") {
    st.stub = Math.round(Math.random() * 100) / 100;
    changed = true;
  }
  if (!st.sus) {
    st.sus = {};
    changed = true;
  }
  if (!Array.isArray(st.hist)) {
    st.hist = [];
    changed = true;
  }
  if (typeof st.base !== "number") {
    st.base = Math.round(rnd(0.5, 0.9) * 100) / 100; // constitution
    st.stress = 0;
    st.slept = nowTicks();
    changed = true;
  }
  if (!Array.isArray(st.hands)) {
    st.hands = [0, 0];
    changed = true;
  }
  if (typeof st.met !== "number") {
    st.met = Math.round(rnd(0.7, 1.3) * 100) / 100; // how fast this villager gets hungry and thirsty, so a village never gets hungry at once
    changed = true;
  }
  if (typeof st.appetite !== "number") {
    st.appetite = 1;
    changed = true;
  }
  if (typeof st.thirst !== "number") {
    st.thirst = Math.round(rnd(0, 0.4) * 100) / 100; // staggered, and mostly comfortable: nobody spawns parched
    st.gi = null;
    st.gihist = [];
    st.lastQ = -1;
    changed = true;
  }
  if (!Array.isArray(st.pathHist)) {
    st.pathHist = (st.gihist || []).map((t) => ["norwalk", t]); // older saves: the old "water bug" was Norwalk
    changed = true;
  }
  if (st.gi && !st.gi.strain) {
    st.gi.strain = "norwalk";
    changed = true;
  }
  if (typeof st.hunger !== "number") {
    st.hunger = Math.round(rnd(0.7, 1) * 100) / 100; // staggered, and mostly comfortable: nobody spawns starving
    st.carry = 0;
    changed = true;
  }
  if (typeof st.weak !== "number") {
    st.weak = 0; // lasting weakness after a deadly illness (0 to 0.9)
    changed = true;
  }
  if (!st.migHist) {
    for (const t of st.hist || []) st.pathHist.push(["rhino", t]); // older saves: those infections were the common cold
    st.migHist = true;
    changed = true;
  }
  return changed;
}
function getState(e) {
  let st = cache.get(e.id);
  if (st) return st;
  try {
    const raw = e.getDynamicProperty("vc:data");
    if (typeof raw === "string") st = JSON.parse(raw);
  } catch (err) {}
  if (!st || typeof st.germ !== "number") {
    st = {
      n: nextNumber(),
      germ: Math.round(Math.random() * 100) / 100, // 0 = nasty, 1 = germaphobe
      stage: "healthy",
      sev: null,
      stageEnd: 0,
    };
    saveState(e, st);
  }
  if (ensureTraits(st) | ensureSocial(e, st)) saveState(e, st);
  cache.set(e.id, st);
  return st;
}

// ---------- Infection & stages ----------
// ---------- Strains: relatedness, one illness at a time ----------
function relatedness(a, b) {
  if (a === b) return 1;
  return RELATED[a + "|" + b] ?? RELATED[b + "|" + a] ?? 0;
}
// a villager can only carry one infection at a time for now (the cold or one norovirus strain)
function anyActive(st) {
  return !!st.gi || st.stage === "incubating" || st.stage === "early" || st.stage === "peak" || st.stage === "recovery";
}

// ---------- Memory: who got whom sick ----------
function suspicion(st, id, now) {
  const t = st.sus && st.sus[id];
  if (!t) return 0;
  return t[0] * Math.max(0, 1 - (now - t[1]) / DAY / MEMORY_DAYS);
}
function addSuspect(st, id, now) {
  st.sus[id] = [Math.min(3, suspicion(st, id, now) + 1), now];
  const keys = Object.keys(st.sus);
  if (keys.length > 5) {
    keys.sort((x, y) => suspicion(st, x, now) - suspicion(st, y, now));
    for (const k of keys.slice(0, keys.length - 5)) delete st.sus[k];
  }
}
function reputation(st, now) {
  return (st.hist || []).filter((t) => now - t <= REP_DAYS * DAY).length;
}
// extra avoidance toward one specific villager (one-way): they got me sick, or they are always sick
function memoryBonus(listenerSt, source, now) {
  return (
    Math.min(0.25, 0.12 * suspicion(listenerSt, source.e.id, now)) +
    Math.min(0.1, 0.04 * reputation(source.st, now))
  );
}
function effAvoid(st) {
  if (st.seeker) return 0;
  const g = Math.max(0, (st.germ - 0.5) / 0.5);
  return Math.min(st.extreme ? 1 : 0.99, st.avoid * (1 + GERM_BOOST * g) * (mythEffect(st, "avoid-") ? 0.75 : 1)); // "hold your breath" believers stand closer
}
function avoidanceToward(L, S, now) {
  return Math.min(L.st.extreme ? 1 : 0.99, effAvoid(L.st) + memoryBonus(L.st, S, now) + gossipBonus(L, S, now));
}
const isSymptomatic = (st) => st.stage === "early" || st.stage === "peak" || st.stage === "recovery";

function infect(e, st, now, src, via, strainId) {
  if (st.gi) return; // already sick with a norovirus strain
  if (RETIRED.has(strainId)) return; // shelved disease
  const sid = STRAINS[strainId] ? strainId : "rhino";
  if (vaxBlocks(st, sid, now)) return; // a vaccine held it off
  const from = src && src.st ? src : null;
  st.strain = sid;
  st.stage = "incubating";
  st.sev = rollSeverity(weightedRecent(st, now, sid, ACQUIRED_DAYS), sid, isBaby(e));
  st.stageEnd = now + stageLen("incubating", sid);
  st.hist.push(now);
  if (st.hist.length > 6) st.hist.shift();
  st.pathHist.push([sid, now]);
  if (st.pathHist.length > 12) st.pathHist.shift();
  logIll(e, st, sid, now, via);
  if (from) {
    addSuspect(st, from.e.id, now);
    nudgeRel(st, from.st.n, -0.1); // they made me sick
  }
  if (sid === "cave") {
    const r = Math.random();
    st.caveFate = r < CAVE_DIE ? "die" : r < CAVE_DIE + CAVE_TURN ? "turn" : "immune"; // rolled once, at infection
    st.caveGo = undefined;
    st.caveHome = undefined;
    st.caveAt = undefined;
  }
  const sp = STRAINS[sid].superspreader; // SARS: most carriers pass it on to few people, a handful pass it to many
  st.sup = sp ? (Math.random() < sp.p ? sp.big : sp.small) : undefined;
  if (sid === "rabies") st.caveFate = Math.random() < RABIES_DIE ? "die" : "immune"; // the few lucky ones clear it after the first stage
  if (sid === "wasting") st.caveFate = Math.random() < WASTING_TURN ? "turn" : "die"; // nobody recovers
  saveState(e, st);
  dbg(
    who(st) + " caught " + (sid === "rhino" ? "the cold" : STRAINS[sid].short) +
      (from ? " from " + who(from.st) : "") +
      (via ? " via " + via : "") +
      " (" + st.sev + ", germaphobe " + st.germ.toFixed(2) + ", stubborn " + (st.stub || 0).toFixed(2) + ")"
  );
}
function advance(e, st) {
  const prevEnd = st.stageEnd;
  let next = NEXT[st.stage];
  if (st.strain === "cave") {
    if (st.stage === "early" && st.caveFate === "immune") next = "immune"; // the lucky 10% recover after the first stage
    else if (st.stage === "recovery" && st.caveFate !== "immune") {
      caveEnd(e, st); // the end: death with a blood puddle, or the change into a zombie
      return;
    }
  }
  if (st.strain === "ironlung" && next === "peak") {
    golemEnd(e, st);
    return;
  }
  if (st.strain === "wanderfever" && next === "peak") {
    wanderEnd(e, st);
    return;
  }
  if (st.strain === "rabies" || st.strain === "wasting") {
    if (st.stage === "early" && st.caveFate === "immune") next = "immune";
    else if (st.stage === "recovery" && st.caveFate !== "immune") {
      caveEnd(e, st, st.strain);
      return;
    }
  }
  const dn = STRAINS[st.strain];
  if (next === "immune" && dn) {
    if (dn.amnesia) {
      st.pathHist = (st.pathHist || []).filter((h) => h[0] === st.strain); // measles: the body forgets its earlier infections
      st.hist = [];
      dbg(who(st) + " lost its immune memory (measles)");
    }
    if (dn.relapse && (st.relapses || 0) < dn.relapse && Math.random() < 0.5) {
      st.relapses = (st.relapses || 0) + 1; // the fever comes back
      next = "early";
      dbg(who(st) + "'s " + dn.short + " fever returns");
    }
    if (dn.carrier && !st.carrier && Math.random() < dn.carrier) {
      st.carrier = st.strain; // recovered, but still carries it (never announced)
      dbg(who(st) + " is a silent carrier of " + dn.short);
    }
  }
  st.stage = next;
  if (st.stage === "healthy") {
    st.relapses = 0;
    st.stageEnd = 0;
    st.sev = null;
  } else {
    st.stageEnd = prevEnd + stageLen(st.stage, st.strain);
  }
  saveState(e, st);
  dbg(who(st) + " is now: " + st.stage);
  if (sdef(st).deadly) {
    if (st.stage === "peak") rollFate(e, st, nowTicks());
    else if (st.stage === "immune") survive(st);
  }
}
// a deadly strain: bad cases and weak hosts die; everyone else survives, but weakened for life
function rollFate(e, st, now) {
  const d = sdef(st);
  const pc = d.lethal[st.sev] ?? 0;
  const weakHost = immuneStrength(st) < DEADLY_WEAK_IMMUNE || st.hunger < 0.2 || (st.weak || 0) >= 0.4 || isBaby(e);
  const p = 1 - (1 - pc) * (1 - (weakHost ? d.lethal.weakHost : 0));
  const die = Math.random() < p;
  st.fate = die ? { die: true, at: now + rnd(0.3, 0.9) * Math.max(0, st.stageEnd - now) } : { die: false };
  dbg(who(st) + " (" + st.sev + (weakHost ? ", already weak" : "") + ") " + (die ? "will not survive " : "should survive ") + d.short);
}
function survive(st) {
  const d = sdef(st);
  if (st.fate && st.fate.die) {
    st.fate.at = 0; // a doomed villager must not slip through a long skip of time (sleeping): the death comes now
    return;
  }
  if (st.fate && !st.fate.die) {
    const w = d.weakAfter[st.sev] ?? 0.3;
    st.weak = Math.min(WEAK_LIFE_MAX, (st.weak || 0) + w);
    world.sendMessage("\u00a7e[Cold] " + who(st) + " survived " + d.short + " but is weakened for life.");
  }
  st.fate = null;
}

// ---------- Symptoms ----------
function watched(e, r) {
  // is any player close enough to see or hear this villager?
  try {
    const p = e.location;
    const dimId = e.dimension.id;
    for (const q of playerPos) {
      if (q.dim === dimId && Math.abs(q.y - p.y) <= r && Math.hypot(q.x - p.x, q.z - p.z) <= r) return true;
    }
  } catch (err) {}
  return false;
}
function playSound(e, id, vol, pitch) {
  if (!watched(e, 24)) return;
  const p = e.location;
  try {
    if (typeof e.dimension.playSound === "function") {
      e.dimension.playSound(id, p, { volume: vol, pitch: pitch });
      return;
    }
  } catch (err) {}
  try {
    e.dimension.runCommand(
      "playsound " + id + " @a " + p.x.toFixed(2) + " " + p.y.toFixed(2) + " " + p.z.toFixed(2) + " " + vol + " " + pitch
    );
  } catch (err) {}
}
function puff(e, baby, count) {
  if (!watched(e, 32)) return;
  const h = headPos(e, baby);
  for (let i = 0; i < count; i++) {
    try {
      e.dimension.spawnParticle("minecraft:basic_smoke_particle", {
        x: h.x + rnd(-0.2, 0.2),
        y: h.y,
        z: h.z + rnd(-0.2, 0.2),
      });
    } catch (err) {}
  }
}
// Germaphobe value: chance they try to cover, then chance they do it properly
function coverRoll(germ) {
  if (Math.random() >= germ) return { mult: 1.0, how: "none" };
  const correct = 0.3 + 0.7 * germ;
  return Math.random() < correct ? { mult: 0.1, how: "good" } : { mult: 0.6, how: "bad" };
}
function doSymptom(v, kind, events, fit) {
  const { e, st, baby } = v;
  const pitchUp = baby ? 0.25 : 0;
  if (kind === "sniffle") {
    playSound(e, "mob.villager.idle", 0.35, 1.9 + pitchUp);
    return;
  }
  let asleep = false;
  try {
    asleep = e.isSleeping === true;
  } catch (err) {}
  const cov = asleep ? { mult: 1.0, how: "none" } : coverRoll(st.germ); // sleepers cannot cover their mouth
  const loud = (cov.how === "good" ? 0.35 : cov.how === "bad" ? 0.7 : 1.0) * (asleep ? 0.6 : 1);
  if (kind === "sneeze") {
    playSound(e, "mob.villager.no", loud, 1.8 + pitchUp);
  } else {
    playSound(e, "mob.villager.no", loud, (sdef(st).wheeze ? 1.3 : 0.7) + pitchUp); // RSV coughs are wheezy and high
  }
  if (cov.how !== "good") puff(e, baby, cov.how === "bad" ? 1 : 3);
  shedSymptom(v, kind, cov);
  events.push({ v, kind, cover: cov.mult, fit: !!fit, asleep });
}

// ---------- Status particles (differ by stage and severity) ----------
// incubating = faint green sparkle, sick = yellow-green swirl, rough case = heavier swirl + angry red puffs
const FX = {
  incubating: [["minecraft:villager_happy", 0.25, 1]],
  early: [["minecraft:totem_particle", 0.3, 1]],
  peak: [["minecraft:totem_particle", 0.7, 2]],
  recovery: [["minecraft:totem_particle", 0.15, 1]],
};
const FX_ROUGH = {
  early: [["minecraft:totem_particle", 0.5, 2], ["minecraft:villager_angry", 0.15, 1]],
  peak: [["minecraft:totem_particle", 1.0, 3], ["minecraft:villager_angry", 0.5, 1]],
  recovery: [["minecraft:totem_particle", 0.3, 1], ["minecraft:villager_angry", 0.1, 1]],
};
function fxBurst(e, baby, id, count) {
  if (!watched(e, 32)) return;
  const h = headPos(e, baby);
  for (let i = 0; i < count; i++) {
    try {
      e.dimension.spawnParticle(id, { x: h.x + rnd(-0.3, 0.3), y: h.y + rnd(-0.4, 0.2), z: h.z + rnd(-0.3, 0.3) });
    } catch (err) {}
  }
}
function stageFx(v) {
  if (!CFG.fx) return;
  const { e, st, baby } = v;
  if (st.sev === "silent" && st.stage !== "incubating") return; // silent cases show nothing once symptoms would start
  const sd = sdef(st);
  let list = FX[st.stage];
  if (st.sev === "rough" && FX_ROUGH[st.stage]) list = FX_ROUGH[st.stage];
  if (sd.fx && sd.fx[st.stage]) list = sd.fx[st.stage]; // strain-specific look (red eyes, wheezy smoke)
  if (!list) return;
  const scale = st.stage === "incubating" ? 1 : st.sev === "mild" ? 0.6 : 1;
  for (const [id, rate, count] of list) {
    if (Math.random() < rate * scale) fxBurst(e, baby, id, count);
  }
}

// ---------- Spread ----------
function contagOf(st) {
  const d = sdef(st);
  const base = d.contagStage && d.contagStage[st.stage] !== undefined ? d.contagStage[st.stage] : CONTAG[st.stage];
  return (base || 0) * d.contag * (st.sup ?? 1);
}
// the way a villager faces, flattened (null if unknown)
function faceDir(e) {
  try {
    const v = e.getViewDirection();
    const l = Math.hypot(v.x, v.z);
    return l > 0.01 ? { x: v.x / l, z: v.z / l } : null;
  } catch (err) {
    return null;
  }
}
// a sneeze goes forward: [chance multiplier, reach multiplier] for a target in front, to the side or behind
function coneOf(fd, from, to) {
  if (!fd) return [1, 1];
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const l = Math.hypot(dx, dz);
  if (l < 0.3) return [CONE.front, CONE.frontReach]; // right in the face
  const cos = (dx * fd.x + dz * fd.z) / l;
  if (cos >= 0.5) return [CONE.front, CONE.frontReach];
  if (cos >= -0.3) return [CONE.side, 1];
  return [CONE.back, CONE.backReach];
}
function spread(ev, all, now) {
  const src = ev.v;
  const def = sdef(src.st);
  const cfg = ev.kind === "sneeze" ? SNEEZE : COUGH;
  const sev = SEVERITY[src.st.sev] || SEVERITY.moderate;
  const stageC = contagOf(src.st);
  const air = airFactor(src, all, def);
  const fd = faceDir(src.e);
  seedCloud(src, def, cfg.base * def.route.air * ev.cover * stageC * sev.contag, fd, now);
  for (const t of all) {
    if (t.e.id === src.e.id || t.st.stage !== "healthy" || t.st.gi) continue;
    try {
      if (t.e.dimension.id !== src.e.dimension.id) continue;
      const d = dist(src.e.location, t.e.location);
      if (d > cfg.radius * CONE.frontReach) continue;
      const [cm, reach] = coneOf(fd, src.e.location, t.e.location);
      const R = cfg.radius * reach;
      if (d > R) continue;
      const near = Math.max(0.1, 1 - d / R);
      const p =
        cfg.base * def.route.air * near * cm * ev.cover * stageC * sev.contag * CFG.spread * susceptibility(t, now, def.id) * air;
      if (Math.random() < p && sightClear(src.e, t.e)) infect(t.e, t.st, now, src, null, def.id); // a wall in between stops it
    } catch (err) {}
  }
}

// ---------- Lingering room air: a sneeze or cough leaves a fading cloud (v0.35) ----------
const clouds = []; // { dim, x, y, z, sid, lvl, t (last update, ms-free tick), half (s), src (#n), srcId }
function seedCloud(src, def, strength, fd, now) {
  if (!(def.route.air > 0) || strength <= 0.001) return;
  try {
    const e = src.e;
    const p = e.location;
    const x = p.x + (fd ? fd.x : 0);
    const y = p.y + (src.baby ? 0.8 : 1.5);
    const z = p.z + (fd ? fd.z : 0);
    const env = envCache.get(e.id);
    const indoors = env ? env.outdoors === false : false;
    const linger = LINGER[def.id] || 30;
    const half = !indoors ? CLOUD_OUT_HALF : env.walls >= 4 ? linger : linger * CLOUD_HALF_OPEN;
    const tick = system.currentTick;
    for (const c of clouds) {
      if (c.sid === def.id && c.dim === e.dimension.id && Math.hypot(c.x - x, c.y - y, c.z - z) <= CLOUD_MERGE) {
        decayCloud(c, tick);
        c.lvl = Math.min(1.5, c.lvl + strength);
        c.half = Math.max(c.half, half);
        c.src = src.st.n;
        c.srcId = e.id;
        return;
      }
    }
    clouds.push({ dim: e.dimension.id, x, y, z, sid: def.id, lvl: Math.min(1.5, strength), t: tick, half, src: src.st.n, srcId: e.id });
    if (clouds.length > CLOUD_MAX) {
      let wi = 0;
      for (let i = 1; i < clouds.length; i++) if (clouds[i].lvl < clouds[wi].lvl) wi = i;
      clouds.splice(wi, 1);
    }
  } catch (err) {}
}
function decayCloud(c, tick) {
  const dt = (tick - c.t) / 20;
  if (dt > 0) {
    c.lvl *= Math.pow(0.5, dt / Math.max(0.5, c.half));
    c.t = tick;
  }
}
// once a second: anyone breathing in a cloud may catch it; clouds fade (fast outdoors, slowly in a closed room)
function cloudStep(all, now) {
  if (!clouds.length) return;
  const tick = system.currentTick;
  for (let i = clouds.length - 1; i >= 0; i--) {
    const c = clouds[i];
    decayCloud(c, tick);
    if (c.lvl < 0.01) {
      clouds.splice(i, 1);
      continue;
    }
    for (const T of all) {
      if (T.e.id === c.srcId || anyActive(T.st) || T.st.gi) continue;
      try {
        if (T.e.dimension.id !== c.dim) continue;
        const p = T.e.location;
        const hy = p.y + (T.baby ? 0.8 : 1.5);
        const d = Math.hypot(p.x - c.x, hy - c.y, p.z - c.z);
        if (d > CLOUD_RADIUS) continue;
        const pr = CLOUD_BASE * c.lvl * Math.max(0.2, 1 - d / CLOUD_RADIUS) * CFG.spread;
        if (Math.random() >= pr * 3) continue; // cheap pre-roll before the wall check (exposeTo rolls again with susceptibility)
        if (!rayClear(T.e.dimension, c.x, c.y, c.z, p.x, hy, p.z, tick)) continue;
        exposeTo(T, now, c.sid, 1 / 3, "lingering air from #" + c.src, 0.3, null);
      } catch (err) {}
    }
  }
}

// ---------- Immune strength, acquired immunity, air ----------
function recentInfections(st, now) {
  return (st.hist || []).filter((t) => now - t <= ACQUIRED_DAYS * DAY).length;
}
function immuneStrength(st) {
  return clamp(st.base - st.stress - 0.3 * (st.weak || 0) - (st.old ? ELDER_IMMUNE : 0), 0.1, 1); // survivors of a deadly illness stay frail; elders are weaker too
}
// recent infections weighted by how related they are to the strain in question
function weightedRecent(st, now, sid, days) {
  let n = 0;
  for (const [hs, t] of st.pathHist || []) if (now - t <= days * DAY) n += relatedness(hs, sid);
  return n;
}
// multiplier on every infection roll: weaker immune strength = easier to catch, earlier (related) infections = harder
function susceptibility(v, now, sid) {
  const st = v.st;
  const d = STRAINS[sid || "rhino"] || STRAINS.rhino;
  const acquired = Math.min(0.45, 0.1 * weightedRecent(st, now, d.id, ACQUIRED_DAYS));
  return (
    (0.5 + 1.5 * (1 - immuneStrength(st))) *
    (1 - acquired) *
    (v.baby ? d.baby : 1) *
    (st.seeker ? SEEKER_SUSCEPTIBILITY : 1)
  );
}
// indoors the air is stale and crowded: shedding spreads more, a bit more again when it is raining (some strains love crowds and wet weather)
function airFactor(src, all, def) {
  if (src.outdoors !== false) return 1;
  let crowd = 0;
  for (const o of all) {
    try {
      if (o.e.id !== src.e.id && o.e.dimension.id === src.e.dimension.id && dist(o.e.location, src.e.location) <= 4 && sightClear(o.e, src.e)) crowd++; // only people in the same room
    } catch (err) {}
  }
  const stale = (def && def.stale) || 1.3;
  const cw = def && def.crowd ? 0.12 : 0.08;
  const rain = src.raining ? (def && def.rainBoost) || 1.1 : 1;
  return (stale + cw * Math.min(6, crowd)) * rain;
}

// ---------- Surfaces and hands ----------
function touchKind(id) {
  if (!id) return null;
  if (id.endsWith("_door") || HARD_BLOCKS.has(id)) return "hard";
  if (id === "minecraft:bed" || id.endsWith("_bed")) return "soft";
  return null;
}
function isBed(id) {
  return id === "minecraft:bed" || (typeof id === "string" && id.endsWith("_bed"));
}
function surfLevel(rec, now) {
  return rec[0] * Math.max(0, 1 - (now - rec[1]) / DAY / rec[2]);
}
// path = which pathogen is on the surface: any strain id ("rhino" by default). The stronger one wins.
function faceKey(dimId, x, y, z, f) {
  return dimId + ":" + x + "," + y + "," + z + ":" + f;
}
function addSurface(dimId, x, y, z, kind, add, now, path, face) {
  const f = face === undefined ? 1 : face;
  const hf = hyg.factor(dimId, x, y, z, f, now); // copper plates and fresh limewash keep most germs off
  if (hf < 1) {
    add *= hf;
    if (add < 0.01) return;
  }
  const key = faceKey(dimId, x, y, z, f);
  const cur = surfaces.get(key);
  const base = cur ? surfLevel(cur, now) : 0;
  const p = normPath(path);
  const curPath = cur ? normPath(cur[7]) : p;
  if (curPath !== p && base >= add) return;
  const lvl = curPath === p ? Math.min(1, base + add) : Math.min(1, add);
  surfaces.set(key, [lvl, now, kind === "soft" ? SOFT_LIFE_DAYS : HARD_LIFE_DAYS, dimId, x, y, z, p, f]);
  surfDirty = true;
}
const hyg = createHygiene({
  surfaces,
  faceKey,
  surfLevel,
  normPath,
  addSurface,
  bar,
  markDirty: () => {
    surfDirty = true;
  },
  villagers: () => lastAll,
  isSick: (st) => isSymptomatic(st),
  avoidPoint: (L, x, z, lvl) => startAvoidPoint(L, x, z, lvl),
  quarantine: (L, until) => {
    if (!L.st.quar || L.st.quar < until) L.st.quar = until;
  },
  wipeHands: (e) => {
    const st = getState(e);
    setHands(st, 0, nowTicks(), "rhino");
    saveState(e, st);
  },
});
function loadSurfaces() {
  try {
    const raw = world.getDynamicProperty("vc:surf");
    if (typeof raw === "string") for (const [k, rec] of JSON.parse(raw)) if (rec.length >= 9) surfaces.set(k, rec); // older whole-block records fade within a day anyway
  } catch (err) {}
}
function saveSurfaces(now) {
  for (const [k, rec] of surfaces) if (surfLevel(rec, now) < 0.02) surfaces.delete(k);
  if (surfaces.size > SURFACE_CAP) {
    const keep = [...surfaces].sort((a, b) => surfLevel(b[1], now) - surfLevel(a[1], now)).slice(0, SURFACE_CAP);
    surfaces.clear();
    for (const [k, rec] of keep) surfaces.set(k, rec);
  }
  if (!surfDirty) return;
  surfDirty = false;
  try {
    world.setDynamicProperty("vc:surf", JSON.stringify([...surfaces], (k, v) => (typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v)));
  } catch (err) {}
}
// hands: cleaner (higher germaphobe) villagers wash more often, so their hands clear up faster (abstracted, no sinks needed)
function handsLevel(st, now) {
  const h = st.hands;
  if (!h || !h[0]) return 0;
  const life = Math.max(0.05, 1.5 - 1.42 * st.germ);
  return h[0] * Math.max(0, 1 - (now - h[1]) / DAY / life);
}
function setHands(st, level, now, path) {
  st.hands = [Math.min(1, level), now, normPath(path)];
}
// block kinds are remembered for 30 s: doors and beds rarely change, and this scan is the busiest world lookup in the mod
const kindCache = new Map();
const KIND_TTL = 1200;
function kindAt(dim, x, y, z, tick) {
  const key = dim.id + ":" + x + "," + y + "," + z;
  const c = kindCache.get(key);
  if (c && tick - c[0] < KIND_TTL) return c;
  let rec;
  try {
    const b = dim.getBlock({ x, y, z });
    rec = [tick, b ? touchKind(b.typeId) : null, b ? b.typeId : null];
  } catch (err) {
    rec = [tick, null, null];
  }
  if (kindCache.size > 20000) kindCache.clear();
  kindCache.set(key, rec);
  return rec;
}
// ---- walls and faces (v0.34): what blocks breath and sneezes, and which side of a block a villager is on
const FACES = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0]];
const solidCache = new Map();
// a solid block stops air; so does glass and a closed door, gate or trapdoor. An open door, a fence, bars or plants do not.
function solidAt(dim, x, y, z, tick) {
  const key = dim.id + ":" + x + "," + y + "," + z;
  const c = solidCache.get(key);
  if (c && tick - c[0] < (c[2] ? 40 : 1200)) return c[1];
  let solid = false;
  let door = false;
  try {
    const b = dim.getBlock({ x, y, z });
    if (b) {
      const id = b.typeId;
      if (id === "minecraft:air" || b.isLiquid) solid = false;
      else if (/_door$|trapdoor|fence_gate/.test(id)) {
        door = true;
        let open = false;
        try {
          open = !!b.permutation.getState("open_bit");
        } catch (err) {}
        solid = !open;
      } else if (id.includes("glass")) solid = true;
      else if (typeof b.isSolid === "boolean") solid = b.isSolid;
      else solid = true;
    }
  } catch (err) {}
  if (solidCache.size > 20000) solidCache.clear();
  solidCache.set(key, [tick, solid, door]);
  return solid;
}
// is the straight line between two points free of solid blocks (the cells at both ends are ignored)?
function rayClear(dim, x0, y0, z0, x1, y1, z1, tick) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return true;
  const steps = Math.ceil(len / 0.4);
  const sx = Math.floor(x0);
  const sy = Math.floor(y0);
  const sz = Math.floor(z0);
  const ex = Math.floor(x1);
  const ey = Math.floor(y1);
  const ez = Math.floor(z1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = Math.floor(x0 + dx * t);
    const y = Math.floor(y0 + dy * t);
    const z = Math.floor(z0 + dz * t);
    if ((x === sx && y === sy && z === sz) || (x === ex && y === ey && z === ez)) continue;
    if (solidAt(dim, x, y, z, tick)) return false;
  }
  return true;
}
// can breath, a cough or a touch pass between two villagers? two lines (knee and head height) so a low wall or a window does not seal a room
function sightClear(a, b) {
  try {
    const dim = a.dimension;
    const tick = system.currentTick;
    const pa = a.location;
    const pb = b.location;
    return rayClear(dim, pa.x, pa.y + 0.5, pa.z, pb.x, pb.y + 0.5, pb.z, tick) || rayClear(dim, pa.x, pa.y + 1.5, pa.z, pb.x, pb.y + 1.5, pb.z, tick);
  } catch (err) {
    return true;
  }
}
// which face of the block at (x, y, z) a person at loc is on: the one pointing most towards them that is open to the air
function facing(dim, x, y, z, loc, tick) {
  const d = [loc.x - (x + 0.5), loc.y + 0.9 - (y + 0.5), loc.z - (z + 0.5)];
  const order = [0, 1, 2, 3, 4, 5].map((f) => ({ f, s: FACES[f][0] * d[0] + FACES[f][1] * d[1] + FACES[f][2] * d[2] })).sort((a, b) => b.s - a.s);
  for (const o of order) {
    const n = FACES[o.f];
    if (!solidAt(dim, x + n[0], y + n[1], z + n[2], tick)) return o.f;
  }
  return order[0].f;
}
// the most contaminated face of a block (shared food in a chest does not care which side was touched)
function surfBest(dimId, x, y, z, now) {
  let best = null;
  let bl = 0;
  for (let f = 0; f < 6; f++) {
    const rec = surfaces.get(faceKey(dimId, x, y, z, f));
    if (!rec) continue;
    const l = surfLevel(rec, now);
    if (l > bl) {
      bl = l;
      best = rec;
    }
  }
  return best;
}
// a sneeze, cough or retch sprays the faces of nearby touchpoints that face the sneezer and that it can actually reach (no walls in between)
function sprayAround(e, amount, now, path, maxN) {
  const tick = system.currentTick;
  const dim = e.dimension;
  const p = e.location;
  let n = 0;
  for (const t of nearbyTouchpoints(e, 3, -1, 1)) {
    if (n >= maxN) break;
    const f = facing(dim, t.x, t.y, t.z, p, tick);
    const nm = FACES[f];
    if (!rayClear(dim, p.x, p.y + 1.4, p.z, t.x + 0.5 + nm[0] * 0.6, t.y + 0.5 + nm[1] * 0.6, t.z + 0.5 + nm[2] * 0.6, tick)) continue;
    addSurface(dim.id, t.x, t.y, t.z, t.kind, amount, now, path, f);
    n++;
  }
}
function nearbyTouchpoints(e, r, y0, y1) {
  const out = [];
  const p = e.location;
  const bx = Math.floor(p.x);
  const by = Math.floor(p.y);
  const bz = Math.floor(p.z);
  const dim = e.dimension;
  const tick = system.currentTick;
  for (let dx = -r; dx <= r; dx++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dy = y0; dy <= y1; dy++) {
        const c = kindAt(dim, bx + dx, by + dy, bz + dz, tick);
        if (c[1]) out.push({ x: bx + dx, y: by + dy, z: bz + dz, kind: c[1], id: c[2], d: dx * dx + dz * dz + dy * dy });
      }
    }
  }
  out.sort((a, b) => a.d - b.d);
  return out;
}
// a sneeze or cough: covering with a hand puts virus on the hand, no cover sprays nearby surfaces
function shedSymptom(v, kind, cov) {
  const { e, st } = v;
  const now = nowTicks();
  const def = sdef(st);
  const sev = SEVERITY[st.sev] || SEVERITY.moderate;
  if (cov.how !== "none") setHands(st, Math.max(handsLevel(st, now), 0.5 * sev.contag), now, def.id);
  const spray = cov.mult * sev.contag * (kind === "sneeze" ? 0.3 : 0.2) * def.route.surface;
  if (spray < 0.02) return;
  sprayAround(e, spray, now, def.id, 4);
}

// ---------- Environment (immune strength) and touching ----------
function weatherOf(dim) {
  try {
    return String(dim.getWeather());
  } catch (err) {
    return "Clear";
  }
}
// how many of the four sides have a solid wall within WALL_REACH blocks (head height); an open door counts as open
function wallsAround(e) {
  const dim = e.dimension;
  const p = e.location;
  const y = Math.floor(p.y + 1.2);
  const tick = system.currentTick;
  let n = 0;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let k = 1; k <= WALL_REACH; k++) {
      if (solidAt(dim, Math.floor(p.x) + dx * k, y, Math.floor(p.z) + dz * k, tick)) {
        n++;
        break;
      }
    }
  }
  return n;
}
// indoors = a roof overhead AND walls on most sides (a tree or an overhang is still outdoors)
function roomOf(e) {
  try {
    const p = e.location;
    const top = e.dimension.getTopmostBlock({ x: Math.floor(p.x), z: Math.floor(p.z) });
    if (!top || p.y >= top.y) return { outdoors: true, walls: 0 };
    const walls = wallsAround(e);
    return { outdoors: walls < INDOOR_WALLS, walls };
  } catch (err) {
    return { outdoors: true, walls: 0 };
  }
}
function isOutdoors(e) {
  return roomOf(e).outdoors;
}
function onColdGround(e) {
  try {
    const p = e.location;
    const b = e.dimension.getBlock({ x: Math.floor(p.x), y: Math.floor(p.y) - 1, z: Math.floor(p.z) });
    const id = b ? b.typeId : "";
    return id.includes("snow") || id.includes("ice");
  } catch (err) {
    return false;
  }
}
function envStep(v, real, now) {
  const { e, st } = v;
  const last = scanAt.get(e.id) ?? real - SCAN_TICKS;
  if (real - last < SCAN_TICKS) return;
  scanAt.set(e.id, real);
  const dt = Math.min(6, (real - last) / 20);
  const dim = e.dimension;
  const room = roomOf(e);
  const outdoors = room.outdoors;
  const raining = dim.id === "minecraft:overworld" && weatherOf(dim) !== "Clear";
  envCache.set(e.id, { outdoors, raining, walls: room.walls });
  v.outdoors = outdoors;
  v.raining = raining;

  // immune strength: stress builds from rain, cold and missed sleep, and eases with sleep and food
  let d = -STRESS_DECAY;
  if (isSymptomatic(st) && sdef(st).aches) d += sdef(st).aches; // flu body aches
  const rg = st.hl ? rough.get(e.id) : null; // a homeless villager lying down for the night
  const dryRough = !!(rg && rg.laid && rg.q !== "open");
  if (outdoors && raining && !dryRough) d += STRESS_RAIN;
  if (outdoors && onColdGround(e)) d += STRESS_COLD;
  let sleeping = false;
  try {
    sleeping = e.isSleeping === true;
  } catch (err) {}
  if (sleeping) {
    st.slept = now;
    d -= STRESS_SLEEP_DECAY;
  }
  if (rg && rg.laid && !sleeping) {
    // sleeping on the ground still counts as sleep, but it wears them down: the colder and damper the spot, the more
    st.slept = now;
    d -= STRESS_SLEEP_DECAY * ROUGH_SLEEP;
    if (st.stress < (ROUGH_CEIL[rg.q] ?? ROUGH_CEIL.open)) d += ROUGH_RATE;
  }
  if (now - st.slept > 1.3 * DAY) d += STRESS_SLEEPLESS;
  if (st.gi && st.gi.stage === "sick" && st.thirst >= 0.8) d += STRESS_DEHYDRATION; // vomiting dries you out
  // hunger: the immune system does better fed than starved (a sick villager benefits less)
  st.hunger = clamp(st.hunger - (dt * 20 * CFG.speed * HUNGER_PER_DAY * (st.met || 1) * (1 + 0.5 * (st.weak || 0))) / DAY, 0, 1);
  if (st.hunger >= 0.7) d -= STRESS_FED * Math.max(0.3, st.appetite);
  else if (st.hunger < 0.2) d += STRESS_HUNGRY;
  if (st.hunger < 0.1) {
    try {
      e.addEffect("slowness", 100, { amplifier: 0, showParticles: false }); // weak with hunger
    } catch (err) {}
  }
  st.stress = clamp(st.stress + d * dt, 0, 0.6);

  // appetite falls while sick (sore throat, stuffy nose) and recovers afterwards
  const ad = isSymptomatic(st) && sdef(st).appetite ? sdef(st).appetite : APPETITE_TARGET;
  const at = ad[st.stage];
  const giSick = st.gi && st.gi.stage === "sick";
  const giRec = st.gi && st.gi.stage === "recovering";
  const tgt = st.fp || giSick ? 0.2 : giRec ? 0.6 : at === undefined ? 1 : clamp(1 - (1 - at) * (APPETITE_SEV[st.sev] ?? 1), 0.1, 1);
  st.appetite += clamp(tgt - st.appetite, -0.01 * dt, 0.01 * dt);

  // touching doors, chests, beds and workstations: pick virus up on the hands, leave virus behind
  const sev = SEVERITY[st.sev] || SEVERITY.moderate;
  let h = handsLevel(st, now);
  let hp = normPath(st.hands && st.hands[2]);
  if (isSymptomatic(st)) {
    const cd = sdef(st);
    const f = (cd.handFloor || 0.35) * contagOf(st) * sev.contag; // sick villagers keep wiping their nose (or rubbing their eyes)
    if (f > h) {
      h = f;
      hp = cd.id;
    }
  } else if (st.gi && st.gi.stage === "sick" && st.gi.strain === "sydney") {
    const f = 0.4 * (NORO_SEV_CONTAG[st.gi.sev] || 1); // retching into the hands and handling things
    if (f > h) {
      h = f;
      hp = "sydney";
    }
  }
  // nothing on the hands and nothing contaminated anywhere: there is nothing to pick up or leave, so skip the block scan
  for (const t of h > 0.03 || surfaces.size ? nearbyTouchpoints(e, 1, 0, 1) : []) {
    if (Math.random() > TOUCH_CHANCE) continue;
    const tf = facing(dim, t.x, t.y, t.z, e.location, system.currentTick); // only the side they are on
    const rec = surfaces.get(faceKey(dim.id, t.x, t.y, t.z, tf));
    const L = rec ? surfLevel(rec, now) : 0;
    if (h > 0.03) addSurface(dim.id, t.x, t.y, t.z, t.kind, 0.5 * h * (isSymptomatic(st) ? sdef(st).route.surface : 1), now, hp, tf);
    if (L > 0.02 && L * 0.8 > h) {
      h = L * 0.8;
      hp = normPath(rec[7]);
    }
  }
  if (h > handsLevel(st, now) + 0.001) setHands(st, h, now, hp);

  // touching the face (or eating) with dirty hands can start an infection (whichever pathogen is on the hands)
  if (!st.gi) {
    const hh = handsLevel(st, now);
    const hpath = normPath(st.hands && st.hands[2]);
    if (hh > 0.02 && Math.random() < dt / FACE_TOUCH_SECS) {
      exposeTo(v, now, hpath, HAND_INFECT * hh, hpath === "norwalk" ? "hands from infectious vomit" : "dirty hands", 0.45, null);
    }
  }

  washStep(v, now, real);
  puddleStep(v, real, now);
  foodStep(v, now, real);
  stationStep(v, now, real);
  thirstStep(v, now, real, dt);
}

// ---------- Night coughing ----------
function nightDisturb(ev, all) {
  const S = ev.v;
  S.st.stageEnd += 20 * REST_BONUS * 3; // the cough interrupts their own sleep (cancels a few seconds of rest bonus)
  for (const o of all) {
    if (o.e.id === S.e.id) continue;
    try {
      if (o.e.dimension.id !== S.e.dimension.id || o.e.isSleeping !== true) continue;
      if (dist(o.e.location, S.e.location) > DISTURB_RADIUS) continue;
      o.st.stress = clamp(o.st.stress + DISTURB_STRESS, 0, 0.6); // broken sleep wears the immune system down
      if (Math.random() < WAKE_CHANCE) {
        wakeUp(o.e);
        dbg(who(o.st) + " is woken by " + who(S.st) + "'s coughing");
      }
    } catch (err) {}
  }
}

// ---------- Too sick to trade ----------
function refusesTrade(target) {
  const st = cache.get(target.id);
  if (!st || isBaby(target)) return false;
  const def = sdef(st);
  let base = 0;
  if (st.stage === "peak") base = REFUSE_TRADE[st.sev] ?? 0;
  else if (st.stage === "early" && def.refuseEarly) base = (REFUSE_TRADE[st.sev] ?? 0) * def.refuseEarly; // sore throat
  else return false;
  return Math.random() < Math.min(1, base * (def.refuse || 1));
}
function refuseTrade(player, target) {
  const st = cache.get(target.id);
  bar(player, who(st) + " coughs and shakes their head: too sick to trade");
  playSound(target, "mob.villager.no", 0.9, 0.8);
  fxBurst(target, false, "minecraft:basic_smoke_particle", 2);
}

// ---------- Sick days: staying in bed ----------
function timeOfDay(now) {
  try {
    return world.getTimeOfDay();
  } catch (err) {
    return now % DAY;
  }
}
// look for a bed once; if none was nearby, try again every 30 s (the villager may have wandered closer to home)
function ensureBed(r, e) {
  const t = system.currentTick;
  if (r.bed === undefined || (r.bed === null && t - (r.t || 0) > 600)) {
    r.bed = findBed(e);
    r.t = t;
  }
}
function findBed(e) {
  const dim = e.dimension;
  const p = e.location;
  const bx = Math.floor(p.x);
  const by = Math.floor(p.y);
  const bz = Math.floor(p.z);
  let best = null;
  let bd = Infinity;
  // widening rings: stop as soon as nothing farther out could beat the bed already found
  for (let r = 0; r <= 10; r++) {
    if (bd <= r * r) break;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        for (let dy = -2; dy <= 2; dy++) {
          try {
            const b = dim.getBlock({ x: bx + dx, y: by + dy, z: bz + dz });
            if (b && isBed(b.typeId)) {
              const d = dx * dx + dz * dz + dy * dy;
              if (d < bd) {
                bd = d;
                best = { x: bx + dx + 0.5, y: by + dy + 0.6, z: bz + dz + 0.5 };
              }
            }
          } catch (err) {}
        }
      }
    }
  }
  return best;
}
// returns how much "rest" the villager is getting: 1 = asleep or in bed, 0.4 = sitting it out where they stand, 0 = working
function restStep(v, now) {
  const { e, st } = v;
  try {
    if (e.isSleeping === true) return 1;
  } catch (err) {}
  const cdef = isSymptomatic(st) ? sdef(st) : null;
  const told = st.br !== undefined && now < st.br; // talked into bed rest
  let sevName = st.stage === "peak" || (cdef && cdef.blocksWork && st.stage === "early") ? st.sev : st.gi && st.gi.stage === "sick" ? st.gi.sev : null;
  if (!sevName && told) sevName = st.sev || (st.gi && st.gi.sev) || "mild";
  if (!sevName) {
    rest.delete(e.id);
    return 0;
  }
  const tod = timeOfDay(now);
  if (tod < 1000 || tod >= 12000) return 0; // nights are for normal sleeping
  const day = Math.floor(now / DAY);
  let r = rest.get(e.id);
  if (!r || r.day !== day) {
    const myth = mythEffect(st, "rest+") ? 0.3 : mythEffect(st, "rest-") ? -0.35 : 0; // "bed rest draws it out" or "work it off"
    r = { day, on: told || Math.random() < Math.min(1, (SICKDAY_CHANCE[sevName] ?? 0.5) + (cdef ? cdef.sickday || 0 : 0) + (cdef && cdef.blocksWork ? 0.5 : 0) + myth), bed: undefined, placed: false };
    rest.set(e.id, r);
    if (r.on) dbg(who(st) + " is taking a sick day");
  }
  if (!r.on) return 0;
  ensureBed(r, e);
  try {
    e.addEffect("slowness", 60, { amplifier: 250, showParticles: false }); // too unwell to move around or work
  } catch (err) {}
  if (r.bed && !r.placed && !watched(e, 24)) {
    try {
      e.teleport(r.bed);
      r.placed = true;
      dbg(who(st) + " went to bed");
    } catch (err) {}
  }
  return r.placed ? 1 : 0.4;
}

// ---------- Avoidance & Seeker behaviour ----------
let lastAll = [];
const fits = new Map(); // villager id -> { left } (sneezing/coughing fit in progress)
const fleeing = new Map(); // listener id -> { from, lvl, until, x, z }

function startFlee(L, S, lvl, A, vp) {
  const tNow = system.currentTick;
  const cur = fleeing.get(L.e.id);
  const active = cur && tNow < cur.until;
  if (active && LEVELS[cur.lvl].rank > LEVELS[lvl].rank) return;
  const d0 = Math.hypot(L.e.location.x - S.e.location.x, L.e.location.z - S.e.location.z);
  const goal = Math.max(LEVELS[lvl].dist, d0 + LEVELS[lvl].add);
  fleeing.set(L.e.id, { from: S.e.id, lvl, goal, vp: !!vp, until: tNow + LEVELS[lvl].secs * 20, x: S.e.location.x, z: S.e.location.z });
  if (!active) dbg(who(L.st) + " " + lvl + "s away from " + who(S.st) + " (avoidance " + A.toFixed(2) + ")");
  // being avoided makes the avoided villager feel lonely
  const prev = lonely.get(S.e.id);
  lonely.set(S.e.id, { n: prev && tNow - prev.t < LONELY_TICKS ? prev.n + 1 : 1, t: tNow });
}
// avoid a spot on the ground (a puddle) rather than a villager
function startAvoidPoint(L, x, z, lvl) {
  const tNow = system.currentTick;
  const cur = fleeing.get(L.e.id);
  if (cur && tNow < cur.until) return;
  const d0 = Math.hypot(L.e.location.x - x, L.e.location.z - z);
  fleeing.set(L.e.id, { from: null, lvl, goal: d0 + LEVELS[lvl].add, vp: false, until: tNow + LEVELS[lvl].secs * 20, x, z });
}
function reactionFor(A, isFit, extreme) {
  if (isFit) {
    if (extreme) return "panic"; // a sneezing fit sends a true 1.0 into a panic run
    if (A < 0.25) return "step";
    if (A < 0.5) return "retreat";
    return "flee";
  }
  if (extreme) return "flee"; // even one sneeze: back away a lot
  if (A < 0.25) return null; // barely notices a single sneeze
  if (A < 0.5) return Math.random() < 0.5 ? "step" : null;
  if (A < 0.75) return Math.random() < 0.7 ? "retreat" : null;
  return "retreat";
}
function reactToEvents(events, all, now) {
  for (const ev of events) {
    const S = ev.v;
    const R = (PERCEIVE[ev.kind] || 6) * (ev.fit ? 1.3 : 1);
    for (const L of all) {
      if (L.e.id === S.e.id || L.st.seeker || L.st.quar || isSymptomatic(L.st)) continue; // sick villagers do not dodge
      try {
        if (L.e.dimension.id !== S.e.dimension.id || L.e.isSleeping === true) continue;
        if (dist(L.e.location, S.e.location) > R) continue;
        remember(L, S, now);
        const A = avoidanceToward(L, S, now);
        const lvl = reactionFor(A, ev.fit, L.st.extreme);
        if (lvl) startFlee(L, S, lvl, A);
      } catch (err) {}
    }
  }
}
// someone who got me sick (or is always sick) makes me keep my distance even without a sneeze
function personalSpace(all, now) {
  for (const L of all) {
    if (L.st.seeker || L.st.quar || isSymptomatic(L.st)) continue;
    for (const S of all) {
      if (S.e.id === L.e.id) continue;
      try {
        if (S.e.dimension.id !== L.e.dimension.id) continue;
        if (dist(L.e.location, S.e.location) > 2.5) continue;
        if (memoryBonus(L.st, S, now) + gossipBonus(L, S, now) < 0.1) continue;
        if (Math.random() < 0.5) startFlee(L, S, "step", avoidanceToward(L, S, now));
      } catch (err) {}
    }
  }
}
function seekerFx(all) {
  if (!CFG.fx) return;
  for (const v of all) {
    if (!v.st.seeker) continue;
    try {
      for (const o of all) {
        if (o.e.id === v.e.id || !isSymptomatic(o.st)) continue;
        if (dist(v.e.location, o.e.location) < 2.5 && Math.random() < 0.25) {
          fxBurst(v.e, v.baby, "minecraft:heart_particle", 1);
          playSound(v.e, "mob.villager.yes", 0.3, 1.2);
          break;
        }
      }
    } catch (err) {}
  }
}
// runs every 5 ticks: push fleeing villagers away, pull Seekers toward the nearest sick villager
function moveTick() {
  const tNow = system.currentTick;
  for (const [id, f] of fleeing) {
    let L = null;
    try {
      L = world.getEntity(id);
    } catch (err) {}
    if (!L || L.isValid === false || tNow >= f.until) {
      endFlee(id, f, L && L.isValid !== false);
      continue;
    }
    let sx = f.x;
    let sz = f.z;
    try {
      const S = world.getEntity(f.from);
      if (S && S.isValid !== false) {
        sx = S.location.x;
        sz = S.location.z;
      }
    } catch (err) {}
    const lv = LEVELS[f.lvl];
    const dx = L.location.x - sx;
    const dz = L.location.z - sz;
    const d = Math.hypot(dx, dz);
    if (d >= f.goal) {
      endFlee(id, f, true);
      continue;
    }
    const nx = d < 0.05 ? 1 : dx / d;
    const nz = d < 0.05 ? 0 : dz / d;
    setDrive(L, nx, nz, 0.08 + lv.push * 0.5, false); // they turn and walk (or run) away, facing where they go
  }
  moveWashCleanTick(tNow);
  for (const v of lastAll) {
    if (!v.st.seeker) continue;
    try {
      if (v.e.isValid === false || v.e.isSleeping === true) continue;
      let best = null;
      let bd = 12;
      for (const o of lastAll) {
        if (o.e.id === v.e.id || !isSymptomatic(o.st) || o.e.dimension.id !== v.e.dimension.id) continue;
        const d = dist(v.e.location, o.e.location);
        if (d < bd) {
          bd = d;
          best = o;
        }
      }
      if (!best || bd < 1.3) continue;
      const dx = best.e.location.x - v.e.location.x;
      const dz = best.e.location.z - v.e.location.z;
      const d = Math.hypot(dx, dz) || 1;
      setDrive(v.e, dx, dz, WALK_SPEED * 0.8, false);
    } catch (err) {}
  }
}
// every tick: villagers walking somewhere keep a steady pace and face their way
system.runInterval(() => {
  try {
    driveTick();
  } catch (err) {}
}, 1);
system.runInterval(() => {
  try {
    moveTick();
  } catch (err) {
    console.warn("[Cold] move error: " + err);
  }
}, 5);

// ---------- Gossip: villagers remember who they heard was sick ----------
function trimHeard(m) {
  while (m.size > 5) {
    let oldest = null;
    let ot = Infinity;
    for (const [k, t] of m) {
      if (t < ot) {
        ot = t;
        oldest = k;
      }
    }
    m.delete(oldest);
  }
}
function remember(L, S, now) {
  if (L.st.seeker) return;
  let m = heard.get(L.e.id);
  if (!m) {
    m = new Map();
    heard.set(L.e.id, m);
  }
  m.set(S.e.id, now);
  trimHeard(m);
}
function gossipBonus(L, S, now) {
  const m = heard.get(L.e.id);
  const t = m && m.get(S.e.id);
  if (t === undefined) return 0;
  const age = (now - t) / (GOSSIP_DAYS * DAY);
  return age >= 1 ? 0 : GOSSIP_BONUS * (1 - age);
}
// villagers standing together pass on what they have heard (second-hand news is a bit older)
function gossip(all, now) {
  for (const A of all) {
    const ma = heard.get(A.e.id);
    if (!ma || !ma.size || A.st.seeker) continue;
    for (const B of all) {
      if (B.e.id === A.e.id || B.st.seeker) continue;
      try {
        if (B.e.dimension.id !== A.e.dimension.id || dist(A.e.location, B.e.location) > GOSSIP_RADIUS) continue;
      } catch (err) {
        continue;
      }
      for (const [sid, t] of ma) {
        if (sid === B.e.id) continue;
        let mb = heard.get(B.e.id);
        if (!mb) {
          mb = new Map();
          heard.set(B.e.id, mb);
        }
        const passed = t - 0.15 * DAY;
        const old = mb.get(sid);
        if (old === undefined || old < passed) mb.set(sid, passed);
        trimHeard(mb);
      }
    }
  }
}
// a tear for villagers who keep getting avoided
function lonelyFx(all) {
  if (!CFG.fx) return;
  const real = system.currentTick;
  for (const v of all) {
    const l = lonely.get(v.e.id);
    if (!l) continue;
    if (real - l.t > LONELY_TICKS) {
      lonely.delete(v.e.id);
      continue;
    }
    if (l.n >= 2 && Math.random() < 0.4) fxBurst(v.e, v.baby, "minecraft:water_splash_particle", 2);
  }
}

// ---------- Vomit, puddles, cleanup ----------
function loadPuddles() {
  try {
    const raw = world.getDynamicProperty("vc:mess");
    if (typeof raw === "string") for (const [k, m] of JSON.parse(raw)) puddles.set(k, m);
  } catch (err) {}
}
function savePuddles() {
  if (!messDirty) return;
  messDirty = false;
  try {
    world.setDynamicProperty("vc:mess", JSON.stringify([...puddles]));
  } catch (err) {}
}
function removePuddle(key) {
  const m = puddles.get(key);
  if (!m) return;
  puddles.delete(key);
  messDirty = true;
  if (!m.placed) return;
  try {
    const b = world.getDimension(m.dim).getBlock({ x: m.x, y: m.y, z: m.z });
    if (b && b.typeId === (m.blk || "minecraft:moss_carpet")) b.setType("minecraft:air");
  } catch (err) {}
}
function placePuddle(e, now, strain) {
  const dim = e.dimension;
  let vx = 0;
  let vz = 0;
  try {
    const vd = e.getViewDirection();
    vx = vd.x;
    vz = vd.z;
  } catch (err) {}
  const l = e.location;
  const x = Math.floor(l.x + vx * 0.8);
  const z = Math.floor(l.z + vz * 0.8);
  const y = Math.floor(l.y);
  let placed = false;
  const blk = strain === "hemfever" || strain === "cave" ? "minecraft:red_carpet" : "minecraft:moss_carpet"; // blood is red
  try {
    // a thin green patch on the floor (only ever on empty air above a solid block)
    const b = dim.getBlock({ x, y, z });
    const below = dim.getBlock({ x, y: y - 1, z });
    if (b && below && b.typeId === "minecraft:air" && below.typeId !== "minecraft:air" && !below.isLiquid) {
      b.setType(blk);
      placed = true;
    }
  } catch (err) {}
  puddles.set(dim.id + ":" + x + "," + y + "," + z, { dim: dim.id, x, y, z, t: now, placed, strain: strain || null, blk, keep: strain === "cave" && placed });
  if (puddles.size > 40) removePuddle(puddles.keys().next().value);
  messDirty = true;
}
function maintainPuddles(now) {
  for (const [k, m] of [...puddles]) {
    if (!m.keep && now - m.t > PUDDLE_DAYS * DAY) {
      removePuddle(k); // (cave critter blood stays until someone cleans it up)
      continue;
    }
    if (!m.placed) continue;
    try {
      const b = world.getDimension(m.dim).getBlock({ x: m.x, y: m.y, z: m.z });
      if (b && b.typeId !== (m.blk || "minecraft:moss_carpet")) {
        puddles.delete(k); // someone (a player) already cleaned it up
        messDirty = true;
      }
    } catch (err) {}
  }
  savePuddles();
}
function vomit(v, now) {
  const { e, st, baby } = v;
  playSound(e, "mob.villager.no", 0.9, 0.55);
  playSound(e, "mob.slime.small", 1.0, 0.7);
  fxBurst(e, baby, "minecraft:villager_happy", 4);
  const sid = st.gi && st.gi.stage === "sick" ? st.gi.strain || "norwalk" : null;
  placePuddle(e, now, sid === "norwalk" ? "norwalk" : null); // only Norwalk vomit stays infectious
  dbg(who(st) + " vomits");
  reactToVomit(v, now);
  if (sid === "norwalk") norwalkSplash(v, now);
  else if (sid === "sydney") sydneyBurst(v, now);
}
// everyone nearby gets away from someone throwing up; a true 1.0 runs in a panic, then cleans up and quarantines
function reactToVomit(S, now) {
  for (const L of lastAll) {
    if (L.e.id === S.e.id || L.st.seeker || L.st.quar) continue;
    try {
      if (L.e.dimension.id !== S.e.dimension.id || L.e.isSleeping === true) continue;
      if (dist(L.e.location, S.e.location) > VOMIT_PERCEIVE) continue;
      remember(L, S, now);
      startFlee(L, S, L.st.extreme ? "panic" : "flee", avoidanceToward(L, S, now), L.st.extreme);
    } catch (err) {}
  }
}
function endFlee(id, f, entityOk) {
  fleeing.delete(id);
  if (!f.vp || !entityOk) return;
  const st = cache.get(id);
  if (!st) return;
  st.hands = [0, 0]; // washed up
  st.quar = nowTicks() + (rnd(QUARANTINE_DAYS[0], QUARANTINE_DAYS[1]) * DAY) / Math.max(0.01, CFG.speed);
  dbg(who(st) + " cleaned up and is quarantining at home for a few days");
}
// quarantine reuses the sick-day behaviour: too wary to go out, stays at home during the day
function quarStep(v, now) {
  const { e, st } = v;
  if (!st.quar) return false;
  if (now >= st.quar) {
    st.quar = 0;
    rest.delete("q" + e.id);
    dbg(who(st) + " ends quarantine");
    return false;
  }
  const tod = timeOfDay(now);
  if (tod < 1000 || tod >= 12000) return true; // nights are for normal sleeping
  const day = Math.floor(now / DAY);
  let r = rest.get("q" + e.id);
  if (!r) {
    r = { day, bed: undefined, placed: false };
    rest.set("q" + e.id, r);
  }
  if (r.day !== day) {
    r.day = day;
    r.placed = false;
    r.bed = undefined; // look again each day
  }
  ensureBed(r, e);
  try {
    e.addEffect("slowness", 60, { amplifier: 250, showParticles: false });
  } catch (err) {}
  if (r.bed && !r.placed && !watched(e, 24)) {
    try {
      e.teleport(r.bed);
      r.placed = true;
    } catch (err) {}
  }
  return true;
}
// food poisoning: not contagious, a few bouts of vomiting, then weakness
function fpStep(v, now) {
  const { e, st } = v;
  const f = st.fp;
  if (!f) return;
  if (now >= f.end) {
    st.fp = null;
    dbg(who(st) + " recovers from food poisoning");
    return;
  }
  try {
    e.addEffect("slowness", 60, { amplifier: 0, showParticles: false });
  } catch (err) {}
  if (f.left > 0 && now >= f.next) {
    vomit(v, now);
    f.left--;
    f.next = now + (rnd(0.01, 0.04) * DAY) / Math.max(0.01, CFG.speed);
  }
}
// walk around a puddle, and (rarely, only true germaphobes) clean it up
function puddleStep(v, real, now) {
  if (!puddles.size) return;
  const { e, st } = v;
  if (isSymptomatic(st) || st.seeker || st.quar || st.fp) return;
  const dimId = e.dimension.id;
  const p = e.location;
  let key = null;
  let nd = Infinity;
  for (const [k, m] of puddles) {
    if (m.dim !== dimId) continue;
    const d = Math.hypot(m.x + 0.5 - p.x, m.z + 0.5 - p.z);
    if (d < nd) {
      nd = d;
      key = k;
    }
  }
  if (!key) return;
  const A = effAvoid(st);
  const m = puddles.get(key);
  if (m.strain && nd < 1.3 && !st.gi && Math.random() < PUDDLE_TOUCH) {
    // stepping in infectious vomit puts it on the hands
    const L = puddleLoad(m, now);
    if (L > 0.05) setHands(st, Math.max(handsLevel(st, now), L * 0.8), now, m.strain);
  }
  if (nd < 1.3 && A >= 0.4 && Math.random() < A) startAvoidPoint(v, m.x + 0.5, m.z + 0.5, "step");
  if (st.germ >= CLEAN_GERM && !v.baby && nd < 14 && !cleaning.has(e.id) && Math.random() < CLEAN_CHANCE) {
    cleaning.set(e.id, { key, until: system.currentTick + 400 });
  }
}

// ---------- Hand washing ----------
function isWaterBlock(b) {
  if (!b) return false;
  const id = b.typeId;
  if (id === "minecraft:water" || id === "minecraft:flowing_water" || id === "minecraft:water_cauldron") return true;
  if (id === "minecraft:cauldron") {
    try {
      const fill = b.permutation.getState("fill_level");
      const liquid = b.permutation.getState("cauldron_liquid");
      return fill > 0 && (liquid === undefined || liquid === "water");
    } catch (err) {}
  }
  return false;
}
// water that feeds a farm (farmland within 4 blocks): villagers leave it for the crops unless they are desperate
const farmWaterCache = new Map();
function farmWater(dim, x, y, z) {
  const k = dim.id + x + "," + y + "," + z;
  let v = farmWaterCache.get(k);
  if (v !== undefined) return v;
  v = false;
  try {
    for (let dx = -4; dx <= 4 && !v; dx++) {
      for (let dz = -4; dz <= 4 && !v; dz++) {
        for (let dy = 0; dy <= 1 && !v; dy++) {
          const b = dim.getBlock({ x: x + dx, y: y + dy, z: z + dz });
          if (b && b.typeId === "minecraft:farmland") v = true;
        }
      }
    }
  } catch (err) {}
  if (farmWaterCache.size > 3000) farmWaterCache.clear();
  farmWaterCache.set(k, v);
  return v;
}
function findWater(e, r, noFarm) {
  const p = e.location;
  const bx = Math.floor(p.x);
  const by = Math.floor(p.y);
  const bz = Math.floor(p.z);
  let best = null;
  let bd = Infinity;
  for (let q = 0; q <= r; q++) {
    if (bd <= q * q) break; // widening rings: nothing farther out can be closer
    for (let dx = -q; dx <= q; dx++) {
      for (let dz = -q; dz <= q; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== q) continue;
        for (let dy = -1; dy <= 1; dy++) {
          try {
            const b = e.dimension.getBlock({ x: bx + dx, y: by + dy, z: bz + dz });
            if (isWaterBlock(b) && !(noFarm && farmWater(e.dimension, bx + dx, by + dy, bz + dz))) {
              const d = dx * dx + dz * dz + dy * dy;
              if (d < bd) {
                bd = d;
                best = { x: bx + dx + 0.5, y: by + dy, z: bz + dz + 0.5, id: b.typeId, d: Math.sqrt(d) };
              }
            }
          } catch (err) {}
        }
      }
    }
  }
  return best;
}
// the two-block "is there water right here" check, remembered for 10 s while the villager stays put
const nearWaterCache = new Map();
function waterNear(e, noFarm) {
  const tick = system.currentTick;
  const p = e.location;
  const ck = e.id + (noFarm ? "f" : "");
  const c = nearWaterCache.get(ck);
  if (c && tick - c.t < 200 && Math.abs(c.x - p.x) < 1 && Math.abs(c.z - p.z) < 1) return c.v;
  const v = findWater(e, 2, noFarm);
  if (nearWaterCache.size > 500) nearWaterCache.clear();
  nearWaterCache.set(ck, { t: tick, x: p.x, z: p.z, v });
  return v;
}
function washFx(e, compulsive) {
  playSound(e, "random.splash", 0.5, 1.2);
  fxBurst(e, false, "minecraft:water_splash_particle", compulsive ? 8 : 3);
  if (compulsive) {
    // hook for a hand-scrubbing animation: the tag stays on for three seconds, so an animation controller can key off "vc_washing"
    try {
      e.addTag("vc_washing");
      system.runTimeout(() => {
        try {
          e.removeTag("vc_washing");
        } catch (err) {}
      }, 60);
      system.runTimeout(() => playSound(e, "random.splash", 0.4, 1.4), 12);
      system.runTimeout(() => playSound(e, "random.splash", 0.4, 1.0), 28);
    } catch (err) {}
  }
}
// dirty hands near water get washed (cleaner villagers more often); true germaphobes go looking for water
function washStep(v, now, real) {
  const { e, st } = v;
  if (v.baby) return; // little ones get washed, they don't go off to the river to do it
  const h = handsLevel(st, now);
  if (h < 0.1) {
    // clean hands: still a quick rinse now and then, which murks the water a little
    if (Math.random() < RINSE_CHANCE) {
      const rw = waterNear(e);
      if (rw) washTaint(v, real, now, rw, true);
    }
    return;
  }
  const w = waterNear(e);
  const comp = !!st.carrier; // a silent carrier scrubs their hands again and again, with no reason anyone can see
  if (w) {
    if (Math.random() < (comp ? 0.9 : 0.15 + 0.7 * germNow(st))) {
      st.hands = [0, 0];
      washFx(e, comp);
      washTaint(v, real, now, w, false);
      dbg(who(st) + " washed their hands");
    }
    return;
  }
  if ((comp || (germNow(st) >= 0.6 && h > 0.3)) && !washing.has(e.id) && real - (washCooldown.get(e.id) ?? -1e9) > (comp ? 150 : 800)) {
    washCooldown.set(e.id, real);
    const spot = findWater(e, WATER_SEARCH);
    if (spot) washing.set(e.id, { x: spot.x, y: spot.y, z: spot.z, until: real + 300 });
  }
}
function moveWashCleanTick(tNow) {
  if (tNow % 100 < 5) pruneWalkers();
  moveDrinkTick(tNow);
  moveLureTick(tNow);
  moveErrandTick(tNow);
  for (const [id, w] of washing) {
    let e = null;
    try {
      e = world.getEntity(id);
    } catch (err) {}
    if (!e || e.isValid === false || tNow > w.until) {
      washing.delete(id);
      continue;
    }
    const dx = w.x - e.location.x;
    const dz = w.z - e.location.z;
    const d = Math.hypot(dx, dz) || 1;
    if (d < 1.6) {
      stopDrive(id);
      const st = cache.get(id);
      if (st) {
        st.hands = [0, 0];
        dbg(who(st) + " washed their hands");
        washTaint({ e, st }, tNow, nowTicks(), { x: w.x, y: w.y, z: w.z, id: undefined }, false);
      }
      washFx(e, !!(st && st.carrier));
      washing.delete(id);
      continue;
    }
    stepToward(e, { x: w.x, y: w.y ?? e.location.y, z: w.z }, 0.12);
  }
  for (const [id, c] of cleaning) {
    let e = null;
    try {
      e = world.getEntity(id);
    } catch (err) {}
    const m = puddles.get(c.key);
    if (!e || e.isValid === false || !m || tNow > c.until) {
      cleaning.delete(id);
      continue;
    }
    const dx = m.x + 0.5 - e.location.x;
    const dz = m.z + 0.5 - e.location.z;
    const d = Math.hypot(dx, dz) || 1;
    if (d < 1.2) {
      removePuddle(c.key);
      const st = cache.get(id);
      if (st) {
        st.hands = [0, 0];
        dbg(who(st) + " cleaned up the vomit");
      }
      playSound(e, "random.pop", 0.6, 1.0);
      cleaning.delete(id);
      continue;
    }
    stepToward(e, { x: m.x + 0.5, y: m.y, z: m.z + 0.5 }, 0.12);
  }
}

// ---------- Water quality ----------
function biomeBase(id) {
  if (!id) return null;
  const b = String(id).replace("minecraft:", "");
  for (const [re, q] of BIOME_RULES) if (re.test(b)) return q;
  return 0.6;
}
// fallback if the biome lookup is unavailable: guess from the blocks around the water
function terrainGuess(dim, spot) {
  let q = 0.6;
  try {
    const bx = Math.floor(spot.x);
    const by = Math.floor(spot.y);
    const bz = Math.floor(spot.z);
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        for (let dy = 0; dy <= 1; dy++) {
          const b = dim.getBlock({ x: bx + dx, y: by + dy, z: bz + dz });
          const id = b ? b.typeId : "";
          if (id.includes("mangrove") || id.includes("mud")) return 0.12;
          if (id.includes("lily_pad")) q = Math.min(q, 0.2);
          else if (id.includes("snow") || id.includes("ice")) q = Math.max(q, 0.88);
          else if (id.includes("sand") && q === 0.6) q = 0.5;
        }
      }
    }
  } catch (err) {}
  return q;
}
// returns { q, biome, base, flowing, rain, runoff }; q is 0 (terrible) to 1 (spotless)
function waterQuality(dim, spot, now, real) {
  if (CFG.water >= 0) return { q: CFG.water, qc: CFG.water, biome: "tester override", base: CFG.water, flowing: null, rain: 0, runoff: 0, taint: 0, dip: 0, stain: [0, 0, 0] };
  if (spot.id === "minecraft:cauldron" || spot.id === "minecraft:water_cauldron") {
    return { q: 0.85, qc: 0.85, biome: "cauldron (collected water)", base: 0.85, flowing: null, rain: 0, runoff: 0, taint: 0, dip: 0, stain: [0, 0, 0] };
  }
  const key = dim.id + ":" + Math.floor(spot.x / 8) + "," + Math.floor(spot.z / 8);
  let c = waterCache.get(key);
  if (!c || real - c.t > 1200) {
    let biome = null;
    try {
      if (typeof dim.getBiome === "function") {
        const b = dim.getBiome({ x: spot.x, y: spot.y, z: spot.z });
        if (b && b.id) biome = b.id;
      }
    } catch (err) {}
    let base = biomeBase(biome);
    if (base === null) base = terrainGuess(dim, spot);
    c = { base, biome: biome || "unknown (guessed from terrain)", t: real };
    waterCache.set(key, c);
  }
  const flowing = spot.id === "minecraft:flowing_water";
  const w = weatherOf(dim);
  const rain = dim.id === "minecraft:overworld" && w !== "Clear" ? (w === "Thunder" ? 0.12 : 0.08) : 0; // runoff muddies it
  let runoff = 0;
  for (const m of puddles.values()) if (m.dim === dim.id && Math.hypot(m.x - spot.x, m.z - spot.z) < 6) runoff += RUNOFF_PER_PUDDLE; // vomit near the water
  runoff = Math.min(0.4, runoff);
  const taint = poopTaintAt(dim.id, spot.x, spot.z);
  const dip = dipAt(dim.id, spot.x, spot.z, now);
  const stain = stainAt(dim.id, spot.x, spot.z, now);
  const qc = clamp(c.base + (flowing ? 0.1 : -0.05) - rain - runoff - taint - dip, 0, 1); // before the stain: this is what a bucket carries
  const q = clamp(qc - stainDrop(stain), 0, 1);
  return { q, qc, biome: c.biome, base: c.base, flowing, rain, runoff, taint, dip, stain };
}
function qualityWord(q) {
  return q < 0.15 ? "terrible" : q < 0.35 ? "bad" : q < 0.55 ? "poor" : q < 0.75 ? "okay" : q < 0.9 ? "good" : "very clean";
}

// ---------- One door for every route: expose a villager to a strain (any family) ----------
// chance is the route's own chance before susceptibility; returns true if they were infected
function exposeTo(v, now, sid, chance, via, dose, src) {
  const st = v.st;
  if (anyActive(st) || chance <= 0 || RETIRED.has(sid)) return false;
  if (st.carrier === sid) return false;
  if (NORO[sid]) {
    if (Math.random() < chance * noroSusceptibility(v, now, sid)) return startNoro(v, now, sid, dose === undefined ? 0.45 : dose, via);
    return false;
  }
  if (!STRAINS[sid] || st.stage !== "healthy") return false;
  if (Math.random() < chance * susceptibility(v, now, sid)) {
    infect(v.e, st, now, src || null, via, sid);
    return true;
  }
  return false;
}
// constant close-range shedding (breath) and direct contact (touch) for strains that have those routes
function proximityStep(all, now) {
  for (const S of all) {
    const st = S.st;
    const def = sdef(st);
    // a few strains are already breathed out in the last part of incubation, before anyone can tell
    const pre = !isSymptomatic(st) && st.stage === "incubating" && def.preSym && st.stageEnd - now <= (def.preSym.days * DAY) / Math.max(0.01, CFG.speed);
    if (!isSymptomatic(st) && !pre) continue;
    const r = def.route;
    if (!(r.breath > 0 || r.touch > 0)) continue;
    const stageMul = pre ? def.preSym.contag * ((def.contagStage && def.contagStage.early) ?? CONTAG.early) * def.contag * (st.sup ?? 1) : contagOf(st);
    const sc = stageMul * (SEVERITY[st.sev] || SEVERITY.moderate).contag * CFG.spread;
    if (sc <= 0) continue;
    const air = airFactor(S, all, def);
    const br = def.breathR || 3;
    for (const T of all) {
      if (T.e.id === S.e.id || anyActive(T.st)) continue;
      try {
        if (T.e.dimension.id !== S.e.dimension.id) continue;
        const d = dist(S.e.location, T.e.location);
        let p = 0;
        if (r.breath > 0 && d <= br) p += BREATH_BASE * r.breath * Math.max(0.1, 1 - d / br) * air;
        if (r.touch > 0 && d <= 1.5 && !pre) p += TOUCH_BASE * r.touch;
        if (p > 0 && sightClear(S.e, T.e)) exposeTo(T, now, def.id, p * sc, (pre ? "breathed on (before symptoms) by #" : "close contact with #") + S.st.n, 0.4, S);
      } catch (err) {}
    }
  }
}

// ---------- Norovirus engine: both strains share stages, vomiting and immunity; the routes differ ----------
const giDur = (stage, sid) => {
  const r = NORO[sid].days[stage];
  return (rnd(r[0], r[1]) * DAY) / Math.max(0.01, CFG.speed);
};
// protection from earlier bouts: strongest right after recovery, fades over a few days; a related strain gives a share of it
function noroProtection(st, now, sid) {
  let best = 0;
  for (const [hs, t] of st.pathHist || []) {
    const def = NORO[hs];
    if (!def) continue;
    const age = (now - t) / DAY;
    if (age >= def.immuneDays) continue;
    const prot = def.protection * (1 - age / def.immuneDays) * relatedness(hs, sid);
    if (prot > best) best = prot;
  }
  return best;
}
function noroSusceptibility(v, now, sid) {
  const st = v.st;
  return (0.5 + 1.5 * (1 - immuneStrength(st))) * (1 - noroProtection(st, now, sid)) * (v.baby ? BABY_SUSCEPTIBILITY : 1);
}
// worse dose means a rougher illness; recent related bouts make it milder; some people never show symptoms
function startNoro(v, now, sid, dose, via) {
  const { st } = v;
  if (!NORO[sid] || RETIRED.has(sid) || anyActive(st)) return false;
  if (vaxBlocks(st, sid, now)) return false;
  const def = NORO[sid];
  let n = 0;
  for (const [hs, t] of st.pathHist || []) if (now - t <= GI_SEVERITY_DAYS * DAY) n += relatedness(hs, sid);
  const sc = Math.random() + 0.15 * Math.min(3, n) - 0.2 * dose + def.mild;
  const sev = sc < 0.15 ? "rough" : sc < 0.5 ? "moderate" : sc < 0.85 ? "mild" : "silent";
  st.gi = { strain: sid, stage: "incubating", end: now + giDur("incubating", sid), next: 0, left: 0, vend: 0, warned: false, sev };
  logIll(v.e, st, sid, now, via);
  saveState(v.e, st);
  dbg(who(st) + " caught " + def.short + " (" + sev + ")" + (via ? " via " + via : ""));
  return true;
}
// ---- cuts and leptospirosis (v0.16.1)
function cutOpen(st, now) {
  return st.cut !== undefined && now - st.cut < CUT_DAYS * DAY;
}
function cutStep(v, now, real) {
  const { e, st } = v;
  if (!cutOpen(st, now)) {
    if (st.stage === "healthy" && !st.gi && nearForge(e, real) && Math.random() < CUT_FORGE_CHANCE) {
      st.cut = now;
      dbg(who(st) + " cut their hand at the forge");
    }
    return;
  }
  // standing in dirty water with an open cut can start leptospirosis
  if (st.stage !== "healthy" || anyActive(st)) return;
  let inWater = false;
  try {
    const p = e.location;
    const b = e.dimension.getBlock({ x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z) });
    inWater = !!b && /water/.test(b.typeId);
  } catch (err) {}
  if (!inWater) return;
  const w = waterQuality(e.dimension, { x: e.location.x, z: e.location.z }, now, real);
  if (w.q >= LEPTO_QUALITY) return;
  const bad = 1 - w.q;
  exposeTo(v, now, "lepto", LEPTO_WADE * bad * bad, "wading in dirty water with a cut", 0.5, null);
}
function giStep(v, now) {
  const { e, st } = v;
  const g = st.gi;
  if (!g) return;
  const sid = g.strain || "norwalk";
  const def = NORO[sid] || NORO.norwalk;
  if (now >= g.end) {
    if (g.stage === "incubating") {
      g.stage = "sick";
      g.end = now + giDur("sick", sid);
      const r = def.vomits[g.sev] || def.vomits.mild;
      g.left = r[0] + Math.floor(Math.random() * (r[1] - r[0] + 1));
      g.vend = now + 0.6 * (g.end - now); // most of the vomiting happens early in the illness
      g.next = now + 120;
      saveState(e, st);
      dbg(who(st) + " is sick with " + def.short + " (" + g.left + " bouts to come)");
    } else if (g.stage === "sick") {
      g.stage = "recovering";
      g.end = now + giDur("recovering", sid);
      g.left = 0;
      saveState(e, st);
    } else {
      st.gi = null;
      st.pathHist.push([sid, now]);
      if (st.pathHist.length > 8) st.pathHist.shift();
      saveState(e, st);
      dbg(who(st) + " recovers from " + def.short);
      return;
    }
  }
  if (g.stage === "sick") {
    if (g.sev !== "silent") {
      try {
        e.addEffect("slowness", 60, { amplifier: g.sev === "rough" ? 1 : 0, showParticles: false });
      } catch (err) {}
    }
    if (g.left > 0) {
      if (!g.warned && now >= g.next - 40) {
        g.warned = true; // a moment of retching first
        playSound(e, "mob.villager.no", 0.5, 0.5);
      }
      if (now >= g.next) {
        vomit(v, now);
        g.warned = false;
        g.left--;
        g.next = now + (rnd(0.5, 1.5) * (Math.max(0, g.vend - now) + 120)) / (g.left + 1);
      }
    }
  }
}

// ---------- Norwalk (GI.1): infectious vomit ----------
function puddleLoad(m, now) {
  return m.keep ? 1 : m.strain ? Math.max(0, 1 - (now - m.t) / (PUDDLE_INFECT_DAYS * DAY)) : 0;
}
// how much infectious vomit is near a spot of water (0 to 1): it taints the water for drinkers
function viralLoadNear(dimId, spot, now) {
  let sum = 0;
  for (const m of puddles.values()) {
    if (m.strain === "norwalk" && m.dim === dimId && Math.hypot(m.x - spot.x, m.z - spot.z) < 6) sum += puddleLoad(m, now);
  }
  return Math.min(1, sum);
}
// the moment of vomiting splashes whoever is very close
function norwalkSplash(S, now) {
  for (const T of lastAll) {
    if (T.e.id === S.e.id || anyActive(T.st)) continue;
    try {
      if (T.e.dimension.id !== S.e.dimension.id) continue;
      const d = dist(S.e.location, T.e.location);
      if (d > SPLASH_RADIUS) continue;
      const p = SPLASH_BASE * Math.max(0.1, 1 - d / SPLASH_RADIUS) * CFG.spread * noroSusceptibility(T, now, "norwalk");
      if (Math.random() < p) startNoro(T, now, "norwalk", 0.5, "vomit splash from " + who(S.st));
    } catch (err) {}
  }
}

// ---------- Sydney (GII.4): airborne, surfaces, food ----------
// retching sprays an aerosol and the surfaces around
function sydneyBurst(S, now) {
  for (const T of lastAll) {
    if (T.e.id === S.e.id || anyActive(T.st)) continue;
    try {
      if (T.e.dimension.id !== S.e.dimension.id) continue;
      const d = dist(S.e.location, T.e.location);
      if (d > 3) continue;
      const p = BURST_SYDNEY * Math.max(0.1, 1 - d / 3) * CFG.spread * noroSusceptibility(T, now, "sydney");
      if (Math.random() < p) startNoro(T, now, "sydney", 0.45, "airborne retching from " + who(S.st));
    } catch (err) {}
  }
  sprayAround(S.e, 0.35, now, "sydney", 4);
}
// sick villagers keep shedding into the air around them (worse indoors and when crowded)
function airborneStep(all, now) {
  for (const S of all) {
    const g = S.st.gi;
    if (!g || g.stage !== "sick" || g.strain !== "sydney") continue;
    const sc = NORO_SEV_CONTAG[g.sev] || 1;
    const air = airFactor(S, all);
    for (const T of all) {
      if (T.e.id === S.e.id || anyActive(T.st)) continue;
      try {
        if (T.e.dimension.id !== S.e.dimension.id) continue;
        const d = dist(S.e.location, T.e.location);
        if (d > 3) continue;
        const p = AIR_SYDNEY * Math.max(0.1, 1 - d / 3) * sc * air * CFG.spread * noroSusceptibility(T, now, "sydney");
        if (Math.random() < p && sightClear(S.e, T.e)) startNoro(T, now, "sydney", 0.4, "airborne droplets from " + who(S.st));
      } catch (err) {}
    }
  }
}

// ---------- Drinking ----------
// ---------- Water pollution: animal dung, one-off dips, stains, mixing (v0.33) ----------
const poops = []; // dung blocks: { dim, x, y, z, t (tick placed), life (days) }
const dips = []; // one-time quality drops from a dung puff: { dim, x, z, a, t }
const stains = new Map(); // stained river or pond water: "dim:cx,cz" -> { r, b, g, t, f (flowing), x, y, z, dim }
const tradeCache = new Map(); // villager id -> { t, v } what work block is beside them: butcher / farmer / other
const BOTTLE_IDS = ["vc:water_bottle", "vc:water_bottle_red", "vc:water_bottle_brown", "vc:water_bottle_murky"];
function countBottles(c) {
  let n = 0;
  for (const id of BOTTLE_IDS) n += countItem(c, id);
  return n;
}
function loadPoops() {
  try {
    const raw = world.getDynamicProperty("vc:poop");
    if (typeof raw === "string") for (const p of JSON.parse(raw)) poops.push(p);
  } catch (err) {}
}
function savePoops() {
  try {
    world.setDynamicProperty("vc:poop", JSON.stringify(poops));
  } catch (err) {}
}
// water this close to dung is tainted for as long as the block is there
function poopTaintAt(dimId, x, z) {
  let t = 0;
  for (const p of poops) if (p.dim === dimId && Math.hypot(p.x + 0.5 - x, p.z + 0.5 - z) <= POOP_RADIUS) t += POOP_TAINT;
  return Math.min(POOP_TAINT_MAX, t);
}
// a puff only dips the water once; the dip fades as fresh water comes in
function dipAt(dimId, x, z, now) {
  let t = 0;
  for (let i = dips.length - 1; i >= 0; i--) {
    const d = dips[i];
    const age = (now - d.t) / DAY;
    if (age >= DIP_DAYS) {
      dips.splice(i, 1);
      continue;
    }
    if (d.dim === dimId && Math.hypot(d.x - x, d.z - z) <= POOP_RADIUS) t += d.a * (1 - age / DIP_DAYS);
  }
  return Math.min(0.4, t);
}
function stainKey(dimId, x, z) {
  return dimId + ":" + Math.floor(x / 4) + "," + Math.floor(z / 4);
}
// red (butcher), brown (farmer, dirt), grey (everyone else) -> quality lost
function stainDrop(s) {
  if (!s) return 0;
  return Math.min(0.7, s[0] * STAIN_RED_Q + s[1] * STAIN_BROWN_Q + s[2] * STAIN_GREY_Q);
}
function stainAt(dimId, x, z, now) {
  const c = stains.get(stainKey(dimId, x, z));
  if (!c) return [0, 0, 0];
  const k = Math.max(0, 1 - ((now - c.t) / DAY) * (c.f ? STAIN_DECAY_FLOW : STAIN_DECAY_STILL));
  return [c.r * k, c.b * k, c.g * k];
}
// which colour a stain reads as: "red", "brown", "murky" or null when it is too faint to see
function stainKind(s, q) {
  if (!s) return q !== undefined && q < 0.3 ? "murky" : null;
  const big = Math.max(s[0], s[1], s[2]);
  if (big >= STAIN_SHOW) return s[0] >= s[1] && s[0] >= s[2] ? "red" : s[1] >= s[2] ? "brown" : "murky";
  return q !== undefined && q < 0.3 ? "murky" : null;
}
function stainNote(s, q) {
  const k = stainKind(s, q);
  if (!k) return "";
  const lvl = Math.max(s[0], s[1], s[2]);
  const how = lvl >= 0.7 ? "fully " : lvl >= 0.4 ? "heavily " : "";
  return k === "red" ? ", " + how + "stained red (blood)" : k === "brown" ? ", " + how + "stained brown (dirt)" : ", murky";
}
function bottleId(s, q) {
  const k = stainKind(s, q);
  return k === "red" ? "vc:water_bottle_red" : k === "brown" ? "vc:water_bottle_brown" : k === "murky" ? "vc:water_bottle_murky" : "vc:water_bottle";
}
function nameBucket(it, q, s) {
  const k = stainKind(s, q);
  if (!k) return;
  it.nameTag = k === "red" ? "\u00a74Bloody Water Bucket" : k === "brown" ? "\u00a76Muddy Water Bucket" : "\u00a77Murky Water Bucket";
}
// two bodies of water mixing: weighted by volume, dirty water counts extra (MIX_DIRTY_BIAS)
function mixWater(a, b, bias) {
  const dirt = (w) => clamp(1 - w.q + stainDrop(w.stain), 0, 1);
  const wa = a.vol * (1 + bias * dirt(a));
  const wb = b.vol * (1 + bias * dirt(b));
  const tot = wa + wb || 1;
  const vol = a.vol + b.vol;
  const sa = a.stain || [0, 0, 0];
  const sb = b.stain || [0, 0, 0];
  return {
    vol,
    q: (wa * a.q + wb * b.q) / tot,
    viral: vol > 0 ? ((a.viral || 0) * a.vol + (b.viral || 0) * b.vol) / vol : 0,
    stain: [0, 1, 2].map((i) => Math.min(1, (wa * sa[i] + wb * sb[i]) / tot)),
  };
}
function stationNear(dimId, x, z, range) {
  let best = null;
  let bd = range;
  for (const S of stations) {
    if (S.dim !== dimId) continue;
    const d = Math.hypot(S.x + 0.5 - x, S.z + 0.5 - z);
    if (d < bd) {
      bd = d;
      best = S;
    }
  }
  return best;
}
// stain the water a villager is standing at: a station (well or cistern) if one is right there, otherwise the river or pond
function addStain(dim, x, y, z, idx, amt, now, flowing) {
  const S = stationNear(dim.id, x, z, 3.5);
  if (S && S.level > 0) {
    if (!S.stain) S.stain = [0, 0, 0];
    S.stain[idx] = Math.min(1, S.stain[idx] + amt);
    stationsDirty = true;
    return;
  }
  const cur = stainAt(dim.id, x, z, now);
  cur[idx] = Math.min(1, cur[idx] + amt);
  stains.set(stainKey(dim.id, x, z), { r: cur[0], b: cur[1], g: cur[2], t: now, f: !!flowing, x, y, z, dim: dim.id });
}
// a villager's trade, judged by the work block beside them (smoker = butcher, composter = farmer); remembered for a minute
function workTrade(e, real) {
  const c = tradeCache.get(e.id);
  if (c && real - c.t < 1200) return c.v;
  let v = "other";
  try {
    const ids = new Set(nearbyTouchpoints(e, 5, -1, 2).map((t) => t.id));
    if (ids.has("minecraft:smoker")) v = "butcher";
    else if (ids.has("minecraft:composter")) v = "farmer";
  } catch (err) {}
  if (tradeCache.size > 400) tradeCache.clear();
  tradeCache.set(e.id, { t: real, v });
  return v;
}
// a villager washing at the water leaves the mark of their work in it; a rinse with clean hands only murks it a little
function washTaint(v, real, now, spot, rinse) {
  const { e, st } = v;
  const loc = spot || e.location;
  let trade = workTrade(e, real);
  if (trade === "other" && (st.carry || 0) > 0) trade = "farmer";
  let idx = 2;
  let amt = STAIN_OTHER;
  if (trade === "butcher") {
    idx = 0;
    amt = STAIN_BUTCHER * (rinse ? 0.5 : 1); // a quick dip leaves less than a proper wash, but the work still shows
  } else if (trade === "farmer") {
    idx = 1;
    amt = STAIN_FARMER * (rinse ? 0.5 : 1);
  }
  try {
    addStain(e.dimension, loc.x, loc.y ?? e.location.y, loc.z, idx, amt, now, spot && spot.id === "minecraft:flowing_water");
  } catch (err) {}
}
// ---- animals drop dung: sometimes a block that keeps tainting water near it, mostly a puff that dips it once
function poopStep(players, now, real) {
  if (CFG.poop === false) return;
  const pass = 10 / (POOP_EVERY_DAYS * 1200); // this runs every ten seconds
  const seen = new Set();
  for (const pl of players) {
    for (const type of POOP_ANIMALS) {
      let list = [];
      try {
        list = pl.dimension.getEntities({ type, location: pl.location, maxDistance: POOP_RANGE });
      } catch (err) {}
      for (const a of list) {
        if (seen.has(a.id)) continue;
        seen.add(a.id);
        if (Math.random() < pass) dropDung(a, now);
      }
    }
  }
}
function dropDung(a, now) {
  try {
    const dim = a.dimension;
    const l = a.location;
    const x = Math.floor(l.x);
    const y = Math.floor(l.y);
    const z = Math.floor(l.z);
    if (CFG.fx) dim.spawnParticle("minecraft:basic_smoke_particle", { x: l.x, y: l.y + 0.3, z: l.z });
    if (Math.random() < POOP_BLOCK_CHANCE) {
      const here = dim.getBlock({ x, y, z });
      const below = dim.getBlock({ x, y: y - 1, z });
      if (here && here.typeId === "minecraft:air" && below && below.typeId !== "minecraft:air" && !below.isLiquid) {
        here.setType("vc:dung");
        poops.push({ dim: dim.id, x, y, z, t: now, life: rnd(POOP_LIFE_DAYS[0], POOP_LIFE_DAYS[1]) });
        while (poops.length > POOP_MAX) removeDung(poops[0], true);
        savePoops();
        return;
      }
    }
    // a puff: the water close by drops once (rivers recover as new water flows in; stations keep it until cleaned)
    const spot = findWater(a, POOP_RADIUS);
    if (!spot) return;
    dips.push({ dim: dim.id, x: l.x, z: l.z, a: POOP_PUFF_DROP, t: now });
    if (dips.length > 80) dips.shift();
    for (const S of stations) {
      if (S.dim === dim.id && S.level > 0 && Math.hypot(S.x + 0.5 - l.x, S.z + 0.5 - l.z) <= POOP_RADIUS) {
        S.q = Math.max(0, (S.q ?? 0.6) - POOP_PUFF_DROP);
        stationsDirty = true;
      }
    }
  } catch (err) {}
}
function removeDung(p, clearBlock) {
  const i = poops.indexOf(p);
  if (i >= 0) poops.splice(i, 1);
  if (!clearBlock) return;
  try {
    const b = world.getDimension(p.dim).getBlock({ x: p.x, y: p.y, z: p.z });
    if (b && b.typeId === "vc:dung") b.setType("minecraft:air");
  } catch (err) {}
}
// once a minute: dung that was broken, aged out, rained away or cleared by a farmer goes; faded stains are forgotten
function maintainPoops(now, real) {
  let changed = false;
  const raining = (() => {
    try {
      return weatherOf(world.getDimension("overworld")) !== "Clear";
    } catch (err) {
      return false;
    }
  })();
  for (const p of poops.slice()) {
    let b = null;
    try {
      b = world.getDimension(p.dim).getBlock({ x: p.x, y: p.y, z: p.z });
    } catch (err) {}
    if (!b) continue; // not loaded right now
    if (b.typeId !== "vc:dung") {
      removeDung(p, false); // a player broke it
      changed = true;
      continue;
    }
    const age = (now - p.t) / DAY;
    if (age * (raining ? POOP_RAIN_SPEED : 1) >= p.life) {
      removeDung(p, true);
      changed = true;
      continue;
    }
    for (const v of lastAll || []) {
      if (v.e.dimension.id !== p.dim || Math.hypot(v.e.location.x - p.x, v.e.location.z - p.z) > 6) continue;
      if (workTrade(v.e, real) === "farmer" && Math.random() < POOP_FARMER_CLEAR) {
        removeDung(p, true);
        dbg(who(v.st) + " cleared a pile of dung");
        changed = true;
        break;
      }
    }
  }
  for (const [k, c] of stains) if ((now - c.t) / DAY * (c.f ? STAIN_DECAY_FLOW : STAIN_DECAY_STILL) >= 1) stains.delete(k);
  if (changed) savePoops();
}
// every few seconds: a haze over stained water near a player (red, brown or murky grey)
function hazeStep(players, now, real) {
  if (!CFG.fx || Math.floor(real / 20) % 4 !== 0) return;
  const id = (k) => (k === "red" ? "vc:haze_red" : k === "brown" ? "vc:haze_brown" : "vc:haze_grey");
  for (const pl of players) {
    const pd = pl.dimension.id;
    const p = pl.location;
    try {
      for (const S of stations) {
        if (S.dim !== pd || S.level <= 0 || Math.hypot(S.x - p.x, S.z - p.z) > 30) continue;
        const k = stainKind(S.stain, undefined);
        if (k) pl.dimension.spawnParticle(id(k), { x: S.x + 0.5, y: S.y + 1.05, z: S.z + 0.5 });
      }
      for (const c of stains.values()) {
        if (c.dim !== pd || Math.hypot(c.x - p.x, c.z - p.z) > 30) continue;
        const k = stainKind(stainAt(c.dim, c.x, c.z, now), undefined);
        if (k) pl.dimension.spawnParticle(id(k), { x: c.x + rnd(-1.5, 1.5), y: c.y + 1.05, z: c.z + rnd(-1.5, 1.5) });
      }
    } catch (err) {}
  }
}
// a well whose walls were broken has been released into the world: it is no longer clean
function wallsIntact(S) {
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nb = world.getDimension(S.dim).getBlock({ x: S.x + dx, y: S.y, z: S.z + dz });
    if (!nb) return true; // not loaded: assume nothing changed
    if (nb.typeId === "minecraft:air" || nb.typeId === "minecraft:water" || nb.typeId === "minecraft:flowing_water") return false;
  }
  return true;
}
function cleanStation(S, now) {
  S.q = TABLET_Q;
  S.stain = [0, 0, 0];
  S.viral = 0;
  S.tpour = now;
  if (S.type === "well" && S.level < 1) S.level = 1;
  S.leak = false;
  stationsDirty = true;
}
function consumeHeld(player) {
  try {
    const inv = invOf(player);
    const slot = player.selectedSlotIndex;
    const it = inv.getItem(slot);
    if (!it) return;
    if (it.amount <= 1) inv.setItem(slot, undefined);
    else {
      it.amount -= 1;
      inv.setItem(slot, it);
    }
  } catch (err) {}
}
// a bucket or bottle filled by a player keeps the quality of the water it was filled from (set a moment after the fill)
function captureFill(player, itemId) {
  const tNow = system.currentTick;
  const key = player.id + "fill";
  if (tNow - (lastUse.get(key) ?? -100) < 6) return;
  lastUse.set(key, tNow);
  let spot = null;
  let S = null;
  try {
    const hb = player.getBlockFromViewDirection({ maxDistance: 6, includeLiquidBlocks: true });
    if (hb && hb.block) {
      S = stationAtBlock(hb.block);
      if (isWaterBlock(hb.block)) spot = { x: hb.block.location.x + 0.5, y: hb.block.location.y, z: hb.block.location.z + 0.5, id: hb.block.typeId };
    }
  } catch (err) {}
  if (!spot && !S) return;
  const now = nowTicks();
  let q = 0.5;
  let viral = 0;
  let stain = [0, 0, 0];
  let origin = "water";
  if (S) {
    const w = stationWater(S, now);
    if (!w) return;
    q = w.qc;
    viral = w.viral;
    stain = w.stain;
    origin = S.type === "well" ? "the well" : "the cistern";
  } else {
    const w = waterQuality(player.dimension, spot, now, tNow);
    q = w.qc;
    viral = viralLoadNear(player.dimension.id, spot, now);
    stain = w.stain;
    origin = "the river";
  }
  const slot = player.selectedSlotIndex;
  system.runTimeout(() => {
    try {
      const inv = invOf(player);
      const mark = (i, it) => {
        it.setLore(loreFor(q, viral, origin, stain));
        if (it.typeId === "minecraft:water_bucket") nameBucket(it, q, stain);
        inv.setItem(i, it);
      };
      if (itemId === "minecraft:bucket") {
        const it = inv.getItem(slot);
        if (it && it.typeId === "minecraft:water_bucket") mark(slot, it);
      } else {
        for (let i = 0; i < inv.size; i++) {
          const it = inv.getItem(i);
          if (it && it.typeId === "minecraft:potion" && it.getLore().length === 0) {
            mark(i, it);
            break;
          }
        }
      }
    } catch (err) {}
  }, 3);
}
// a player pours a carried bucket into a well or cistern: the waters mix, with the dirty water counting extra
function pourFromPlayer(player, item, block) {
  const S = stationAtBlock(block);
  if (!S || !item || item.typeId !== "minecraft:water_bucket") return;
  const tNow = system.currentTick;
  const key = player.id + "pour";
  if (tNow - (lastUse.get(key) ?? -100) < 6) return;
  lastUse.set(key, tNow);
  const load = readBottle(item);
  pour(S, load, nowTicks());
  if (S.type === "well") {
    try {
      const inv = invOf(player);
      inv.setItem(player.selectedSlotIndex, new ItemStack("minecraft:bucket", 1)); // a well does not take the bucket itself
    } catch (err) {}
  }
  bar(player, "Poured into the " + S.type + ": now " + describeStation(S, nowTicks()).replace(/^.*?water /, "water "));
}

// ---------- Water stations: wells, cisterns (carried river water), bottles from the blacksmith ----------
function loadStations() {
  try {
    const raw = world.getDynamicProperty("vc:stations");
    if (typeof raw === "string") for (const s of JSON.parse(raw)) stations.push(s);
  } catch (err) {}
}
function saveStations() {
  stationsDirty = false;
  try {
    world.setDynamicProperty("vc:stations", JSON.stringify(stations.map((s) => Object.assign({}, s, { carrier: null, riv: null }))));
  } catch (err) {}
}
function stationBlock(S) {
  try {
    return world.getDimension(S.dim).getBlock({ x: S.x, y: S.y, z: S.z });
  } catch (err) {
    return null;
  }
}
function stationAtBlock(block) {
  const p = block.location;
  const dimId = block.dimension.id;
  return stations.find((s) => s.dim === dimId && s.x === p.x && s.y === p.y && s.z === p.z);
}
// stubborn villagers keep away from things the player built recently: a new well, cistern or larder is ignored until it has been
// there a while (stub squared x STUB_ADOPT_DAYS: 0.5 takes 2 days, 1.0 takes 8). Open-minded villagers use it at once.
function unfamiliar(e, born) {
  if (born === undefined) return false;
  const st = getState(e);
  if (st.acc !== undefined && born <= st.acc) return false; // talked round: they use what was there when they agreed
  if (st.cmp && st.cmp[0] === "new" && nowTicks() < st.cmp[1]) return false; // frightened into it, for now
  if (mythEffect(st, "new+")) return false; // believes the new ones are blessed
  const stub = st.stub || 0;
  return stub > 0.05 && nowTicks() - born < stub * stub * STUB_ADOPT_DAYS * DAY * (st.edu ? 0.35 : 1); // the educated come round to new things sooner
}
function nearestStation(e, range, needWater) {
  let best = null;
  let bd = range;
  const p = e.location;
  for (const S of stations) {
    if (S.dim !== e.dimension.id) continue;
    const d = Math.hypot(S.x + 0.5 - p.x, S.z + 0.5 - p.z);
    if (d >= bd) continue;
    if (needWater && S.level <= 0) continue;
    if (unfamiliar(e, S.born)) continue;
    bd = d;
    best = S;
  }
  return best;
}
function maintainStations() {
  let changed = false;
  for (let i = stations.length - 1; i >= 0; i--) {
    const S = stations[i];
    const b = stationBlock(S);
    if (!b) continue; // not loaded right now
    const ok = S.type === "well" ? b.typeId === "minecraft:water" || b.typeId === "minecraft:flowing_water" : b.typeId.includes("cauldron");
    if (!ok) {
      stations.splice(i, 1);
      changed = true;
    } else if (S.type === "well" && !S.leak) {
      try {
        if (!wallsIntact(S)) {
          S.leak = true; // the water was released: it is no longer clean groundwater
          S.q = Math.min(S.q ?? WELL_QUALITY, LEAK_Q);
          S.tpour = nowTicks();
          changed = true;
          world.sendMessage("\u00a7e[Cold] A well at " + S.x + ", " + S.z + " was breached: its water is no longer clean.");
        }
      } catch (err) {}
    }
  }
  if (changed || stationsDirty) saveStations();
}
function runoffAt(dimId, x, z) {
  let r = 0;
  for (const m of puddles.values()) if (m.dim === dimId && Math.hypot(m.x - x, m.z - z) < 6) r += RUNOFF_PER_PUDDLE;
  return Math.min(0.4, r);
}
// what a villager gets from this station right now (null if a cistern is empty)
// groundwater seeps into a well over time (clean, 0.8 quality) and mixes with what is already there
function seep(S, now) {
  if (S.type !== "well" || S.leak) return; // a breached well no longer fills with clean groundwater
  const last = S.tseep ?? now;
  S.tseep = now;
  const days = (now - last) / DAY;
  if (days <= 0 || S.level >= WELL_MAX) return;
  const add = Math.min(WELL_MAX - S.level, WELL_SEEP_PER_DAY * days);
  const tot = S.level + add;
  S.q = ((S.q ?? WELL_QUALITY) * S.level + WELL_QUALITY * add) / tot;
  S.viral = ((S.viral || 0) * S.level) / tot;
  if (S.stain) S.stain = S.stain.map((x) => (x * S.level) / tot); // fresh groundwater dilutes a stain
  S.level = tot;
}
function stationWater(S, now) {
  seep(S, now);
  if (S.level <= 0) return null;
  const well = S.type === "well";
  const ro = runoffAt(S.dim, S.x, S.z) * (well ? 0.5 : 1); // a well is better protected from runoff
  const near = viralLoadNear(S.dim, { x: S.x, z: S.z }, now) * (well ? 0.5 : 1);
  const age = Math.max(0, now - (S.tpour || now)) / DAY;
  const stale = well && !S.leak ? 0 : STALE_PER_DAY * age; // stagnant cistern water slowly gets worse (so does a breached well)
  const taint = poopTaintAt(S.dim, S.x + 0.5, S.z + 0.5);
  const stain = S.stain || [0, 0, 0];
  const carried = (S.viral || 0) * Math.max(0, 1 - age / PUDDLE_INFECT_DAYS); // whatever came in with the river water fades
  const qc = clamp((S.q ?? 0.6) - stale - ro - taint, 0, 1);
  let q = clamp(qc - stainDrop(stain), 0, 1);
  if (S.leak) q = Math.min(q, LEAK_Q);
  return { q, qc: S.leak ? Math.min(qc, LEAK_Q) : qc, stain, taint, leak: !!S.leak, viral: Math.min(1, carried + near), biome: well ? (S.leak ? "breached well" : "well") : "cistern (carried river water)" };
}
function describeStation(S, now) {
  const w = stationWater(S, now);
  const head = (S.type === "well" ? "Well" : "Cistern") + " (level " + S.level.toFixed(1) + "/" + (S.type === "well" ? WELL_MAX : CISTERN_MAX) + ")";
  if (!w) return head + ": empty. Bottles in stock: " + S.bottles;
  return head + ": water " + w.q.toFixed(2) + " (" + qualityWord(w.q) + ")" + stainNote(w.stain, w.q) + (w.taint > 0.01 ? ", dung nearby -" + w.taint.toFixed(2) : "") + (w.leak ? ", BREACHED (walls broken)" : "") + (w.viral > 0.02 ? ", INFECTIOUS vomit traced in (" + w.viral.toFixed(2) + ")" : "") + ". Bottles in stock: " + S.bottles;
}
function placeAt(player, dim, block, face, key) {
  const tNow = system.currentTick;
  if (tNow - (lastUse.get(key) ?? -100) < 8) return null;
  lastUse.set(key, tNow);
  const f = FACE_OFF[face] || FACE_OFF.Up;
  const x = block.location.x + f[0];
  const y = block.location.y + f[1];
  const z = block.location.z + f[2];
  const air = dim.getBlock({ x, y, z });
  const below = dim.getBlock({ x, y: y - 1, z });
  if (!air || air.typeId !== "minecraft:air" || !below || below.typeId === "minecraft:air" || below.isLiquid) {
    bar(player, "Need open floor to place this");
    return null;
  }
  return { x, y, z };
}
function placeWell(player, dim, block, face) {
  if (stations.length >= STATION_MAX) return bar(player, "Too many water stations (max " + STATION_MAX + ")");
  const p = placeAt(player, dim, block, face, player.id + "vc:well_kit");
  if (!p) return;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nb = dim.getBlock({ x: p.x + dx, y: p.y, z: p.z + dz });
    if (nb && nb.typeId === "minecraft:air") nb.setType("minecraft:cobblestone"); // the well wall keeps the water in
  }
  dim.getBlock(p).setType("minecraft:water");
  stations.push({ type: "well", dim: dim.id, x: p.x, y: p.y, z: p.z, level: 6, q: WELL_QUALITY, viral: 0, bottles: 0, tpour: 0, tseep: nowTicks(), born: nowTicks() });
  saveStations();
  bar(player, "Well built (quality about " + WELL_QUALITY.toFixed(2) + ", groundwater)");
}
function placeCistern(player, dim, block, face) {
  if (stations.length >= STATION_MAX) return bar(player, "Too many water stations (max " + STATION_MAX + ")");
  const p = placeAt(player, dim, block, face, player.id + "vc:cistern_kit");
  if (!p) return;
  dim.getBlock(p).setType("minecraft:cauldron");
  stations.push({ type: "cistern", dim: dim.id, x: p.x, y: p.y, z: p.z, level: 0, q: 0.6, viral: 0, bottles: 0, tpour: 0, born: nowTicks() });
  saveStations();
  bar(player, "Cistern placed: villagers will carry river water to it");
}

// ---- buckets: the carrier fills an empty bucket at the river and empties it at the station (quality rides along in the lore)
function loreFor(q, viral, origin, stain) {
  const s = stain || [0, 0, 0];
  return ["\u00a77Water quality " + q.toFixed(2) + " (" + qualityWord(q) + ")" + stainNote(s, q), "\u00a78From " + origin, "\u00a78q:" + q.toFixed(3) + " v:" + (viral || 0).toFixed(3) + " s:" + s.map((x) => x.toFixed(2)).join(",")];
}
function waterBucketStack(q, viral, origin, stain) {
  const it = new ItemStack("minecraft:water_bucket", 1);
  try {
    it.setLore(loreFor(q, viral, origin, stain));
    nameBucket(it, q, stain);
  } catch (err) {}
  return it;
}
// a water bucket already in the pack (from an interrupted trip): its load, or null
function peekWaterBucket(inv) {
  try {
    for (let i = 0; i < inv.size; i++) {
      const it = inv.getItem(i);
      if (it && it.typeId === "minecraft:water_bucket") return readBottle(it);
    }
  } catch (err) {}
  return null;
}
function fillBucket(e, load) {
  const inv = invOf(e);
  if (!inv) return;
  removeItems(inv, "minecraft:bucket", 1);
  try {
    inv.addItem(waterBucketStack(load.q, load.viral, "the river", load.stain));
  } catch (err) {}
}
function emptyBucket(e) {
  const inv = invOf(e);
  if (!inv) return null;
  try {
    for (let i = 0; i < inv.size; i++) {
      const it = inv.getItem(i);
      if (it && it.typeId === "minecraft:water_bucket") {
        const info = readBottle(it);
        inv.setItem(i, new ItemStack("minecraft:bucket", 1));
        return info;
      }
    }
  } catch (err) {}
  return null;
}

// ---- bottles (custom item carrying the water's quality in its lore)
function bottleStack(n, q, viral, origin, stain) {
  const it = new ItemStack(bottleId(stain, q), n);
  try {
    it.setLore(loreFor(q, viral, origin, stain));
  } catch (err) {}
  return it;
}
function readBottle(it) {
  let q = 0.5;
  let viral = 0;
  let stain = [0, 0, 0];
  let origin = "unknown";
  try {
    for (const line of it.getLore()) {
      const plain = String(line).replace(/\u00a7./g, "");
      const m = /q:([0-9.]+) v:([0-9.]+)(?: s:([0-9.]+),([0-9.]+),([0-9.]+))?/.exec(plain);
      if (m) {
        q = parseFloat(m[1]);
        viral = parseFloat(m[2]);
        if (m[3] !== undefined) stain = [parseFloat(m[3]), parseFloat(m[4]), parseFloat(m[5])];
      }
      const o = /^From (.+)$/.exec(plain);
      if (o) origin = o[1];
    }
  } catch (err) {}
  return { q, viral, origin, stain };
}
// returns { q, viral, origin } of one bottle taken from the container, or null
function takeBottle(c) {
  try {
    for (let i = 0; i < c.size; i++) {
      const it = c.getItem(i);
      if (!it || !BOTTLE_IDS.includes(it.typeId)) continue;
      const info = readBottle(it);
      if (it.amount <= 1) c.setItem(i, undefined);
      else {
        it.amount -= 1;
        c.setItem(i, it);
      }
      return info;
    }
  } catch (err) {}
  return null;
}
function giveBottles(c, n, q, viral, origin, stain) {
  try {
    const rest = c.addItem(bottleStack(n, q, viral, origin, stain));
    return n - (rest ? rest.amount : 0);
  } catch (err) {
    return 0;
  }
}

// ---- drinking
function drink(v, spot, now, real) {
  const w = waterQuality(v.e.dimension, spot, now, real);
  return applyDrink(v, w, viralLoadNear(v.e.dimension.id, spot, now), now);
}
// the effects of one drink, from any source (a river, a station, a bottle)
function applyDrink(v, w, viral, now) {
  const { e, st } = v;
  if (st.germ >= 0.8 && w.q < 0.3 && !(isSymptomatic(st) && sdef(st).tasteLoss)) {
    // strong germaphobes will not drink obviously bad water
    st.thirst = Math.min(st.thirst, 0.5);
    dbg(who(st) + " refuses the bad water (quality " + w.q.toFixed(2) + ")");
    return false;
  }
  st.thirst = 0;
  st.lastQ = w.q;
  const bad = 1 - w.q;
  playSound(e, "random.drink", 0.4, 1.0);
  st.stress = clamp(st.stress + DRINK_STRESS * Math.pow(bad, 1.5), 0, 0.6); // bad water wears the immune system down
  dbg(who(st) + " drank water: quality " + w.q.toFixed(2) + " (" + qualityWord(w.q) + ", " + String(w.biome).replace("minecraft:", "") + ")");
  if (Math.random() < IRRITATION * bad * bad) {
    dbg(who(st) + " gets an upset stomach from the water");
    vomit(v, now);
  }
  if (!anyActive(st)) {
    const susc = noroSusceptibility(v, now, "norwalk");
    if (Math.random() < GI_BASE * bad * bad * susc) startNoro(v, now, "norwalk", bad, "drinking water");
    else if (viral > 0 && Math.random() < VIRAL_WATER * viral * susc) startNoro(v, now, "norwalk", 0.6, "water tainted by infectious vomit");
  }
  // poor water can carry a gut parasite (giardia) or, more rarely, hepatitis A; clean water carries neither
  if (bad > 0.05 && !anyActive(st) && st.stage === "healthy") {
    if (!exposeTo(v, now, "giardia", WATER_GIARDIA * bad * bad, "drinking poor water", 0.5, null)) exposeTo(v, now, "hepa", WATER_HEPA * bad * bad, "drinking poor water", 0.5, null);
  }
  // v0.25: cholera and typhoid from bad water, cryptosporidium even from fairly clean water, and the dusk fluke from swampy water
  if (!anyActive(st) && st.stage === "healthy") {
    const a = exposeTo(v, now, "cholera", WATER_CHOLERA * bad * bad, "drinking poor water", 0.5, null) ||
      exposeTo(v, now, "typhoid", WATER_TYPHOID * bad * bad, "drinking poor water", 0.5, null) ||
      exposeTo(v, now, "crypto", WATER_CRYPTO * (0.4 + 0.6 * bad), "drinking water (cryptosporidium survives chlorine)", 0.5, null);
    if (!a && w.q < 0.5) exposeTo(v, now, "duskfluke", WATER_FLUKE * bad * bad, "drinking swampy water", 0.5, null);
  }
  return true;
}
function drinkBottle(v, now) {
  const inv = invOf(v.e);
  if (!inv) return false;
  const b = takeBottle(inv);
  if (!b) return false;
  return applyDrink(v, { q: clamp(b.q - stainDrop(b.stain), 0, 1), biome: "bottle from " + b.origin }, b.viral, now);
}
// drink at a well or cistern; some take bottles home
function drinkAtStation(v, S, now) {
  const w = stationWater(S, now);
  if (!w) return false;
  const ok = applyDrink(v, w, w.viral, now);
  S.level = Math.max(0, S.level - 0.5);
  stationsDirty = true;
  if (ok && Math.random() < DRINK_RINSE) washTaint(v, system.currentTick, now, { x: S.x + 0.5, y: S.y, z: S.z + 0.5, id: "minecraft:water" }, true); // a splash of the hands while they are there (hands stay as they were)
  const inv = invOf(v.e);
  if (ok && inv && S.bottles > 0 && countBottles(inv) < 3 && Math.random() < TAKE_HOME_CHANCE) {
    const n = Math.min(2, S.bottles, Math.floor(S.level));
    if (n > 0) {
      const got = giveBottles(inv, n, w.qc, w.viral, S.type === "well" ? "the well" : "the cistern", w.stain);
      S.bottles -= got;
      S.level = Math.max(0, S.level - got);
      stationsDirty = true;
      if (got > 0) dbg(who(v.st) + " filled " + got + " bottle(s) to take home (quality " + w.q.toFixed(2) + ")");
    }
  }
  return ok;
}
function pour(S, load, now) {
  const mixed = mixWater(
    { vol: S.level, q: S.q ?? load.q, viral: S.viral || 0, stain: S.stain || [0, 0, 0] },
    { vol: POUR_UNITS, q: load.q, viral: load.viral || 0, stain: load.stain || [0, 0, 0] },
    MIX_DIRTY_BIAS
  );
  S.q = mixed.q;
  S.viral = mixed.viral;
  S.stain = mixed.stain;
  S.level = Math.min(S.type === "well" ? WELL_MAX : CISTERN_MAX, mixed.vol);
  S.tpour = now;
  stationsDirty = true;
}
// thirst: bottles first, then a station, and only if no station is built, straight from nearby water
// babies don't fetch water, wash at the river or walk to the larder: their family looks after them while the village has enough
function babyCare(v) {
  const st = v.st;
  const g = groupOf(v.e);
  const short = (g && g.entry.m) || [];
  if (!short.includes("food")) st.hunger = Math.max(st.hunger, 0.6);
  if (!short.includes("water")) st.thirst = Math.min(st.thirst, 0.45);
}
function thirstStep(v, now, real, dt) {
  const { e, st } = v;
  let thirstier = st.gi && st.gi.stage === "sick" ? 1.5 : 1; // fluid loss
  const sdT = st.stage === "early" || st.stage === "peak" ? sdef(st) : null;
  if (sdT && sdT.thirsty) thirstier = Math.max(thirstier, sdT.thirsty); // giardia: constant watery losses
  st.thirst = Math.min(1.5, st.thirst + (dt * 20 * CFG.speed * thirstier * (st.met || 1)) / (0.5 * DAY));
  if (v.baby) return babyCare(v); // too young to fetch water: the family sees to it
  if (st.thirst < 0.6 || st.quar || drinking.has(e.id) || errands.has(e.id)) return;
  if (isSymptomatic(st) && sdef(st).rabid) return; // fear of water
  const inv = invOf(e);
  if (inv && countBottles(inv) > 0) {
    if (Math.random() < 0.5) drinkBottle(v, now);
    return;
  }
  const S = stations.length ? nearestStation(e, STATION_RANGE, true) : null;
  if (S) {
    if ((errandCool.get(e.id) ?? 0) <= real && Math.random() < 0.5) startErrand(v, "water", null, S);
    return;
  }
  const desperate = st.thirst >= 1.1; // only then will they drink the water that waters the crops
  const near = waterNear(e, !desperate);
  if (near) {
    if (Math.random() < 0.5) drink(v, near, now, real);
    return;
  }
  if (st.thirst >= 0.75 && real - (drinkCooldown.get(e.id) ?? -1e9) > 800) {
    drinkCooldown.set(e.id, real);
    const spot = findWater(e, WATER_SEARCH, !desperate);
    if (spot) drinking.set(e.id, { spot, until: real + 300 });
  }
}

// ---- blacksmith bottles and river carriers
function nearForge(e, real) {
  const c = forgeCache.get(e.id);
  if (c && real - c.t < 1200) return c.v;
  let found = false;
  try {
    found = nearbyTouchpoints(e, 5, -1, 2).some((t) => FORGE.has(t.id));
  } catch (err) {}
  forgeCache.set(e.id, { t: real, v: found });
  return found;
}
// the closest open river or lake water to a cistern (not a well); cached for a few minutes
function riverSpot(S, real) {
  if (S.riv && real - S.riv.t < (S.riv.spot ? 3600 : 7200)) return S.riv.spot;
  let best = null;
  let bd = Infinity;
  try {
    const dim = world.getDimension(S.dim);
    for (let r = 0; r <= RIVER_SEARCH; r++) {
      if (bd <= r * r) break; // nothing farther out can be closer
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          for (let dy = -2; dy <= 2; dy++) {
            const b = dim.getBlock({ x: S.x + dx, y: S.y + dy, z: S.z + dz });
            if (!b || (b.typeId !== "minecraft:water" && b.typeId !== "minecraft:flowing_water")) continue;
            const d = dx * dx + dz * dz;
            if (d >= bd) continue;
            if (stations.some((o) => o.type === "well" && o.dim === S.dim && Math.hypot(o.x - (S.x + dx), o.z - (S.z + dz)) < 3)) continue;
            bd = d;
            best = { x: S.x + dx + 0.5, y: S.y + dy, z: S.z + dz + 0.5, id: b.typeId };
          }
        }
      }
    }
  } catch (err) {}
  S.riv = { t: real, spot: best };
  return best;
}
function stationStep(v, now, real) {
  const { e, st } = v;
  if (!stations.length || v.baby || st.old || st.quar || isSymptomatic(st) || st.gi || errands.has(e.id) || (errandCool.get(e.id) ?? 0) > real) return;
  try {
    if (e.isSleeping === true) return;
  } catch (err) {}
  const rs = rest.get(e.id);
  if (rs && rs.on) return;
  // a blacksmith at the forge makes water bottles and brings them to a water station
  if (now >= (nextBottle.get(e.id) ?? 0) && nearForge(e, real)) {
    const S = nearestStation(e, STATION_RANGE, false);
    if (S && S.bottles < BOTTLE_STOCK_MAX - BOTTLE_BATCH) {
      nextBottle.set(e.id, now + (BOTTLE_EVERY * DAY) / Math.max(0.01, CFG.speed));
      playSound(e, "random.anvil_use", 0.3, 1.5);
      startErrand(v, "bottle", null, S);
      return;
    }
  }
  // a villager nearby carries river water to a low cistern
  for (const S of stations) {
    if (S.carrier || S.dim !== e.dimension.id || S.level >= CISTERN_LOW) continue;
    if (Math.hypot(S.x - e.location.x, S.z - e.location.z) > 40 || Math.random() > 0.25) continue;
    const spot = riverSpot(S, real);
    if (!spot) continue;
    S.carrier = e.id;
    startErrand(v, "fetch", null, S, spot);
    return;
  }
}

// the dusk fluke's pull: walk toward the target for a minute, every 5 ticks like the other walks
const lures = new Map();
function moveLureTick(tNow) {
  for (const [id, w] of lures) {
    let e = null;
    try {
      e = world.getEntity(id);
    } catch (err) {}
    if (!e || e.isValid === false || tNow > w.until || Math.hypot(w.x - e.location.x, w.z - e.location.z) < 2) {
      lures.delete(id);
      stopDrive(id);
      continue;
    }
    stepToward(e, w, 0.12);
  }
}
function moveDrinkTick(tNow) {
  for (const [id, d] of drinking) {
    let e = null;
    try {
      e = world.getEntity(id);
    } catch (err) {}
    const st = cache.get(id);
    if (!e || e.isValid === false || !st || tNow > d.until) {
      drinking.delete(id);
      continue;
    }
    const dx = d.spot.x - e.location.x;
    const dz = d.spot.z - e.location.z;
    const dd = Math.hypot(dx, dz) || 1;
    if (dd < 1.6) {
      drinking.delete(id);
      stopDrive(id);
      drink({ e, st, baby: isBaby(e) }, d.spot, nowTicks(), tNow);
      continue;
    }
    stepToward(e, d.spot, 0.12);
  }
}

// ---------- Food: hunger, the village larder, farmers baking bread, eating ----------
function invOf(e) {
  try {
    const c = e.getComponent("minecraft:inventory");
    return c ? c.container : null;
  } catch (err) {
    return null;
  }
}
function countItem(c, id) {
  let n = 0;
  try {
    for (let i = 0; i < c.size; i++) {
      const it = c.getItem(i);
      if (it && it.typeId === id) n += it.amount;
    }
  } catch (err) {}
  return n;
}
function removeItems(c, id, n) {
  let left = n;
  try {
    for (let i = 0; i < c.size && left > 0; i++) {
      const it = c.getItem(i);
      if (!it || it.typeId !== id) continue;
      if (it.amount <= left) {
        left -= it.amount;
        c.setItem(i, undefined);
      } else {
        it.amount -= left;
        c.setItem(i, it);
        left = 0;
      }
    }
  } catch (err) {}
  return n - left;
}
// returns how many were actually added
function addItems(c, id, n) {
  let added = 0;
  try {
    let left = n;
    while (left > 0) {
      const k = Math.min(64, left);
      const rest = c.addItem(new ItemStack(id, k));
      const back = rest ? rest.amount : 0;
      added += k - back;
      left -= k;
      if (back > 0) break; // full
    }
  } catch (err) {}
  return added;
}
// every edible item in a container, best first
function foodIn(c) {
  const tally = new Map();
  try {
    for (let i = 0; i < c.size; i++) {
      const it = c.getItem(i);
      if (it && FOOD_VALUE[it.typeId] !== undefined) tally.set(it.typeId, (tally.get(it.typeId) || 0) + it.amount);
    }
  } catch (err) {}
  return [...tally].map(([id, n]) => ({ id, n, value: FOOD_VALUE[id] })).sort((a, b) => b.value - a.value);
}
function countFood(c) {
  return foodIn(c).reduce((a, f) => a + f.n, 0);
}

// ---- larders
function loadLarders() {
  try {
    const raw = world.getDynamicProperty("vc:larders");
    if (typeof raw === "string") for (const l of JSON.parse(raw)) larders.push(l);
  } catch (err) {}
}
function saveLarders() {
  try {
    world.setDynamicProperty("vc:larders", JSON.stringify(larders));
  } catch (err) {}
}
function larderBlock(l, which) {
  try {
    const dim = world.getDimension(l.dim);
    return which === "chest" ? dim.getBlock({ x: l.cx, y: l.cy, z: l.cz }) : dim.getBlock({ x: l.tx, y: l.ty, z: l.tz });
  } catch (err) {
    return null;
  }
}
function larderContainer(l) {
  try {
    const b = larderBlock(l, "chest");
    const c = b && b.getComponent("minecraft:inventory");
    return c ? c.container : null;
  } catch (err) {
    return null;
  }
}
function nearestLarder(e, range, needFood) {
  let best = null;
  let bd = range;
  const p = e.location;
  for (const l of larders) {
    if (l.dim !== e.dimension.id) continue;
    const d = Math.hypot(l.cx + 0.5 - p.x, l.cz + 0.5 - p.z);
    if (d >= bd) continue;
    if (unfamiliar(e, l.born)) continue;
    if (needFood) {
      const c = larderContainer(l);
      if (!c || foodIn(c).length === 0) continue;
    }
    bd = d;
    best = l;
  }
  return best;
}
// a larder disappears from the list if either block is broken
function maintainLarders() {
  let changed = false;
  for (let i = larders.length - 1; i >= 0; i--) {
    const l = larders[i];
    const cb = larderBlock(l, "chest");
    const tb = larderBlock(l, "table");
    if (!cb || !tb) continue; // not loaded right now
    if (cb.typeId !== "minecraft:chest" || tb.typeId !== "minecraft:crafting_table") {
      larders.splice(i, 1);
      changed = true;
    }
  }
  if (changed) saveLarders();
}
const FACE_OFF = { Up: [0, 1, 0], Down: [0, -1, 0], North: [0, 0, -1], South: [0, 0, 1], East: [1, 0, 0], West: [-1, 0, 0] };
function placeLarder(player, dim, block, face) {
  const key = player.id + "vc:larder_kit";
  const tNow = system.currentTick;
  if (tNow - (lastUse.get(key) ?? -100) < 8) return;
  lastUse.set(key, tNow);
  if (larders.length >= LARDER_MAX) return bar(player, "Too many larders (max " + LARDER_MAX + ")");
  const f = FACE_OFF[face] || FACE_OFF.Up;
  const cx = block.location.x + f[0];
  const cy = block.location.y + f[1];
  const cz = block.location.z + f[2];
  const isAir = (x, y, z) => {
    const b = dim.getBlock({ x, y, z });
    return b && b.typeId === "minecraft:air";
  };
  const solid = (x, y, z) => {
    const b = dim.getBlock({ x, y: y - 1, z });
    return b && b.typeId !== "minecraft:air" && !b.isLiquid;
  };
  if (!isAir(cx, cy, cz) || !solid(cx, cy, cz)) return bar(player, "Need open floor to place a larder");
  let table = null;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (isAir(cx + dx, cy, cz + dz) && solid(cx + dx, cy, cz + dz)) {
      table = { x: cx + dx, y: cy, z: cz + dz };
      break;
    }
  }
  if (!table) return bar(player, "Need room beside it for the crafting table");
  dim.getBlock({ x: cx, y: cy, z: cz }).setType("minecraft:chest");
  dim.getBlock(table).setType("minecraft:crafting_table");
  larders.push({ dim: dim.id, cx, cy, cz, tx: table.x, ty: table.y, tz: table.z, born: nowTicks() });
  saveLarders();
  bar(player, "Village larder placed (" + larders.length + " in the world)");
}
// what is in the larder the player is looking at (Clipboard)
function larderAt(block) {
  const p = block.location;
  const dimId = block.dimension.id;
  return larders.find((l) => l.dim === dimId && ((l.cx === p.x && l.cy === p.y && l.cz === p.z) || (l.tx === p.x && l.ty === p.y && l.tz === p.z)));
}

// ---- eating
function foodRouteWeight(sid) {
  return NORO[sid] ? (sid === "sydney" ? 1 : 0) : STRAINS[sid] ? STRAINS[sid].route.food : 0;
}
// raw meat: a villager cooks it themselves when a furnace, smoker or campfire is close, otherwise eats it raw and risks food poisoning (and a tapeworm from pork, beef and mutton)
const cookCache = new Map();
function cookSpotNear(dim, x, y, z, now) {
  const key = dim.id + ":" + Math.round(x / 4) + "," + Math.round(y / 4) + "," + Math.round(z / 4);
  const c = cookCache.get(key);
  if (c && now - c.t < 2400) return c.v;
  let found = false;
  try {
    const bx = Math.floor(x);
    const by = Math.floor(y);
    const bz = Math.floor(z);
    outer: for (let dx = -COOK_RANGE; dx <= COOK_RANGE; dx++) for (let dz = -COOK_RANGE; dz <= COOK_RANGE; dz++) for (let dy = -2; dy <= 2; dy++) {
      const b = dim.getBlock({ x: bx + dx, y: by + dy, z: bz + dz });
      if (b && COOK_BLOCKS.has(b.typeId)) {
        found = true;
        break outer;
      }
    }
  } catch (err) {}
  if (cookCache.size > 300) cookCache.clear();
  cookCache.set(key, { t: now, v: found });
  return found;
}
// decide how a meal is eaten: returns { id, value, raw }
function prepareMeal(v, f, x, y, z, now) {
  if (!RAW_MEATS.has(f.id)) return { id: f.id, value: f.value, raw: false };
  const cooked = RAW_COOKED[f.id];
  if (cooked && cookSpotNear(v.e.dimension, x, y, z, now)) {
    dbg(who(v.st) + " cooked the " + f.id.replace("minecraft:", "") + " first");
    return { id: cooked, value: FOOD_VALUE[cooked] !== undefined ? FOOD_VALUE[cooked] : 0.45, raw: false };
  }
  return { id: f.id, value: f.value, raw: true };
}
function rawRisk(v, id, now) {
  dbg(who(v.st) + " ate raw " + id.replace("minecraft:", ""));
  exposeTo(v, now, "foodpoison", RAW_FOODPOISON, "raw meat", 0.6, null);
  if (TAPEWORM_MEATS.has(id)) exposeTo(v, now, "tapeworm", RAW_TAPEWORM, "raw meat", 0.6, null);
}
function eatItem(v, id, value, now) {
  const { e, st, baby } = v;
  st.hunger = Math.min(1, st.hunger + value * Math.max(0.3, st.appetite)); // a sick villager gets less out of a meal
  noteMeal(st, id, now);
  try {
    e.addEffect("slowness", 40, { amplifier: 250, showParticles: false }); // stops what they are doing for a couple of seconds
  } catch (err) {}
  playSound(e, "random.eat", 0.7, 1.0);
  system.runTimeout(() => playSound(e, "random.eat", 0.7, 0.9), 12);
  fxBurst(e, baby, "minecraft:villager_happy", 2);
  dbg(who(st) + " ate " + id.replace("minecraft:", "") + " (hunger " + st.hunger.toFixed(2) + ")");
  const hl = handsLevel(st, now);
  if (hl > 0.12 && normPath(st.hands && st.hands[2]) === "cave") exposeTo(v, now, "cave", CAVE_HANDS_INFECT * hl, "eating with unwashed hands (cave critter blood)", 0.6, null);
}
// food from home: eat the best thing they are carrying (food taken from a contaminated larder can carry the germ too)
function eatFromInventory(v, now) {
  const { e, st } = v;
  const inv = invOf(e);
  if (!inv) return false;
  let ate = 0;
  for (let k = 0; k < 2 && st.hunger < SATED_AT; k++) {
    const f = foodIn(inv)[0];
    if (!f) break;
    const tm = f.id === "vc:tainted_meat" ? meatStrain(inv) : null;
    const meal = prepareMeal(v, f, e.location.x, e.location.y, e.location.z, now);
    removeItems(inv, f.id, 1);
    eatItem(v, meal.id, meal.value, now);
    if (meal.raw) rawRisk(v, f.id, now);
    if (st.caveCarry && !CAVE_SAFE_FOOD.has(meal.id)) exposeTo(v, now, "cave", CAVE_FOOD_INFECT, "raw food from a tainted farm", 0.6, null);
    if (tm) exposeTo(v, now, tm, TAINT_INFECT, "eating infected meat", 0.8, null);
    if (st.homeAge) oldFoodRisk(v, meal.id, st.homeAge[0] + (now - st.homeAge[1]) / DAY, now);
    ate++;
    const t = st.foodTaint;
    if (t) {
      const L = t[0] * Math.max(0, 1 - (now - t[2]) / (0.3 * DAY));
      const w = foodRouteWeight(t[1]);
      if (L > 0.03 && w > 0) exposeTo(v, now, t[1], FOOD_INFECT * L * w, "contaminated food", 0.45, null);
    }
  }
  return ate > 0;
}
// touching a surface (hands in, hands out), used by larder visits
function touchSurface(v, dimId, x, y, z, kind, now) {
  const st = v.st;
  const tf = facing(v.e.dimension, x, y, z, v.e.location, system.currentTick);
  const rec = surfaces.get(faceKey(dimId, x, y, z, tf));
  const L = rec ? surfLevel(rec, now) : 0;
  let h = handsLevel(st, now);
  let hp = normPath(st.hands && st.hands[2]);
  if (isSymptomatic(st)) {
    const cd = sdef(st);
    const f = (cd.handFloor || 0.35) * contagOf(st) * (SEVERITY[st.sev] || SEVERITY.moderate).contag;
    if (f > h) {
      h = f;
      hp = cd.id;
    }
  } else if (st.gi && st.gi.stage === "sick" && st.gi.strain === "sydney") {
    const f = 0.4 * (NORO_SEV_CONTAG[st.gi.sev] || 1);
    if (f > h) {
      h = f;
      hp = "sydney";
    }
  }
  if (h > 0.03) addSurface(dimId, x, y, z, kind, 0.5 * h * (isSymptomatic(st) ? sdef(st).route.surface : 1), now, hp, tf);
  if (L > 0.02 && L * 0.8 > h) {
    h = L * 0.8;
    hp = normPath(rec[7]);
  }
  if (h > handsLevel(st, now) + 0.001) setHands(st, h, now, hp);
}
// eating at the larder: shared food can infect, sick villagers contaminate it, and some take food home
// old stored food can carry listeria, botulism (not bread) or ergot (bread only)
function oldFoodRisk(v, mealId, age, now) {
  if (age >= LISTERIA_DAYS) exposeTo(v, now, "listeria", LISTERIA_OLD * Math.min(2, age / LISTERIA_DAYS), "old food", 0.5, null);
  if (age >= BOTULISM_DAYS && mealId !== "minecraft:bread") exposeTo(v, now, "botulism", BOTULISM_OLD * Math.min(2, age / BOTULISM_DAYS), "badly kept stored food", 0.6, null);
  if (age >= ERGOT_DAYS && mealId === "minecraft:bread") exposeTo(v, now, "ergotism", ERGOT_OLD * Math.min(2, age / ERGOT_DAYS), "mouldy bread", 0.5, null);
}
// how long food in a larder has sat without being restocked (not saved: after a reload the stock counts as fresh)
const larderDep = new Map();
function larderAge(L, now) {
  const k = L.dim + ":" + L.cx + "," + L.cy + "," + L.cz;
  if (!larderDep.has(k)) larderDep.set(k, now);
  return (now - larderDep.get(k)) / DAY;
}
function eatAtLarder(v, L, now) {
  const { e, st } = v;
  const ch = larderContainer(L);
  if (!ch) return false;
  const rec = surfBest(L.dim, L.cx, L.cy, L.cz, now);
  let taint = null;
  if (rec) {
    const lvl = surfLevel(rec, now);
    const sid = normPath(rec[7]);
    const w = foodRouteWeight(sid);
    if (lvl > 0.03 && w > 0) {
      exposeTo(v, now, sid, FOOD_INFECT * lvl * w, "contaminated food", 0.45, null);
      taint = [lvl * 0.7, sid, now];
    }
  }
  let ate = 0;
  const rawHere = foodIn(ch).some((x) => RAW_MEATS.has(x.id));
  for (let k = 0; k < 2 && st.hunger < SATED_AT; k++) {
    const f = foodIn(ch)[0];
    if (!f) break;
    const tm = f.id === "vc:tainted_meat" ? meatStrain(ch) : null;
    const meal = prepareMeal(v, f, L.cx, L.cy, L.cz, now);
    removeItems(ch, f.id, 1);
    eatItem(v, meal.id, meal.value, now);
    if (meal.raw) rawRisk(v, f.id, now);
    else if (rawHere && !RAW_MEATS.has(f.id)) exposeTo(v, now, "staph", STAPH_CROSS, "food kept next to raw meat", 0.6, null);
    if (caveLarders.has(L.dim + ":" + L.cx + "," + L.cy + "," + L.cz) && !CAVE_SAFE_FOOD.has(meal.id)) exposeTo(v, now, "cave", CAVE_FOOD_INFECT, "food from a tainted larder", 0.6, null);
    if (tm) exposeTo(v, now, tm, TAINT_INFECT, "eating infected meat", 0.8, null);
    oldFoodRisk(v, meal.id, larderAge(L, now), now);
    ate++;
  }
  const lf = facing(e.dimension, L.cx, L.cy, L.cz, e.location, system.currentTick);
  if (st.carrier) addSurface(L.dim, L.cx, L.cy, L.cz, "hard", 0.3, now, st.carrier, lf); // a silent carrier dirties what everyone eats
  // some take food home to eat later
  const inv = invOf(e);
  if (inv && Math.random() < TAKE_HOME_CHANCE && countFood(inv) < 4) {
    const f = foodIn(ch)[0];
    if (f && f.n >= 4) {
      const took = Math.min(3, f.n - 2);
      removeItems(ch, f.id, took);
      const got = addItems(inv, f.id, took);
      if (got < took) addItems(ch, f.id, took - got); // inventory full: put the rest back
      if (got > 0) {
        if (taint) st.foodTaint = taint;
        st.homeAge = [larderAge(L, now), now]; // how old that food already was, and when it was taken
        dbg(who(st) + " took " + got + " " + f.id.replace("minecraft:", "") + " home");
      }
    }
  }
  // sick villagers handle the shared food and leave it contaminated (shared cups, serving spoons)
  const fr = isSymptomatic(st) ? sdef(st).route.food : st.gi && st.gi.stage === "sick" && st.gi.strain === "sydney" ? 1 : 0;
  if (fr > 0) addSurface(L.dim, L.cx, L.cy, L.cz, "hard", 0.3 * fr, now, isSymptomatic(st) ? sdef(st).id : "sydney", lf);
  touchSurface(v, L.dim, L.cx, L.cy, L.cz, "hard", now);
  return ate > 0;
}

// ---- farmers: crops in the inventory go to the larder, bread gets baked there
function doCraft(v, L, now) {
  const { e, st } = v;
  const inv = invOf(e);
  if (!inv) return 0;
  const wheat = countItem(inv, "minecraft:wheat");
  const loaves = Math.floor(wheat / CRAFT_MIN_WHEAT);
  if (loaves <= 0) return 0;
  removeItems(inv, "minecraft:wheat", loaves * CRAFT_MIN_WHEAT);
  const got = addItems(inv, "minecraft:bread", loaves);
  playSound(e, "random.pop", 0.7, 1.3);
  fxBurst(e, v.baby, "minecraft:villager_happy", 3);
  dbg(who(st) + " baked " + got + " bread at the larder");
  return got;
}
function doDeposit(v, L, now) {
  const { e, st } = v;
  const inv = invOf(e);
  const ch = larderContainer(L);
  if (!inv || !ch) return 0;
  if (st.caveCarry && foodIn(inv).some((f) => !CAVE_SAFE_FOOD.has(f.id))) markLarderCave(L, now); // tainted produce goes into the shared larder
  let total = 0;
  const before = foodIn(ch).reduce((n, f) => n + f.n, 0);
  for (const f of foodIn(inv)) {
    const keep = f.id === "minecraft:bread" ? KEEP_BREAD : 0;
    const give = f.n - keep;
    if (give <= 0) continue;
    removeItems(inv, f.id, give);
    const put = addItems(ch, f.id, give);
    if (put < give) addItems(inv, f.id, give - put); // chest full: keep the rest
    total += put;
  }
  touchSurface(v, L.dim, L.cx, L.cy, L.cz, "hard", now);
  if (total > 0) {
    larderAge(L, now); // make sure the stock has a start time
    const dk = L.dim + ":" + L.cx + "," + L.cy + "," + L.cz;
    const od = larderDep.get(dk);
    larderDep.set(dk, od + (now - od) * (total / (before + total))); // new food makes the average age younger, but old stock stays old
    playSound(e, "random.pop", 0.6, 0.9);
    dbg(who(st) + " stocked the larder with " + total + " food");
  }
  return total;
}
function startErrand(v, kind, L, S, spot) {
  if (inDanger(v.e.id)) return;
  let phase = kind === "craft" ? "table" : kind === "eat" ? "chest" : kind === "fetch" ? "river" : "station";
  let load = null;
  if (kind === "fetch") {
    const inv = invOf(v.e);
    if (inv) {
      load = peekWaterBucket(inv); // already carrying a full bucket: go straight to the station
      if (load) phase = "station";
      else if (countItem(inv, "minecraft:bucket") === 0) addItems(inv, "minecraft:bucket", 1); // fetches a bucket for the trip
    }
  }
  const goal = phase === "river" ? spot : phase === "table" ? { x: L.tx, z: L.tz } : phase === "chest" ? { x: L.cx, z: L.cz } : S;
  let far = 0;
  try {
    far = goal ? Math.hypot(goal.x - v.e.location.x, goal.z - v.e.location.z) : 0;
  } catch (err) {}
  errands.set(v.e.id, { kind, L, S, spot, phase, load, until: system.currentTick + ERRAND_TICKS + Math.round((far * 1.6) / WALK_SPEED) }); // time to walk there, with room for detours
  const msg = { craft: " takes the harvest to the larder", eat: " heads to the larder to eat", water: " goes to the " + (S && S.type) + " for a drink", bottle: " brings new bottles to the " + (S && S.type), fetch: " goes to the river to fetch water for the cistern" };
  dbg(who(v.st) + msg[kind]);
}
// an errand ends: free up anything it was holding
function dropErrand(id) {
  const er = errands.get(id);
  if (er && er.kind === "fetch" && er.S) er.S.carrier = null;
  errands.delete(id);
}
// per-scan decisions: farming errands and hunger
function foodStep(v, now, real) {
  const { e, st } = v;
  const inv = invOf(e);
  if (!inv) return;
  st.carry = countFood(inv);
  st.carryW = countBottles(inv);
  if (v.baby) return babyCare(v); // too young for errands: fed at home
  if (st.quar || errands.has(e.id) || (errandCool.get(e.id) ?? 0) > real) return;
  try {
    if (e.isSleeping === true) return;
  } catch (err) {}
  const rs = rest.get(e.id);
  if (rs && rs.on) return; // on a sick day

  // a farmer with a harvest: bake bread and stock the larder
  const wheat = countItem(inv, "minecraft:wheat");
  const raw = countItem(inv, "minecraft:carrot") + countItem(inv, "minecraft:potato") + countItem(inv, "minecraft:beetroot");
  if (wheat >= CRAFT_MIN_WHEAT || raw >= 3 || countItem(inv, "minecraft:bread") > KEEP_BREAD) {
    const L = nearestLarder(e, LARDER_RANGE, false);
    if (L) {
      startErrand(v, "craft", L);
      return;
    }
  }
  // hungry: finish what they were doing, then eat
  if (st.hunger > HUNGRY_AT) {
    hungerAt.delete(e.id);
    return;
  }
  const at = hungerAt.get(e.id);
  if (at === undefined) {
    hungerAt.set(e.id, real + Math.floor(rnd(100, 600))); // 5 to 30 s to wrap up
    return;
  }
  if (real < at) return;
  hungerAt.delete(e.id);
  if (Math.random() > clamp(st.appetite + 0.2, 0, 1)) {
    errandCool.set(e.id, real + 1200); // too unwell to feel like eating, try again later
    return;
  }
  if (eatFromInventory(v, now)) return;
  const L = nearestLarder(e, LARDER_RANGE, true);
  if (L) startErrand(v, "eat", L);
}
// walk toward a target along a planned path (doors, steps), falling back to a straight line if no path is found
function stepToward(e, target, push) {
  let w = walkers.get(e.id);
  if (!w) {
    w = {};
    walkers.set(e.id, w);
  }
  if (!w.seenAt || system.currentTick - w.seenAt > 40) {
    w.seenAt = system.currentTick;
    w.unseen = !watched(e, 24);
  }
  return walk(e, target, push, w);
}
function pruneWalkers() {
  for (const id of walkers.keys()) if (!lures.has(id) && !errands.has(id) && !drinking.has(id) && !washing.has(id) && !cleaning.has(id)) walkers.delete(id);
}
// every 5 ticks: walk errands along (pathfinding), act on arrival, and move villagers nobody is watching if they get stuck
function moveErrandTick(tNow) {
  for (const [id, er] of errands) {
    let e = null;
    try {
      e = world.getEntity(id);
    } catch (err) {}
    const st = cache.get(id);
    if (!e || e.isValid === false || !st || st.quar) {
      dropErrand(id);
      continue;
    }
    if (fleeing.has(id)) continue; // running away comes first
    let target;
    if (er.phase === "table") target = { x: er.L.tx + 0.5, y: er.L.ty, z: er.L.tz + 0.5 };
    else if (er.phase === "chest") target = { x: er.L.cx + 0.5, y: er.L.cy, z: er.L.cz + 0.5 };
    else if (er.phase === "river") target = { x: er.spot.x, y: er.spot.y, z: er.spot.z };
    else target = { x: er.S.x + 0.5, y: er.S.y, z: er.S.z + 0.5 };
    const dx = target.x - e.location.x;
    const dz = target.z - e.location.z;
    const d = Math.hypot(dx, dz) || 1;
    const dy = Math.abs(target.y - e.location.y);
    const v = { e, st, baby: isBaby(e) };
    const now = nowTicks();
    let arrived = d < 2.2 && dy <= 2.5;
    if (!arrived && tNow > er.until) {
      if (!watched(e, 24)) {
        try {
          e.teleport({ x: target.x - (dx / d) * 1.2, y: target.y, z: target.z - (dz / d) * 1.2 });
          arrived = true;
        } catch (err) {}
      } else {
        dropErrand(id);
        errandCool.set(id, tNow + 1200); // could not get there on foot
        dbg(who(st) + " gave up reaching their destination");
        continue;
      }
    }
    if (!arrived) {
      stepToward(e, target, 0.12);
      continue;
    }
    stopDrive(id);
    if (er.kind === "craft" && er.phase === "table") {
      doCraft(v, er.L, now);
      er.phase = "chest";
      er.until = tNow + ERRAND_TICKS;
    } else if (er.kind === "craft") {
      doDeposit(v, er.L, now);
      errands.delete(id);
      errandCool.set(id, tNow + 600);
    } else if (er.kind === "eat") {
      eatAtLarder(v, er.L, now);
      errands.delete(id);
      errandCool.set(id, tNow + 600);
    } else if (er.kind === "water") {
      drinkAtStation(v, er.S, now);
      errands.delete(id);
      errandCool.set(id, tNow + 600);
    } else if (er.kind === "bottle") {
      er.S.bottles = Math.min(BOTTLE_STOCK_MAX, er.S.bottles + BOTTLE_BATCH);
      stationsDirty = true;
      playSound(e, "random.pop", 0.5, 1.2);
      dbg(who(st) + " stocked " + BOTTLE_BATCH + " bottles at the " + er.S.type + " (" + er.S.bottles + " now)");
      errands.delete(id);
      errandCool.set(id, tNow + 600);
    } else if (er.kind === "fetch" && er.phase === "river") {
      const w = waterQuality(e.dimension, er.spot, now, tNow);
      er.load = { q: w.qc, viral: viralLoadNear(e.dimension.id, er.spot, now), stain: w.stain };
      fillBucket(e, er.load);
      er.phase = "station";
      er.until = tNow + ERRAND_TICKS;
      playSound(e, "random.splash", 0.5, 1.0);
      dbg(who(st) + " collected river water (quality " + w.q.toFixed(2) + (er.load.viral > 0.02 ? ", infectious vomit nearby" : "") + ")");
    } else if (er.kind === "fetch") {
      const carried = emptyBucket(e) || er.load;
      if (carried) pour(er.S, carried, now);
      er.S.carrier = null;
      dbg(who(st) + " filled the cistern (now " + er.S.level.toFixed(1) + ", quality " + er.S.q.toFixed(2) + ")");
      errands.delete(id);
      errandCool.set(id, tNow + 600);
    }
  }
}

// ---------- Sick behaviour: not wanting to work, acting slow and strange, waking neighbours ----------
function stumble(e) {
  const a = Math.random() * Math.PI * 2;
  try {
    e.applyImpulse({ x: Math.cos(a) * 0.22, y: 0, z: Math.sin(a) * 0.22 });
  } catch (err) {}
  playSound(e, "mob.villager.idle", 0.4, 0.6);
}
// sick villagers stop what they are doing for stretches instead of working, and sometimes stumble
function sickQuirks(v, now, real, restF) {
  const { e, st } = v;
  const gis = st.gi && st.gi.stage === "sick";
  if (!isSymptomatic(st) && !gis) {
    breaks.delete(e.id);
    return;
  }
  if (restF > 0 || errands.has(e.id)) return; // already in bed or resting
  const tod = timeOfDay(now);
  if (tod < 1000 || tod >= 12000) return; // work hours only
  const until = breaks.get(e.id);
  if (until && real < until) {
    try {
      e.addEffect("slowness", 40, { amplifier: 250, showParticles: false }); // sitting this one out
    } catch (err) {}
    return;
  }
  const sev = gis ? st.gi.sev : st.sev;
  const stageW = gis || st.stage === "peak" ? 1 : st.stage === "early" ? 0.4 : 0.3;
  if (Math.random() < (BREAK_CHANCE[sev] ?? 0.01) * stageW) {
    breaks.set(e.id, real + Math.floor(rnd(200, 600)));
    dbg(who(st) + " is too unwell to work and takes a rest");
    return;
  }
  if ((gis || st.stage === "peak") && Math.random() < (STUMBLE_CHANCE[sev] ?? 0.008) * (isSymptomatic(st) ? sdef(st).erratic || 1 : 1)) stumble(e);
}
// a night cough can really wake a sleeper (a nudge out of bed; the villager grumbles)
function wakeUp(e) {
  try {
    e.teleport({ x: e.location.x, y: e.location.y + 0.1, z: e.location.z });
  } catch (err) {}
  try {
    e.triggerEvent("minecraft:wake_up");
  } catch (err) {}
  playSound(e, "mob.villager.no", 0.4, 0.7);
}

// ---------- Deadly strains: death, fear, bleeding, infected animals and tainted meat ----------
const bleedNext = new Map(); // villager id -> tick of the next bleeding event
const animals = new Map(); // infected animal id -> { type, sid, x, y, z, dim, t }
function dieOf(v, now) {
  const { e, st } = v;
  const d = sdef(st);
  world.sendMessage("\u00a7c[Cold] " + who(st) + " died of " + d.short + ".");
  witnessDeath(v, now);
  if (d.bleeds) placePuddle(e, now, "hemfever"); // the body leaves infectious blood behind
  try {
    e.kill();
  } catch (err) {}
  st.fate = null;
  errands.delete(e.id);
}
// everyone close by saw it: they flee, and they will remember who it was
function witnessDeath(S, now) {
  for (const L of lastAll) {
    if (L.e.id === S.e.id || L.st.seeker) continue;
    try {
      if (L.e.dimension.id !== S.e.dimension.id || dist(L.e.location, S.e.location) > 12) continue;
      remember(L, S, now);
      startFlee(L, S, L.st.extreme ? "panic" : "flee", Math.max(0.6, effAvoid(L.st)), L.st.extreme);
    } catch (err) {}
  }
}
// everyone fears someone sick with a deadly strain: they keep their distance, and the very careful lock themselves away
function fearStep(all, now) {
  for (const S of all) {
    const fd = sdef(S.st);
    if (!((fd.deadly && !fd.noFear) || fd.fear) || !isSymptomatic(S.st)) continue;
    for (const L of all) {
      if (L.e.id === S.e.id || L.st.seeker || L.st.quar || isSymptomatic(L.st) || L.st.gi) continue;
      try {
        if (L.e.dimension.id !== S.e.dimension.id) continue;
        const d = dist(L.e.location, S.e.location);
        if (d > FEAR_RADIUS) continue;
        remember(L, S, now);
        startFlee(L, S, L.st.extreme ? "panic" : d < 3 ? "flee" : "retreat", Math.max(0.6, effAvoid(L.st)));
        if ((L.st.extreme || L.st.germ >= 0.9) && Math.random() < 0.05) {
          L.st.quar = now + (rnd(QUARANTINE_DAYS[0], QUARANTINE_DAYS[1]) * DAY) / Math.max(0.01, CFG.speed);
          dbg(who(L.st) + " locks themselves away from the deadly illness");
        }
      } catch (err) {}
    }
  }
}
// hemorrhagic fever: bleeding at the peak leaves infectious red puddles
function bleedStep(v, now, real) {
  const { e, st, baby } = v;
  if (real < (bleedNext.get(e.id) ?? 0)) return;
  bleedNext.set(e.id, real + Math.floor(rnd(BLEED_EVERY[0], BLEED_EVERY[1]) * 20) / Math.max(1, CFG.speed));
  placePuddle(e, now, "hemfever");
  fxBurst(e, baby, "minecraft:villager_angry", 3);
  dbg(who(st) + " is bleeding");
}

// ---- infected animals (a rare pig or horse carries a deadly strain; their meat is tainted)
// which strain a sick animal of this type carries (cats carry either ringworm or cat scratch fever)
function pickAnimalStrain(type) {
  const list = MOB_STRAINS[type];
  if (list) {
    let r = Math.random();
    for (const [sid, w] of list) {
      if (r < w) return sid;
      r -= w;
    }
    return list[0][0];
  }
  return ANIMALS[type];
}
// chance a newly spawned animal carries its strain
function animalChance(sid, type) {
  const d = STRAINS[sid];
  if (type === "minecraft:cat") return -1; // decided by the caller (village or wild cat)
  return d.animalP ?? (d.mild ? ANIMAL_INFECT_MILD : ANIMAL_INFECT_CHANCE);
}
// a cat counts as a village cat when a registered village or a villager is close
function nearVillage(ent) {
  try {
    const l = ent.location;
    const d = ent.dimension.id;
    if (vil.v.some((c) => c.d === d && Math.hypot(c.x - l.x, c.z - l.z) <= CAT_VILLAGE_DIST)) return true;
    return ent.dimension.getEntities({ type: "minecraft:villager_v2", location: l, maxDistance: CAT_VILLAGE_DIST }).length > 0;
  } catch (err) {
    return false;
  }
}
// bees: pollinated = carrying nectar, shown by the pollen trail. If the game exposes it as a property we use that; otherwise a bee counts as pollinated for 90 s after it was last at a flower.
const pollen = new Map();
const FLOWER_RE = /flower|poppy|dandelion|tulip|orchid|allium|bluet|daisy|cornflower|lilac|peony|rose_bush|sunflower|lily_of_the_valley|torchflower|pitcher/;
function beePollinated(a, real) {
  try {
    const p = a.getProperty ? a.getProperty("minecraft:has_nectar") : undefined;
    if (typeof p === "boolean") return p;
  } catch (err) {}
  const until = pollen.get(a.id);
  if (until && real < until) return true;
  try {
    const l = a.location;
    const x = Math.floor(l.x);
    const y = Math.floor(l.y);
    const z = Math.floor(l.z);
    for (const dy of [0, -1]) {
      const b = a.dimension.getBlock({ x, y: y + dy, z });
      if (b && FLOWER_RE.test(b.typeId)) {
        if (pollen.size > 500) pollen.clear();
        pollen.set(a.id, real + 1800);
        return true;
      }
    }
  } catch (err) {}
  return false;
}
function infectAnimal(a, sid) {
  if (RETIRED.has(sid)) return;
  try {
    a.addTag("vc_inf");
    a.addTag("vc_s_" + sid);
  } catch (err) {}
}
function animalStrain(a) {
  try {
    for (const t of a.getTags()) if (t.startsWith("vc_s_")) return t.slice(5);
  } catch (err) {}
  return null;
}
function animalInView(player) {
  try {
    for (const h of player.getEntitiesFromViewDirection({ maxDistance: 12 })) if (ANIMALS[h.entity.typeId]) return h.entity;
  } catch (err) {}
  return null;
}
function taintedStack(n, sid) {
  const it = new ItemStack("vc:tainted_meat", n);
  try {
    it.setLore(["\u00a77Tainted meat", "\u00a78Cook it to make it safe", "\u00a78s:" + sid]);
  } catch (err) {}
  return it;
}
function meatStrain(c) {
  try {
    for (let i = 0; i < c.size; i++) {
      const it = c.getItem(i);
      if (!it || it.typeId !== "vc:tainted_meat") continue;
      for (const line of it.getLore()) {
        const mm = /s:(\w+)/.exec(String(line).replace(/\u00a7./g, ""));
        if (mm) return mm[1];
      }
    }
  } catch (err) {}
  return "sars";
}
// when an infected animal dies, its raw meat drops are replaced with tainted meat (a horse leaves some too)
function convertDrops(rec) {
  if (STRAINS[rec.sid] && STRAINS[rec.sid].mild) return; // cattle pox and ringworm do not taint meat
  let dim;
  try {
    dim = world.getDimension(rec.dim);
  } catch (err) {
    return;
  }
  let n = 0;
  try {
    for (const it of dim.getEntities({ type: "minecraft:item", location: { x: rec.x, y: rec.y, z: rec.z }, maxDistance: 4 })) {
      const c = it.getComponent("minecraft:item");
      const stack = c && c.itemStack;
      if (stack && RAW_MEATS.has(stack.typeId)) {
        n += stack.amount;
        it.remove();
      }
    }
  } catch (err) {}
  if (rec.type === "minecraft:horse") n = 1 + Math.floor(Math.random() * 3);
  if (n > 0) {
    try {
      dim.spawnItem(taintedStack(n, rec.sid), { x: rec.x, y: rec.y + 0.3, z: rec.z });
      world.sendMessage("\u00a7e[Cold] The meat from the infected " + rec.type.replace("minecraft:", "") + " is tainted. Cook it, or keep it away from villagers.");
    } catch (err) {}
  }
}
function onAnimalDeath(id) {
  const rec = animals.get(id);
  if (!rec) return;
  animals.delete(id);
  system.runTimeout(() => convertDrops(rec), 6);
}
try {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    try {
      const a = ev.entity;
      if (CFG.animals !== false && ANIMALS[a.typeId]) {
        const sid = pickAnimalStrain(a.typeId);
        let p = animalChance(sid, a.typeId);
        if (p < 0) p = nearVillage(a) ? ANIMAL_INFECT_MILD : CAT_WILD_INFECT; // wild cats are sick more often than village cats
        if (Math.random() < p) infectAnimal(a, sid);
      }
    } catch (err) {}
  });
} catch (e) {
  console.warn("[Cold] entitySpawn unavailable: " + e);
}
try {
  world.afterEvents.entityDie.subscribe((ev) => {
    try {
      onAnimalDeath(ev.deadEntity.id);
    } catch (err) {}
    try {
      const d = ev.deadEntity;
      if (d && isVillagerType(d.typeId)) {
        const st = cache.get(d.id);
        if (st) goneNow(d, st, "d");
      }
    } catch (err) {}
  });
} catch (e) {
  console.warn("[Cold] entityDie unavailable: " + e);
}
// once a second: track infected animals near players, let them spill over to close villagers, notice ones that vanished
// wild cats: while few cats are around, one now and then appears near the player, away from the village, like any wandering mob
function wildCatStep(players, real) {
  if (real % 600 >= 20) return;
  for (const pl of players) {
    try {
      const dim = pl.dimension;
      if (dim.id !== "minecraft:overworld") continue;
      if (dim.getEntities({ type: "minecraft:cat", location: pl.location, maxDistance: SIM_RADIUS }).length >= CAT_WILD_CAP || Math.random() >= CAT_WILD_CHANCE) continue;
      const a = Math.random() * Math.PI * 2;
      const r = 24 + Math.random() * 20;
      const x = Math.floor(pl.location.x + Math.cos(a) * r);
      const z = Math.floor(pl.location.z + Math.sin(a) * r);
      const top = dim.getTopmostBlock({ x, z });
      if (!top || top.isLiquid || top.isAir) continue;
      const cat = dim.spawnEntity("minecraft:cat", { x: x + 0.5, y: top.y + 1, z: z + 0.5 });
      if (cat) cat.addTag("vc_wildcat");
    } catch (err) {}
  }
}
function animalStep(players, all, now, real) {
  const seen = new Set();
  wildCatStep(players, real);
  if (CFG.animals !== false && real % 200 < 20) {
    // a healthy cow or cat near a player may fall sick
    for (const pl of players) {
      for (const type of Object.keys(MOB_STRAINS)) {
        try {
          for (const a of pl.dimension.getEntities({ type, location: pl.location, maxDistance: SIM_RADIUS })) {
            if (a.hasTag("vc_inf")) continue;
            const sid = pickAnimalStrain(type);
            if (Math.random() < (STRAINS[sid].mild ? ANIMAL_SEED_MILD : ANIMAL_SEED_MILD * 0.1)) infectAnimal(a, sid); // the deadly ones are seeded ten times less often
          }
        } catch (err) {}
      }
    }
  }
  for (const pl of players) {
    let list = [];
    try {
      list = pl.dimension.getEntities({ tags: ["vc_inf"], location: pl.location, maxDistance: SIM_RADIUS });
    } catch (err) {}
    for (const a of list) {
      try {
        if (seen.has(a.id)) continue;
        seen.add(a.id);
        const sid = animalStrain(a);
        if (!sid) continue;
        const l = a.location;
        animals.set(a.id, { type: a.typeId, sid, x: l.x, y: l.y, z: l.z, dim: a.dimension.id, t: real });
        if (CFG.fx && Math.random() < 0.25) a.dimension.spawnParticle("minecraft:villager_angry", { x: l.x, y: l.y + 1, z: l.z });
        const sd = STRAINS[sid];
        for (const v of all) {
          if (v.e.dimension.id !== a.dimension.id) continue;
          if (dist(v.e.location, l) > 2.5) continue;
          exposeTo(v, now, sid, (sd && sd.pollen && beePollinated(a, real) ? sd.pollen : 1) * (STRAINS[sid] && STRAINS[sid].spill !== undefined ? STRAINS[sid].spill : STRAINS[sid] && STRAINS[sid].mild ? ANIMAL_SPILL_MILD : ANIMAL_SPILLOVER) * CFG.spread, "contact with an infected animal", 0.5, null);
        }
      } catch (err) {}
    }
  }
  for (const [id, rec] of animals) {
    if (seen.has(id)) continue;
    let alive = null;
    try {
      alive = world.getEntity(id);
    } catch (err) {}
    if (alive && alive.isValid !== false) {
      if (real - rec.t > 1200) animals.delete(id); // wandered far away
    } else if (real - rec.t > 100) {
      animals.delete(id); // unloaded or gone without a death event
    }
  }
}

// wandering traders: now and then one walks up to a villager and hands over a strange potion (wander fever)
const gifts = new Map();
function traderStep(all, players, now, real) {
  for (const pl of players) {
    let list = [];
    try {
      list = pl.dimension.getEntities({ type: "minecraft:wandering_trader", location: pl.location, maxDistance: SIM_RADIUS });
    } catch (err) {}
    for (const t of list) {
      try {
        if (!t.hasTag("vc_seen")) {
          t.addTag("vc_seen"); // each trader is decided once: some carry the potion, most do not
          if (Math.random() < TRADER_POTION) t.addTag("vc_potion");
        }
        if (!t.hasTag("vc_potion") || t.hasTag("vc_gave")) continue;
        let g = gifts.get(t.id);
        if (!g) {
          if (Math.random() > TRADER_GIFT * CFG.spread) continue;
          const c = all
            .filter((v) => v.e.dimension.id === t.dimension.id && v.st.stage === "healthy" && !v.st.slumber && dist(v.e.location, t.location) < TRADER_RANGE)
            .sort((a, b) => dist(a.e.location, t.location) - dist(b.e.location, t.location));
          if (!c.length) continue;
          g = { vid: c[Math.floor(Math.random() * Math.min(3, c.length))].e.id, until: real + 1200 };
          gifts.set(t.id, g);
        }
        const v = all.find((x) => x.e.id === g.vid);
        if (!v || real > g.until || v.st.stage !== "healthy") {
          gifts.delete(t.id);
          continue;
        }
        if (dist(t.location, v.e.location) < TRADER_GIVE_DIST) {
          playSound(t, "random.drink", 0.8, 1);
          fxBurst(v.e, false, "minecraft:villager_happy", 6);
          exposeTo(v, now, "wanderfever", 1, "a potion from a wandering trader", 1, null);
          world.sendMessage("\u00a79[Cold] A wandering trader hands " + who(v.st) + " a strange potion.");
          gifts.delete(t.id);
          t.addTag("vc_gave"); // one potion per trader, ever
        } else lures.set(t.id, { x: v.e.location.x, y: v.e.location.y, z: v.e.location.z, until: real + 60 });
      } catch (err) {}
    }
  }
}

// ---------- Main loop (once per second) ----------
function collectVillagers(players) {
  const all = [];
  const seen = new Set();
  for (const pl of players) {
    for (const type of TYPES) {
      let list = [];
      try {
        list = pl.dimension.getEntities({ type, location: pl.location, maxDistance: SIM_RADIUS });
      } catch (err) {}
      for (const e of list) {
        try {
          if (e.isValid === false || seen.has(e.id) || departing.has(e.id)) continue; // one walking out of the village is no longer in it
          seen.add(e.id);
          lastSeen.set(e.id, system.currentTick);
          const env = envCache.get(e.id);
          all.push({ e, st: getState(e), baby: isBaby(e), outdoors: env ? env.outdoors : true, raining: !!(env && env.raining) });
        } catch (err) {}
      }
    }
  }
  // villagers inside a ticking area this mod holds are simulated too, even with no player near
  for (const a of areas.values()) {
    for (const type of TYPES) {
      let list = [];
      try {
        list = world.getDimension(a.dim).getEntities({ type, location: { x: a.x, y: 64, z: a.z }, maxDistance: AREA_CHUNKS * 16 + 24 });
      } catch (err) {}
      for (const e of list) {
        try {
          if (e.isValid === false || seen.has(e.id) || departing.has(e.id)) continue; // one walking out of the village is no longer in it
          seen.add(e.id);
          lastSeen.set(e.id, system.currentTick);
          const env = envCache.get(e.id);
          all.push({ e, st: getState(e), baby: isBaby(e), outdoors: env ? env.outdoors : true, raining: !!(env && env.raining) });
        } catch (err) {}
      }
    }
  }
  return all;
}

// forget everything about villagers that have not been seen for ten minutes (unloaded, dead, or far away); it is rebuilt if they return
function pruneCaches(real) {
  const gone = [];
  for (const [id, t] of lastSeen) if (real - t > STALE_TICKS) gone.push(id);
  for (const id of gone) {
    lastSeen.delete(id);
    dropErrand(id);
    for (const mp of [cache, scanAt, envCache, lastSaved, hungerAt, errandCool, forgeCache, nextBottle, heard, lonely, breaks, bleedNext, walkers, fits, fleeing, rest, drinkCooldown, washCooldown, drinking, washing, cleaning, homeBed, rough]) mp.delete(id);
    rest.delete("q" + id);
  }
}
function tick() {
  const t0 = typeof Date !== "undefined" ? Date.now() : 0;
  const now = nowTicks(); // world time: skips ahead when players sleep
  const real = system.currentTick; // always advances one per tick
  const players = world.getPlayers();
  playerPos = players.map((p) => ({ x: p.location.x, y: p.location.y, z: p.location.z, dim: p.dimension.id }));
  if (!players.length) return; // nobody around: nothing to simulate
  if (!profLearned && real > 400) learnProfessions(players[0]);
  areaStep(players, real);
  const all = collectVillagers(players);
  lastAll = all;
  zombieStep(players, now, real);
  dangerStep(players, all, real);
  traderStep(all, players, now, real);
  const lean = slow >= 3 && Math.floor(real / 20) % 2 === 1; // overloaded: heavy steps only every other second
  const events = [];

  for (const v of all) {
    const { e, st } = v;
    try {
      cutStep(v, now, real);
      caveStep(v, now, real);
      behaviourStep(v, now, real);
      if (st.slumber) continue; // asleep for good: nothing else happens to them
      if (st.hl) roughStep(v, now, real); // homeless: find a dry spot and sleep on the ground
      fpStep(v, now);
      giStep(v, now);
      quarStep(v, now);
      // resting in bed (or asleep) speeds recovery
      let restF = 0;
      if (isSymptomatic(st) || (st.gi && st.gi.stage === "sick")) restF = restStep(v, now);
      if (restF > 0) {
        st.stageEnd -= 20 * REST_BONUS * restF;
        if (st.gi) st.gi.end -= 20 * REST_BONUS * restF;
      }
      sickQuirks(v, now, real, restF);

      let guard = 0;
      while (st.stage !== "healthy" && now >= st.stageEnd && guard++ < 6) advance(e, st);

      if (!lean) envStep(v, real, now);
      if ((st.weak || 0) >= 0.4) {
        try {
          e.addEffect("slowness", 60, { amplifier: 0, showParticles: false }); // frail for life
        } catch (err) {}
      }
      if (st.fate && st.fate.die && now >= st.fate.at) {
        dieOf(v, now);
        continue;
      }
      if (sdef(st).bleeds && st.stage === "peak") bleedStep(v, now, real);
      if (st.stage === "healthy") continue;
      stageFx(v);

      const sev = SEVERITY[st.sev] || SEVERITY.moderate;
      const sd = sdef(st);
      const slowAmp = sev.slow >= 0 ? sev.slow + (sd.fever ? 1 : 0) : sd.fever ? 0 : -1; // fever slows even mild cases
      const slowNow =
        (st.stage === "peak" && slowAmp >= 0) ||
        (sd.fever && st.stage === "early") ||
        (sd.tail && st.stage === "recovery" && sev.slow >= 0); // the long tired tail of a winter coronavirus
      if (restF === 0 && slowNow) {
        try {
          e.addEffect("slowness", 60, { amplifier: st.stage === "peak" ? slowAmp : 0, showParticles: false });
        } catch (err) {}
      }
      const fit = fits.get(e.id);
      if (fit) {
        // sneezing / coughing fit: one sneeze or cough per second
        fit.left--;
        doSymptom(v, Math.random() * (sdef(st).sym.sneeze + sdef(st).sym.cough) < sdef(st).sym.sneeze ? "sneeze" : "cough", events, true);
        if (fit.left <= 0) fits.delete(e.id);
        continue;
      }
      const r = RATES[st.stage];
      if (!r) continue;
      let asleep = false;
      try {
        asleep = e.isSleeping === true;
      } catch (err) {}
      if (sd.queasy && !asleep && (st.stage === "early" || st.stage === "peak") && Math.random() < sd.queasy * sev.sym) {
        vomit(v, now); // food poisoning: a few queasy moments
        continue;
      }
      for (const kind of ["sneeze", "cough", "sniffle"]) {
        // lying down makes a cold cough worse: more coughs at night, fewer sneezes
        const night = asleep ? (kind === "cough" ? NIGHT_COUGH * (sd.night || 1) : kind === "sneeze" ? 0.4 : 0.5) : 1;
        if (Math.random() < r[kind] * sev.sym * sd.sym[kind] * night) {
          doSymptom(v, kind, events, false);
          if (!asleep && kind !== "sniffle" && st.stage === "peak" && Math.random() < FIT_CHANCE * sev.sym) {
            fits.set(e.id, { left: 3 + Math.floor(Math.random() * 3) });
          }
          break; // at most one symptom per villager per second
        }
      }
    } catch (err) {}
  }

  for (const ev of events) spread(ev, all, now);
  for (const ev of events) if (ev.asleep && ev.kind === "cough") nightDisturb(ev, all);
  reactToEvents(events, all, now);
  if (!lean) {
    personalSpace(all, now);
    seekerFx(all);
    airborneStep(all, now);
    proximityStep(all, now);
    cloudStep(all, now);
    fearStep(all, now);
    animalStep(players, all, now, real);
    if (Math.floor(real / 20) % 10 === 0) poopStep(players, now, real);
    hazeStep(players, now, real);
    gossip(all, now);
    lonelyFx(all);
  }

  try {
    scholarStep(all, now, real);
  } catch (err) {
    console.warn("[Cold] scholar error: " + err);
  }
  try {
    kidStep(now, real);
    meetStep(now, real, real % 100 < 20);
  } catch (err) {
    console.warn("[Cold] social error: " + err);
  }
  if (real % 200 < 20) {
    try {
      beliefStep(all, now);
      goneGossip(all, now);
    } catch (err) {
      console.warn("[Cold] belief error: " + err);
    }
  }
  try {
    breedStep(now, real);
  } catch (err) {
    console.warn("[Cold] breeding error: " + err);
  }
  try {
    roadStep(real);
    transitStep(now, real);
  } catch (err) {
    console.warn("[Cold] road error: " + err);
  }
  if (real % 6000 < 20) pruneCaches(real);
  if (real % 1200 < 20) {
    try {
      villageStep(all, now, real);
      scholarVillageStep(now);
    } catch (err) {
      console.warn("[Cold] village error: " + err);
    }
    for (const v of all) saveState(v.e, v.st);
    saveSurfaces(now);
    maintainPuddles(now);
    maintainLarders();
    maintainStations();
    maintainPoops(now, real);
  }
  if (t0) {
    const cost = Date.now() - t0; // if this mod is hogging the tick (heavy worlds, other add-ons), ease off
    slow = cost > BUDGET_MS ? Math.min(6, slow + 1) : Math.max(0, slow - 0.25);
  }
}

system.runInterval(() => {
  try {
    tick();
  } catch (err) {
    console.warn("[Cold] tick error: " + err);
  }
}, 20);

// ---------- Test commands: /scriptevent vc:<command> ----------
function nearestVillager(player) {
  let best = null;
  let bd = Infinity;
  for (const type of TYPES) {
    try {
      const list = player.dimension.getEntities({ type, location: player.location, maxDistance: 32 });
      for (const e of list) {
        const d = dist(e.location, player.location);
        if (d < bd) {
          bd = d;
          best = e;
        }
      }
    } catch (err) {}
  }
  return best;
}
function findByNumber(n) {
  for (const [id, st] of cache) {
    if (st.n === n) {
      try {
        const e = world.getEntity(id);
        if (e && e.isValid !== false) return e;
      } catch (err) {}
    }
  }
  return null;
}
function describe(st, baby) {
  const now = nowTicks();
  let s = who(st) + " #" + st.n + (baby ? " (baby)" : st.old ? " (elder)" : "") + (st.seeker ? " [SEEKER]" : st.extreme ? " [EXTREME 1.0]" : "") + ": " + st.stage + (st.stage !== "healthy" ? " (" + sdef(st).short + ")" : "");
  if (st.slumber) s += " [SLEEPING WILLOW: will not wake]";
  if (st.hl) s += " [HOMELESS: no bed]";
  if (st.sci) s += " [SCIENTIST: " + Object.values(st.sci.k || {}).reduce((a, k) => a + Object.keys(k).length, 0) + " remedies tested, " + (st.sci.na || 0) + " blood requests, " + (st.sci.ny || 0) + " agreed; kit " + kitLine(st.sci) + (st.sci.ster ? ", sterilizes" : ", rinses only") + (st.sci.ni ? ", needle infections " + st.sci.ni : "") + "]";
  else if (st.edu) s += " [EDUCATED]";
  if (st.hk) s += " [HECKLER" + (st.srm > now ? ": calmed by serum" : "") + "]";
  if (st.stage !== "healthy") {
    s += " [" + st.sev + "], " + Math.max(0, (st.stageEnd - now) / DAY).toFixed(1) + " days left in stage";
  }
  const sus = Object.keys(st.sus || {}).length;
  const hands = handsLevel(st, now);
  const colds = recentInfections(st, now);
  return (
    s + ", germaphobe " + st.germ.toFixed(2) + ", avoidance " + (st.seeker ? "n/a" : st.avoid.toFixed(2)) +
    ", immune strength " + immuneStrength(st).toFixed(2) +
    (hands > 0.03 ? ", hands " + hands.toFixed(2) + (st.hands[2] && normPath(st.hands[2]) !== "rhino" ? " (" + normPath(st.hands[2]) + ")" : "") : "") +
    (st.appetite < 0.95 ? ", appetite " + st.appetite.toFixed(2) : "") +
    ", hunger " + st.hunger.toFixed(2) + (st.carry ? " (carrying " + st.carry + " food)" : "") +
    ", thirst " + st.thirst.toFixed(2) + (st.carryW ? " (" + st.carryW + " water bottle(s))" : "") +
    (st.weak > 0.05 ? ", WEAKENED FOR LIFE (" + st.weak.toFixed(2) + ")" : "") +
    (st.fate && st.fate.die ? ", will not survive" : "") +
    (st.fp ? ", FOOD POISONING (" + st.fp.left + " vomits left)" : "") +
    (st.gi ? ", " + (NORO[st.gi.strain || "norwalk"] || NORO.norwalk).short + " (" + st.gi.stage + (st.gi.stage === "sick" ? ", " + st.gi.left + " vomits left, " + st.gi.sev : "") + ")" : "") +
    (st.lastQ >= 0 ? ", last water " + st.lastQ.toFixed(2) : "") +
    (st.quar ? ", quarantined (" + Math.max(0, (st.quar - now) / DAY).toFixed(1) + " days left)" : "") +
    (colds ? ", " + colds + " recent infection(s)" : "") +
    (sus ? ", remembers " + sus + " suspect(s)" : "") +
    ", " + (REGIONS[st.rg] || REGIONS.plains).label.replace(/^the /, "") + ", " + ((PERSONALITIES[st.ps] || {}).label || "?") + ", gullible " + (st.gul || 0).toFixed(2) + ", stubborn " + (st.stub || 0).toFixed(2) +
    ((st.bel || []).length ? ", believes: " + st.bel.map((b) => beliefText(b[0])).join("; ") : "")
  );
}

const HELP = [
  "\u00a7e/scriptevent vc:infect [#]\u00a7r - infect nearest villager (or villager #)",
  "\u00a7e/scriptevent vc:stage <incubating|early|peak|recovery|immune|healthy> [#]",
  "\u00a7e/scriptevent vc:germ <0-1> [#]\u00a7r - set germaphobe value",
  "\u00a7e/scriptevent vc:inspect [#]\u00a7r - details of a villager",
  "\u00a7e/scriptevent vc:status\u00a7r - list all loaded villagers",
  "\u00a7e/scriptevent vc:speed <n>\u00a7r - stage speed (1 = realistic, 20 = fast test)",
  "\u00a7e/scriptevent vc:spread <n>\u00a7r - contagion multiplier (1 = normal)",
  "\u00a7e/scriptevent vc:debug <on|off|all>\u00a7r - chat log of infections/stages (all adds ticking areas)",
  "\u00a7e/scriptevent vc:reset\u00a7r - make all villagers healthy",
  "\u00a7e/scriptevent vc:kit\u00a7r - give yourself the test items again",
  "\u00a7e/scriptevent vc:fx <on|off>\u00a7r - status particles",
  "\u00a7e/scriptevent vc:animals <on|off>\u00a7r - rare natural infections in new pigs and horses",
  "\u00a7e/scriptevent vc:breed <on|off>\u00a7r - villagers start families to fill their village (default on)",
  "\u00a7e/scriptevent vc:kids <on|off>\u00a7r - children come up to you wanting to talk (default on)",
  "\u00a7e/scriptevent vc:meet <on|off>\u00a7r - villagers seek each other out to chat and gossip (default on)",
  "\u00a7e/scriptevent vc:poop <on|off|clear>\u00a7r - animals drop dung that taints nearby water; clear removes every dung block",
  "\u00a7e/scriptevent vc:diseases\u00a7r - show the disease map: category, spread circles, variants",
  "\u00a7e/scriptevent vc:villages [clear]\u00a7r - list known villages, roads and their needs",
  "\u00a7e/scriptevent vc:road <a> <b>\u00a7r - lay a road between two known villages",
  "\u00a7e/scriptevent vc:profession\u00a7r - show the skin id and known professions of the nearest villager",
  "\u00a7e/scriptevent vc:wake [n]\u00a7r - wake a villager from a Sleeping Willow slumber (testing)",
  "\u00a7e/scriptevent vc:areas\u00a7r - which villages and caves are kept alive far from you",
  "\u00a7e/scriptevent vc:vday\u00a7r - run the daily village check at the next minute mark",
];

function vcScriptEvent(ev) {
  if (!ev.id || !ev.id.startsWith("vc:")) return;
  const cmd = ev.id.slice(3);
  if (cmd === "selftest") return; // handled by selftest.js
  const args = (ev.message || "").trim().split(/\s+/).filter((x) => x.length);
  const src = ev.sourceEntity;
  const player = src && src.typeId === "minecraft:player" ? src : null;
  const say = (t) => (player ? player.sendMessage(t) : world.sendMessage(t));

  // optional villager number is the last argument for these commands
  const pickTarget = (numArg) => {
    const n = Number(numArg);
    if (numArg !== undefined && Number.isFinite(n)) return findByNumber(n);
    return player ? nearestVillager(player) : null;
  };

  try {
    if (cmd === "help") {
      HELP.forEach(say);
    } else if (cmd === "status") {
      let count = 0;
      for (const [id, st] of cache) {
        let e = null;
        try {
          e = world.getEntity(id);
        } catch (err) {}
        if (!e || e.isValid === false) continue;
        say("\u00a77" + describe(st, isBaby(e)));
        count++;
      }
      if (!count) say("No loaded villagers tracked yet (wait a second near them).");
    } else if (cmd === "animals") {
      CFG.animals = args[0] !== "off";
      saveCfg();
      say("Natural infections in new pigs and horses " + (CFG.animals ? "on" : "off") + ".");
    } else if (cmd === "kids" || cmd === "meet") {
      CFG[cmd] = args[0] !== "off";
      saveCfg();
      say((cmd === "kids" ? "Children coming up to talk: " : "Villagers meeting up to chat: ") + (CFG[cmd] ? "on" : "off") + ".");
    } else if (cmd === "breed") {
      CFG.breed = args[0] !== "off";
      saveCfg();
      say("Villagers starting families: " + (CFG.breed ? "on" : "off") + ".");
    } else if (cmd === "poop") {
      CFG.poop = args[0] !== "off";
      saveCfg();
      say("Animal dung " + (CFG.poop ? "on" : "off") + (args[0] === "clear" ? "" : "."));
      if (args[0] === "clear") {
        for (const p of poops.slice()) removeDung(p, true);
        savePoops();
        say("All dung blocks cleared.");
      }
    } else if (cmd === "fx") {
      CFG.fx = args[0] !== "off";
      saveCfg();
      say("Status particles " + (CFG.fx ? "on" : "off") + ".");
    } else if (cmd === "kit") {
      if (player) giveKit(player);
    } else if (cmd === "speed") {
      const n = Number(args[0]);
      if (!Number.isFinite(n) || n <= 0) return say("Usage: vc:speed <number > 0>");
      CFG.speed = n;
      saveCfg();
      say("Stage speed set to " + n + "x (applies to stages that start from now on).");
    } else if (cmd === "spread") {
      const n = Number(args[0]);
      if (!Number.isFinite(n) || n < 0) return say("Usage: vc:spread <number >= 0>");
      CFG.spread = n;
      saveCfg();
      say("Contagion multiplier set to " + n + "x.");
    } else if (cmd === "debug") {
      CFG.debug = args[0] === "all" ? "all" : args[0] !== "off";
      saveCfg();
      say("Debug messages " + (CFG.debug === "all" ? "on (including ticking areas)" : CFG.debug ? "on" : "off") + ".");
    } else if (cmd === "reset") {
      for (const [id, st] of cache) {
        st.stage = "healthy";
        st.sev = null;
        st.stageEnd = 0;
        try {
          const e = world.getEntity(id);
          if (e) saveState(e, st);
        } catch (err) {}
      }
      say("All tracked villagers reset to healthy.");
    } else if (cmd === "infect" || cmd === "inspect" || cmd === "germ" || cmd === "stage") {
      const numArg = cmd === "germ" || cmd === "stage" ? args[1] : args[0];
      const e = pickTarget(numArg);
      if (!e) return say("No villager found (stand within 32 blocks, or give a villager #).");
      const st = getState(e);
      const now = nowTicks();
      if (cmd === "infect") {
        if (st.gi) return say(who(st) + " is already sick with " + (NORO[st.gi.strain || "norwalk"] || NORO.norwalk).short + ".");
        if (st.stage !== "healthy") return say(who(st) + " is already " + st.stage + ".");
        infect(e, st, now, 0);
      } else if (cmd === "inspect") {
        say("\u00a7b" + describe(st, isBaby(e)));
      } else if (cmd === "germ") {
        const g = Number(args[0]);
        if (!Number.isFinite(g)) return say("Usage: vc:germ <0-1> [#]");
        st.germ = clamp(g, 0, 1);
        saveState(e, st);
        say(who(st) + " germaphobe value set to " + st.germ.toFixed(2));
      } else {
        const s = args[0];
        if (s !== "healthy" && !STAGE_DAYS[s]) return say("Stage must be incubating, early, peak, recovery, immune or healthy.");
        st.stage = s;
        if (s === "healthy") {
          st.sev = null;
          st.stageEnd = 0;
        } else {
          st.sev = st.sev || "moderate";
          st.stageEnd = now + stageLen(s, st.strain);
          if (s === "peak" && sdef(st).deadly) rollFate(e, st, now);
        }
        saveState(e, st);
        say(who(st) + " set to " + s + ".");
      }
    } else if (cmd === "villages") {
      if (args[0] === "clear") {
        vil = { n: 1, v: [] };
        roads = [];
        transit = [];
        roadCells.clear();
        connCache = null;
        cellsDirty = true;
        saveVillages();
        say("Villages, roads and travellers cleared.");
      } else villageReport(say);
    } else if (cmd === "diseases") {
      for (const [cid, cat] of Object.entries(CATEGORIES)) {
        say("\u00a7b" + cat.name + " \u00a77- " + cat.note);
        for (const [rid, r] of Object.entries(ROUTES)) {
          const here = Object.entries(TAXONOMY).filter(([id, t]) => t.cat === cid && t.routes.includes(rid) && !RETIRED.has(id));
          say("\u00a7e  " + r.name + (r.built ? "" : " (not built yet)") + "\u00a7r: " + (here.length ? here.map(([id, t]) => STRAINS[id].short.toLowerCase() + (t.deadly ? "*" : "") + (t.routes.length > 1 ? "+" : "")).join(", ") : "none yet"));
        }
      }
      say("\u00a77* deadly   + also spreads another way");
      say("\u00a77Shelved for now: " + [...RETIRED].map((id) => (STRAINS[id] || NORO[id]).short.toLowerCase()).join(", "));
    } else if (cmd === "profession") {
      if (!player) return say("Run this as a player.");
      const near = lastAll.slice().sort((a, b) => dist(a.e.location, player.location) - dist(b.e.location, player.location))[0];
      if (!near) return say("No villager near you.");
      const look = captureLook(near.e);
      say("\u00a77" + who(near.st) + ": skin id " + (look ? look.k : "unknown") + ", known professions " + profMap.size + (look && profMap.get(look.k) ? " (" + profMap.get(look.k).replace("minecraft:become_", "") + ")" : ""));
    } else if (cmd === "areas") {
      say("\u00a77" + areas.size + " of " + AREA_CAP + " ticking areas in use, " + vil.v.filter((c) => c.vis).length + " of " + vil.v.length + " villages visited");
      for (const [n, a] of areas) say("\u00a77  " + n + " (" + a.kind + ") at " + Math.round(a.x) + ", " + Math.round(a.z));
    } else if (cmd === "wake") {
      const t = pickTarget(args[0]);
      if (!t) return say("No villager found.");
      const st2 = getState(t);
      if (!st2.slumber) return say(who(st2) + " is not in a Sleeping Willow slumber.");
      wakeVillager(t, st2, nowTicks());
      say("\u00a7a" + who(st2) + " wakes up.");
    } else if (cmd === "vday") {
      nextVillageCheck = 1;
      say("The village check runs at the next minute mark.");
    } else if (cmd === "road") {
      const a = Number(args[0]);
      const b2 = Number(args[1]);
      if (!vil.v.find((c) => c.id === a) || !vil.v.find((c) => c.id === b2) || a === b2) return say("Usage: vc:road <village #> <village #> (see vc:villages)");
      roads.push({ a, b: b2, s: Math.round(Math.random() * 600) / 100, i: 0, done: 0 });
      saveVillages();
      say("A road will be laid between villages #" + a + " and #" + b2 + " while you are near it.");
    } else {
      say("Unknown command. Try /scriptevent vc:help");
    }
  } catch (err) {
    say("\u00a7c[Cold] command error: " + err);
  }
}
system.afterEvents.scriptEventReceive.subscribe(vcScriptEvent);

// ---------- Tester's Clipboard (tester.js): every test action as a button; other parts add sections with addTestSection ----------
const tester = createTester({
  command: (player, id, message) => vcScriptEvent({ id: "vc:" + id, message, sourceEntity: player }),
  inspect: (player) => vcScriptEvent({ id: "vc:inspect", message: "", sourceEntity: player }),
  diseases: () =>
    Object.keys(TEST_SYRINGES)
      .sort()
      .map((k) => {
        const sid = TEST_SYRINGES[k];
        const d = STRAINS[sid] || NORO[sid] || {};
        return [sid, d.label || d.name || sid];
      }),
  infect: (player, sid, peak) => {
    const e = nearestVillager(player);
    if (!e) return player.sendMessage("[Test] No villager within 32 blocks.");
    labInfect(player, e, sid, nowTicks(), peak);
  },
  germAt: (dimId, x, y, z, f) => {
    const rec = surfaces.get(faceKey(dimId, x, y, z, f));
    if (!rec) return null;
    const lvl = surfLevel(rec, nowTicks());
    return lvl > 0.005 ? [lvl, rec[7] || "rhino"] : null;
  },
  perf: () => perfReport(8),
  faceInfo: (dimId, x, y, z, f) => {
    const k = hyg.factor(dimId, x, y, z, f, nowTicks());
    return k < 1 ? "protected (lets in " + Math.round(k * 100) + "% of germs)" : "";
  },
});

createCritterSounds(); // the small Critter's clicks, skitters, bites, shriek and death (critter_sounds.js)

// ---------- self test (selftest.js): `/scriptevent vc:selftest` runs real checks in a loaded world; tools/selftest.sh drives it on the local server
createSelfTest({
  hyg,
  now: () => nowTicks(),
  stateOf: (e) => getState(e),
  diseaseIds: () => [...new Set(Object.values(TEST_SYRINGES))],
  startDisease: (e, st, sid) => {
    if (NORO[sid]) startNoro({ e, st, baby: isBaby(e) }, nowTicks(), sid, 0.5, "a self test");
    else infect(e, st, nowTicks(), 0, "a self test", sid);
  },
  villages: () => vil.v,
  stations: () => stations,
  sites: () => loadSites(),
  startSite: (x, z, seed, force) => startSite(x, z, seed, force),
  planSite: (kind, wetAt, type) => {
    // a site laid out over flat made-up ground (no world needed): [plan or null]
    const gen = meteorPlanGen(0, 0, 777, () => 64, (x, y, z) => (wetAt && wetAt(x, z) && y === 64 ? "minecraft:water" : y <= 64 ? "minecraft:stone" : "minecraft:air"), () => "minecraft:plains", { kind, type });
    let r;
    do r = gen.next();
    while (!r.done);
    return r.value;
  },
  // Biofilm signals (Dec 18): send one along a strip in a fake Hollow and report the pulses still running and the cells lit so far
  fixFilm: (b) => fixFilm(b),
  biofilmSignal: (dim, s, l, yellow) => {
    const ok = sendSignal(dim, s, l, { provoked: false, ph: 0 });
    if (ok && yellow) bfPulses[bfPulses.length - 1].yellow = true;
    return ok;
  },
  biofilmPulses: () => bfPulses.length,
  biofilmGlow: (dim, l) => { biofilmGlow(dim, l, 5); return bfLit.size; },
  planHollow: (opts, wet) => {
    // a Critter Hollow over flat made-up ground (no world needed): the plan or null
    const gen = hollowPlanGen(0, 0, 4242, () => 64, (x, y, z) => (wet && y === 64 ? "minecraft:water" : y <= 64 ? "minecraft:stone" : "minecraft:air"), opts);
    let r;
    do r = gen.next();
    while (!r.done);
    return r.value;
  },
  // a made-up hollow site beside the critter, then ask it to roam: where does it head?
  roamTo: (e, hollowAt) => {
    const sites = loadSites();
    const fake = { d: e.dimension.id, x: hollowAt[0], y: hollowAt[1], z: hollowAt[2], ch: [], b: 2, w: 0, L: [], hl: { p: hollowAt, f: hollowAt[1] - 10 }, test: 1 };
    sites.push(fake);
    try {
      const c = { m: "sleep", w: {} };
      critters.set(e.id, c);
      const p = e.location;
      let hits = 0;
      for (let i = 0; i < 30; i++) {
        setRoam(e, c, p.x, p.y, p.z);
        if (c.tgt && Math.hypot(c.tgt.x - hollowAt[0], c.tgt.z - hollowAt[2]) < 11) hits++;
      }
      return { hits, of: 30, tgt: c.tgt };
    } finally {
      sites.splice(sites.indexOf(fake), 1);
    }
  },
  layNestEgg: (e) => layNestEgg(e),
  hollowOre: (e, oreLoc) => {
    // a Critter works the ore at oreLoc: returns its state { hollowed, held }
    const c = critters.get(e.id) || { m: "idle", w: {} };
    critters.set(e.id, c);
    const b = e.dimension.getBlock(oreLoc);
    const ok = hollowOre(e, c, b);
    return { hollowed: ok, held: c.held, type: e.dimension.getBlock(oreLoc).typeId };
  },
  holdLay: (e) => {
    const c = critters.get(e.id);
    return !!c && holdLay(e, c, system.currentTick);
  },
  holding: (e) => !!(critters.get(e.id) || {}).held,
  wellScan: (v) => (wellsApi ? wellsApi.scan(v) : null),
  siteBusy: () => !!meteorJob,
  siteProgress: () => (meteorJob ? (meteorJob.edits ? meteorJob.i + "/" + meteorJob.edits.length + (meteorJob.skipped ? " skipped " + meteorJob.skipped + " (last " + meteorJob.lastSkip + ")" : "") : "planning" + (meteorJob.gen ? " (running)" : " (waiting for ground)")) : "done"),
  perf: () => perfReport(8),
  breakSecs: (id) => hitsFor(id),
  ledgeSpot: (e, goal) => ledgeSpot(e, goal),
  depart: (e) => {
    const p = e.location;
    const real = system.currentTick;
    departing.set(e.id, { e, from: { x: p.x, z: p.z }, to: { x: p.x + DEPART_DIST, y: p.y, z: p.z }, w: {}, until: real + DEPART_MAX_SECS * 20, born: real });
  },
  departing: (id) => departing.has(id),
  hushTest: (fake, l, kind) => {
    caveNoise(fake, l, kind);
    const H = hushes.get(fake.id);
    return H ? H.anger : null;
  },
  critterTick: () => critterStep(nowTicks(), system.currentTick), // the main loop only runs it with a player online
  critterDebug: (e) => {
    const c = critters.get(e.id);
    if (!c) return "none";
    const W = c.wreck;
    return JSON.stringify({ m: c.m, at: [e.location.x, e.location.y, e.location.z].map(Math.round), wreck: !!W, tgt: W && W.tgt ? [W.tgt.x, W.tgt.y, W.tgt.z].map(Math.round).concat(W.tgt.what) : null, smash: c.smash ? { mode: c.smash.mode, goal: c.smash.goal && [c.smash.goal.x, c.smash.goal.z].map(Math.round) } : null, stuck: c.stuck, done: W ? W.done.length : 0, vil: W && W.vil && [W.vil.x, W.vil.z, W.vil.r].map(Math.round) });
  },
  forceWreck: (e, T) => {
    if (!critters.get(e.id)) critterOne(e, nowTicks(), system.currentTick, false, loadSites()); // no player near: give it its brain now
    const c = critters.get(e.id);
    if (!c) return "no critter state";
    forceWreck(e, c, T);
    return c.wreck ? (c.wreck.vil ? "village r=" + Math.round(c.wreck.vil.r) : "no village") : "no wreck";
  },
});

// ---------- Test items (use instead of commands) ----------
// Chicken Soup    : cure the villager you aim at
// Clipboard       : inspect the villager you aim at (aim at nobody = list all villagers)
// Soap Bar        : cycle the villager's germaphobe value 0 -> 0.25 -> 0.5 -> 0.75 -> 1
// Soap Bar sneak  : cycle avoidance (0 / .25 / .5 / .75 / .9); also turns Seekers/extremes normal
// Seeker / Extreme Villager Eggs: use on a block to spawn those villagers
// Strain Samples : start the selected strain (any of the 9) on the villager you aim at; sneak at nobody = next strain; sneak on a villager = skip to sick
// Larder / Well / Cistern Kits: use on a block to build a village larder (chest + crafting table), a well, or a cistern
// Farmer's Basket: wheat and carrots into a villager's pack (sneak = make them hungry)
// Water Tester    : aim at water to see its quality; sneak = cycle a quality override; tap a villager = make them thirsty
// Test syringes   : one per disease (creative menu only): give the villager you aim at that disease (sneak = straight to its peak)
// UV Lamp         : show contaminated spots nearby (sneak = disinfect everything)
// Mild/Rough Syringe: send the villager you aim at straight to peak with that severity
// Speed Dial      : cycle stage speed 1x -> 5x -> 20x -> 60x
// Contagion Dial  : cycle contagion 1x -> 3x -> 10x (sneak = toggle status particles)
const SPEEDS = [1, 5, 20, 60];
const SPREADS = [1, 3, 10];
const GERMS = [0, 0.25, 0.5, 0.75, 1];
const NEW_IN_V3 = ["vc:syringe_mild", "vc:syringe_rough"];
const NEW_IN_V4 = ["vc:egg_seeker", "vc:egg_extreme"];
const NEW_IN_V5 = ["vc:uv_lamp"];
const NEW_IN_V7 = ["vc:water_tester"];
const NEW_IN_V25 = ["vc:carrier_test"];
const NEW_IN_V33 = ["vc:purify_tablet"];
const NEW_IN_V8 = ["vc:strain_samples", "vc:larder_kit", "vc:harvest_basket", "vc:well_kit", "vc:cistern_kit"];
const NEW_IN_V38 = ["vc:notebook"];
const KIT_IDS = new Set(["vc:larder_kit", "vc:well_kit", "vc:cistern_kit"]); // placed with a block, not aimed at villagers
const WATERS = [-1, 0, 0.25, 0.5, 0.75, 1]; // -1 = automatic (from the biome)
const AVOIDS = [0, 0.25, 0.5, 0.75, 0.9];
const KIT = ["vc:cold_remedy", "vc:clipboard", "vc:soap", "vc:speed_dial", "vc:contagion_dial", ...NEW_IN_V3, ...NEW_IN_V4, ...NEW_IN_V5, ...NEW_IN_V7, ...NEW_IN_V8, ...NEW_IN_V25, ...NEW_IN_V33, ...NEW_IN_V38];
const TOOL_IDS = new Set(KIT.filter((id) => !NEW_IN_V4.includes(id) && !KIT_IDS.has(id) && !NEW_IN_V38.includes(id)));
TOOL_IDS.add("vc:remedy"); // not in the starter kit: made at a lab bench
TOOL_IDS.add("vc:syringe");
TOOL_IDS.add("vc:serum_syringe");
for (const id of Object.keys(TEST_SYRINGES)) TOOL_IDS.add(id);
for (const id of ["vc:raw_vaccine", "vc:live_culture", "vc:vaccine_vial", "vc:vaccine_vial_iron", "vc:vaccine_vial_copper", "vc:contagion_flask"]) TOOL_IDS.add(id);
const lastUse = new Map();

function bar(player, text) {
  try {
    player.onScreenDisplay.setActionBar(text);
  } catch (e) {}
}
function tell(player, text) {
  try {
    player.sendMessage(text);
  } catch (e) {}
}
function cycle(list, cur) {
  const i = list.findIndex((v) => Math.abs(v - cur) < 1e-9);
  return list[(i + 1) % list.length]; // not found (-1) -> first entry
}
function villagerInView(player) {
  try {
    const hits = player.getEntitiesFromViewDirection({ maxDistance: 12 });
    for (const h of hits) if (TYPES.includes(h.entity.typeId)) return h.entity;
  } catch (e) {}
  return null;
}
function giveKit(player, ids) {
  try {
    const inv = player.getComponent("minecraft:inventory").container;
    for (const id of ids || KIT) {
      try {
        inv.addItem(new ItemStack(id, 1));
      } catch (e) {}
    }
  } catch (e) {}
}

// Test syringes and strain samples: give the villager that disease (sneak = skip straight to its peak)
function labInfect(player, target, sid, now, sneaking) {
  const sd = STRAINS[sid] || NORO[sid];
  const st2 = getState(target);
  if (anyActive(st2)) return bar(player, who(st2) + " is already sick");
  if (NORO[sid]) {
    startNoro({ e: target, st: st2, baby: isBaby(target) }, now, sid, 0.5, "a lab sample");
    if (sneaking && st2.gi) st2.gi.end = now;
  } else {
    infect(target, st2, now, 0, "a lab sample", sid);
    if (sneaking) {
      st2.stage = "peak";
      st2.stageEnd = now + stageLen("peak", sid);
      if (sdef(st2).deadly) rollFate(target, st2, now); // skipping to peak must still decide who dies
      saveState(target, st2);
    }
  }
  return bar(player, who(st2) + " infected with " + sd.short);
}
// Tester's Clipboard section: give the test syringes (34 and growing) all at once or one circle at a time (weakest first)
function giveTestSyringes(p, route) {
  let n = 0;
  for (const [id, sid] of Object.entries(TEST_SYRINGES)) {
    if (route && !(TAXONOMY[sid] && TAXONOMY[sid].routes[0] === route)) continue;
    giveTo(p, new ItemStack(id, 1));
    n++;
  }
  try {
    p.sendMessage("\u00a7a[Test] gave " + n + " test syringes" + (route ? " (" + route + ")" : "") + ". Aim at a villager and use one (sneak = straight to the peak).");
  } catch (err) {}
}
addTestSection("Test syringes", [
  { label: "Give every syringe", run: (p) => giveTestSyringes(p, null) },
  ...["air", "water", "food", "mobs", "transformative"].map((r) => ({ label: "Give the " + r + " syringes", run: (p) => giveTestSyringes(p, r) })),
]);

function useItem(player, typeId, target) {
  const tNow = system.currentTick;
  const key = player.id + typeId;
  if (tNow - (lastUse.get(key) ?? -100) < 8) return; // ignore double-fires
  lastUse.set(key, tNow);
  if (typeId === "vc:remedy") return target ? giveRemedy(player, target) : bar(player, "\u00a77Aim at someone who is ill and use it to offer them the remedy.");
  if (typeId === "vc:contagion_flask") return throwFlask(player);
  if (isVaxItem(typeId)) return target ? giveVaccine(player, target, typeId) : bar(player, typeId.startsWith("vc:vaccine_vial") ? "\u00a77Aim at a healthy villager to vaccinate them." : "\u00a77Aim at a healthy villager to vaccinate them. A raw syringe can also be formulated into a vial at a lab bench.");
  if (typeId === "vc:syringe" || typeId === "vc:serum_syringe") return target ? playerSyringe(player, target, typeId) : bar(player, typeId === "vc:syringe" ? "\u00a77Aim at someone who is ill to ask for a blood sample." : "\u00a77Aim at a heckler to calm them.");
  const now = nowTicks();
  const sneaking = player.isSneaking === true;

  if (typeId === "vc:purify_tablet") {
    let S = null;
    try {
      const hb = player.getBlockFromViewDirection({ maxDistance: 8, includeLiquidBlocks: true });
      S = hb && hb.block ? stationAtBlock(hb.block) : null;
    } catch (err) {}
    if (!S) return bar(player, "Aim the tablet at a well or a cistern");
    if (S.type === "well" && !wallsIntact(S)) return bar(player, "Repair the well walls first: the water would just flow out again");
    cleanStation(S, now);
    consumeHeld(player);
    const taint = poopTaintAt(S.dim, S.x + 0.5, S.z + 0.5);
    return bar(player, "The " + S.type + " water is now clean (" + TABLET_Q.toFixed(2) + ")" + (taint > 0.01 ? ", but dung nearby still taints it" : ""));
  }
  if (typeId === "vc:speed_dial") {
    CFG.speed = cycle(SPEEDS, CFG.speed);
    saveCfg();
    return bar(player, "Stage speed: " + CFG.speed + "x");
  }
  if (typeId === "vc:strain_samples") {
    // use on a villager: start the selected strain; sneak + use on a villager: skip to its sick stage; sneak + use at nobody: next strain
    const sid = STRAIN_ORDER[CFG.sample % STRAIN_ORDER.length];
    const sd = STRAINS[sid] || NORO[sid];
    if (!target) {
      const an = animalInView(player);
      if (an) {
        const asid = pickAnimalStrain(an.typeId);
        infectAnimal(an, asid);
        return bar(player, "This " + an.typeId.replace("minecraft:", "") + " is now infected with " + STRAINS[asid].short + " (green-angry sparks)");
      }
      if (sneaking) {
        CFG.sample = (CFG.sample + 1) % STRAIN_ORDER.length;
        saveCfg();
        const nd = STRAINS[STRAIN_ORDER[CFG.sample]] || NORO[STRAIN_ORDER[CFG.sample]];
        return bar(player, "Strain: " + nd.label);
      }
      return bar(player, "Strain: " + sd.label + " (sneak to change)");
    }
    return labInfect(player, target, sid, now, sneaking);
  }
  if (typeId === "vc:carrier_test") {
    // take a sample from a villager: finds silent carriers (typhoid) and says what a sick villager has
    if (!target) return bar(player, "Use the test kit on a villager to take a sample");
    const st2 = getState(target);
    const ill = st2.strain && st2.stage !== "healthy" && st2.stage !== "immune" ? " (ill with " + STRAINS[st2.strain].short + " right now)" : "";
    if (st2.carrier) return bar(player, who(st2) + ": POSITIVE - silent carrier of " + STRAINS[st2.carrier].short + ill);
    return bar(player, who(st2) + ": no carrier infection found" + ill);
  }
  if (typeId === "vc:water_tester") {
    // aim at water: measure it. sneak: cycle a quality override for testing. tap a villager: make them thirsty now.
    if (target) {
      const st2 = getState(target);
      st2.thirst = 1.5;
      return bar(player, who(st2) + " is very thirsty" + (st2.lastQ >= 0 ? " (last water " + st2.lastQ.toFixed(2) + ")" : ""));
    }
    if (sneaking) {
      CFG.water = cycle(WATERS, CFG.water);
      saveCfg();
      return bar(player, CFG.water < 0 ? "Water quality: automatic (from the biome)" : "Water quality override: " + CFG.water.toFixed(2) + " (" + qualityWord(CFG.water) + ")");
    }
    try {
      const hb = player.getBlockFromViewDirection({ maxDistance: 10, includeLiquidBlocks: true });
      const S = hb && hb.block ? stationAtBlock(hb.block) : null;
      if (S) {
        tell(player, "\u00a7b" + describeStation(S, now));
        const sw = stationWater(S, now);
        return bar(player, sw ? "Station water " + sw.q.toFixed(2) + " (" + qualityWord(sw.q) + ")" : "Station is empty");
      }
    } catch (err) {}
    let spot = null;
    try {
      const hit = player.getBlockFromViewDirection({ maxDistance: 10, includeLiquidBlocks: true });
      if (hit && hit.block && isWaterBlock(hit.block)) {
        const b = hit.block;
        spot = { x: b.location.x + 0.5, y: b.location.y, z: b.location.z + 0.5, id: b.typeId };
      }
    } catch (err) {}
    if (!spot) spot = findWater(player, 6);
    if (!spot) return bar(player, "No water in reach: aim at water");
    const w = waterQuality(player.dimension, spot, now, tNow);
    const parts = ["base " + w.base.toFixed(2)];
    if (w.flowing === true) parts.push("flowing +0.10");
    else if (w.flowing === false) parts.push("still -0.05");
    if (w.rain) parts.push("rain -" + w.rain.toFixed(2));
    if (w.runoff) parts.push("vomit nearby -" + w.runoff.toFixed(2));
    if (w.taint) parts.push("dung nearby -" + w.taint.toFixed(2));
    if (w.dip) parts.push("fresh dropping -" + w.dip.toFixed(2));
    if (w.stain && stainDrop(w.stain) > 0.005) parts.push("stain red " + w.stain[0].toFixed(2) + " / brown " + w.stain[1].toFixed(2) + " / grey " + w.stain[2].toFixed(2) + " -" + stainDrop(w.stain).toFixed(2));
    const viral = viralLoadNear(player.dimension.id, spot, now);
    if (viral > 0) parts.push("INFECTIOUS vomit nearby (" + viral.toFixed(2) + ")");
    tell(player, "\u00a7bWater " + w.q.toFixed(2) + " (" + qualityWord(w.q) + ") in " + String(w.biome).replace("minecraft:", "") + " | " + parts.join(", "));
    return bar(player, "Water quality " + w.q.toFixed(2) + " (" + qualityWord(w.q) + ")");
  }
  if (typeId === "vc:uv_lamp") {
    if (sneaking) {
      // sneak = disinfect everything (surfaces and hands)
      surfaces.clear();
      surfDirty = true;
      for (const v of lastAll) v.st.hands = [0, 0];
      return bar(player, "UV lamp: all surfaces and hands disinfected");
    }
    lamps.set(player.id, tNow + 160);
    let n = 0;
    for (const rec of surfaces.values()) {
      if (rec[3] === player.dimension.id && surfLevel(rec, now) > 0.03 && Math.hypot(rec[4] - player.location.x, rec[6] - player.location.z) <= 16) n++;
    }
    return bar(player, "UV lamp on: " + n + " contaminated spot(s) within 16 blocks");
  }
  if (typeId === "vc:contagion_dial") {
    if (sneaking) {
      CFG.fx = !CFG.fx;
      saveCfg();
      return bar(player, "Status particles: " + (CFG.fx ? "on" : "off"));
    }
    CFG.spread = cycle(SPREADS, CFG.spread);
    saveCfg();
    return bar(player, "Contagion: " + CFG.spread + "x");
  }
  if (typeId === "vc:clipboard" && !target) {
    const an = animalInView(player);
    if (an) {
      const asid = animalStrain(an);
      return bar(player, "This " + an.typeId.replace("minecraft:", "") + (asid ? " is infected with " + STRAINS[asid].short : " looks healthy"));
    }
    try {
      const hb = player.getBlockFromViewDirection({ maxDistance: 8 });
      if (hb && hb.block) {
        const l = larderAt(hb.block);
        if (l) {
          const c = larderContainer(l);
          const list = c ? foodIn(c) : [];
          tell(player, "\u00a7bLarder: " + (list.length ? list.map((f) => f.n + " " + f.id.replace("minecraft:", "")).join(", ") : "empty"));
          return bar(player, "Larder stock: " + (c ? countFood(c) : 0) + " food");
        }
        const S = stationAtBlock(hb.block);
        if (S) {
          tell(player, "\u00a7b" + describeStation(S, now));
          return bar(player, S.type === "well" ? "Well" : "Cistern: level " + S.level.toFixed(1));
        }
        if (isBed(hb.block.typeId) || sneaking) {
          const l = hb.block.location;
          const vc = nearestVillage(player.dimension.id, l.x, l.z, 70);
          if (vc) {
            tell(player, "\u00a7bVillage #" + vc.id + ": " + popLine(vc));
            return bar(player, "Village #" + vc.id + ": " + vc.pop + " of " + (vc.tg ?? "?") + ", max " + (vc.mx ?? "?") + (vc.hl ? ", " + vc.hl + " homeless" : ""));
          }
        }
      }
    } catch (err) {}
    if (sneaking) {
      const pl = player.location;
      const vc = nearestVillage(player.dimension.id, pl.x, pl.z, 70);
      if (vc) {
        tell(player, "\u00a7bVillage #" + vc.id + ": " + popLine(vc));
        return bar(player, "Village #" + vc.id + ": " + vc.pop + " of " + (vc.tg ?? "?") + ", max " + (vc.mx ?? "?") + (vc.hl ? ", " + vc.hl + " homeless" : ""));
      }
    }
    let count = 0;
    for (const [id, st] of cache) {
      let e = null;
      try {
        e = world.getEntity(id);
      } catch (err) {}
      if (!e || e.isValid === false) continue;
      tell(player, "\u00a77" + describe(st, isBaby(e)));
      count++;
    }
    return bar(player, count ? count + " villagers listed in chat" : "No villagers tracked yet");
  }
  if (!target) return bar(player, "Aim at a villager (within 12 blocks)");

  const st = getState(target);
  if (typeId === "vc:clipboard") {
    const text = describe(st, isBaby(target));
    tell(player, "\u00a7b" + text);
    return bar(player, text);
  }
  if (TEST_SYRINGES[typeId]) return labInfect(player, target, TEST_SYRINGES[typeId], now, sneaking); // one per disease, no recipe
  if (typeId === "vc:syringe_mild" || typeId === "vc:syringe_rough") {
    const sevName = typeId === "vc:syringe_rough" ? "rough" : "mild";
    if (st.gi) return bar(player, who(st) + " is already sick with " + (NORO[st.gi.strain || "norwalk"] || NORO.norwalk).short);
    st.strain = "rhino";
    st.stage = "peak";
    st.sev = sevName;
    st.stageEnd = now + stageLen("peak");
    saveState(target, st);
    if (sevName === "rough") fits.set(target.id, { left: 4 }); // rough syringe also starts a fit right away
    dbg(who(st) + " given a " + sevName + " syringe: straight to peak");
    return bar(player, who(st) + ": peak (" + sevName + ")");
  }
  if (typeId === "vc:harvest_basket") {
    // use on a villager: a basket of wheat and carrots in their pack (farmers take it to the larder); sneak: make them hungry
    if (sneaking) {
      st.hunger = 0.3;
      return bar(player, who(st) + " is very hungry");
    }
    const inv = invOf(target);
    if (!inv) return bar(player, "This villager has no pack");
    addItems(inv, "minecraft:wheat", 9);
    addItems(inv, "minecraft:carrot", 3);
    return bar(player, "Gave " + who(st) + " 9 wheat and 3 carrots");
  }
  if (typeId === "vc:cold_remedy") {
    st.fp = null;
    st.gi = null;
    st.quar = 0;
    st.stage = "healthy";
    st.sev = null;
    st.stageEnd = 0;
    saveState(target, st);
    return bar(player, who(st) + " cured");
  }
  if (typeId === "vc:soap") {
    if (sneaking) {
      // sneak = cycle avoidance 0 -> 0.25 -> 0.5 -> 0.75 -> 0.9 (also turns Seekers / extremes into normal villagers)
      const wasSeeker = st.seeker;
      st.seeker = false;
      st.extreme = false;
      st.avoid = wasSeeker ? 0 : cycle(AVOIDS, st.avoid >= 1 ? -1 : st.avoid);
      saveState(target, st);
      return bar(player, who(st) + " avoidance: " + st.avoid.toFixed(2));
    }
    st.germ = cycle(GERMS, st.germ);
    saveState(target, st);
    return bar(player, who(st) + " germaphobe: " + st.germ.toFixed(2));
  }
}

// Using an item in the air / at range: the target is the villager you are looking at
try {
  world.afterEvents.itemUse.subscribe((ev) => {
    const id = ev.itemStack && ev.itemStack.typeId;
    if (id && (TOOL_IDS.has(id) || id === "vc:blood_sample") && aimedAtVaxBlock(ev.source)) return; // handled by the incubator / lab bench
    if (id && KIT_PLACERS[id]) {
      try {
        const hit = ev.source.getBlockFromViewDirection({ maxDistance: 8 });
        if (hit && hit.block) placeKit(ev.source, id, hit.block.dimension, hit.block, hit.face);
      } catch (err) {}
      return;
    }
    if (id && NEW_IN_V4.includes(id)) {
      // fallback if the block-use event does not fire: place on the block you are aiming at
      try {
        const hit = ev.source.getBlockFromViewDirection({ maxDistance: 8 });
        if (hit && hit.block) spawnEgg(ev.source, id, hit.block.dimension, hit.block, hit.face);
      } catch (err) {}
      return;
    }
    if (id === "minecraft:bucket" || id === "minecraft:glass_bottle") {
      captureFill(ev.source, id);
      return;
    }
    if (id === "vc:notebook") {
      if (!villagerInView(ev.source)) openNotebook(ev.source);
      return;
    }
    if (!id || !TOOL_IDS.has(id)) return;
    useItem(ev.source, id, villagerInView(ev.source));
  });
} catch (e) {
  console.warn("[Cold] itemUse unavailable: " + e);
}

// Tapping a villager directly: stop the trade screen from opening while holding a test item
try {
  const be = world.beforeEvents && world.beforeEvents.playerInteractWithEntity;
  if (be) {
    be.subscribe((ev) => {
      if (!TYPES.includes(ev.target.typeId)) return;
      const id = ev.itemStack && ev.itemStack.typeId;
      const p = ev.player;
      const target = ev.target;
      const vanilla = id && (id === "minecraft:name_tag" || id === "minecraft:lead" || id.endsWith("_spawn_egg"));
      if (!vanilla && (id === "vc:notebook" || (p.isSneaking === true && !(id && TOOL_IDS.has(id))))) {
        ev.cancel = true; // sneak + tap (or tap with the notebook): talk instead of trading
        talkTap(p, target);
        return;
      }
      if (id && TOOL_IDS.has(id)) {
        ev.cancel = true;
        system.run(() => useItem(p, id, target));
        return;
      }
      // a villager at the peak of a cold may refuse to open the trade screen
      const keepsTrade = id && (id === "minecraft:name_tag" || id === "minecraft:lead" || id.endsWith("_spawn_egg")); // other add-ons and vanilla uses stay untouched
      if (!keepsTrade && refusesTrade(target)) {
        ev.cancel = true;
        system.run(() => refuseTrade(p, target));
      }
    });
  }
} catch (e) {
  console.warn("[Cold] playerInteractWithEntity unavailable: " + e);
}

// UV lamp: shows contaminated spots as green sparkles for a few seconds
system.runInterval(() => {
  try {
    if (!lamps.size) return;
    const real = system.currentTick;
    const nowT = nowTicks();
    const players = world.getPlayers();
    for (const [pid, until] of lamps) {
      const pl = players.find((q) => q.id === pid);
      if (!pl || real > until) {
        lamps.delete(pid);
        continue;
      }
      for (const rec of surfaces.values()) {
        if (rec[3] !== pl.dimension.id) continue;
        const L = surfLevel(rec, nowT);
        if (L < 0.03 || Math.hypot(rec[4] - pl.location.x, rec[6] - pl.location.z) > 16) continue;
        const n = 1 + Math.floor(L * 3);
        for (let i = 0; i < n; i++) {
          try {
            const fn = FACES[rec[8] === undefined ? 1 : rec[8]];
            pl.dimension.spawnParticle("minecraft:villager_happy", {
              x: rec[4] + 0.5 + (fn[0] ? fn[0] * 0.55 : rnd(-0.4, 0.4)),
              y: rec[5] + 0.5 + (fn[1] ? fn[1] * 0.55 : rnd(-0.4, 0.4)),
              z: rec[6] + 0.5 + (fn[2] ? fn[2] * 0.55 : rnd(-0.4, 0.4)),
            });
          } catch (err) {}
        }
      }
    }
  } catch (err) {
    console.warn("[Cold] lamp error: " + err);
  }
}, 10);

const KIT_PLACERS = { "vc:larder_kit": placeLarder, "vc:well_kit": placeWell, "vc:cistern_kit": placeCistern };
// building a well, cistern or larder for a village earns a little trust there
function placeKit(player, id, dim, block, face) {
  const before = stations.length + larders.length;
  KIT_PLACERS[id](player, dim, block, face);
  if (stations.length + larders.length > before) helpNear(player, block.location.x, block.location.z);
}
try {
  onUseOn((ev) => {
    const id = ev.itemStack && ev.itemStack.typeId;
    try {
      if (id === "minecraft:bucket" || id === "minecraft:glass_bottle") captureFill(ev.source, id);
      else if (id === "minecraft:water_bucket") pourFromPlayer(ev.source, ev.itemStack, ev.block);
    } catch (err) {}
  });
} catch (e) {}
try {
  onUseOn((ev) => {
    const fn = ev.itemStack && KIT_PLACERS[ev.itemStack.typeId];
    if (!fn) return;
    try {
      placeKit(ev.source, ev.itemStack.typeId, ev.block.dimension, ev.block, ev.blockFace);
    } catch (err) {
      console.warn("[Cold] placement error: " + err);
    }
  });
} catch (e) {
  console.warn("[Cold] itemUseOn unavailable: " + e);
}

// Villager eggs: place a Seeker or an Extreme (avoidance 1.0) villager
const FACE = { Up: [0, 1, 0], Down: [0, -1, 0], North: [0, 0, -1], South: [0, 0, 1], East: [1, 0, 0], West: [-1, 0, 0] };
function spawnEgg(player, id, dim, block, face) {
  const key = player.id + id;
  const tNow = system.currentTick;
  if (tNow - (lastUse.get(key) ?? -100) < 8) return; // both egg events may fire for one tap
  lastUse.set(key, tNow);
  const f = FACE[face] || FACE.Up;
  const loc = { x: block.location.x + 0.5 + f[0], y: block.location.y + f[1], z: block.location.z + 0.5 + f[2] };
  const e = dim.spawnEntity("minecraft:villager_v2", loc);
  const st = getState(e);
  if (id === "vc:egg_seeker") {
    st.seeker = true;
    st.extreme = false;
    st.avoid = 0;
  } else {
    st.seeker = false;
    st.extreme = true;
    st.avoid = 1;
  }
  saveState(e, st);
  bar(player, "Spawned " + describe(st, false));
}
try {
  onUseOn((ev) => {
    if (!ev.block || ev.block.typeId !== "vc:lab_bench") return;
    const key = ev.source.id + "bench";
    if (system.currentTick - (lastUse.get(key) ?? -100) < 8) return;
    lastUse.set(key, system.currentTick);
    addBench(ev.block.dimension.id, ev.block.location.x, ev.block.location.y, ev.block.location.z); // benches placed before this version, or by other means
    benchUse(ev.source, ev.block, ev.itemStack);
  });
} catch (e) {
  console.warn("[Cold] itemUseOn unavailable: " + e);
}
try {
  onUseOn((ev) => {
    const id = ev.itemStack && ev.itemStack.typeId;
    if (!NEW_IN_V4.includes(id)) return;
    try {
      spawnEgg(ev.source, id, ev.block.dimension, ev.block, ev.blockFace);
    } catch (err) {
      console.warn("[Cold] egg error: " + err);
    }
  });
} catch (e) {
  console.warn("[Cold] itemUseOn unavailable: " + e);
}

// Give the kit once, the first time each player joins with the pack active
try {
  world.afterEvents.playerSpawn.subscribe((ev) => {
    if (!ev.initialSpawn) return;
    const p = ev.player;
    system.runTimeout(() => {
      // both packs' versions (Dec 21): if the resource pack line shows an older number, or "vc.rp.version", the phone is still using an old
      // resource pack (new sounds and animations will not show): turn the world's resource pack off and on again, or delete the old one
      try {
        p.sendMessage({ rawtext: [{ text: "\u00a77[Cold] behavior pack " + VC_VERSION + ", resource pack " }, { translate: "vc.rp.version" }] });
      } catch (e) {}
      try {
        if (!p.getDynamicProperty("vc:nbk")) {
          giveKit(p, NEW_IN_V38); // everyone gets a notebook once
          p.setDynamicProperty("vc:nbk", true);
        }
        const have = p.getDynamicProperty("vc:kit");
        const hv = typeof have === "number" ? have : have === true ? 2 : 0;
        if (hv >= 8) return;
        // older kit owners only get what is new for them
        const added = [[3, NEW_IN_V3], [4, NEW_IN_V4], [5, NEW_IN_V5], [7, NEW_IN_V7], [8, NEW_IN_V8]];
        giveKit(p, hv === 0 ? null : added.filter(([ver]) => ver > hv).flatMap(([, ids]) => ids));
        p.setDynamicProperty("vc:kit", 8);
        tell(p, "\u00a7a[Cold] Test kit updated. Aim at a villager and use an item.");
      } catch (e) {}
    }, 40);
  });
} catch (e) {
  console.warn("[Cold] playerSpawn unavailable: " + e);
}


// ---------- Villages that live on far from the player (v0.23) ----------
// Three tiers. A village a player has visited keeps a ticking area while the player is within a wide range, so it keeps living.
// An unvisited village just past the normal range gets one too (the first few, nearest first), so it is already alive when the player finds it.
// Every other village is saved data and catches up when a player comes near. A cave that sick villagers are walking to gets one as well.
// A road that links two villages makes both count as visited as soon as one is.
function caveAreaName(c) {
  return "vc_c" + Math.round(c.x / 16) + "_" + Math.round(c.z / 16);
}
function areaCovers(dimId, x, z) {
  for (const a of areas.values()) if (a.dim === dimId && Math.hypot(a.x - x, a.z - z) <= AREA_CHUNKS * 16 + 8) return true;
  return false;
}
function markVisited(en, why) {
  if (en.vis) return;
  en.vis = 1;
  roadsDirty = true;
  dbg(why + " " + vname(en) + " counts as visited");
  for (const o of vil.v) {
    if (o.id !== en.id && !o.vis && o.d === en.d && connected(en.id, o.id)) markVisited(o, "A road links it to " + vname(en) + ":");
  }
}
function areaRun(dimId, cmd) {
  try {
    world.getDimension(dimId).runCommand(cmd);
    return true;
  } catch (err) {
    return false;
  }
}
function saveAreas() {
  try {
    world.setDynamicProperty("vc:areas", JSON.stringify([...areas.entries()].map(([k, a]) => [k, a.dim])));
  } catch (err) {}
}
// areas saved with the world outlast a restart: drop the ones left over from last time, the logic below makes the ones that are wanted
function cleanOldAreas() {
  areasCleaned = true;
  try {
    const raw = world.getDynamicProperty("vc:areas");
    if (typeof raw === "string") for (const [name, dim] of JSON.parse(raw)) areaRun(dim, "tickingarea remove " + name);
    world.setDynamicProperty("vc:areas", "[]");
  } catch (err) {}
}
// villages whose villagers are loaded but too far to simulate (past 64 blocks) are noted, so they can be kept alive: the game loads chunks farther out than it ticks them
function discoverFar(players) {
  for (const pl of players) {
    const dim = pl.dimension.id;
    for (const type of TYPES) {
      let list = [];
      try {
        list = pl.dimension.getEntities({ type, location: pl.location, maxDistance: AREA_RING_MAX });
      } catch (err) {}
      for (const e of list) {
        try {
          if (e.isValid === false || Math.hypot(e.location.x - pl.location.x, e.location.z - pl.location.z) <= SIM_RADIUS) continue;
          if (vil.v.some((c) => c.d === dim && Math.hypot(c.x - e.location.x, c.z - e.location.z) < FAR_SAME)) continue; // an outlying house belongs to the village
          if (vil.v.length >= VILLAGES_MAX) return;
          const en = { id: vil.n++, x: Math.round(e.location.x), z: Math.round(e.location.z), d: dim, u: 0, g: 0, s: 0, p: 0, pop: 1, m: [] };
          vil.v.push(en);
          roadsDirty = true;
          dbg("Noticed " + vname(en) + " far away");
        } catch (err) {}
      }
    }
  }
}
function areaStep(players, real) {
  if (real % AREA_EVERY >= 20) return;
  if (!areasCleaned) cleanOldAreas();
  discoverFar(players);
  const want = [];
  // villages
  for (const en of vil.v) {
    if (en.g) continue;
    let d = Infinity;
    for (const p of players) if (p.dimension.id === en.d) d = Math.min(d, Math.hypot(p.location.x - en.x, p.location.z - en.z));
    if (d === Infinity) continue;
    if (d <= VISIT_RADIUS) markVisited(en, "A player came to");
    const name = "vc_v" + en.id;
    const has = areas.has(name);
    if (en.vis) {
      if (has ? d <= AREA_VISITED_DROP : d <= AREA_VISITED_LOAD) want.push({ name, x: en.x, z: en.z, dim: en.d, kind: "visited", id: en.id, rank: 1, d });
    } else if (has ? d <= AREA_RING_DROP : d >= AREA_RING_MIN && d <= AREA_RING_MAX) want.push({ name, x: en.x, z: en.z, dim: en.d, kind: "ring", id: en.id, rank: 2, d });
  }
  // caves that sick villagers are on their way to, or are waiting at, come first
  for (const t of transit) {
    if (!t.cave) continue;
    const name = caveAreaName(t.cave);
    if (!want.some((w) => w.name === name)) want.push({ name, x: t.cave.x, z: t.cave.z, dim: t.cave.dim, kind: "cave", rank: 0, d: 0 });
  }
  for (const [name, w] of [...caveWait]) {
    if (real - w.t > 600) caveWait.delete(name); // nobody has waited there for 30 seconds: the end has come
    else if (!want.some((x) => x.name === name)) want.push({ name, x: w.x, z: w.z, dim: w.dim, kind: "cave", rank: 0, d: 0 });
  }
  // areas already held win ties by a wide margin, so walking around never swaps them back and forth
  const score = (w) => w.d - (areas.has(w.name) ? 120 : 0);
  want.sort((a, b) => a.rank - b.rank || score(a) - score(b));
  const keep = new Set(want.slice(0, AREA_CAP).map((w) => w.name));
  for (const [name, a] of [...areas]) {
    if (keep.has(name)) continue;
    areaRun(a.dim, "tickingarea remove " + name);
    areas.delete(name);
    if (CFG.debug === "all") dbg("Ticking area " + name + " released");
  }
  for (const w of want.slice(0, AREA_CAP)) {
    if (areas.has(w.name)) {
      areas.get(w.name).kind = w.kind;
      continue;
    }
    const cx = Math.floor(w.x);
    const cz = Math.floor(w.z);
    if (areaRun(w.dim, "tickingarea add circle " + cx + " 64 " + cz + " " + AREA_CHUNKS + " " + w.name)) {
      areas.set(w.name, { x: w.x, z: w.z, dim: w.dim, kind: w.kind, id: w.id });
      if (CFG.debug === "all") dbg("Ticking area " + w.name + " (" + w.kind + ") added");
    }
  }
  saveAreas();
}

// ---------- Villages, hardship and roads (v0.13) ----------
// A village is a group of villagers whose beds are close together. Once a day each loaded village is checked for four needs:
// food, water, healthy workers and shelter. A village that keeps falling short declines: the healthy leave to look for help
// (along a road if one links to a supported village), the sick and frail stay and may die, and an emptied village becomes a ghost town.
// Roads are dirt paths. Now and then two known villages get a road; players can link villages by laying paths with a shovel.
function loadVillages() {
  try {
    const raw = world.getDynamicProperty("vc:vil");
    if (typeof raw === "string") vil = JSON.parse(raw);
    const rr = world.getDynamicProperty("vc:roads");
    if (typeof rr === "string") roads = JSON.parse(rr);
    const tr = world.getDynamicProperty("vc:transit");
    if (typeof tr === "string") transit = JSON.parse(tr);
    const cc = world.getDynamicProperty("vc:cells");
    if (typeof cc === "string" && cc.length) for (const k of cc.split(";")) roadCells.add(k);
  } catch (err) {}
  if (!vil || !Array.isArray(vil.v)) vil = { n: 1, v: [] };
  // one village once counted twice (owner, Dec 15): entries this close are the same village; the newer one and its roads go
  for (let i = vil.v.length - 1; i >= 0; i--) {
    const B = vil.v[i];
    const A = vil.v.find((c, j) => j < i && c.d === B.d && Math.hypot(c.x - B.x, c.z - B.z) < VILLAGE_SAME);
    if (!A) continue;
    A.p = Math.max(A.p || 0, B.p || 0);
    vil.v.splice(i, 1);
    roads = roads.filter((r) => r.a !== B.id && r.b !== B.id);
  }
}
function saveVillages() {
  try {
    world.setDynamicProperty("vc:vil", JSON.stringify(vil, (k, v) => (typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 10) / 10 : v)));
    world.setDynamicProperty("vc:roads", JSON.stringify(roads));
    world.setDynamicProperty("vc:transit", JSON.stringify(transit));
    if (cellsDirty) {
      world.setDynamicProperty("vc:cells", [...roadCells].slice(0, 3000).join(";"));
      cellsDirty = false;
    }
    roadsDirty = false;
  } catch (err) {}
}
const FAR_SAME = 72; // villagers this close to a known village centre are part of it, not a new village
const cellOf = (x, z) => Math.floor(x / CELL) + "," + Math.floor(z / CELL);
function markCell(k) {
  if (roadCells.has(k)) return;
  roadCells.add(k);
  cellsDirty = true;
  connCache = null;
}
const ill = (st) => isSymptomatic(st) || !!st.gi || !!st.fp;
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const vname = (en) => "the village near " + Math.round(en.x) + ", " + Math.round(en.z);

// ---- grouping
function villageStep(all, now, real) {
  // each villager's home position: the nearest bed (looked up a few at a time, because a bed scan is not free)
  let looked = 0;
  const members = [];
  for (const v of all) {
    try {
      if (v.st && v.st.strain === "cave" && v.st.caveAt) continue; // drawn to a cave: no longer part of any village
      let h = homeBed.get(v.e.id);
      if (!h && looked < 6) {
        looked++;
        const b = findBed(v.e);
        const l = v.e.location;
        h = { x: b ? b.x : l.x, z: b ? b.z : l.z, has: !!b };
        homeBed.set(v.e.id, h);
      }
      const l = v.e.location;
      members.push({ v, e: v.e, st: v.st, baby: v.baby, dim: v.e.dimension.id, x: h ? h.x : l.x, z: h ? h.z : l.z, y: l.y, known: !!h, has: h ? h.has : true });
    } catch (err) {}
  }
  // union by distance
  const parent = members.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      if (members[i].dim === members[j].dim && Math.hypot(members[i].x - members[j].x, members[i].z - members[j].z) <= VILLAGE_LINK) parent[find(i)] = find(j);
    }
  }
  const byRoot = new Map();
  members.forEach((m, i) => {
    const r = find(i);
    if (!byRoot.has(r)) byRoot.set(r, []);
    byRoot.get(r).push(m);
  });
  villageGroups = [];
  const matched = new Set();
  for (const list of byRoot.values()) {
    const cx = mean(list.map((m) => m.x));
    const cz = mean(list.map((m) => m.z));
    const dim = list[0].dim;
    let en = null;
    let bd = FAR_SAME;
    for (const c of vil.v) {
      if (c.d !== dim || matched.has(c.id)) continue;
      const d = Math.hypot(c.x - cx, c.z - cz);
      if (d < bd) {
        bd = d;
        en = c;
      }
    }
    if (!en) {
      // part of a village already matched this scan (its villagers were spread out): add them to it, never a "new" village
      const g2 = villageGroups.find((g) => g.dim === dim && Math.hypot(g.entry.x - cx, g.entry.z - cz) < VILLAGE_SAME);
      if (g2) {
        g2.members.push(...list);
        g2.entry.pop = g2.members.length;
        g2.entry.p = Math.max(g2.entry.p || 0, g2.members.length);
        continue;
      }
      if (vil.v.length >= VILLAGES_MAX) continue;
      en = { id: vil.n++, x: cx, z: cz, d: dim, u: 0, g: 0, s: 0, p: 0, pop: 0, m: [], sc: now };
      vil.v.push(en);
      startBedCount(en.id, cx, cz, Math.floor(mean(list.map((m) => m.y))));
      world.sendMessage("\u00a77[Cold] Found " + vname(en) + " (" + list.length + " villager(s)).");
    }
    matched.add(en.id);
    // only part of a big village may be in range: move its centre gently, so it never jumps and splits off a "new" village
    const fresh = !en.pop && !en.p;
    en.x = fresh || list.length >= (en.p || 0) * 0.8 ? cx : en.x + (cx - en.x) * 0.15;
    en.z = fresh || list.length >= (en.p || 0) * 0.8 ? cz : en.z + (cz - en.z) * 0.15;
    en.pop = list.length;
    en.p = Math.max(en.p || 0, list.length);
    if (en.g) {
      en.g = 0;
      en.u = 0;
      en.s = 0;
      world.sendMessage("\u00a7a[Cold] Villagers have come back to " + vname(en) + ".");
    }
    const grp = { entry: en, members: list, x: cx, z: cz, y: Math.floor(mean(list.map((m) => m.y))), dim, born: 0 };
    villageGroups.push(grp);
    if (!en.sc || now < en.sc || now - en.sc > dayLen() * BED_SCAN_DAYS) {
      en.sc = now;
      startBedCount(en.id, grp.x, grp.z, grp.y); // beds and crops, a few times a day
    }
    popStep(grp, now);
    elderStep(grp, now);
    rosterStep(grp, now, all);
  }
  // a struggling village with nobody left (and a player close enough that villagers would be loaded) is a ghost town
  const pls = playerPos;
  for (const en of vil.v) {
    if (matched.has(en.id) || en.g) continue;
    en.pop = 0;
    if (en.u < UNSUP_DECLINE) continue;
    if (pls.some((p) => p.dim === en.d && Math.hypot(p.x - en.x, p.z - en.z) <= GHOST_RANGE)) {
      en.g = 1;
      world.sendMessage("\u00a7c[Cold] " + vname(en).replace(/^./, (c) => c.toUpperCase()) + " is now a ghost town.");
    }
  }
  trustStep(now);
  if (!nextVillageCheck) nextVillageCheck = now + dayLen();
  if (now >= nextVillageCheck) {
    const days = Math.max(1, Math.min(3, Math.floor((now - nextVillageCheck) / dayLen()) + 1));
    nextVillageCheck = now + dayLen();
    dailyVillages(now, days);
  }
  saveVillages();
}
const dayLen = () => Math.max(600, DAY / Math.max(0.01, CFG.speed));

const bedJobs = new Set();
function startBedCount(id, cx, cz, cy) {
  if (bedJobs.has(id)) return;
  bedJobs.add(id);
  try {
    system.runJob(bedCountJob(id, cx, cz, cy));
  } catch (err) {
    bedJobs.delete(id);
  }
}
function* bedCountJob(id, cx, cz, cy) {
  const en0 = vil.v.find((c) => c.id === id);
  if (!en0) {
    bedJobs.delete(id);
    return;
  }
  let n = 0; // beds
  let f = 0; // growing crop plots (farmland with a crop on it)
  let k = 0;
  const R = VILLAGE_LINK + 4;
  try {
    const dim = world.getDimension(en0.d);
    for (let x = Math.floor(cx) - R; x <= Math.floor(cx) + R; x++) {
      for (let z = Math.floor(cz) - R; z <= Math.floor(cz) + R; z++) {
        const bedCol = !((x + z) & 1); // a bed is two neighbouring blocks, so exactly one of them lies on an even square
        for (let y = cy - 2; y <= cy + 3; y++) {
          const farmY = y >= cy - 1 && y <= cy + 1;
          if (!bedCol && !farmY) continue;
          try {
            const b = dim.getBlock({ x, y, z });
            if (b) {
              if (bedCol && isBed(b.typeId)) n++;
              else if (farmY && b.typeId === "minecraft:farmland") {
                const a = dim.getBlock({ x, y: y + 1, z });
                if (a && FARM_CROPS.has(a.typeId)) f++;
              }
            }
          } catch (err) {}
          if (++k % 1500 === 0) yield;
        }
      }
    }
    const en = vil.v.find((c) => c.id === id);
    if (en) {
      en.b = n;
      en.f = f;
    }
  } catch (err) {}
  bedJobs.delete(id);
}

// ---------- Population, breeding and homeless villagers (v0.36) ----------
// How many villagers a village can hold: beds first, then what its food and water can carry. The "comfortable max" leaves a few
// spare beds, and a few extra villagers (2 or 3 in a big village) live in those beds on the same stores: that is the stress.
// A village under its target slowly makes up the difference; after a big loss (a plague) it actively rebuilds. Adults beyond the
// number of beds are homeless: they sleep rough at night, which wears down their immune strength.
function extrasFor(beds) {
  return beds >= POP_EXTRA_BIG ? 3 : beds >= POP_EXTRA_MID ? 2 : 1;
}
function popCapacity(g, now) {
  const en = g.entry;
  if (typeof en.b !== "number") return null; // not scanned yet
  const beds = en.b;
  const ex = extrasFor(beds);
  const sup = villageSupply(g, now);
  // a village nobody has equipped (a generated one) feeds and waters itself: only beds limit it
  const foodCap = sup.equipped ? Math.floor((en.f || 0) * POP_PLOT_FEEDS + sup.items / POP_ITEMS_PER_HEAD) : Infinity;
  const waterCap = sup.equipped ? Math.floor(sup.supply / POP_WATER_PER_HEAD) : Infinity;
  const max = Math.max(0, Math.min(beds - ex, foodCap, waterCap));
  return { beds, ex, foodCap, waterCap, max, target: max > 0 ? max + ex : 0 };
}
function popStep(g, now) {
  const en = g.entry;
  const cap = popCapacity(g, now);
  if (!cap) return;
  en.mx = cap.max;
  en.ex = cap.ex;
  en.tg = cap.target;
  en.cf = Number.isFinite(cap.foodCap) ? cap.foodCap : -1;
  en.cw = Number.isFinite(cap.waterCap) ? cap.waterCap : -1;
  const pop = g.members.length;
  const gap = cap.target - pop;
  const urgent = gap >= Math.max(BREED_URGENT_GAP, Math.ceil(cap.target * BREED_URGENT_SHARE));
  const blocked = !!en.g || en.u >= UNSUP_DECLINE; // a village in decline or a ghost town does not rebuild
  const dr = blocked || gap <= 0 || cap.max <= 0 ? 0 : urgent ? 2 : 1;
  if (dr === 2 && en.dr !== 2) world.sendMessage("\u00a7e[Cold] " + vname(en).replace(/^./, (c) => c.toUpperCase()) + " has lost a lot of villagers and is trying to rebuild (" + pop + " of " + cap.target + ").");
  else if (en.dr === 2 && dr !== 2) world.sendMessage("\u00a7a[Cold] " + vname(en).replace(/^./, (c) => c.toUpperCase()) + " is getting back to size (" + pop + " of " + cap.target + ").");
  en.dr = dr;
  // beds go to the longest-standing adults; the newest are homeless. Children bunk with their family.
  const adults = g.members.filter((m) => !m.baby).sort((a, b) => a.st.n - b.st.n);
  let homeless = 0;
  adults.forEach((m, i) => {
    const h = i >= cap.beds;
    if (h) homeless++;
    setHomeless(m.e, m.st, h);
  });
  for (const m of g.members) if (m.baby) setHomeless(m.e, m.st, false);
  if (homeless && !en.hl) world.sendMessage("\u00a77[Cold] " + homeless + " villager(s) near " + Math.round(en.x) + ", " + Math.round(en.z) + " have no bed.");
  en.hl = homeless;
  g.cap = cap;
  resettleStep(g, now);
}
// a villager who has been without a bed for a while may move to a village with a spare bed, if a road links the two
function resettleStep(g, now) {
  if (CFG.resettle === false || transit.length >= TRANSIT_MAX) return;
  const tod = timeOfDay(now);
  if (tod < 1000 || tod > 11000) return; // they set out by day
  const cand = g.members.filter((m) => m.st.hl && m.st.hs !== undefined && now - m.st.hs > RESETTLE_DAYS * DAY && Math.random() >= (m.st.stub || 0) && !ill(m.st) && !m.st.quar && !m.st.cave && !m.baby);
  if (!cand.length || Math.random() >= RESETTLE_CHANCE) return;
  let best = null;
  let bd = Infinity;
  for (const c of vil.v) {
    if (c.id === g.entry.id || c.g || c.u >= UNSUP_DECLINE || c.d !== g.dim || c.pop <= 0 || typeof c.b !== "number") continue;
    if (c.b <= c.pop + transit.filter((t) => t.to === c.id).length) continue; // no spare bed there
    if (!connected(g.entry.id, c.id)) continue;
    const d = Math.hypot(c.x - g.x, c.z - g.z);
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  if (!best) return;
  const m = cand[Math.floor(Math.random() * cand.length)];
  moveTo(m, g, best, now, "bed");
}
function setHomeless(e, st, h) {
  if (!!st.hl === h) return;
  if (h) {
    st.hl = 1;
    st.hs = nowTicks(); // homeless since
  } else {
    delete st.hl;
    delete st.hs;
  }
  try {
    if (h) e.addTag("vc_homeless");
    else {
      e.removeTag("vc_homeless");
      e.removeTag("vc_sleeping_rough");
    }
  } catch (err) {}
  if (h) dbg(who(st) + " has no bed and is now homeless");
  else {
    rough.delete(e.id);
    dbg(who(st) + " has a bed again");
  }
}
function popLine(c) {
  if (typeof c.b !== "number") return "beds and crops not counted yet";
  const lim = (n) => (n === undefined || n < 0 ? "plenty" : String(n));
  return (
    "beds " + c.b + ", crops " + (c.f || 0) + ", food for " + lim(c.cf) + ", water for " + lim(c.cw) + " -> comfortable max " + (c.mx ?? "?") + " (+" + (c.ex ?? 0) + " extra, target " + (c.tg ?? "?") + "), now " + c.pop +
    (c.hl ? ", " + c.hl + " homeless" : "") + (c.dr === 2 ? ", REBUILDING" : c.dr === 1 ? ", growing slowly" : c.g ? "" : ", at size")
  );
}
function nearestVillage(dimId, x, z, range) {
  let best = null;
  let bd = range;
  for (const c of vil.v) {
    if (c.d !== dimId) continue;
    const d = Math.hypot(c.x - x, c.z - z);
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}

// ---- breeding: two healthy, fed adults walk up to each other, and a baby is born (it costs the village a little food)
function eligibleParent(m, now, cool) {
  const { e, st } = m;
  if (m.baby || st.old || st.hl || st.slumber || st.quar || st.cave || ill(st)) return false; // elders don't start families
  if ((st.weak || 0) >= BREED_WEAK_MAX || st.hunger < BREED_HUNGER_MIN || (st.stress || 0) >= BREED_STRESS_MAX) return false;
  if (st.bred !== undefined && now - st.bred < cool * DAY) return false;
  if (st.fate && st.fate.die) return false;
  try {
    if (e.isSleeping === true || e.isValid === false) return false;
  } catch (err) {}
  return !courts.some((c) => c.a === e.id || c.b === e.id);
}
// the food a birth takes: from the larders near the village first, then from the parents' packs (a generated village pays nothing)
function payBirth(g, a, b, dry) {
  const en = g.entry;
  const srcs = [];
  for (const l of larders) {
    if (l.dim !== g.dim || Math.hypot(l.cx - g.x, l.cz - g.z) > VILLAGE_LINK + 8) continue;
    const c = larderContainer(l);
    if (c) srcs.push(c);
  }
  for (const m of [a, b]) {
    const c = invOf(m.e || m);
    if (c) srcs.push(c);
  }
  const usable = (c) => foodIn(c).filter((f) => f.id !== "vc:tainted_meat"); // tainted meat is kept for study
  if (!popEquipped(g)) return true;
  let need = BIRTH_FOOD;
  let have = 0;
  for (const c of srcs) have += usable(c).reduce((x, f) => x + f.n, 0);
  if (have < need) return false;
  if (dry) return true;
  for (const c of srcs) {
    for (const f of usable(c).reverse()) {
      if (need <= 0) break;
      need -= removeItems(c, f.id, Math.min(f.n, need));
    }
    if (need <= 0) break;
  }
  return true;
}
function popEquipped(g) {
  return villageSupply(g, nowTicks()).equipped;
}
function startCourtship(g, now, real, urgent) {
  const cool = urgent ? BREED_COOLDOWN_URGENT : BREED_COOLDOWN_DAYS;
  const tod = timeOfDay(now);
  if (tod >= ROUGH_FROM - 600 || tod < 600) return false; // families are started by day
  const el = g.members.filter((m) => eligibleParent(m, now, cool));
  if (el.length < 2) return false;
  const a = el[Math.floor(Math.random() * el.length)];
  let b = null;
  let bd = BREED_PAIR_RANGE;
  for (const o of el) {
    if (o === a || o.e.dimension.id !== a.e.dimension.id) continue;
    const d = dist(a.e.location, o.e.location);
    if (d < bd) {
      bd = d;
      b = o;
    }
  }
  if (!b || !payBirth(g, a, b, true)) return false;
  courts.push({ a: a.e.id, b: b.e.id, vid: g.entry.id, start: real, until: real + COURT_SECS * 20, n: 0, urgent });
  dbg(who(a.st) + " and " + who(b.st) + " are starting a family");
  return true;
}
function entOf(id) {
  try {
    const e = world.getEntity(id);
    return e && e.isValid !== false ? e : null;
  } catch (err) {
    return null;
  }
}
function courtStep(real, now) {
  for (let i = courts.length - 1; i >= 0; i--) {
    const c = courts[i];
    const A = entOf(c.a);
    const B = entOf(c.b);
    const g = villageGroups.find((x) => x.entry.id === c.vid);
    const over = !A || !B || !g || real > c.until || A.dimension.id !== B.dimension.id;
    const stop = () => {
      lures.delete(c.a);
      lures.delete(c.b);
      courts.splice(i, 1);
    };
    if (over) {
      stop();
      continue;
    }
    const pa = A.location;
    const pb = B.location;
    const d = Math.hypot(pa.x - pb.x, pa.z - pb.z);
    if (d <= 2.6) {
      stop();
      birth(g, A, B, now, c.urgent);
      continue;
    }
    if (!watched(A, 24) && real - c.start > 200) {
      try {
        B.teleport({ x: pa.x + 1, y: pa.y, z: pa.z }); // nobody is looking and they are stuck: they find each other
      } catch (err) {}
      continue;
    }
    lures.set(c.a, { x: pb.x, y: pb.y, z: pb.z, until: real + 60 });
    lures.set(c.b, { x: pa.x, y: pa.y, z: pa.z, until: real + 60 });
    if (c.n++ % 4 === 0) fxBurst(A, false, "minecraft:villager_happy", 2);
  }
}
function birth(g, A, B, now, urgent) {
  const ma = { e: A, st: getState(A) };
  const mb = { e: B, st: getState(B) };
  const p = A.location;
  const loc = { x: (p.x + B.location.x) / 2, y: p.y, z: (p.z + B.location.z) / 2 };
  let child = null;
  try {
    child = A.dimension.spawnEntity("minecraft:villager_v2<minecraft:entity_born>", loc);
  } catch (err) {}
  if (!child) {
    try {
      child = A.dimension.spawnEntity("minecraft:villager_v2", loc);
      child.triggerEvent("minecraft:entity_born");
    } catch (err) {}
  }
  if (!child) return false;
  if (!isBaby(child)) {
    try {
      child.triggerEvent("minecraft:entity_born");
    } catch (err) {}
    if (!isBaby(child)) {
      try {
        child.remove(); // never leave a grown villager out of thin air
      } catch (err) {}
      console.warn("[Cold] could not spawn a baby villager");
      return false;
    }
  }
  payBirth(g, ma, mb, false);
  ma.st.bred = now;
  mb.st.bred = now;
  saveState(A, ma.st);
  saveState(B, mb.st);
  const cs = getState(child);
  cs.born = now;
  addFam(cs, ma.st.n);
  addFam(cs, mb.st.n);
  addFam(ma.st, cs.n);
  addFam(mb.st, cs.n);
  addFam(ma.st, mb.st.n);
  addFam(mb.st, ma.st.n);
  cs.base = clamp((ma.st.base + mb.st.base) / 2 + rnd(-BABY_BASE_SPREAD, BABY_BASE_SPREAD), 0.4, 0.95);
  cs.stress = 0;
  cs.slept = now;
  saveState(child, cs);
  g.born = (g.born || 0) + 1;
  fxBurst(A, false, "minecraft:villager_happy", 6);
  playSound(A, "mob.villager.yes", 1, 1.2);
  dbg(who(ma.st) + " and " + who(mb.st) + " have a baby (" + who(cs) + ")");
  return true;
}
// once a second: courtships in progress, and each village that is under its target may start a new one
function breedStep(now, real) {
  courtStep(real, now);
  if (CFG.breed === false) return;
  for (const g of villageGroups) {
    const en = g.entry;
    if (!en.dr) continue;
    const pending = courts.filter((c) => c.vid === en.id).length;
    const pop = g.members.length + (g.born || 0) + pending;
    if (pop >= en.tg) continue;
    const lam = en.dr === 2 ? clamp((en.tg - pop) * BREED_URGENT_PER_GAP, BREED_URGENT_MIN, BREED_URGENT_MAX) : BREED_UPKEEP_PER_DAY; // courtships per game day
    if (Math.random() >= (lam * 20) / (dayLen() * BREED_DAY_SHARE)) continue; // families are started by day, so the rate is spread over the daylight hours
    if (pending >= Math.max(1, Math.ceil(g.members.length / 6))) continue;
    startCourtship(g, now, real, en.dr === 2);
  }
}

// ---- homeless: at night they settle somewhere dry (a roof beats open sky) and sleep on the ground
function spotInfo(dim, x, y, z, tick) {
  let roof = false;
  let leaves = false;
  try {
    const top = dim.getTopmostBlock({ x, z });
    if (top && top.y >= y + 2) {
      roof = true;
      leaves = top.typeId.includes("leaves");
    }
  } catch (err) {}
  let walls = 0;
  if (roof) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      for (let k = 1; k <= WALL_REACH; k++) {
        if (solidAt(dim, x + dx * k, y + 1, z + dz * k, tick)) {
          walls++;
          break;
        }
      }
    }
  }
  return { roof, leaves, walls, q: roof ? (walls >= INDOOR_WALLS ? "room" : "roof") : "open" };
}
function findShelter(e) {
  const dim = e.dimension;
  const p = e.location;
  const tick = system.currentTick;
  const fy = Math.floor(p.y);
  const raining = dim.id === "minecraft:overworld" && weatherOf(dim) !== "Clear";
  let best = null;
  const consider = (x0, z0, d) => {
    let y = null;
    let x = x0;
    let z = z0;
    for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      // somewhere to lie down: solid below, two blocks of air above (a post or a trunk in the way: try the next block along)
      for (const dy of [0, 1, -1]) {
        const yy = fy + dy;
        if (solidAt(dim, x0 + ox, yy - 1, z0 + oz, tick) && !solidAt(dim, x0 + ox, yy, z0 + oz, tick) && !solidAt(dim, x0 + ox, yy + 1, z0 + oz, tick)) {
          y = yy;
          x = x0 + ox;
          z = z0 + oz;
          break;
        }
      }
      if (y !== null) break;
    }
    if (y === null) return;
    const info = spotInfo(dim, x, y, z, tick);
    const score = (info.q === "room" ? 5 : info.roof ? (info.leaves ? 3.2 : 3) : raining ? -1 : 0) - d / ROUGH_RANGE;
    if (!best || score > best.score) best = { score, q: info.q, p: { x: x + 0.5, y, z: z + 0.5 } };
  };
  consider(Math.floor(p.x), Math.floor(p.z), 0); // where they stand is the fallback
  // a grid with a spacing of 2 lands inside any roof 3 blocks wide even with a post in the way; only covered columns get a closer look
  for (let dx = -ROUGH_RANGE; dx <= ROUGH_RANGE; dx += 2) {
    for (let dz = -ROUGH_RANGE; dz <= ROUGH_RANGE; dz += 2) {
      const d = Math.hypot(dx, dz);
      if (d > ROUGH_RANGE || d < 1) continue;
      const x = Math.floor(p.x + dx);
      const z = Math.floor(p.z + dz);
      try {
        const top = dim.getTopmostBlock({ x, z });
        if (!top || top.y < fy + 2) continue; // open sky
      } catch (err) {
        continue;
      }
      consider(x, z, d);
    }
  }
  return best;
}
function roughStep(v, now, real) {
  const { e, st } = v;
  let r = rough.get(e.id);
  const tod = timeOfDay(now);
  if (tod < ROUGH_FROM || tod >= ROUGH_TO) {
    if (r) {
      rough.delete(e.id);
      try {
        e.removeTag("vc_sleeping_rough");
      } catch (err) {}
    }
    return;
  }
  try {
    if (e.isSleeping === true) {
      rough.delete(e.id); // found a real bed after all
      return;
    }
  } catch (err) {}
  const day = Math.floor(now / DAY);
  if (!r || r.day !== day) {
    r = { day, spot: null, q: "open", laid: false, walk: 0, alarm: 0 };
    rough.set(e.id, r);
  }
  if (!r.spot) {
    if (shelterAt !== real) {
      shelterAt = real;
      shelterUsed = 0;
    }
    if (shelterUsed >= 2) return; // a couple of shelter searches a second: the rest wait their turn
    shelterUsed++;
    const s = findShelter(e);
    const l = e.location;
    r.spot = s ? s.p : { x: l.x, y: l.y, z: l.z };
    r.q = s ? s.q : "open";
  }
  if (real % 100 < 20 && r.alarm < real) {
    try {
      if (e.dimension.getEntities({ location: e.location, maxDistance: 12, families: ["monster"] }).length) r.alarm = real + 400; // danger: up and about
    } catch (err) {}
  }
  const p = e.location;
  const d = Math.hypot(r.spot.x - p.x, r.spot.z - p.z);
  if (d > 1.8) {
    r.laid = false;
    r.walk++;
    if (r.walk > 60) {
      // cannot get there: lie down where they are (or, with nobody watching, get put there)
      if (!watched(e, 24)) {
        try {
          e.teleport(r.spot);
        } catch (err) {}
      } else {
        r.spot = { x: p.x, y: p.y, z: p.z };
        r.q = spotInfo(e.dimension, Math.floor(p.x), Math.floor(p.y), Math.floor(p.z), system.currentTick).q;
      }
      r.walk = 0;
      return;
    }
    lures.set(e.id, { x: r.spot.x, y: r.spot.y, z: r.spot.z, until: real + 80 });
    return;
  }
  if (r.alarm > real) {
    r.laid = false;
    return;
  }
  r.laid = true;
  st.slept = now;
  try {
    if (!e.hasTag("vc_sleeping_rough")) e.addTag("vc_sleeping_rough"); // hook for a lying-down animation
    e.addEffect("slowness", 40, { amplifier: 250, showParticles: false });
  } catch (err) {}
}

// ---- v0.25 behaviours: the typhoid carrier, the rabid villager's bite, the dusk fluke's pull
function behaviourStep(v, now, real) {
  const { e, st } = v;
  if (st.slumber) return slumberHold(v);
  if (!st.strain && st.stage === "healthy" && Math.random() < IRON_DUST && nearForge(e, real)) exposeTo(v, now, "ironlung", 1, "iron dust from the forge", 1, null);
  if (st.strain && sdef(st).slumber && (st.stage === "early" || st.stage === "peak")) drowsyStep(v, now);
  if (st.carrier && Math.random() < 0.05 && handsLevel(st, now) < CARRIER_HANDS * 0.8) setHands(st, CARRIER_HANDS, now, st.carrier);
  if (!st.strain || !isSymptomatic(st)) return;
  const d = sdef(st);
  if (d.rabid && (st.stage === "peak" || st.stage === "recovery") && Math.random() < RABIES_BITE_RATE) {
    for (const o of lastAll || []) {
      try {
        if (o.e.id === e.id || o.e.dimension.id !== e.dimension.id || dist(o.e.location, e.location) > 2.5) continue;
        o.e.applyDamage(1);
        exposeTo(o, now, "rabies", RABIES_BITE, "a bite from a rabid villager", 0.8, null);
        dbg(who(st) + " bites " + who(o.st));
        break;
      } catch (err) {}
    }
  }
  if (d.wander && st.stage === "early") {
    // restless: set off for a spot about 25 blocks from where it started, then stand there
    if (!st.wo) {
      const ang = Math.random() * Math.PI * 2;
      st.wo = { x: e.location.x + Math.cos(ang) * 25, z: e.location.z + Math.sin(ang) * 25 };
    }
    if (Math.hypot(st.wo.x - e.location.x, st.wo.z - e.location.z) > 3) lures.set(e.id, { x: st.wo.x, y: e.location.y, z: st.wo.z, until: system.currentTick + 120 });
  }
  if (d.fluke && (st.stage === "peak" || st.stage === "recovery")) flukePull(v, now);
}
// SLEEPING WILLOW: drowsy by day (yawns, but they hold out), and the first time they fall asleep they stay asleep
function drowsyStep(v, now) {
  const { e, st } = v;
  if (Math.random() < 0.06) fxBurst(e, false, "minecraft:basic_smoke_particle", 2); // a yawn
  if (e.isSleeping === true) {
    const l = e.location;
    st.slumber = { x: l.x, y: l.y, z: l.z };
    st.stage = "peak";
    st.stageEnd = 1e15; // never advances
    try {
      e.addTag("vc_slumber"); // hook for a sleeping animation
    } catch (err) {}
    saveState(e, st);
    world.sendMessage("\u00a79[Cold] " + who(st) + " has fallen into a Sleeping Willow slumber and will not wake.");
  }
}
function slumberHold(v) {
  const { e, st } = v;
  const s = st.slumber;
  try {
    const l = e.location;
    if (Math.hypot(l.x - s.x, l.z - s.z) > 0.5 || Math.abs(l.y - s.y) > 0.8) e.teleport({ x: s.x, y: s.y, z: s.z });
    e.addEffect("slowness", 100, { amplifier: 250, showParticles: false });
    if (!e.hasTag("vc_slumber")) e.addTag("vc_slumber");
  } catch (err) {}
}
function wakeVillager(e, st, now) {
  st.slumber = undefined;
  st.stage = "recovery";
  st.stageEnd = now + stageLen("recovery", "sleepwillow");
  try {
    e.removeTag("vc_slumber");
    e.removeEffect("slowness");
  } catch (err) {}
  saveState(e, st);
}
// at night the parasite drags the villager toward the nearest hostile mob, or out into the dark
function flukePull(v, now) {
  const { e, st } = v;
  const tod = timeOfDay(now);
  if (tod < CAVE_NIGHT_FROM || tod > CAVE_NIGHT_TO) return;
  let target = null;
  try {
    let bd = Infinity;
    for (const z of e.dimension.getEntities({ location: e.location, maxDistance: FLUKE_RANGE, families: ["monster"] })) {
      const d = dist(z.location, e.location);
      if (d < bd) {
        bd = d;
        target = z.location;
      }
    }
  } catch (err) {}
  if (!target) {
    if (st.flukeDir === undefined) st.flukeDir = Math.random() * Math.PI * 2;
    target = { x: e.location.x + Math.cos(st.flukeDir) * 12, y: e.location.y, z: e.location.z + Math.sin(st.flukeDir) * 12 };
  }
  lures.set(e.id, { x: target.x, y: target.y, z: target.z, until: system.currentTick + 120 });
}

// ---- what a village has in store: food items (larders and packs), water supply, and whether anyone has equipped it
function villageSupply(g, now) {
  const mem = g.members;
  let items = 0;
  let unknown = false;
  for (const l of larders) {
    if (l.dim !== g.dim || Math.hypot(l.cx - g.x, l.cz - g.z) > VILLAGE_LINK + 8) continue;
    const c = larderContainer(l);
    if (c) items += countFood(c);
    else unknown = true;
  }
  for (const m of mem) items += m.st.carry || 0;
  // a village nobody has equipped has its own farms and well: generated villages sustain themselves
  const equipped = unknown || larders.some((l) => l.dim === g.dim && Math.hypot(l.cx - g.x, l.cz - g.z) <= VILLAGE_LINK + 8) || stations.some((S) => S.dim === g.dim && Math.hypot(S.x - g.x, S.z - g.z) <= VILLAGE_LINK + 8);
  // water: wells and cisterns that can keep up with everyone (a well gives a few units a day, a drink is half a unit)
  let supply = 0;
  for (const S of stations) {
    if (S.dim !== g.dim || Math.hypot(S.x - g.x, S.z - g.z) > VILLAGE_LINK + 8) continue;
    const w = S.level > 0 ? stationWater(S, now) : null;
    if (S.level > 0 && (!w || w.q < 0.25)) continue;
    supply += Math.min(S.level, 3) + (S.type === "well" ? WELL_SEEP_PER_DAY : S.riv && S.riv.spot ? POUR_UNITS : 0);
  }
  return { items, unknown, equipped, supply };
}

// ---- the four needs
function checkNeeds(g, now) {
  const mem = g.members;
  const pop = mem.length;
  const miss = [];
  const { items, unknown, equipped, supply } = villageSupply(g, now);
  // food: a stocked larder (or crops in packs) for everyone, or villagers who are well fed anyway
  if (!(!equipped || unknown || items >= pop || mean(mem.map((m) => m.st.hunger)) >= 0.6)) miss.push("food");
  // water: or villagers who are not thirsty anyway
  if (!(!equipped || supply >= pop * 1.7 || mean(mem.map((m) => m.st.thirst || 0)) < 0.6)) miss.push("water");
  // workers: enough adults well enough to farm, carry water and bake
  const adults = mem.filter((m) => !m.baby);
  const able = adults.filter((m) => (!ill(m.st) || (!m.st.gi && (sdef(m.st).mild || (TAXONOMY[m.st.strain] && TAXONOMY[m.st.strain].cat === "common")))) && (m.st.weak || 0) < 0.4); // common diseases are worked through // the mild food diseases never stop a village working // hunger and thirst are their own needs: they must not count twice
  if (!adults.length || able.length / adults.length < WORKERS_MIN) {
    miss.push("workers");
    if (adults.length && able.length / adults.length < WORKERS_CRISIS) miss.push("outbreak"); // a plague has taken most of the grown-ups: the village is in real trouble
  }
  // shelter: about one bed for everyone (counted by scanning the village once a day, a bit at a time)
  if (typeof g.entry.b === "number" && g.entry.b < Math.ceil(pop * 0.9)) miss.push("shelter");
  return miss;
}

function dailyVillages(now, days) {
  for (const g of villageGroups) {
    const en = g.entry;
    const was = en.u >= UNSUP_DECLINE;
    const miss = checkNeeds(g, now);
    en.m = miss;
    if (!miss.length) en.u = Math.max(0, en.u - days);
    else {
      // one missing need is a slow slide (stores and neighbours cover it); two or more, or a plague, ramp up
      en.k = (en.k || 0) + days;
      const rate = miss.length >= 3 ? 2 : miss.length === 2 ? 1 : ONE_NEED_HARDSHIP;
      en.u = Math.min(12, en.u + rate * (1 + Math.min(en.k, 10) * NEGLECT_RAMP) * days);
      if (miss.every((x) => x === "workers" || x === "outbreak")) en.u = Math.min(en.u, UNSUP_DECLINE - 0.5); // an illness alone never empties a village: only real shortages do
    }
    if (!miss.length) en.k = 0;
    const declining = en.u >= UNSUP_DECLINE;
    if (declining && !was) {
      en.s = 1;
      world.sendMessage("\u00a7e[Cold] " + vname(en).replace(/^./, (c) => c.toUpperCase()) + " is struggling (short of " + miss.join(", ") + ").");
    } else if (!declining && was) {
      en.s = 0;
      world.sendMessage("\u00a7a[Cold] " + vname(en).replace(/^./, (c) => c.toUpperCase()) + " is back on its feet.");
    }
    if (declining) decline(g, now);
    else if (miss.length) for (const m of g.members) m.st.stress = clamp((m.st.stress || 0) + 0.02, 0, 0.6);
    aidFor(g, now);
  }
  roadChances();
}

// ---- decline: some leave, some stay and suffer
function decline(g, now) {
  const en = g.entry;
  for (const m of g.members.slice()) {
    const { e, st } = m;
    try {
      st.stress = clamp((st.stress || 0) + 0.05, 0, 0.6);
      const unwell = ill(st) || (st.weak || 0) >= 0.4 || st.hunger < 0.1 || (st.thirst || 0) > 1.3;
      const canGo = !m.baby && !ill(st) && (st.weak || 0) < 0.4 && !st.quar && (st.stub || 0) < STUB_STAY; // the most stubborn never go // hunger and thirst do not stop anyone from leaving: they are why they go
      if (canGo && Math.random() < Math.min(0.8, LEAVE_BASE * (0.5 + (st.base || 0.6)) * (1 + (en.u - UNSUP_DECLINE) * 0.15) * (1 - (st.stub || 0)) * (mythEffect(st, "leave+") ? 1.6 : 1))) { // "this village is cursed"
        leaveVillage(m, g, now);
        continue;
      }
      const supplyShort = (en.m || []).some((x) => x === "food" || x === "water" || x === "shelter"); // a plague alone does not starve a village: its own death rolls cover that
      if (supplyShort && en.u >= STAY_DEATH_AFTER && (unwell || m.baby) && Math.random() < STAY_DEATH_CHANCE) {
        world.sendMessage("\u00a7c[Cold] " + who(st) + " did not survive the hardship in " + vname(en) + ".");
        witnessDeath(m.v, now);
        errands.delete(e.id);
        e.kill();
      }
    } catch (err) {}
  }
}
function connected(aId, bId) {
  if (!connCache) connCache = new Map();
  const key = aId < bId ? aId + "|" + bId : bId + "|" + aId;
  if (connCache.has(key)) return connCache.get(key);
  const A = vil.v.find((c) => c.id === aId);
  const B = vil.v.find((c) => c.id === bId);
  let ok = false;
  if (A && B) {
    const anchor = (en) => {
      const set = new Set();
      const R0 = Math.round(VILLAGE_LINK * 0.6); // the village core (houses and streets)
      const r = Math.ceil(R0 / CELL);
      const cx = Math.floor(en.x / CELL);
      const cz = Math.floor(en.z / CELL);
      for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (Math.hypot(dx * CELL, dz * CELL) <= R0) set.add(cx + dx + "," + (cz + dz));
      return set;
    };
    const SA = anchor(A);
    const SB = anchor(B);
    const seen = new Set(SA);
    const queue = [...SA];
    outer: for (let qi = 0; qi < queue.length && queue.length < 8000; qi++) {
      const [x, z] = queue[qi].split(",").map(Number);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const k = x + dx + "," + (z + dz);
          if (seen.has(k)) continue;
          if (SB.has(k)) {
            ok = true;
            break outer;
          }
          if (roadCells.has(k)) {
            seen.add(k);
            queue.push(k);
          }
        }
      }
    }
  }
  connCache.set(key, ok);
  return ok;
}
function nearestSupported(g) {
  let best = null;
  let bd = Infinity;
  for (const c of vil.v) {
    if (c.id === g.entry.id || c.g || c.u >= UNSUP_DECLINE || c.d !== g.dim || c.pop <= 0) continue;
    if (typeof c.b === "number" && c.b <= c.pop + transit.filter((t) => t.to === c.id).length) continue; // no spare bed there
    const d = Math.hypot(c.x - g.x, c.z - g.z);
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best ? { en: best, d: bd } : null;
}
// villagers walking out of a village they have left (owner, Dec 14: "show them actually leaving not just disappearing"):
// id -> { e, to, w, until, born }. They walk away toward where they're going (or straight out of the village), and are
// removed only once no player can see them (far off, or behind a hill or wall); after DEPART_MAX_SECS they go anyway.
const departing = new Map();
function seenByPlayer(e) {
  const p = e.location;
  for (const pl of world.getPlayers()) {
    try {
      if (pl.dimension.id !== e.dimension.id) continue;
      const d = dist(pl.location, p);
      if (d > DEPART_SEEN_R) continue;
      if (d < 12) return true;
      const head = pl.getHeadLocation();
      const to = { x: p.x - head.x, y: p.y + 1.5 - head.y, z: p.z - head.z };
      const n = Math.hypot(to.x, to.y, to.z);
      const v = pl.getViewDirection();
      if ((to.x * v.x + to.y * v.y + to.z * v.z) / n < 0.45) continue; // not looking that way
      const hit = pl.dimension.getBlockFromRay(head, { x: to.x / n, y: to.y / n, z: to.z / n }, { maxDistance: n - 1, includeLiquidBlocks: false, includePassableBlocks: false });
      if (!hit) return true; // nothing in between
    } catch (err) {
      return true;
    }
  }
  return false;
}
function departRemove(e) {
  try {
    e.remove();
  } catch (err) {
    try {
      e.kill();
    } catch (err2) {}
  }
}
system.runInterval(() => {
  const real = system.currentTick;
  for (const [id, d] of departing) {
    const e = d.e;
    if (!e || e.isValid === false) {
      departing.delete(id);
      continue;
    }
    try {
      const far = Math.hypot(e.location.x - d.from.x, e.location.z - d.from.z);
      const arrived = Math.hypot(e.location.x - d.to.x, e.location.z - d.to.z) < 3;
      if (real > d.until || ((far > DEPART_MIN_DIST || arrived || real - d.born > 600) && !seenByPlayer(e))) {
        departing.delete(id);
        departRemove(e);
        continue;
      }
      if (!arrived) stepToward(e, d.to, 0.12);
      else holdStill(e, d.to.x + (d.to.x - d.from.x), d.to.z + (d.to.z - d.from.z));
    } catch (err) {
      departing.delete(id);
      departRemove(e);
    }
  }
}, 5);
function leaveVillage(m, g, now) {
  const { e, st } = m;
  const tgt = nearestSupported(g);
  saveState(e, st);
  const saved = e.getDynamicProperty("vc:data");
  let how = null;
  if (tgt) how = connected(g.entry.id, tgt.en.id) ? "road" : tgt.d <= TREK_MAX ? "trek" : null;
  errands.delete(e.id);
  dropErrand(e.id);
  goneNow(e, st, "l");
  if (how === "road" && transit.length < TRANSIT_MAX) {
    transit.push({ s: saved, nm: (e.nameTag || "").startsWith("\u00a7") ? who(getState(e)) : e.nameTag || "", lk: captureLook(e), to: tgt.en.id, at: now + (tgt.d * TRANSIT_TICKS_PER_BLOCK) / ROAD_SPEED / Math.max(0.01, CFG.speed), via: "road", tries: 0 });
    world.sendMessage("\u00a7e[Cold] " + who(st) + " leaves " + vname(g.entry) + " along the road toward " + vname(tgt.en) + ".");
  } else if (how === "trek" && transit.length < TRANSIT_MAX && Math.random() < TREK_SUCCESS) {
    transit.push({ s: saved, nm: (e.nameTag || "").startsWith("\u00a7") ? who(getState(e)) : e.nameTag || "", lk: captureLook(e), to: tgt.en.id, at: now + (tgt.d * TRANSIT_TICKS_PER_BLOCK * 1.5) / Math.max(0.01, CFG.speed), via: "trek", tries: 0 });
    world.sendMessage("\u00a7e[Cold] " + who(st) + " sets out across open country toward " + vname(tgt.en) + ".");
  } else {
    world.sendMessage("\u00a7e[Cold] " + who(st) + " leaves " + vname(g.entry) + " to look for help elsewhere and is not seen again.");
  }
  // they pack up and walk out, toward the village they're bound for or straight away from this one's middle
  try {
    const p = e.location;
    let ax = tgt ? tgt.en.x - p.x : p.x - g.x;
    let az = tgt ? tgt.en.z - p.z : p.z - g.z;
    const n = Math.hypot(ax, az) || 1;
    if (n < 1) ax = 1;
    const to = { x: p.x + (ax / n) * DEPART_DIST, y: p.y, z: p.z + (az / n) * DEPART_DIST };
    const real = system.currentTick;
    departing.set(e.id, { e, from: { x: p.x, z: p.z }, to, w: {}, until: real + DEPART_MAX_SECS * 20, born: real });
    e.addTag("vc_leaving");
  } catch (err) {
    departRemove(e);
  }
  roadsDirty = true;
}
// people on the road arrive when the destination is loaded (a player is near it)
function transitStep(now, real) {
  if (!transit.length || real % 100 >= 20) return;
  for (let i = transit.length - 1; i >= 0; i--) {
    const t = transit[i];
    if (now < t.at) continue;
    if (t.cave) {
      // a villager drawn to a cave arrives when someone is near it
      if (!playerPos.some((p) => p.dim === t.cave.dim && Math.hypot(p.x - t.cave.x, p.z - t.cave.z) <= 60) && !areaCovers(t.cave.dim, t.cave.x, t.cave.z)) continue;
      try {
        const ne = world.getDimension(t.cave.dim).spawnEntity((t.lk && t.lk.ty) || "minecraft:villager_v2", caveArrival(t.cave));
        if (typeof t.s === "string") ne.setDynamicProperty("vc:data", t.s);
        if (t.nm) ne.nameTag = t.nm;
        applyLook(ne, t.lk);
        transit.splice(i, 1);
      } catch (err) {
        if (++t.tries > 5) transit.splice(i, 1);
      }
      continue;
    }
    const en = vil.v.find((c) => c.id === t.to);
    if (!en) {
      transit.splice(i, 1);
      continue;
    }
    if (!playerPos.some((p) => p.dim === en.d && Math.hypot(p.x - en.x, p.z - en.z) <= 60) && !areaCovers(en.d, en.x, en.z)) continue;
    try {
      const dim = world.getDimension(en.d);
      const x = Math.floor(en.x + rnd(-3, 3));
      const z = Math.floor(en.z + rnd(-3, 3));
      const top = dim.getTopmostBlock({ x, z });
      const ne = dim.spawnEntity((t.lk && t.lk.ty) || "minecraft:villager_v2", { x: x + 0.5, y: (top ? top.y : 64) + 1, z: z + 0.5 });
      if (typeof t.s === "string") ne.setDynamicProperty("vc:data", t.s);
      if (t.nm) ne.nameTag = t.nm;
      applyLook(ne, t.lk);
      let n = "A villager";
      try {
        n = who(JSON.parse(t.s));
      } catch (err) {}
      world.sendMessage("\u00a7a[Cold] " + n + " arrives in " + vname(en) + (t.via === "road" ? " by road" : " after a long trek") + ".");
      transit.splice(i, 1);
    } catch (err) {
      if (++t.tries > 5) transit.splice(i, 1);
    }
  }
  roadsDirty = true;
}

// ---- aid: a supported village on the same road network sends food
function aidFor(g, now) {
  const en = g.entry;
  if (!en.m.includes("food")) return;
  const dst = larders.find((l) => l.dim === g.dim && Math.hypot(l.cx - g.x, l.cz - g.z) <= VILLAGE_LINK + 8);
  const dc = dst ? larderContainer(dst) : null;
  if (!dc) return;
  for (const S of villageGroups) {
    if (S === g || S.entry.u >= UNSUP_DECLINE || S.dim !== g.dim || !connected(en.id, S.entry.id)) continue;
    const sl = larders.find((l) => l.dim === S.dim && Math.hypot(l.cx - S.x, l.cz - S.z) <= VILLAGE_LINK + 8);
    const sc = sl ? larderContainer(sl) : null;
    if (!sc) continue;
    let spare = countFood(sc) - S.members.length * AID_KEEP_PER_VILLAGER;
    let sent = 0;
    for (let i = 0; i < sc.size && spare > 0 && sent < AID_MAX; i++) {
      const it = sc.getItem(i);
      if (!it || FOOD_VALUE[it.typeId] === undefined) continue;
      const take = Math.min(it.amount, spare, AID_MAX - sent);
      try {
        dc.addItem(new ItemStack(it.typeId, take));
      } catch (err) {
        break;
      }
      if (take >= it.amount) sc.setItem(i, undefined);
      else {
        it.amount -= take;
        sc.setItem(i, it);
      }
      spare -= take;
      sent += take;
    }
    if (sent > 0) {
      world.sendMessage("\u00a7a[Cold] " + sent + " food arrives in " + vname(en) + " from " + vname(S.entry) + " along the road.");
      return;
    }
  }
}

// ---- roads
function roadPts(R) {
  const A = vil.v.find((c) => c.id === R.a);
  const B = vil.v.find((c) => c.id === R.b);
  if (!A || !B) return [];
  const dx = B.x - A.x;
  const dz = B.z - A.z;
  const L = Math.max(1, Math.hypot(dx, dz));
  const amp = Math.min(8, L / 8);
  const pts = [];
  let last = "";
  for (let i = 6; i <= L - 6; i++) {
    const t = i / L;
    const off = Math.sin(t * Math.PI * 3 + R.s) * amp * Math.sin(t * Math.PI);
    const x = Math.round(A.x + dx * t + (-dz / L) * off);
    const z = Math.round(A.z + dz * t + (dx / L) * off);
    const k = x + "," + z;
    if (k !== last) pts.push([x, z]);
    last = k;
  }
  return pts;
}
// now and then two known villages that are not linked get a road (more likely the more you explore)
function roadChances() {
  if (CFG.wildRoads === false) return; // tests: no roads appearing on their own
  if (roads.length >= ROADS_MAX) return;
  for (let i = 0; i < vil.v.length; i++) {
    for (let j = i + 1; j < vil.v.length; j++) {
      const A = vil.v[i];
      const B = vil.v[j];
      if (A.d !== B.d || A.g || B.g) continue;
      const d = Math.hypot(A.x - B.x, A.z - B.z);
      if (d < ROAD_MIN || d > ROAD_MAX) continue;
      if (roads.some((r) => (r.a === A.id && r.b === B.id) || (r.a === B.id && r.b === A.id)) || connected(A.id, B.id)) continue;
      if (Math.random() < ROAD_CHANCE && roads.length < ROADS_MAX) {
        roads.push({ a: A.id, b: B.id, s: Math.round(Math.random() * 600) / 100, i: 0, done: 0 });
        roadsDirty = true;
        dbg("A road is being laid between " + vname(A) + " and " + vname(B));
      }
    }
  }
}
// water under a road tile: returns the topmost water block of that column, or null if it is dry
const WET_IDS = new Set(["minecraft:water", "minecraft:flowing_water", "minecraft:ice", "minecraft:frosted_ice"]);
const DOCK_LEN = 3; // planks of dock at each shore
function waterSurface(top) {
  try {
    let b = top;
    if (!WET_IDS.has(b.typeId)) {
      const a = b.above();
      if (!a || !WET_IDS.has(a.typeId)) return null;
      b = a;
    }
    for (let k = 0; k < 8; k++) {
      const a = b.above();
      if (a && WET_IDS.has(a.typeId)) b = a;
      else break;
    }
    return b;
  } catch (err) {
    return null;
  }
}
function dockPlank(b) {
  try {
    b.setType("minecraft:oak_planks");
  } catch (err) {}
}
let roadSaveCtr = 0;
function roadStep(real) {
  let any = false;
  for (const R of roads) {
    if (R.done) continue;
    const pts = roadPts(R);
    if (!pts.length) {
      R.done = 1;
      continue;
    }
    let placed = 0;
    // a road is really built, a stretch at a time over the days (owner, Dec 15: "a Minecraft day has to pass to make progress")
    const nowT = nowTicks();
    if (R.t0 === undefined) R.t0 = nowT - Math.round((R.i / ROAD_TILES_PER_DAY) * DAY);
    const allowed = Math.floor(((nowT - R.t0) / DAY) * ROAD_TILES_PER_DAY);
    while (R.i < pts.length && R.i < allowed && placed < ROAD_TILES_PER_SEC) {
      const [x, z] = pts[R.i];
      if (!playerPos.some((p) => Math.hypot(p.x - x, p.z - z) <= 80)) break;
      let top = null;
      try {
        top = world.getDimension("minecraft:overworld").getTopmostBlock({ x, z });
      } catch (err) {
        break; // not loaded yet: continue when a player is closer
      }
      // water ahead: no dirt over the water. The road stops at the shore with a short dock (and one at the far shore), and carries on from dry land
      const surf = top ? waterSurface(top) : null;
      if (surf) {
        R.w = (R.w || 0) + 1;
        if (R.w <= DOCK_LEN) dockPlank(surf);
        markCell(cellOf(x, z));
        R.i++;
        placed++;
        any = true;
        continue;
      }
      if (R.w) {
        // back on land: a short landing dock on the last wet tiles before the shore
        for (let k = 1; k <= Math.min(R.w, DOCK_LEN); k++) {
          const q = pts[R.i - k];
          if (!q) break;
          try {
            const tb = world.getDimension("minecraft:overworld").getTopmostBlock({ x: q[0], z: q[1] });
            const sf = tb ? waterSurface(tb) : null;
            if (sf) dockPlank(sf);
          } catch (err) {}
        }
        R.w = 0;
      }
      if (top && PATH_CONVERTIBLE.has(top.typeId)) {
        try {
          top.setType(pathId);
        } catch (err) {
          pathId = pathId === "minecraft:grass_path" ? "minecraft:dirt_path" : "minecraft:grass_path";
          try {
            top.setType(pathId);
          } catch (err2) {}
        }
      }
      markCell(cellOf(x, z));
      R.i++;
      placed++;
      any = true;
    }
    if (R.i >= pts.length) {
      R.done = 1;
      const A = vil.v.find((c) => c.id === R.a);
      const B = vil.v.find((c) => c.id === R.b);
      if (A && B) world.sendMessage("\u00a7a[Cold] A dirt road now links " + vname(A) + " and " + vname(B) + ".");
    }
  }
  if (any) roadsDirty = true;
  if ((roadsDirty || cellsDirty) && ++roadSaveCtr >= 10) {
    roadSaveCtr = 0;
    saveVillages();
  }
}
// players link villages by laying paths with a shovel
try {
  onUseOn((ev) => {
    const id = ev.itemStack && ev.itemStack.typeId;
    if (!id || !id.endsWith("_shovel")) return;
    try {
      const b = ev.block;
      if (!PATH_CONVERTIBLE.has(b.typeId) && !PATH_IDS.has(b.typeId)) return;
      const x = Math.floor(b.location.x);
      const z = Math.floor(b.location.z);
      const k = cellOf(x, z);
      if (roadCells.has(k)) return;
      let set = cellTiles.get(k);
      if (!set) {
        set = new Set();
        cellTiles.set(k, set);
        if (cellTiles.size > 400) cellTiles.delete(cellTiles.keys().next().value);
      }
      set.add(x + "," + z);
      if (set.size >= CELL_MIN_TILES) {
        markCell(k);
        cellTiles.delete(k);
      }
    } catch (err) {}
  });
} catch (e) {
  console.warn("[Cold] shovel paths unavailable: " + e);
}
function villageReport(say) {
  if (!vil.v.length) return say("No villages known yet. Walk near some villagers.");
  for (const c of vil.v) {
    say("\u00a7b#" + c.id + " at " + Math.round(c.x) + ", " + Math.round(c.z) + ": " + (c.g ? "GHOST TOWN" : c.pop + " villager(s)") + ", hardship " + (Math.round(c.u * 10) / 10) + (c.m && c.m.length ? ", short of " + c.m.join(", ") : ", all needs met") + ", peak " + c.p);
    if (!c.g) say("\u00a77   " + popLine(c));
  }
  for (const r of roads) say("\u00a77Road #" + r.a + " to #" + r.b + ": " + (r.done ? "built" : "being laid"));
  for (let i = 0; i < vil.v.length; i++) for (let j = i + 1; j < vil.v.length; j++) if (vil.v[i].d === vil.v[j].d && connected(vil.v[i].id, vil.v[j].id)) say("\u00a7a#" + vil.v[i].id + " and #" + vil.v[j].id + " are linked by road");
  say("\u00a77" + roadCells.size + " road cell(s), " + transit.length + " on the road");
}


// ---------- Cave critter disease (v0.17) ----------
// A zombie with an open cut taints crops and larders it walks over. Raw food from them starts the disease. Stage 1: bloody cough, light sensitivity, bed rest by day.
// Stage 2: out only at night, called to a cave. Late: waits at the cave (or boarded up at home) until the end: death and a blood puddle (45%) or a zombie (45%). 10% recover.
function farmKey(dimId, x, z) {
  return dimId + ":" + Math.floor(x / CAVE_FARM_CELL) + "," + Math.floor(z / CAVE_FARM_CELL);
}
function loadCave() {
  try {
    const raw = world.getDynamicProperty("vc:cave");
    if (typeof raw !== "string") return;
    const o = JSON.parse(raw);
    for (const [k, t] of o.f || []) caveFarms.set(k, t);
    for (const [k, t] of o.l || []) caveLarders.set(k, t);
    for (const [k, t] of o.s || []) caveSites.set(k, t);
  } catch (err) {}
}
function saveCave() {
  if (!caveDirty) return;
  caveDirty = false;
  try {
    world.setDynamicProperty("vc:cave", JSON.stringify({ f: [...caveFarms], l: [...caveLarders], s: [...caveSites] }));
  } catch (err) {}
}
function markLarderCave(L, now) {
  const k = L.dim + ":" + L.cx + "," + L.cy + "," + L.cz;
  if (!caveLarders.has(k)) {
    caveLarders.set(k, now);
    caveDirty = true;
    dbg("The larder at " + L.cx + ", " + L.cz + " is tainted with cave critter disease");
  }
}
function markFarmCave(dimId, x, z, now) {
  const k = farmKey(dimId, x, z);
  if (!caveFarms.has(k) || now - caveFarms.get(k) > DAY) {
    caveFarms.set(k, now);
    caveDirty = true;
    dbg("A farm patch near " + Math.floor(x) + ", " + Math.floor(z) + " is tainted with cave critter disease");
  }
}
function cutOnEntity(e, now) {
  try {
    const t = e.getDynamicProperty("vc:cut");
    return typeof t === "number" && now - t < CUT_DAYS * DAY;
  } catch (err) {
    return false;
  }
}
function isVillagerType(id) {
  return id === "minecraft:villager_v2" || id === "minecraft:villager" || id === EDU_TYPE || id === SCI_TYPE;
}
// a hit has a small chance to leave a cut (villagers, players and zombies alike)
try {
  if (world.afterEvents.entityHurt)
    world.afterEvents.entityHurt.subscribe((ev) => {
    try {
      const victim = ev.hurtEntity;
      const att = ev.damageSource && ev.damageSource.damagingEntity;
      if (!victim || !att || !(ev.damage > 0) || Math.random() >= CAVE_CUT_HIT) return;
      const now = nowTicks();
      if (isVillagerType(victim.typeId)) {
        const st = getState(victim);
        if (st) {
          st.cut = now;
          saveState(victim, st);
          dbg(who(st) + " got a cut");
        }
      } else if (victim.typeId === "minecraft:player" || ZOMBIE_TYPES.has(victim.typeId)) {
        victim.setDynamicProperty("vc:cut", now);
      }
    } catch (err) {}
  });
} catch (e) {
  console.warn("[Cold] entityHurt unavailable: " + e);
}
// zombies with a cut taint crops they stand on and larders they walk past
function zombieStep(players, now, real) {
  if (real % 20 >= 20) return;
  const seen = new Set();
  for (const p of players) {
    let zs = [];
    try {
      zs = p.dimension.getEntities({ families: ["zombie"], location: p.location, maxDistance: SIM_RADIUS });
    } catch (err) {}
    for (const z of zs) {
      if (seen.has(z.id)) continue;
      seen.add(z.id);
      if (!cutOnEntity(z, now)) continue;
      try {
        const l = z.location;
        const dim = z.dimension;
        const bx = Math.floor(l.x);
        const by = Math.floor(l.y);
        const bz = Math.floor(l.z);
        for (let dy = -1; dy <= 0; dy++) {
          const b = dim.getBlock({ x: bx, y: by + dy, z: bz });
          if (b && CROP_BLOCKS.has(b.typeId)) {
            markFarmCave(dim.id, l.x, l.z, now);
            break;
          }
        }
        for (const L of larders) if (L.dim === dim.id && Math.abs(L.cy - l.y) < 4 && Math.hypot(L.cx - l.x, L.cz - l.z) <= 3.5) markLarderCave(L, now);
      } catch (err) {}
    }
  }
  caveMaintain(now, real);
}
function caveMaintain(now, real) {
  if (real % 200 < 20) {
    for (const [k, t] of [...caveFarms]) {
      if (now - t > CAVE_FARM_DAYS * DAY) {
        caveFarms.delete(k);
        caveDirty = true;
      }
    }
    for (const [k] of [...caveLarders]) {
      const L = larders.find((l) => l.dim + ":" + l.cx + "," + l.cy + "," + l.cz === k);
      const ch = L ? larderContainer(L) : null;
      if (!L || (ch && foodIn(ch).length === 0)) {
        caveLarders.delete(k); // thrown away or all eaten
        caveDirty = true;
      }
    }
    // blood from a cave critter victim taints crops and larders within a couple of blocks, until someone cleans it up
    for (const m of puddles.values()) {
      if (!m.keep) continue;
      try {
        const dim = world.getDimension(m.dim);
        let crops = false;
        for (let dx = -2; dx <= 2 && !crops; dx++) for (let dz = -2; dz <= 2 && !crops; dz++) for (let dy = -1; dy <= 1; dy++) {
          const b = dim.getBlock({ x: m.x + dx, y: m.y + dy, z: m.z + dz });
          if (b && CROP_BLOCKS.has(b.typeId)) {
            crops = true;
            break;
          }
        }
        if (crops) markFarmCave(m.dim, m.x, m.z, now);
        for (const L of larders) if (L.dim === m.dim && Math.hypot(L.cx - m.x, L.cz - m.z) <= 2.5) markLarderCave(L, now);
      } catch (err) {}
    }
    saveCave();
  }
}
function hasRawProduce(inv) {
  return foodIn(inv).some((f) => !CAVE_SAFE_FOOD.has(f.id));
}
function caveStep(v, now, real) {
  const { e, st } = v;
  // picking raw produce from a tainted farm patch taints what the villager is carrying
  if (caveFarms.size && !st.caveCarry) {
    const t = caveFarms.get(farmKey(e.dimension.id, e.location.x, e.location.z));
    if (t !== undefined && now - t < CAVE_FARM_DAYS * DAY) {
      const inv = invOf(e);
      if (inv && hasRawProduce(inv)) st.caveCarry = now;
    }
  } else if (st.caveCarry && real % 100 < 20) {
    const inv = invOf(e);
    if (!inv || !hasRawProduce(inv)) st.caveCarry = undefined; // eaten, stored or thrown away
  }
  if (st.strain !== "cave" || !isSymptomatic(st)) return;
  if (!st.caveGo && (st.stage === "peak" || st.stage === "recovery")) {
    const tod = timeOfDay(now);
    if (tod < CAVE_NIGHT_FROM || tod > CAVE_NIGHT_TO) {
      shadeStep(v, real); // the light hurts: they only set out at night, and wait in the shade until then
      return;
    }
    st.caveGo = 1;
    startCaveSearch(v, now);
    return;
  }
  if (st.caveAt) caveWait.set(caveAreaName(st.caveAt), { x: st.caveAt.x, z: st.caveAt.z, dim: e.dimension.id, t: real });
  if (st.stage !== "recovery") return;
  if (st.caveHome || st.caveAt) {
    try {
      e.addEffect("slowness", 40, { amplifier: 250, showParticles: false }); // waits where it is, in the dark
    } catch (err) {}
    if (st.caveHome && !st.caveBoarded) {
      st.caveBoarded = true;
      dbg(who(st) + " boards up the windows and doors");
    }
  }
  // the nearly turned are no longer treated as a villager by the mobs: now and then a zombie goes for them
  if (Math.random() < CAVE_ATTACK) {
    try {
      const zs = e.dimension.getEntities({ families: ["zombie"], location: e.location, maxDistance: 8 });
      if (zs.length) e.applyDamage(4, { cause: "entityAttack" });
    } catch (err) {}
  }
}
// ---- waiting for dark: in daylight the sick look for shade nearby and stay there until nightfall
const shade = new Map(); // villager id -> { spot, day, busy } where it is going
function shadeNow(e) {
  try {
    const top = e.dimension.getTopmostBlock({ x: Math.floor(e.location.x), z: Math.floor(e.location.z) });
    return !!top && top.y >= Math.floor(e.location.y) + 2; // a roof, a tree or an overhang
  } catch (err) {
    return true;
  }
}
function* shadeScan(dimId, x0, y0, z0, done) {
  let best = null;
  try {
    const dim = world.getDimension(dimId);
    const fy = Math.floor(y0);
    for (let r = 2; r <= CAVE_SHADE_RANGE && !best; r += 2) {
      const steps = Math.max(8, Math.floor((2 * Math.PI * r) / 2));
      for (let k = 0; k < steps && !best; k++) {
        const a = (k / steps) * Math.PI * 2;
        const x = Math.floor(x0 + Math.cos(a) * r);
        const z = Math.floor(z0 + Math.sin(a) * r);
        try {
          const top = dim.getTopmostBlock({ x, z });
          if (!top || top.y < fy + 2) continue;
          const b = dim.getBlock({ x, y: fy, z });
          const b2 = dim.getBlock({ x, y: fy + 1, z });
          const bl = dim.getBlock({ x, y: fy - 1, z });
          if (b && b2 && bl && b.isAir && b2.isAir && !bl.isAir && !bl.isLiquid) best = { x: x + 0.5, y: fy, z: z + 0.5 };
        } catch (err) {}
      }
      yield;
    }
  } catch (err) {}
  done(best);
}
function shadeStep(v, real) {
  const { e, st } = v;
  if (st.caveHome || st.caveAt) return;
  try {
    if (e.isSleeping === true) return;
  } catch (err) {}
  let sh = shade.get(e.id);
  const day = Math.floor(nowTicks() / DAY);
  if (shadeNow(e)) {
    e.addEffect("slowness", 40, { amplifier: 250, showParticles: false }); // waits where it is in the shade
    if (sh) sh.spot = null;
    return;
  }
  if (!sh || sh.day !== day) {
    sh = { spot: null, day, busy: false, tries: 0 };
    shade.set(e.id, sh);
  }
  if (!sh.spot && !sh.busy && sh.tries < 3) {
    sh.busy = true;
    sh.tries++;
    const id = e.id;
    system.runJob(
      shadeScan(e.dimension.id, e.location.x, e.location.y, e.location.z, (spot) => {
        const s2 = shade.get(id);
        if (s2) {
          s2.busy = false;
          s2.spot = spot;
        }
        if (spot) dbg(who(st) + " looks for shade");
      })
    );
    return;
  }
  if (!sh.spot) return; // no shade within reach: stays in the open
  const dx = sh.spot.x - e.location.x;
  const dz = sh.spot.z - e.location.z;
  const d = Math.hypot(dx, dz) || 1;
  if (watched(e, 24)) setDrive(e, dx, dz, WALK_SPEED * 0.9, false);
  else e.teleport(sh.spot);
}
// look for a cave (an air pocket well under the surface) in the loaded ground within CAVE_SEARCH blocks, nearest first
function* caveScan(dimId, cx, cz, done) {
  let best = null;
  let n = 0;
  try {
    const dim = world.getDimension(dimId);
    for (let r = 4; r <= CAVE_SEARCH && !best; r += 3) {
      const steps = Math.max(8, Math.floor((2 * Math.PI * r) / 3));
      for (let k = 0; k < steps && !best; k++) {
        const a = (k / steps) * Math.PI * 2;
        const x = Math.floor(cx + Math.cos(a) * r);
        const z = Math.floor(cz + Math.sin(a) * r);
        try {
          const top = dim.getTopmostBlock({ x, z });
          if (!top) continue;
          for (let y = top.y - 6; y > Math.max(top.y - 50, -60); y--) {
            const b = dim.getBlock({ x, y, z });
            if (!b || !b.isAir) continue;
            const b2 = dim.getBlock({ x, y: y + 1, z });
            const bl = dim.getBlock({ x, y: y - 1, z });
            if (b2 && bl && b2.isAir && !bl.isAir && !bl.isLiquid) {
              best = { x, y, z, dim: dimId };
              break;
            }
          }
        } catch (err) {}
        if (++n % 25 === 0) yield;
      }
    }
  } catch (err) {}
  done(best);
}
function startCaveSearch(v, now) {
  const { e } = v;
  const id = e.id;
  const dimId = e.dimension.id;
  const x = e.location.x;
  const z = e.location.z;
  dbg(who(v.st) + " feels drawn to a cave");
  // cave critters are drawn to each other's smell: a cave where others went wins over a nearer empty one
  let site = null;
  let bestScore = Infinity;
  for (const s of caveSites.values()) {
    if (s.dim !== dimId) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d > CAVE_SEARCH) continue;
    const score = d - s.n * CAVE_CLUSTER_WEIGHT;
    if (score < bestScore) {
      bestScore = score;
      site = s;
    }
  }
  const go = (spot) => {
    try {
      const ent = world.getEntity(id);
      if (!ent) return;
      const st = getState(ent);
      if (!st || st.strain !== "cave") return;
      if (!spot) {
        st.caveHome = true; // no cave in reach: the house becomes the cave
        saveState(ent, st);
        return;
      }
      const d = Math.hypot(spot.x - ent.location.x, spot.z - ent.location.z);
      const share = roadShare(ent.location.x, ent.location.z, spot.x, spot.z);
      st.caveAt = { x: spot.x, y: spot.y, z: spot.z };
      saveState(ent, st);
      if (transit.length >= TRANSIT_MAX) return;
      const sk = spot.dim + ":" + spot.x + "," + spot.y + "," + spot.z;
      const rec = caveSites.get(sk) || { x: spot.x, y: spot.y, z: spot.z, dim: spot.dim, n: 0 };
      rec.n++;
      caveSites.set(sk, rec);
      caveDirty = true;
      transit.push({ s: ent.getDynamicProperty("vc:data"), nm: (ent.nameTag || "").startsWith("\u00a7") ? who(getState(ent)) : ent.nameTag || "", lk: captureLook(ent), cave: spot, at: nowTicks() + (d * TRANSIT_TICKS_PER_BLOCK * (1 - share * (1 - CAVE_PATH_FACTOR))) / Math.max(0.01, CFG.speed), via: "cave", tries: 0 });
      world.sendMessage("\u00a7e[Cold] " + who(st) + " sets out for a cave " + Math.round(d) + " blocks away" + (share > 0.3 ? ", following the road" : "") + (rec.n > 1 ? ". Others went there before." : "."));
      try {
        ent.remove();
      } catch (err) {
        ent.kill();
      }
      roadsDirty = true;
    } catch (err) {}
  };
  if (site) {
    go({ x: site.x, y: site.y, z: site.z, dim: site.dim });
    return;
  }
  system.runJob(caveScan(dimId, x, z, go));
}
// where a traveller appears at the cave: spread out a little around the spot, on open floor
function caveArrival(c) {
  const dim = world.getDimension(c.dim);
  for (let i = 0; i < 6; i++) {
    const x = c.x + Math.round(rnd(-CAVE_SITE_SCATTER, CAVE_SITE_SCATTER));
    const z = c.z + Math.round(rnd(-CAVE_SITE_SCATTER, CAVE_SITE_SCATTER));
    try {
      const b = dim.getBlock({ x, y: c.y, z });
      const b2 = dim.getBlock({ x, y: c.y + 1, z });
      const bl = dim.getBlock({ x, y: c.y - 1, z });
      if (b && b2 && bl && b.isAir && b2.isAir && !bl.isAir) return { x: x + 0.5, y: c.y, z: z + 0.5 };
    } catch (err) {}
  }
  return { x: c.x + 0.5, y: c.y, z: c.z + 0.5 };
}
// how much of a straight walk is on a road (sampled every 8 blocks), 0 to 1
function roadShare(x1, z1, x2, z2) {
  if (!roadCells.size) return 0;
  const d = Math.hypot(x2 - x1, z2 - z1);
  const n = Math.max(1, Math.floor(d / 8));
  let on = 0;
  for (let i = 0; i < n; i++) if (roadCells.has(cellOf(x1 + ((x2 - x1) * (i + 0.5)) / n, z1 + ((z2 - z1) * (i + 0.5)) / n))) on++;
  return on / n;
}

// ---- professions: a villager that leaves and comes back keeps its job
// the game does not tell us which skin number is which profession, so the mod learns it once by trying each "become" event on a throwaway villager
function loadProf() {
  try {
    const raw = world.getDynamicProperty("vc:prof");
    if (typeof raw === "string") for (const [k, ev] of JSON.parse(raw)) profMap.set(k, ev);
  } catch (err) {}
  profLearned = profMap.size > 0;
}
function captureLook(e) {
  try {
    const c = e.getComponent("minecraft:skin_id");
    if (e.typeId === EDU_TYPE || e.typeId === SCI_TYPE) return { ty: e.typeId };
    return c && typeof c.value === "number" ? { k: c.value } : undefined;
  } catch (err) {
    return undefined;
  }
}
function applyLook(ne, lk) {
  try {
    const ev = lk && profMap.get(lk.k);
    if (ev) ne.triggerEvent(ev);
  } catch (err) {}
}
function learnProfessions(pl) {
  if (profLearned) return;
  profLearned = true;
  try {
    const ent = pl.dimension.spawnEntity("minecraft:villager_v2", { x: pl.location.x + 4, y: Math.min(pl.location.y + 120, 300), z: pl.location.z });
    try {
      ent.addEffect("slow_falling", 1200, { amplifier: 0, showParticles: false });
      ent.addEffect("resistance", 1200, { amplifier: 4, showParticles: false });
    } catch (err) {}
    PROF_EVENTS.forEach((ev, i) => {
      system.runTimeout(() => {
        try {
          ent.triggerEvent(ev);
        } catch (err) {}
      }, 10 + i * 8);
      system.runTimeout(() => {
        try {
          const c = ent.getComponent("minecraft:skin_id");
          if (c && !profMap.has(c.value)) profMap.set(c.value, ev);
        } catch (err) {}
      }, 14 + i * 8);
    });
    system.runTimeout(() => {
      try {
        ent.remove();
      } catch (err) {}
      try {
        world.setDynamicProperty("vc:prof", JSON.stringify([...profMap]));
      } catch (err) {}
      dbg("Learned " + profMap.size + " villager professions");
    }, 20 + PROF_EVENTS.length * 8);
  } catch (err) {}
}
// the end of the disease: a villager dies and leaves infectious blood, or turns into a zombie
function wanderEnd(e, st) {
  goneNow(e, st, "c");
  try {
    const loc = e.location;
    const tr = e.dimension.spawnEntity("minecraft:wandering_trader", loc);
    try {
      tr.addTag("vc_seen"); // a trader who used to be a villager does not carry the potion on
    } catch (err) {}
    world.sendMessage("\u00a79[Cold] " + who(st) + " has become a wandering trader.");
    try {
      e.remove();
    } catch (err) {
      e.kill();
    }
  } catch (err) {}
}
function golemEnd(e, st) {
  goneNow(e, st, "c");
  try {
    e.dimension.spawnEntity("minecraft:iron_golem", e.location);
    world.sendMessage("\u00a79[Cold] " + who(st) + " has become an iron golem.");
    try {
      e.remove();
    } catch (err) {
      e.kill();
    }
  } catch (err) {}
}
function caveEnd(e, st, sid) {
  const now = nowTicks();
  const fate = st.caveFate;
  const kind = sid || "cave";
  st.stage = "healthy";
  st.stageEnd = 0;
  st.sev = null;
  st.caveGo = undefined;
  try {
    if (fate === "die") {
      if (kind === "cave") {
        placePuddle(e, now, "cave");
        world.sendMessage("\u00a7c[Cold] " + who(st) + " dies of cave critter disease and leaves a pool of infected blood.");
      } else world.sendMessage("\u00a7c[Cold] " + who(st) + " dies of " + STRAINS[kind].short.toLowerCase() + ".");
      st.caveFate = undefined;
      e.kill();
    } else {
      goneNow(e, st, "c");
      const loc = e.location;
      try {
        e.dimension.spawnEntity("minecraft:zombie_villager_v2", loc);
      } catch (err) {
        e.dimension.spawnEntity("minecraft:zombie", loc);
      }
      world.sendMessage("\u00a7c[Cold] " + who(st) + " has turned into a zombie" + (kind === "cave" ? "." : " (" + STRAINS[kind].short.toLowerCase() + ")."));
      st.caveFate = undefined;
      try {
        e.remove();
      } catch (err) {
        e.kill();
      }
    }
  } catch (err) {}
}

// ---------- Conversations (v0.38): names, regions, personalities, elders, health log, trust, beliefs, talking, persuasion, notebook ----------
// Sneak + tap a villager to talk. Menus are pre-written but branch on what the villager actually knows (their real illness log,
// meals, water, who sneezed on them) filtered through who they are: region (speech habits), personality (how much they say and
// how honestly), age (babies babble, elders are slow and misremember). Persuasion: safety, favour, evidence, myth, lie, threat.
// Trust is person to person; a village's trust is the average of its people; word travels down roads.

// ---- identity
function who(st) {
  return st && st.nm ? st.nm : "Villager #" + (st ? st.n : "?");
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function pickWeighted(obj) {
  let tot = 0;
  for (const k in obj) tot += obj[k].w;
  let r = Math.random() * tot;
  for (const k in obj) {
    r -= obj[k].w;
    if (r <= 0) return k;
  }
  return Object.keys(obj)[0];
}
function regionOf(e) {
  try {
    const c = e.getComponent("minecraft:mark_variant");
    if (c && typeof c.value === "number") return REGION_BY_MARK[c.value] || "plains";
  } catch (err) {}
  try {
    const dim = e.dimension;
    if (typeof dim.getBiome === "function") {
      const b = dim.getBiome(e.location);
      const id = String((b && (b.id || b.typeId)) || "");
      if (/desert|badlands|mesa/.test(id)) return "desert";
      if (/jungle|bamboo/.test(id)) return "jungle";
      if (/savanna/.test(id)) return "savanna";
      if (/snow|frozen|ice|grove|peaks/.test(id)) return "snow";
      if (/swamp|mangrove/.test(id)) return "swamp";
      if (/taiga|spruce/.test(id)) return "taiga";
    }
  } catch (err) {}
  return "plains";
}
const usedNames = new Set(); // names in use (so two neighbours rarely share one)
function pickName(rg) {
  const list = (REGIONS[rg] || REGIONS.plains).names;
  const free = list.filter((n) => !usedNames.has(n));
  let nm = pick(free.length ? free : list);
  if (!free.length) nm += " " + pick("ABCDEFGHJKLMNOPRSTW".split("")) + "."; // every name taken: a second initial
  usedNames.add(nm);
  return nm;
}
// region, personality, gullibility, age and a name (shown as a name tag); a player's own name tag wins
function ensureSocial(e, st) {
  let changed = false;
  if (!st.rg) {
    st.rg = regionOf(e);
    changed = true;
  }
  if (!st.ps) {
    st.ps = pickWeighted(PERSONALITIES);
    changed = true;
  }
  if (typeof st.gul !== "number") {
    st.gul = Math.round(Math.pow(Math.random(), 1.4) * 100) / 100; // most people are only a little gullible
    changed = true;
  }
  if (st.born === undefined) {
    const now = nowTicks();
    const baby = isBaby(e);
    if (!baby && Math.random() < ELDER_SPAWN) {
      st.old = 1;
      st.born = Math.round(now - (ELDER_AGE_DAYS + rnd(0, 25)) * DAY);
    } else st.born = baby ? now : Math.round(now - rnd(0, ELDER_AGE_DAYS * 0.85) * DAY);
    changed = true;
  }
  if (!Array.isArray(st.bel)) {
    st.bel = [];
    if (Math.random() < FOLK_MYTH_CHANCE) {
      const folk = Object.keys(MYTHS).filter((k) => MYTHS[k].folk);
      st.bel.push(["m:" + pick(folk), 0, nowTicks()]);
    }
    changed = true;
  }
  if (!st.nm) {
    let tag = "";
    try {
      tag = e.nameTag || "";
    } catch (err) {}
    st.nm = tag && !tag.startsWith("\u00a7") ? tag : pickName(st.rg);
    changed = true;
  }
  usedNames.add(st.nm);
  if (syncName(e, st)) changed = true;
  if (st.old) {
    try {
      e.addTag("vc_elder");
    } catch (err) {}
  }
  return changed;
}
function syncName(e, st) {
  try {
    const tag = e.nameTag || "";
    if (!tag) e.nameTag = st.nm;
    else if (tag !== st.nm && !tag.startsWith("\u00a7")) {
      st.nm = tag; // the player renamed them with a name tag: that is their name now
      return true;
    }
  } catch (err) {}
  return false;
}
// an adult grows old after a while; every village keeps a few elders (the oldest adults)
function elderStep(g, now) {
  const adults = g.members.filter((m) => !m.baby);
  for (const m of adults) {
    if (!m.st.old && m.st.born !== undefined && now - m.st.born > ELDER_AGE_DAYS * DAY) makeElder(m);
  }
  const need = Math.min(ELDER_MIN, Math.floor(adults.length / 4));
  let have = adults.filter((m) => m.st.old).length;
  const young = adults.filter((m) => !m.st.old).sort((a, b) => (a.st.born ?? 0) - (b.st.born ?? 0));
  while (have < need && young.length) {
    const m = young.shift();
    m.st.born = Math.min(m.st.born ?? now, Math.round(now - ELDER_AGE_DAYS * DAY));
    makeElder(m);
    have++;
  }
  for (const m of g.members) syncName(m.e, m.st);
}
function makeElder(m) {
  m.st.old = 1;
  try {
    m.e.addTag("vc_elder");
  } catch (err) {}
  saveState(m.e, m.st);
  dbg(who(m.st) + " is now one of the village elders");
}

// ---- what they ate and when they fell ill (what their stories are made of)
function foodWord(id) {
  return FOOD_WORDS[id] || String(id).replace(/^\w+:/, "").replace(/_/g, " ");
}
function noteMeal(st, id, now) {
  if (!Array.isArray(st.ate)) st.ate = [];
  st.ate.push([foodWord(id), now]);
  while (st.ate.length > 5) st.ate.shift();
}
function viaKind(via) {
  const s = String(via || "").toLowerCase();
  if (/sneez|cough|breath|air|cloud|close contact|spore/.test(s)) return "air";
  if (/water|drink|well|bottle|river|wad|swim|puddle|splash/.test(s)) return "water";
  if (/eat|meat|food|meal|bread|raw|larder|ergot|rye/.test(s)) return "food";
  if (/touch|hand|surface|door|tool/.test(s)) return "touch";
  if (/bite|scratch|cow|cat|pig|horse|bee|sting|bird|parrot|animal|sheep|goat|milk|chicken|rabbit/.test(s)) return "animal";
  if (/forge|iron|dust|smith|anvil/.test(s)) return "work";
  if (/trader|potion/.test(s)) return "trader";
  return "?";
}
// [strain, tick, how it really came, the last thing they ate in the 3 days before, flags: 1 rain, 2 slept rough, 4 hungry]
function logIll(e, st, sid, now, via) {
  if (!Array.isArray(st.ill)) st.ill = [];
  let meal = "";
  for (const a of st.ate || []) if (now - a[1] <= 3 * DAY) meal = a[0];
  let fl = 0;
  const env = e ? envCache.get(e.id) : null;
  if (env && env.raining && env.outdoors) fl |= 1;
  if (st.hl) fl |= 2;
  if ((st.hunger ?? 1) < HUNGRY_AT) fl |= 4;
  st.ill.push([sid, now, viaKind(via), meal, fl]);
  while (st.ill.length > 10) st.ill.shift();
  // a lie about something "curing sickness" falls apart when they fall ill anyway
  const bels = (st.bel || []).slice();
  for (const b of bels) {
    const L = b[0].startsWith("l:") ? LIES[b[0].slice(2)] : null;
    if (L && L.check === "sick" && (st.gul || 0) < GULLIBLE_TRUE && Math.random() < 0.8) discoverLie(e, st, b);
  }
}
const SELF_PATTERN_ORDER = ["food", "water", "rain", "rough", "hungry", "again", "often"];
// what a villager has noticed about their own illnesses (real records, but blaming the last meal is a guess and can be a coincidence)
function selfPatterns(st, now) {
  const L = st.ill || [];
  const out = [];
  if (L.length < 2) return out;
  const foods = {};
  let rain = 0;
  let roughN = 0;
  let hungry = 0;
  let water = 0;
  const same = {};
  for (const x of L) {
    if (x[3]) foods[x[3]] = (foods[x[3]] || 0) + 1;
    if (x[4] & 1) rain++;
    if (x[4] & 2) roughN++;
    if (x[4] & 4) hungry++;
    if (x[2] === "water") water++;
    same[x[0]] = (same[x[0]] || 0) + 1;
  }
  for (const f in foods) if (foods[f] >= 2 && foods[f] / L.length >= 0.5) out.push({ k: "food", w: f, n: foods[f], truth: L.some((x) => x[3] === f && x[2] === "food") });
  if (water >= 2) out.push({ k: "water", n: water, truth: true });
  if (rain >= 2) out.push({ k: "rain", n: rain, truth: rain / L.length >= 0.5 });
  if (roughN >= 2) out.push({ k: "rough", n: roughN, truth: true });
  if (hungry >= 2) out.push({ k: "hungry", n: hungry, truth: true });
  for (const s in same) if (same[s] >= 2) out.push({ k: "again", w: s, n: same[s], truth: true });
  if (L.filter((x) => now - x[1] <= 10 * DAY).length >= 3) out.push({ k: "often", n: L.length, truth: true });
  out.sort((a, b) => SELF_PATTERN_ORDER.indexOf(a.k) - SELF_PATTERN_ORDER.indexOf(b.k));
  return out;
}
function patternLine(p, first) {
  const I = first ? "I" : "they";
  switch (p.k) {
    case "food": return first ? "Whenever I eat " + p.w + ", I feel terrible a few days after." : "gets sick after eating " + p.w;
    case "water": return first ? "Every time, it starts after I drink. Something in the water, maybe." : "gets sick from the water";
    case "rain": return first ? "I always get sick after a run of rain." : "always gets sick when it rains";
    case "rough": return first ? "It's always after a night sleeping outside." : "gets sick after sleeping outside";
    case "hungry": return first ? "It always gets me when I'm going hungry." : "gets sick when going hungry";
    case "again": return first ? "It's the same thing every time. " + cap(symptomsOf(p.w)) + ", again and again." : "keeps catching the same thing";
    case "often": return first ? "I'm sick more often than not, lately." : "is sick all the time";
  }
  return I;
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
function symptomsOf(sid) {
  return SYMPTOMS[sid] || "a fever";
}
function curSid(st) {
  return st.gi ? st.gi.strain || "norwalk" : st.fp && !isSymptomatic(st) ? "_fp" : st.strain || "rhino";
}
function feelsSick(st) {
  return isSymptomatic(st) || (!!st.gi && st.gi.stage === "sick") || !!st.fp;
}
function illSince(st, now) {
  const L = st.ill || [];
  const sid = curSid(st);
  for (let i = L.length - 1; i >= 0; i--) if (L[i][0] === sid) return L[i][1];
  return now - DAY;
}

// ---- trust: person to person; the village's trust is everyone's average; word travels along roads
function pkey(player) {
  let h = 0;
  const s = String(player.id);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
function trustOf(st, pk) {
  return (st.tr && st.tr[pk]) || 0;
}
function addTrust(st, pk, d) {
  if (!st.tr) st.tr = {};
  const before = trustOf(st, pk);
  st.tr[pk] = Math.round(clamp(before + d, -1, 1) * 100) / 100;
  if (d > 0) trustUp(st, pk, before);
}
function groupOf(e) {
  for (const g of villageGroups) if (g.members.some((m) => m.e.id === e.id)) return g;
  return null;
}
function villageTrust(g, pk) {
  const m = g ? g.members.filter((x) => !x.baby) : [];
  return m.length ? mean(m.map((x) => trustOf(x.st, pk))) : 0;
}
function openness(st, g, pk) {
  return TRUST_PERSONAL * trustOf(st, pk) + (1 - TRUST_PERSONAL) * (g ? villageTrust(g, pk) : trustOf(st, pk));
}
function trustWord(t, third) {
  for (const row of TRUST_WORDS) if (t < row[0]) return row[third ? 2 : 1];
  return TRUST_WORDS[TRUST_WORDS.length - 1][third ? 2 : 1];
}
function playerByKey(pk) {
  for (const p of world.getPlayers()) if (pkey(p) === pk) return p;
  return null;
}
// once a minute: remember each village's trust per player, and carry word down the road to the village a player is visiting
function trustStep(now) {
  const day = Math.floor(now / DAY);
  for (const g of villageGroups) {
    const en = g.entry;
    const keys = new Set();
    for (const m of g.members) for (const k in m.st.tr || {}) keys.add(k);
    if (keys.size) {
      en.tr = {};
      for (const k of keys) en.tr[k] = Math.round(villageTrust(g, k) * 100) / 100;
    }
  }
  for (const p of world.getPlayers()) {
    const pk = pkey(p);
    let g = null;
    try {
      for (const x of villageGroups) if (x.dim === p.dimension.id && Math.hypot(x.x - p.location.x, x.z - p.location.z) <= VILLAGE_LINK) g = x;
    } catch (err) {}
    if (!g) continue;
    const en = g.entry;
    if (!en.rw) en.rw = {};
    if (en.rw[pk] === day) continue; // once a day
    let best = 0;
    let from = null;
    for (const c of vil.v) {
      if (c.id === en.id || c.d !== en.d || c.g || !c.tr || !(c.tr[pk] > 0.2)) continue;
      if (c.tr[pk] > best && connected(en.id, c.id)) {
        best = c.tr[pk];
        from = c;
      }
    }
    if (!from) continue;
    en.rw[pk] = day;
    let n = 0;
    for (const m of g.members) {
      const cur = trustOf(m.st, pk);
      const cap0 = best * 0.5;
      if (cur < cap0) {
        addTrust(m.st, pk, Math.min(ROAD_WORD * best, cap0 - cur));
        n++;
      }
    }
    if (n) tell(p, "\u00a77[Cold] Word of you has come down the road from " + vname(from) + ": people here trust you a little more.");
  }
}
// what you do to one villager, others nearby see
function witnesses(e, pk, d, range) {
  for (const v of lastAll) {
    if (v.e.id === e.id || v.baby) continue;
    try {
      if (v.e.dimension.id === e.dimension.id && dist(v.e.location, e.location) <= range) addTrust(v.st, pk, d);
    } catch (err) {}
  }
}
function helpNear(player, x, z) {
  const pk = pkey(player);
  for (const g of villageGroups) {
    if (g.dim !== player.dimension.id || Math.hypot(g.x - x, g.z - z) > VILLAGE_LINK + 8) continue;
    for (const m of g.members) if (!m.baby) addTrust(m.st, pk, TRUST_HELP);
  }
}

// ---- beliefs: folk myths, and myths or lies a player planted; they spread to the gullible
function hasBelief(st, code) {
  return (st.bel || []).some((b) => b[0] === code);
}
function mythEffect(st, eff) {
  for (const b of st.bel || []) {
    const m = b[0].startsWith("m:") ? MYTHS[b[0].slice(2)] : null;
    if (m && m.effect === eff) return true;
  }
  return false;
}
function addBelief(st, code, pk, now) {
  if (!Array.isArray(st.bel)) st.bel = [];
  if (hasBelief(st, code)) return false;
  st.bel.push([code, pk || 0, now]);
  while (st.bel.length > 5) st.bel.shift();
  return true;
}
function dropBelief(st, code) {
  st.bel = (st.bel || []).filter((b) => b[0] !== code);
}
function beliefText(code) {
  if (code.startsWith("m:")) return (MYTHS[code.slice(2)] || {}).say || "something odd";
  if (code.startsWith("l:")) return (LIES[code.slice(2)] || {}).say || "something you said";
  return "something odd";
}
// a non-gullible villager works out a lie: the effect is undone, and they think less of whoever told it
function discoverLie(e, st, b) {
  const L = LIES[b[0].slice(2)];
  dropBelief(st, b[0]);
  if (!L) return;
  if (b[1]) {
    addTrust(st, b[1], -TRUST_CAUGHT);
    bump(st, "lc", b[1]);
  }
  if (L.goal === "new") delete st.acc;
  if (L.goal === "rest") delete st.br;
  if (L.goal === "wash") st.germ = Math.max(0, st.germ - 0.1);
  if (e) {
    saveState(e, st);
    if (b[1]) witnesses(e, b[1], -0.05, 6);
  }
  const p = b[1] ? playerByKey(b[1]) : null;
  if (p) tell(p, "\u00a7c[Cold] " + who(st) + " worked out that what they heard (" + L.say + ") wasn't true.");
  dbg(who(st) + " no longer believes " + L.say);
}
// every 10 seconds: villagers standing together pass beliefs on; lies can come apart
function beliefStep(all, now) {
  for (const A of all) {
    const st = A.st;
    if (A.baby || !st.bel || !st.bel.length) continue;
    // lies: the less gullible may see through them in time
    for (const b of st.bel.slice()) {
      const L = b[0].startsWith("l:") ? LIES[b[0].slice(2)] : null;
      if (!L || (st.gul || 0) >= GULLIBLE_TRUE) continue;
      let p = 0;
      if (L.check === "time") p = (LIE_FIND_PER_DAY * (1 - (st.gul || 0)) * 200) / DAY;
      else if (L.check === "arrive" && (st.hl || (groupOf(A.e) || { entry: {} }).entry.m?.some((x) => x === "food" || x === "shelter"))) p = 0.05 * (1 - (st.gul || 0));
      if (p > 0 && Math.random() < p) discoverLie(A.e, st, b);
    }
    if (!st.bel.length) continue;
    const P = PERSONALITIES[st.ps] || PERSONALITIES.blunt;
    if (Math.random() >= BELIEF_SPREAD * P.talk) continue;
    let B = null;
    for (const o of all) {
      if (o === A || o.baby) continue;
      try {
        if (o.e.dimension.id === A.e.dimension.id && dist(o.e.location, A.e.location) <= GOSSIP_RADIUS) {
          B = o;
          break;
        }
      } catch (err) {}
    }
    if (!B) continue;
    const b = pick(st.bel);
    if (hasBelief(B.st, b[0])) continue;
    if (Math.random() < (B.st.gul || 0) * (b[0].startsWith("l:") ? 1 : 0.7)) {
      addBelief(B.st, b[0], b[1], now);
      dbg(who(B.st) + " now believes " + beliefText(b[0]) + " (heard it from " + who(st) + ")");
    }
  }
}
function germNow(st) {
  return clamp(st.germ + (mythEffect(st, "wash+") ? 0.2 : 0) - (mythEffect(st, "wash-") ? 0.25 : 0), 0, 1);
}

// ---- how they say it: region habits, personality, age
function swapWords(t, swaps) {
  for (const [a, b] of swaps) {
    t = t.replace(new RegExp("\\b" + a + "\\b", "gi"), (m) => (m[0] !== m[0].toLowerCase() ? b[0].toUpperCase() + b.slice(1) : b));
  }
  return t;
}
function addTail(t, tail) {
  if (!tail) return t;
  if (/^[,!]/.test(tail) && /[.!?]$/.test(t)) return t.slice(0, -1) + tail;
  return t + tail;
}
// pick a flourish they haven't used yet this conversation ("" when they've used them all)
function pickNew(s, arr) {
  const left = (arr || []).filter((x) => x && !s.used.has(x));
  if (!left.length) return "";
  const x = pick(left);
  s.used.add(x);
  return x;
}
function voice(s, text, greet, conf) {
  const st = s.st;
  const R = REGIONS[st.rg] || REGIONS.plains;
  const PB = PERSONALITY_BITS[st.ps] || PERSONALITY_BITS.blunt;
  let t = String(text);
  if (st.ps === "guarded" && Math.random() < 0.5) {
    const first = t.replace(/^(.*?[.!?])\s.*$/, "$1"); // keeps it short, but not cryptic
    if (first.split(" ").length >= 4) t = first;
  }
  if (st.ps === "cheerful" && Math.random() < 0.5) t = t.replace(/\.$/, "!");
  t = swapWords(t, R.swaps || []);
  if (R.dropG) t = t.replace(/\b(\w{3,})ing\b/g, "$1in'");
  const short = greet || t.split(" ").length < 6;
  if (!short && Math.random() < 0.25) t = joinPre(pickNew(s, PB.pre), t);
  else if (!greet && Math.random() < 0.2) t = joinPre(pick(R.pre), t);
  // something they'd rather not have said out loud: some people ask you to keep it quiet (never twice in a row, never the same words twice)
  const shy = { secretive: 0.85, anxious: 0.5, talkative: 0.35, guarded: 0.3 }[st.ps] ?? 0.12;
  if (conf && s.n - s.confAt >= 3 && Math.random() < shy) {
    const c = pickNew(s, CONF_TAILS[st.ps] || CONF_TAILS.blunt);
    if (c) {
      s.confAt = s.n;
      return addTail(t, c);
    }
  }
  if (st.old) {
    if (Math.random() < 0.3) t = t.replace(/, /, "... ");
    if (Math.random() < 0.25) t = joinPre(pickNew(s, ELDER_BITS.pre), t);
    if (Math.random() < 0.25) t = addTail(t, pickNew(s, ELDER_BITS.tail));
  } else if (!short && Math.random() < 0.2) t = addTail(t, pickNew(s, PB.tail));
  else if (!greet && Math.random() < 0.15) t = addTail(t, pickNew(s, R.tail || []));
  return t;
}
function joinPre(pre, t) {
  if (!pre || /^(Oh|Ah|Hm|Well|Ha|Hmph|Eh)\b/.test(t)) return t; // already starts with a little word of its own
  return /[.!?]\s*$/.test(pre) ? pre + t : pre + lowerFirst(t);
}
function lowerFirst(t) {
  return /^(I\b|I'|[A-Z][a-z]+[A-Z]|[A-Z]{2})/.test(t) || isName(t) ? t : t[0].toLowerCase() + t.slice(1);
}
function isName(t) {
  const w = t.split(/[\s,.!?']/)[0];
  return usedNames.has(w);
}

// ---- conversation sessions (one per player)
const talks = new Map(); // player id -> session
function hold(e) {
  try {
    e.addEffect("slowness", 200, { amplifier: 250, showParticles: false }); // stands still to listen
  } catch (err) {}
}
function endTalk(s) {
  talks.delete(s.p.id);
  try {
    if (!feelsSick(s.st)) s.e.removeEffect("slowness");
  } catch (err) {}
  saveState(s.e, s.st);
}
function titleOf(s) {
  const st = s.st;
  return who(st) + (s.baby ? " (baby)" : st.old ? " (elder)" : "");
}
function trustLine(s) {
  if (s.baby) return "";
  return "\n\n\u00a77" + who(s.st) + " " + trustWord(trustOf(s.st, s.pk), true) + ".";
}
// one screen: what they said, and what you can say next
function showMenu(s, text, opts) {
  const { p, e } = s;
  try {
    if (!e || e.isValid === false) return endTalk(s);
    if (dist(p.location, e.location) > 10) {
      tell(p, "\u00a77" + who(s.st) + " wandered off.");
      return endTalk(s);
    }
  } catch (err) {
    return endTalk(s);
  }
  hold(e);
  s.last = text;
  s.t = system.currentTick;
  const f = new ActionFormData().title(titleOf(s)).body(text + trustLine(s));
  for (const o of opts) f.button(o[0]);
  const go = (tries) => {
    try {
      f.show(p).then(
        (r) => {
          if (!r || r.canceled) {
            if (r && r.cancelationReason === "UserBusy" && tries < 4) system.runTimeout(() => go(tries + 1), 10);
            else endTalk(s);
            return;
          }
          const o = opts[r.selection];
          if (!o) return endTalk(s);
          try {
            o[1](s);
          } catch (err) {
            console.warn("[Cold] talk error: " + err);
            endTalk(s);
          }
        },
        () => endTalk(s)
      );
    } catch (err) {
      endTalk(s);
    }
  };
  // elders take their time to answer
  if (s.st.old && !s.baby && s.n > 0) {
    bar(p, "\u00a77" + who(s.st) + " is thinking...");
    system.runTimeout(() => go(0), 20 + Math.floor(Math.random() * 30));
  } else go(0);
}
// one reply: what they said, then what you can say next. Questions about whatever they just mentioned come first (a
// conversation can wander anywhere from there), then the topic's own questions, then Back and "something else".
function say(s, text, opts) {
  s.n++;
  const conf = !!s.conf;
  s.conf = false;
  const t = voice(s, text, false, conf);
  let base = (opts || moreOpts(s)).filter((o) => !(o[2] && s.said.has(o[2])));
  const thread = s.extra.splice(0).concat(threadOpts(s));
  if (thread.length < 3 && !s.baby) for (const o of openers(s)) if (thread.length < 4 && !thread.some((x) => x[2] === o[2])) thread.push(o);
  if (thread.length) {
    const nav = base.filter((o) => NAV.test(o[0]));
    const topic = base.filter((o) => !NAV.test(o[0]) && !thread.some((x) => x[0] === o[0]));
    base = topic.slice(0, 3).concat(nav);
  }
  const list = thread.slice(0, 6).concat(base);
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  if (CFG.talkRefuse !== false && !s.baby && s.n > 18 + 20 * P.talk && Math.random() < 0.08) {
    showMenu(s, t + "\n\n" + voice(s, pick(["Sorry, I really must get going.", "Is that the time? I have work to do.", "That's enough talking for one day."])), [["Of course. Goodbye.", endTalk]]);
    return;
  }
  if (s.cur) s.hist.push(s.cur);
  while (s.hist.length > 12) s.hist.shift();
  s.cur = { text: t, opts: list };
  showMenu(s, t, withBack(s, list));
}
const NAV = /something else|^Goodbye|^Other questions|^Never mind|^Ask something else/;
function withBack(s, list) {
  return s.hist.length ? list.concat([["Back", goBack]]) : list;
}
// Back: the screen before, minus whatever has been asked since
function goBack(s) {
  const prev = s.hist.pop();
  if (!prev) return back(s);
  prev.opts = prev.opts.filter((o) => !(o[2] && s.said.has(o[2])));
  s.cur = prev;
  showMenu(s, prev.text, withBack(s, prev.opts));
}
function about(s, subj) {
  if (subj) s.subj.push(subj);
}
function moreOpts(s) {
  return [["Let's talk about something else.", back], ["Goodbye.", bye]];
}
function back(s) {
  say(s, pick(["Anything else?", "What else?", "Hm? Was there something else?", "Go on."]), rootOpts(s));
}
function bye(s) {
  const R = REGIONS[s.st.rg] || REGIONS.plains;
  tell(s.p, "\u00a77" + who(s.st) + ": " + voice(s, pick(R.bye)));
  endTalk(s);
}
// unreliable memories (elders), worriers and cheerful types bend numbers
function fuzzNum(s, n) {
  if (s.st.old && Math.random() < 0.35) return Math.max(1, n + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2)));
  if (s.st.ps === "anxious" && Math.random() < 0.3) return n + 1;
  return n;
}
function fuzzName(s, name) {
  if (s.st.old && Math.random() < 0.25 && s.g) {
    const others = liveMembers(s).filter((m) => m.st.nm && m.st.nm !== name && m.e.id !== s.e.id);
    if (others.length) return pick(others).st.nm;
  }
  return name;
}
function fuzzFood(s, f) {
  if (s.st.old && Math.random() < 0.25) return pick(["bread", "fish", "beef", "potatoes", "carrots", "apples", "pork"]);
  return f;
}
function daysWord(d) {
  d = Math.max(0, Math.round(d));
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago";
}
function sinceWord(d) {
  d = Math.max(0, Math.round(d));
  return d <= 0 ? "since this morning" : d === 1 ? "since yesterday" : "for about " + d + " days";
}

// ---- the notebook: what villagers told you, kept on the player
function loadNotes(p) {
  try {
    const raw = p.getDynamicProperty("vc:nb");
    const a = typeof raw === "string" ? JSON.parse(raw) : [];
    return Array.isArray(a) ? a : [];
  } catch (err) {
    return [];
  }
}
function saveNotes(p, nb) {
  try {
    p.setDynamicProperty("vc:nb", JSON.stringify(nb));
  } catch (err) {}
}
// topic: s sickness, f food, w water, n needs, v village news, b beliefs, p persuasion, a about them
function note(s, topic, text) {
  const nm = who(s.st);
  let nb = loadNotes(s.p).filter((x) => !(x[1] === nm && x[2] === text));
  const unsure = s.st.old || (PERSONALITIES[s.st.ps] || PERSONALITIES.blunt).clear < 0.6 || !!s.hide;
  nb.push([Math.floor(nowTicks() / DAY), nm, text, unsure ? 1 : 0, topic]);
  while (nb.length > NOTEBOOK_MAX) nb.shift();
  saveNotes(s.p, nb);
}
const TOPICS = { s: "Sickness", f: "Food", w: "Water", n: "Needs", v: "Village news", b: "Rumours and beliefs", p: "Requests", a: "About them", x: "Remedies" };
function noteLine(x) {
  return "\u00a77Day " + x[0] + "\u00a7r " + x[1] + ": " + x[2] + (x[3] ? " \u00a78(unsure)" : "");
}
function openNotebook(p) {
  const nb = loadNotes(p);
  const f = new ActionFormData().title("Notebook").body(nb.length ? nb.length + " note(s). Villagers can be wrong, forgetful or lying: compare what several of them say." : "No notes yet. Sneak and tap a villager to talk to them.");
  const opts = [];
  if (nb.length) {
    opts.push(["By villager", () => nbByVillager(p, nb)]);
    opts.push(["By topic", () => nbByTopic(p, nb)]);
  }
  opts.push(["How villages see you", () => nbTrust(p)]);
  if (nb.length) opts.push(["Erase all notes", () => nbErase(p)]);
  for (const o of opts) f.button(o[0]);
  showSimple(p, f, opts);
}
function showSimple(p, f, opts) {
  try {
    f.show(p).then(
      (r) => {
        if (!r || r.canceled || !opts[r.selection]) return;
        opts[r.selection][1]();
      },
      () => {}
    );
  } catch (err) {}
}
function nbPage(p, title, lines) {
  const f = new ActionFormData().title(title).body(lines.length ? lines.join("\n") : "Nothing here yet.");
  const opts = [["Back", () => openNotebook(p)], ["Close", () => {}]];
  for (const o of opts) f.button(o[0]);
  showSimple(p, f, opts);
}
function nbByVillager(p, nb) {
  const names = [];
  for (let i = nb.length - 1; i >= 0; i--) if (!names.includes(nb[i][1])) names.push(nb[i][1]);
  const f = new ActionFormData().title("Notebook: villagers").body("Who do you want to read about?");
  const opts = names.slice(0, 30).map((n) => [n + " (" + nb.filter((x) => x[1] === n).length + ")", () => nbPage(p, n, nb.filter((x) => x[1] === n).map(noteLine))]);
  opts.push(["Back", () => openNotebook(p)]);
  for (const o of opts) f.button(o[0]);
  showSimple(p, f, opts);
}
function nbByTopic(p, nb) {
  const f = new ActionFormData().title("Notebook: topics").body("Which topic?");
  const opts = Object.keys(TOPICS)
    .filter((k) => nb.some((x) => x[4] === k))
    .map((k) => [TOPICS[k] + " (" + nb.filter((x) => x[4] === k).length + ")", () => nbPage(p, TOPICS[k], nb.filter((x) => x[4] === k).map(noteLine))]);
  opts.push(["Back", () => openNotebook(p)]);
  for (const o of opts) f.button(o[0]);
  showSimple(p, f, opts);
}
function nbTrust(p) {
  const pk = pkey(p);
  const lines = vil.v.filter((c) => c.tr && typeof c.tr[pk] === "number").map((c) => cap(vname(c)) + ": people there " + trustWord(c.tr[pk]) + " (" + c.tr[pk].toFixed(2) + ")");
  nbPage(p, "How villages see you", lines);
}
function nbErase(p) {
  const f = new ActionFormData().title("Erase notes?").body("This erases every note in your notebook.");
  const opts = [["Yes, erase them", () => saveNotes(p, [])], ["No, keep them", () => openNotebook(p)]];
  for (const o of opts) f.button(o[0]);
  showSimple(p, f, opts);
}

// ---- starting a conversation
function openTalk(p, e) {
  if (talks.has(p.id)) return;
  const st = getState(e);
  let asleep = false;
  try {
    asleep = e.isSleeping === true;
  } catch (err) {}
  if (asleep || st.slumber) return bar(p, "\u00a77" + who(st) + (st.slumber ? " is in a deep sleep and won't wake." : " is asleep. Zzz..."));
  const now = nowTicks();
  const s = { p, e, st, baby: isBaby(e), pk: pkey(p), g: groupOf(e), now, n: 0, said: new Set(), gift: 0, extra: [], subj: [], hist: [], cur: null, used: new Set(), confAt: -9 };
  talks.set(p.id, s);
  if (s.baby) return babyTalk(s);
  const day = Math.floor(now / DAY);
  if (!Array.isArray(st.cd) || st.cd[0] !== s.pk || st.cd[1] !== day) {
    st.cd = [s.pk, day];
    if (trustOf(st, s.pk) < 0.3) addTrust(st, s.pk, TRUST_CHAT); // a friendly word now and then builds trust
  }
  if (refusal(s)) return;
  const R = REGIONS[st.rg] || REGIONS.plains;
  const t = trustOf(st, s.pk);
  const tier = tierOf(t);
  let pname = "friend";
  try {
    pname = p.name || "friend";
  } catch (err) {}
  let hi = tier === 0 ? pick(["What do you want?", "Oh. It's you.", "Make it quick."]) : tier >= 4 ? pick([pname + "! There you are!", "Ah, " + pname + ". I was hoping you'd come by.", pname + "! Come, sit with me."]) : tier === 3 ? pick(["Ah, it's you! Good to see you.", "Hello again, " + pname + ".", "There's a friendly face."]) : pick(R.open);
  if (Array.isArray(st.thx) && st.thx[0] === s.pk) {
    hi += st.thx[1] === "food" ? " Thank you again for the food. It meant a lot." : " Thank you for checking on " + st.thx[2] + ". Really.";
    delete st.thx;
  }
  if (st.old && Math.random() < 0.4) hi = "Eh? Who's that? Ah... " + hi;
  const md = moodNow(st, now);
  if (md && md.sad && (PERSONALITIES[st.ps] || {}).open >= 0.6) hi += " Sorry, I'm not myself. " + goneLine(st, md.n, md.kind, true);
  if (feelsSick(st) && (PERSONALITIES[st.ps] || {}).open > 0.5 && st.ps !== "cheerful") hi += " Forgive me, I'm not well.";
  else if (feelsSick(st) && st.ps === "cheerful") hi += " Don't mind the sniffles!";
  const hiV = voice(s, hi, true);
  s.cur = { text: hiV, opts: rootOpts(s) };
  showMenu(s, hiV, s.cur.opts);
}
function rootOpts(s) {
  const tier = tierOf(trustOf(s.st, s.pk));
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  const o = [["Let's just chat.", chatOpen], ["Can I ask you some questions?", questionsOpen]];
  if (tier >= 2 || P.talk >= 0.8) o.push(["Know anything I should know?", knowOpen]); // gossip is for people they know
  o.push(["How's your health?", healthOpen]);
  if (tier >= 3) {
    o.push(["How are you, really?", trueFeel]);
    o.push(["Can I ask you something personal?", personalOpen]);
  }
  if (tier >= 4) {
    o.push(["Tell me a secret.", secretTell]);
    o.push(["Is there anything I can do for you?", favourAsk]);
  }
  if (s.st.edu || scholarly(s.e)) o.push([isSci(s.e) ? "How is your research going?" : "What do you know about treating illness?", scholarOpen]);
  if (goalsFor(s).length) o.push(["There's something I'd like you to do...", persuadeOpen]);
  const gi = giftInHand(s.p);
  if (gi) o.push(["Here, I brought you something. (" + gi.word + ")", giveGift]);
  o.push(["Goodbye.", bye]);
  return o;
}
function babyTalk(s) {
  const st = s.st;
  const k = kids.get(s.e.id);
  if (k && k.pid === s.p.id) return kidTalk(s);
  let t;
  if (Math.random() < 0.45) t = pick(BABBLE) + " " + pick(BABBLE);
  else if (feelsSick(st)) t = st.gi || st.fp || sdef(st).queasy ? pick(["Tummy hurt.", "Feel yucky.", "Tummy owie."]) : pick(["Me sick. *sniff*", "Achoo! Achoo!", "Cough cough. Owie."]);
  else if (st.hunger < 0.4) t = "Hungy! Hungy!";
  else if (s.g && s.g.members.some((m) => !m.baby && feelsSick(m.st)) && Math.random() < 0.5) t = pick(["Big people sick.", "Everybody cough."]);
  else t = pick(["Hi! Hi!", "You funny.", "Play?", "Big person!", "Wanna see bug?"]);
  showMenu(s, t, [["*wave*", endTalk], ["Bye bye, little one.", endTalk]]);
}
function giftInHand(p) {
  try {
    const it = invOf(p).getItem(p.selectedSlotIndex);
    if (!it) return null;
    if (it.typeId === "minecraft:emerald") return { id: it.typeId, word: "an emerald", food: false };
    if (FOOD_VALUE[it.typeId] && it.typeId !== "vc:tainted_meat") return { id: it.typeId, word: foodWord(it.typeId), food: true };
  } catch (err) {}
  return null;
}
function giveGift(s) {
  const gi = giftInHand(s.p);
  if (!gi) return back(s);
  consumeHeld(s.p);
  if (gi.food) {
    const inv = invOf(s.e);
    if (inv) addItems(inv, gi.id, 1);
  }
  const day = Math.floor(nowTicks() / DAY);
  const again = s.st.gd === day;
  s.st.gd = day;
  addTrust(s.st, s.pk, again ? TRUST_GIFT / 3 : TRUST_GIFT);
  if (gi.food && favourDone(s.st, s.pk, "food")) s.st.thx = [s.pk, "food"];
  s.gift = 1;
  const P = s.st.ps;
  const t = P === "grumpy" ? "Hmph. Well. Thank you, I suppose." : P === "cheerful" ? "For me? Oh, you shouldn't have!" : P === "secretive" ? "...Why are you being nice to me?" : P === "anxious" ? "Oh! Thank you. Is it... is it safe to eat?" : "Thank you. That's kind.";
  say(s, t, rootOpts(s));
}

// ---- "How are you feeling?": the doctor's visit
function healthOpen(s) {
  const st = s.st;
  for (const m of liveMembers(s)) if (m.e.id !== s.e.id && favourDone(m.st, s.pk, "check", who(st))) m.st.thx = [s.pk, "check", who(st)]; // someone asked you to check on them
  const P = PERSONALITIES[st.ps] || PERSONALITIES.blunt;
  s.sick = feelsSick(st);
  // secretive people, and people who don't trust you, may hide it
  s.hide = s.sick && Math.random() > P.open + 0.4 * trustOf(st, s.pk);
  let t;
  if (s.hide) {
    t = pick(["I'm fine. Why?", "Nothing wrong with me.", "Fine. Perfectly fine."]);
    note(s, "s", "says they're fine" + (Math.random() < P.clear ? " (seemed to be hiding something)" : ""));
  } else if (s.sick) {
    const sid = curSid(st);
    const sev = st.gi ? st.gi.sev : st.sev;
    const stage = st.gi ? "sick" : st.stage;
    if (st.ps === "cheerful" && sev !== "rough") t = "Oh, just a little bug. " + cap(symptomsOf(sid)) + ", nothing to worry about!";
    else if (st.ps === "anxious") t = "Terrible. I have " + symptomsOf(sid) + ". I think it might be serious!";
    else if (stage === "early") t = "It's just starting. I have " + symptomsOf(sid) + ".";
    else if (stage === "recovery") t = "Getting better, slowly. I still have " + symptomsOf(sid) + ", but less than before.";
    else t = "Not good. I have " + symptomsOf(sid) + ".";
    about(s, { k: "i", sid, n: st.n });
    if (st.ps === "secretive" || st.ps === "anxious") s.conf = true;
    note(s, "s", "is ill: " + symptomsOf(sid));
  } else if (st.stage === "incubating" && Math.random() < 0.3) {
    t = "A little off today. Probably nothing.";
    note(s, "s", "feels a little off");
  } else if ((st.weak || 0) >= 0.3) {
    t = "I've never been the same since that bad fever. Weak as a kitten.";
    note(s, "s", "has been weak since a bad illness");
  } else if ((st.stress || 0) > 0.3) {
    t = pick(["Tired, honestly. Run down.", "Worn out. Not sick, just worn out."]);
    note(s, "s", "feels run down");
  } else t = pick(["I feel fine, thank you.", "Healthy as a horse.", "Can't complain."]);
  say(s, t + tangent(s, "health"), healthOpts(s));
}
function healthOpts(s) {
  const o = s.extra.splice(0);
  const add = (key, label, fn) => {
    if (!s.said.has(key)) o.push([label, (s2) => { s2.said.add(key); fn(s2); }, key]);
  };
  if (s.sick && !s.hide) {
    add("start", "When did it start?", hStart);
    add("bad", "How bad is it?", hBad);
  }
  add("before", "Have you been sick before?", hBefore);
  add("pattern", "Does it happen at certain times?", hPattern);
  add("ate", "What have you eaten lately?", hAte);
  add("water", "Where does your water come from?", hWater);
  add("near", "Have you been around anyone sick?", hNear);
  add("wash", "Do you wash your hands much?", hWash);
  add("sleep", "How are you sleeping?", hSleep);
  o.push(["Let's talk about something else.", back]);
  return o.slice(0, 10);
}
function hStart(s) {
  const d = fuzzNum(s, Math.max(0, Math.floor((s.now - illSince(s.st, s.now)) / DAY)));
  const t = "It started " + daysWord(d) + ". I've felt like this " + sinceWord(d) + ".";
  note(s, "s", "ill " + sinceWord(d));
  say(s, t, healthOpts(s));
}
function hBad(s) {
  const st = s.st;
  const order = ["silent", "mild", "moderate", "rough"];
  let i = order.indexOf(st.gi ? st.gi.sev : st.sev);
  if (i < 0) i = 1;
  if (st.ps === "cheerful") i = Math.max(0, i - 1);
  if (st.ps === "anxious") i = Math.min(3, i + 1);
  const t = ["Barely notice it.", "Not too bad. I can still work.", "Bad. I can hardly get through the day.", "Awful. I can barely stand."][i];
  note(s, "s", ["barely notices it", "mildly ill", "quite ill", "very ill"][i]);
  if (sdef(st).deadly || (st.fate && st.fate.die)) s.extra.push(["Do you think you'll be alright?", (s2) => say(s2, st.ps === "blunt" ? "No. I don't think I will." : "I... I don't know. I've never felt like this.", healthOpts(s2))]);
  say(s, t, healthOpts(s));
}
function hBefore(s) {
  const st = s.st;
  const L = (st.ill || []).filter((x) => !s.sick || x !== st.ill[st.ill.length - 1]);
  let t;
  if (!L.length) t = st.old ? "Not that I can remember. But I can't remember much." : "Hardly ever. I'm a sturdy sort.";
  else {
    const last = L[L.length - 1];
    const n = fuzzNum(s, L.length);
    const d = fuzzNum(s, Math.floor((s.now - last[1]) / DAY));
    t = (n >= 3 ? "Oh, plenty of times. " + n + " that I remember. " : n === 2 ? "A couple of times. " : "Once. ") + "Last time was " + daysWord(d) + ": " + symptomsOf(last[0]) + ".";
    about(s, { k: "i", sid: last[0], n: st.n });
    note(s, "s", "has been ill " + n + " time(s) before; last " + daysWord(d) + " (" + symptomsOf(last[0]) + ")");
  }
  if ((st.weak || 0) >= 0.3) t += " That one nearly finished me.";
  say(s, t, healthOpts(s));
}
function hPattern(s) {
  const st = s.st;
  const ps = selfPatterns(st, s.now);
  const myth = (st.bel || []).find((b) => b[0].startsWith("m:") && (MYTHS[b[0].slice(2)] || {}).cause);
  let t;
  if (ps.length && !(myth && Math.random() < 0.3)) {
    const top = ps[0];
    if (top.k === "food") top.w = fuzzFood(s, top.w);
    about(s, top.k === "food" ? { k: "f", w: top.w } : top.k === "water" ? { k: "w" } : top.k === "rain" ? { k: "rain" } : top.k === "rough" ? { k: "me" } : null);
    t = patternLine(top, true);
    note(s, top.k === "food" ? "f" : top.k === "water" ? "w" : "s", patternLine(top, false));
    if (top.k === "food") s.extra.push(["Does anyone else get sick from " + top.w + "?", (s2) => hFoodOthers(s2, top.w)]);
    if (ps[1] && (PERSONALITIES[st.ps] || {}).talk > 0.6) {
      t += " And " + lowerFirst(patternLine(ps[1], true));
      note(s, "s", patternLine(ps[1], false));
    }
  } else if (myth) {
    t = "It's because " + beliefText(myth[0]) + ". Everyone knows that.";
    about(s, { k: "b", code: myth[0] });
    note(s, "b", "blames their illness on a belief: " + beliefText(myth[0]));
  } else t = (st.ill || []).length < 2 ? "I don't get sick enough to notice." : "Not that I've noticed. It just comes and goes.";
  say(s, t, healthOpts(s));
}
function hFoodOthers(s, food) {
  const names = [];
  const mem = liveMembers(s);
  for (const m of mem) {
    if (m.e.id === s.e.id || m.baby) continue;
    if (selfPatterns(m.st, s.now).some((p) => p.k === "food" && p.w === food)) names.push(fuzzName(s, who(m.st)));
  }
  let t;
  if (names.length) {
    t = names.slice(0, 2).join(" and ") + (names.length > 1 ? " too. They both say so." : " does too. We talked about it.");
    note(s, "f", "says " + names.slice(0, 2).join(" and ") + " also get(s) sick after " + food);
  } else t = "Not that anyone's told me. Maybe it's just me.";
  for (const n of names.slice(0, 2)) about(s, { k: "p", nm: n });
  if (names.length) s.conf = true;
  say(s, t, healthOpts(s));
}
function hAte(s) {
  const st = s.st;
  const meals = (st.ate || []).filter((a) => s.now - a[1] <= 3 * DAY).slice(-3).reverse();
  let t;
  if (!meals.length) t = st.hunger < 0.4 ? "Nothing much. There isn't much to go round." : "The usual. Nothing special.";
  else {
    t = meals.map((a, i) => (i === 0 ? cap(fuzzFood(s, a[0])) : fuzzFood(s, a[0])) + " " + daysWord(Math.floor((s.now - a[1]) / DAY))).join(", ") + ".";
    for (const a of meals.slice(0, 2)) about(s, { k: "f", w: a[0] });
    note(s, "f", "ate " + meals.map((a) => a[0] + " " + daysWord(Math.floor((s.now - a[1]) / DAY))).join(", "));
  }
  say(s, t, healthOpts(s));
}
function hWater(s) {
  const st = s.st;
  let src = "the river";
  try {
    const S = nearestStation(s.e, STATION_RANGE, false);
    if (S) src = "the " + S.type;
  } catch (err) {}
  const q = st.lastQ;
  let t = "From " + src + ".";
  if (q >= 0) t += q < 0.35 ? " It tastes off lately, to be honest." : q < 0.6 ? " It's alright. A bit cloudy sometimes." : " It tastes clean.";
  if (st.carryW) t += " I keep a bottle on me too.";
  about(s, { k: "w", src });
  note(s, "w", "drinks from " + src + (q >= 0 ? " (says the water is " + qualityWord(q) + ")" : ""));
  say(s, t, healthOpts(s));
}
function nameOfId(id) {
  const st = cache.get(id);
  if (!st) return null;
  try {
    const e = world.getEntity(id);
    if (!e || e.isValid === false) return null; // gone: not someone to point at any more
  } catch (err) {
    return null;
  }
  return who(st);
}
function hNear(s) {
  const st = s.st;
  const ids = Object.keys(st.sus || {}).sort((a, b) => suspicion(st, b, s.now) - suspicion(st, a, s.now));
  const heardIds = [...(heard.get(s.e.id) || new Map()).keys()];
  const sus = ids.map(nameOfId).filter(Boolean);
  const hear = heardIds.map(nameOfId).filter((n) => n && !sus.includes(n));
  let t;
  if (sus.length) {
    const n = fuzzName(s, sus[0]);
    t = n + " was coughing and sneezing all over me. I'm sure that's where I got it.";
    about(s, { k: "p", nm: n });
    note(s, "s", "thinks they caught something from " + n);
    s.extra.push(["How is " + n + " doing?", (s2) => hOther(s2, n)]);
  } else if (hear.length) {
    const n = fuzzName(s, hear[0]);
    t = "I heard " + n + " was poorly. I've kept my distance.";
    about(s, { k: "p", nm: n });
    note(s, "v", "heard " + n + " was ill");
    s.extra.push(["How is " + n + " doing?", (s2) => hOther(s2, n)]);
  } else t = "No one I can think of.";
  say(s, t, healthOpts(s));
}
function hWash(s) {
  const st = s.st;
  const g = germNow(st);
  let t;
  if (st.carrier) t = "I... can't stop. My hands never feel clean. I don't know why.";
  else if (mythEffect(st, "wash-")) t = "Not too often. Washing lets the sickness in through the skin, you know.";
  else if (g >= 0.75) t = "Every time I touch anything. You can't be too careful.";
  else if (g >= 0.4) t = "Before I eat, mostly. When I remember.";
  else t = "Wash? What for? A bit of dirt never hurt anyone.";
  if (handsLevel(st, s.now) > 0.15 && (PERSONALITIES[st.ps] || {}).clear >= 0.8) t += " ...They could use a wash right now, I suppose.";
  note(s, "s", st.carrier ? "washes their hands constantly, can't say why" : g >= 0.75 ? "washes their hands often" : g >= 0.4 ? "washes their hands sometimes" : "rarely washes their hands");
  say(s, t, healthOpts(s));
}
function hSleep(s) {
  const st = s.st;
  let t;
  if (st.hl) {
    const r = rough.get(s.e.id);
    t = "I don't have a bed. I sleep " + (r && r.q === "room" ? "in a corner indoors" : r && r.q === "roof" ? "under a roof, on the ground" : r && r.q === "leaves" ? "under a tree" : "out in the open") + ". It's cold, and I wake up stiff.";
    about(s, { k: "me" });
    note(s, "n", "has no bed and sleeps rough");
  } else if (feelsSick(st) && sdef(st).sym && sdef(st).sym.cough >= 1) {
    t = "Badly. I cough half the night.";
    note(s, "s", "coughs at night");
  } else if ((st.stress || 0) > 0.3) t = "Not well. Too much on my mind.";
  else t = "Like a log.";
  say(s, t, healthOpts(s));
}
// what they know about someone else in the village
function hOther(s, name, next) {
  next = next || healthOpts;
  const m = liveMembers(s).find((x) => who(x.st) === name);
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  let t;
  if (!m) t = "I haven't seen " + name + " in a while.";
  else if (P.talk < 0.4 && Math.random() < 0.5) t = "I keep to myself. Ask " + name + ".";
  else if (feelsSick(m.st)) {
    const d = fuzzNum(s, Math.max(0, Math.floor((s.now - illSince(m.st, s.now)) / DAY)));
    t = name + " has had " + symptomsOf(curSid(m.st)) + " " + sinceWord(d) + ".";
    const ps = selfPatterns(m.st, s.now);
    if (ps.length && P.talk >= 0.5) t += " And " + name + " " + patternLine(ps[0], false) + ", if you ask me.";
    note(s, "v", "says " + name + " has had " + symptomsOf(curSid(m.st)) + " " + sinceWord(d) + (ps.length && P.talk >= 0.5 ? "; " + patternLine(ps[0], false) : ""));
  } else {
    const ps = selfPatterns(m.st, s.now);
    t = name + " is fine now, as far as I know." + (ps.length && P.talk >= 0.5 ? " Though " + name + " " + patternLine(ps[0], false) + "." : "");
    if (ps.length && P.talk >= 0.5) note(s, "v", "says " + name + " " + patternLine(ps[0], false));
  }
  if (m) {
    about(s, { k: "p", nm: name });
    if (feelsSick(m.st)) about(s, { k: "i", sid: curSid(m.st), n: m.st.n });
    if (!/^I keep to myself/.test(t)) s.conf = true; // only gossip needs hushing
  }
  say(s, t, next(s));
}

// ---- "Do you have everything you need?"
function questionsOpen(s) {
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  const t = P.talk < 0.4 ? pick(["Depends on the questions.", "Make it quick."]) : pick(["Ask away.", "Of course. What do you want to know?", "Questions? About what?"]);
  say(s, t, questionsOpts(s));
}
function questionsOpts(s) {
  const o = [];
  const add = (key, label, fn) => {
    if (!s.said.has(key)) o.push([label, (s2) => { s2.said.add(key); fn(s2); }, key]);
  };
  add("food", "Are you getting enough to eat?", nFood);
  add("drink", "Is there enough water?", nWater);
  add("bed", "Do you have a bed?", nBed);
  add("work", "How's work?", nWork);
  add("most", "What does the village need most?", nMost);
  add("sick", "Who's been sick lately?", wSick);
  add("me", "What do people here think of me?", wMe);
  add("friends", "Who do you get on with here?", qFriends);
  add("about", "Tell me about yourself.", aboutOpen);
  o.push(["Let's talk about something else.", back]);
  return o;
}
function supplyOf(s) {
  try {
    return s.g ? villageSupply(s.g, s.now) : null;
  } catch (err) {
    return null;
  }
}
function nFood(s) {
  const st = s.st;
  const en = s.g ? s.g.entry : null;
  const sup = supplyOf(s);
  let t = st.hunger < 0.3 ? "No. I'm starving." : st.hunger < 0.6 ? "I could eat." : "I'm well fed, thank you.";
  if (en && (en.m || []).includes("food")) t += " The larder's nearly bare, and the fields can't keep up.";
  else if (sup && sup.equipped && sup.items > s.g.members.length * 2) t += " We've plenty stored.";
  about(s, { k: "l" });
  note(s, "f", (st.hunger < 0.3 ? "is starving" : st.hunger < 0.6 ? "is a bit hungry" : "is well fed") + (en && (en.m || []).includes("food") ? "; says the village is short of food" : ""));
  say(s, t + tangent(s, "q"), questionsOpts(s));
}
function nWater(s) {
  const st = s.st;
  const en = s.g ? s.g.entry : null;
  let t = (st.thirst || 0) > 1 ? "I'm parched." : "I have enough to drink.";
  if (en && (en.m || []).includes("water")) t += " But the well can't keep up with all of us.";
  if (st.lastQ >= 0 && st.lastQ < 0.4) t += " And the water's tasted bad lately.";
  about(s, { k: "w" });
  note(s, "w", ((st.thirst || 0) > 1 ? "is thirsty" : "has enough water") + (en && (en.m || []).includes("water") ? "; says there isn't enough water" : "") + (st.lastQ >= 0 && st.lastQ < 0.4 ? "; says the water tastes bad" : ""));
  say(s, t + tangent(s, "q"), questionsOpts(s));
}
function nBed(s) {
  const st = s.st;
  const en = s.g ? s.g.entry : null;
  let t = st.hl ? "No. There aren't enough to go round, and I'm one of the newest here." : "I do.";
  if (!st.hl && en && en.hl) t += " Not everyone does, though. " + en.hl + " of us sleep outside.";
  about(s, { k: "me" });
  note(s, "n", st.hl ? "has no bed" : "has a bed" + (en && en.hl ? "; says " + en.hl + " villager(s) have none" : ""));
  say(s, t + tangent(s, "q"), questionsOpts(s));
}
function nWork(s) {
  const st = s.st;
  const en = s.g ? s.g.entry : null;
  let t = feelsSick(st) ? "I can't work like this." : "Work's fine.";
  if (en && (en.m || []).includes("outbreak")) t += " Most of us are too sick to work. Nothing's getting done.";
  else if (en && (en.m || []).includes("workers")) t += " There are too few of us well enough to work.";
  about(s, { k: "work" });
  note(s, "n", (feelsSick(st) ? "too ill to work" : "working") + (en && ((en.m || []).includes("workers") || (en.m || []).includes("outbreak")) ? "; says too many are sick to work" : ""));
  say(s, t + tangent(s, "q"), questionsOpts(s));
}
function nMost(s) {
  const en = s.g ? s.g.entry : null;
  let t;
  if (!en) t = "I couldn't say.";
  else if (en.u >= UNSUP_DECLINE) t = "Honestly? Hope. People are leaving. " + ((en.m || []).length ? "We're short of " + en.m.join(", ") + "." : "");
  else if ((en.m || []).length) t = "We're short of " + en.m.map((x) => (x === "shelter" ? "beds" : x === "outbreak" ? "healthy people" : x)).join(" and ") + ".";
  else if (en.dr === 2) t = "People. We lost so many. We're trying to grow again.";
  else if (en.hl) t = "More beds. Some of us sleep on the ground.";
  else t = "We're doing alright, thank you for asking.";
  note(s, "n", "says the village needs: " + t.replace(/^.*?(short of |Hope.)/, "$1").slice(0, 60));
  say(s, t + tangent(s, "q"), questionsOpts(s));
}

// ---- "Know anything I should know?": what they tell you, right or wrong
function knowOpen(s) {
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  const t = P.talk >= 0.8 ? "Oh, where do I begin!" : P.talk < 0.4 ? "I don't really keep up with gossip." : "Maybe. What about?";
  say(s, t + tangent(s, "know"), knowOpts(s));
}
function knowOpts(s) {
  const o = [];
  const add = (key, label, fn) => {
    if (!s.said.has(key)) o.push([label, (s2) => { s2.said.add(key); fn(s2); }, key]);
  };
  add("pattern", "Has anyone noticed a pattern in who gets sick?", wPattern);
  add("rumour", "Any rumours going around?", wRumour);
  add("tips", "Any advice for staying healthy?", kTips);
  add("people", "Anything odd about anyone here?", kPeople);
  add("others", "Heard anything from other villages?", kOthers);
  add("gone", "Has anyone gone missing?", kGoneAll);
  o.push(["Let's talk about something else.", back]);
  return o;
}
function wSick(s) {
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  const others = liveMembers(s).filter((m) => m.e.id !== s.e.id && (feelsSick(m.st) || (m.st.ill || []).some((x) => s.now - x[1] <= 5 * DAY)));
  let t;
  if (!others.length) t = "No one, thank goodness.";
  else {
    const n = P.talk >= 0.8 ? 3 : P.talk >= 0.5 ? 2 : 1;
    const parts = [];
    for (const m of others.slice(0, n)) {
      const nm = fuzzName(s, who(m.st));
      if (feelsSick(m.st)) {
        const d = fuzzNum(s, Math.max(0, Math.floor((s.now - illSince(m.st, s.now)) / DAY)));
        parts.push(nm + " has had " + symptomsOf(curSid(m.st)) + " " + sinceWord(d));
        note(s, "v", "says " + nm + " has had " + symptomsOf(curSid(m.st)) + " " + sinceWord(d));
      } else {
        parts.push(nm + " was ill a few days back");
        note(s, "v", "says " + nm + " was ill a few days back");
      }
      about(s, { k: "p", nm });
      s.conf = true;
      if (!s.said.has("o:" + nm)) {
        s.said.add("o:" + nm);
        s.extra.push(["How is " + nm + " doing?", (s2) => hOther(s2, nm, questionsOpts)]);
      }
    }
    t = parts.join(". ") + ".";
    if (others.length > n) t += P.talk < 0.5 ? " Others too." : " And " + (others.length - n) + " more, at least.";
  }
  say(s, t + tangent(s, "q"), questionsOpts(s));
}
// what the village as a whole has noticed (real records, unless a belief gets in the way)
function wPattern(s) {
  const st = s.st;
  const mem = liveMembers(s).filter((m) => !m.baby);
  const recent = [];
  for (const m of mem) for (const x of m.st.ill || []) if (s.now - x[1] <= 10 * DAY) recent.push({ m, x });
  const foods = {};
  let water = 0;
  let air = 0;
  let roughN = 0;
  for (const r of recent) {
    if (r.x[3]) foods[r.x[3]] = (foods[r.x[3]] || 0) + 1;
    if (r.x[2] === "water") water++;
    if (r.x[2] === "air") air++;
    if (r.x[4] & 2) roughN++;
  }
  const topFood = Object.keys(foods).sort((a, b) => foods[b] - foods[a])[0];
  const myth = (st.bel || []).find((b) => b[0].startsWith("m:") && (MYTHS[b[0].slice(2)] || {}).cause);
  let t;
  if (recent.length && myth && Math.random() < 0.25 + 0.4 * (st.gul || 0)) {
    about(s, { k: "b", code: myth[0] });
    t = "It's obvious. " + cap(beliefText(myth[0])) + ".";
    note(s, "b", "blames the village's illness on a belief: " + beliefText(myth[0]));
  } else if (water >= 2 && water >= (foods[topFood] || 0)) {
    about(s, { k: "w" });
    t = "A lot of people got sick after drinking the water. " + water + " of us, that I know of.";
    note(s, "w", "says " + water + " people got sick after drinking the water");
  } else if (topFood && foods[topFood] >= 2) {
    const f = fuzzFood(s, topFood);
    about(s, { k: "f", w: f });
    t = "Everyone who's been sick lately had " + f + " a day or two before. Strange, isn't it?";
    note(s, "f", "says the sick all ate " + f + " shortly before");
  } else if (roughN >= 2) {
    t = "The ones sleeping outside keep getting sick.";
    note(s, "n", "says people sleeping outside keep getting sick");
  } else if (air >= 3) {
    t = "Everyone's coughing on everyone. It goes round and round.";
    note(s, "s", "says illness is passing person to person");
  } else t = recent.length ? "Nothing I can put my finger on." : "Nothing strange lately.";
  say(s, t, knowOpts(s));
}
function wRumour(s) {
  const st = s.st;
  const bel = (st.bel || []).slice(-2);
  let t;
  if (!bel.length) t = st.ps === "blunt" ? "I don't listen to rumours." : "Nothing worth repeating.";
  else {
    t = bel.map((b, i) => (i === 0 ? "People say " : "And ") + beliefText(b[0]) + ".").join(" ");
    for (const b of bel) about(s, { k: "b", code: b[0] });
    s.conf = true;
    for (const b of bel) note(s, "b", "believes " + beliefText(b[0]));
  }
  say(s, t, knowOpts(s));
}
function wMe(s) {
  const mine = trustOf(s.st, s.pk);
  const vt = s.g ? villageTrust(s.g, s.pk) : mine;
  const t = "Me? I " + trustWord(mine) + ". Most folk here " + trustWord(vt) + ".";
  note(s, "v", "personally " + trustWord(mine) + "; says the village " + trustWord(vt));
  say(s, t, questionsOpts(s));
}

// ---- "Tell me about yourself."
function aboutOpen(s) {
  const st = s.st;
  const R = REGIONS[st.rg] || REGIONS.plains;
  const ageDays = Math.max(0, Math.floor((s.now - (st.born ?? s.now)) / DAY));
  const age = st.old ? "I've seen more winters than I can count." : ageDays < 10 ? "I'm young yet." : "I've lived here a good while.";
  const P = st.ps;
  const self = P === "talkative" ? "I love a good chat, as you can tell." : P === "secretive" ? "There's not much to tell." : P === "guarded" ? "..." : P === "anxious" ? "I worry. About everything, really." : P === "cheerful" ? "I try to look on the bright side!" : P === "grumpy" ? "I don't like fuss." : "I say what I think.";
  const t = "I'm " + who(st) + ". " + R.home + ". " + age + " " + self;
  note(s, "a", "from " + R.label + (st.old ? ", an elder" : "") + ", " + (PERSONALITIES[P] || {}).label);
  about(s, { k: "r", rg: st.rg });
  about(s, { k: "me" });
  say(s, t, aboutOpts(s));
}
function aboutOpts(s) {
  const o = [];
  const add = (key, label, fn) => {
    if (!s.said.has(key)) o.push([label, (s2) => { s2.said.add(key); fn(s2); }, key]);
  };
  add("new", "What do you think of new things?", aNew);
  add("believe", "Do you believe what people tell you?", aBelieve);
  add("sickfolk", "How do you feel about sick people?", aSickFolk);
  o.push(["Other questions...", (s2) => say(s2, pick(["Go on.", "What else?"]), questionsOpts(s2))]);
  o.push(["Let's talk about something else.", back]);
  return o;
}
function aNew(s) {
  const b = s.st.stub || 0;
  const t = b < 0.25 ? "I love trying new things!" : b < 0.6 ? "New things are fine, once I've seen them work." : b < 0.85 ? "If it was good enough for my grandmother, it's good enough for me." : "I'll live and die the way my mother did, in this village, same as always.";
  note(s, "a", b < 0.25 ? "open to new things" : b < 0.6 ? "cautious about new things" : b < 0.85 ? "stubborn about new things" : "very stubborn; won't leave");
  say(s, t, aboutOpts(s));
}
function aBelieve(s) {
  const g = s.st.gul || 0;
  const t = g >= GULLIBLE_TRUE ? "Why would anyone lie?" : g >= 0.3 ? "Most of it, I suppose." : "I check things for myself.";
  note(s, "a", g >= GULLIBLE_TRUE ? "believes anything" : g >= 0.3 ? "fairly trusting" : "sceptical");
  say(s, t, aboutOpts(s));
}
function aSickFolk(s) {
  const st = s.st;
  const t = st.seeker ? "Honestly? I like being near them. I don't know why." : st.extreme ? "I keep well away. Far away." : effAvoid(st) >= 0.5 ? "I give them plenty of room." : "A sniffle never hurt anyone.";
  note(s, "a", st.seeker ? "likes being near the sick (!)" : effAvoid(st) >= 0.5 ? "avoids sick people" : "doesn't mind sick people");
  say(s, t, aboutOpts(s));
}

// ---- persuasion: pick what you want, pick how to argue it, pick the exact words
// goals: new (use a new well/cistern/larder), move (to a road-linked village with a spare bed), rest (stay in bed while ill),
// wash (wash hands more), drop (stop believing something)
function moveTargets(g) {
  const out = [];
  for (const c of vil.v) {
    if (c.id === g.entry.id || c.g || c.u >= UNSUP_DECLINE || c.d !== g.dim || c.pop <= 0 || typeof c.b !== "number") continue;
    if (c.b <= c.pop + transit.filter((t) => t.to === c.id).length) continue;
    if (!connected(g.entry.id, c.id)) continue;
    out.push(c);
  }
  return out.sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z));
}
function newThingNear(e) {
  const p = e.location;
  for (const S of stations) if (S.dim === e.dimension.id && S.born !== undefined && Math.hypot(S.x - p.x, S.z - p.z) < 48 && unfamiliar(e, S.born)) return { kind: S.type, S };
  for (const l of larders) if (l.dim === e.dimension.id && l.born !== undefined && Math.hypot(l.cx - p.x, l.cz - p.z) < 48 && unfamiliar(e, l.born)) return { kind: "larder", l };
  return null;
}
function goalsFor(s) {
  const { e, st } = s;
  const out = [];
  if (s.baby) return out;
  const nt = newThingNear(e);
  if (nt) out.push({ id: "new", label: "Please use the new " + nt.kind + ".", thing: nt });
  if (s.g && !st.quar) for (const c of moveTargets(s.g).slice(0, 2)) out.push({ id: "move", label: "Move to " + vname(c) + ". They have a spare bed.", dest: c });
  if (feelsSick(st) && !(st.br && s.now < st.br)) out.push({ id: "rest", label: "Stay in bed until you're better." });
  if (st.germ < 0.85) out.push({ id: "wash", label: "Wash your hands more often." });
  const last2 = (st.bel || []).slice(-2);
  for (const b of last2) out.push({ id: "drop", label: "Don't believe that " + beliefText(b[0]) + ".", code: b[0] });
  return out;
}
function persuadeOpen(s) {
  const goals = goalsFor(s);
  const opts = goals.map((G) => [G.label, (s2) => chooseApproach(s2, G)]);
  opts.push(["Never mind.", back]);
  say(s, pick(["What is it?", "Go on, then.", "Yes?"]), opts);
}
const APPROACHES = [
  ["safety", "Appeal to their safety"],
  ["favour", "Ask it as a favour"],
  ["evidence", "Show them evidence"],
  ["myth", "Use an old belief"],
  ["lie", "Tell them something untrue"],
  ["threat", "Threaten them"],
];
function chooseApproach(s, G) {
  const st = s.st;
  const cool = st.pf && st.pf[G.id];
  if (cool && s.now - cool < PERSUADE_COOL_DAYS * DAY) return say(s, pick(["I already told you no.", "We've been over this.", "Not this again."]), rootOpts(s));
  const opts = [];
  for (const [cat, label] of APPROACHES) {
    const args = argsFor(s, G, cat);
    if (args.length) opts.push([label, (s2) => chooseLine(s2, G, cat, args)]);
  }
  opts.push(["Never mind.", back]);
  showMenu(s, "\u00a77How do you put it to " + who(st) + "?", opts);
}
function chooseLine(s, G, cat, args) {
  const opts = args.map((a) => [a.label, (s2) => attempt(s2, G, a)]);
  opts.push(["Back", (s2) => chooseApproach(s2, G)]);
  showMenu(s, "\u00a77What do you say?", opts);
}
function stationQ(S, now) {
  try {
    const w = S && S.level > 0 ? stationWater(S, now) : null;
    return w ? w.q : -1;
  } catch (err) {
    return -1;
  }
}
// the arguments on offer; evidence carries whether it is actually true (a false fact is a lie)
function argsFor(s, G, cat) {
  const { st, now } = s;
  const mem = liveMembers(s).filter((m) => m.e.id !== s.e.id);
  const pop = mem.length + 1;
  const recent = (k) => mem.filter((m) => (m.st.ill || []).some((x) => now - x[1] <= 7 * DAY && x[2] === k)).length;
  const sickNow = mem.filter((m) => feelsSick(m.st));
  const A = [];
  const what = G.id === "new" ? G.thing.kind : "";
  if (cat === "safety") {
    if (G.id === "new") {
      A.push({ label: "\"Clean " + (what === "larder" ? "food" : "water") + " keeps you from getting sick.\"", cat });
      if (sickNow.length) A.push({ label: "\"Do you want to end up like " + who(sickNow[0].st) + "?\"", cat });
    } else if (G.id === "move") A.push({ label: "\"It isn't safe here any more. You'll be safer there.\"", cat });
    else if (G.id === "rest") A.push({ label: "\"Rest, or you'll only get worse and pass it on.\"", cat });
    else if (G.id === "wash") A.push({ label: "\"Dirty hands spread sickness. Keep your family safe.\"", cat });
    else A.push({ label: "\"Believing that could get you hurt.\"", cat });
  } else if (cat === "favour") {
    A.push({ label: "\"Please. Do it for me.\"", cat });
    if (giftInHand(s.p)) A.push({ label: "\"Do it, and this is yours.\" (" + giftInHand(s.p).word + ")", cat, gift: true });
  } else if (cat === "evidence") {
    if (G.id === "new") {
      const n = recent("water") + (what === "larder" ? recent("food") : 0);
      if (n > 0) A.push({ label: "\"" + n + " " + (n === 1 ? "person" : "people") + " here got sick from the old " + (what === "larder" ? "food" : "water") + " this week.\"", cat, truth: true, str: Math.min(1, 0.4 + 0.2 * n) });
      A.push({ label: "\"Half the village got sick from the old " + (what === "larder" ? "food" : "water") + ".\"", cat, truth: n >= pop / 2, str: 0.9 });
      if (G.thing.S) {
        const qn = stationQ(G.thing.S, now);
        A.push({ label: "\"I tested it. The new water is cleaner than what you drink now.\"", cat, truth: qn >= 0 && qn > (st.lastQ >= 0 ? st.lastQ + 0.05 : 0.5), str: 0.7 });
      }
    } else if (G.id === "move") {
      const c = G.dest;
      const spare = Math.max(0, c.b - c.pop);
      A.push({ label: "\"" + cap(vname(c)) + " has " + spare + " spare bed" + (spare === 1 ? "" : "s") + ".\"", cat, truth: true, str: 0.5 });
      const en = s.g.entry;
      if ((en.m || []).length) A.push({ label: "\"This village is short of " + en.m.join(" and ") + ".\"", cat, truth: true, str: 0.6 + 0.1 * en.m.length });
      if (en.hl) A.push({ label: "\"Look around. " + en.hl + " people here have no bed.\"", cat, truth: true, str: 0.5 });
      A.push({ label: "\"Nobody there has been sick in weeks.\"", cat, truth: !(c.m || []).some((x) => x === "workers" || x === "outbreak"), str: 0.6 });
    } else if (G.id === "rest") {
      const peak = st.stage === "peak" || (st.gi && st.gi.stage === "sick");
      A.push({ label: "\"You're at your worst right now. Only rest helps.\"", cat, truth: peak, str: 0.7 });
      if (sickNow.length) A.push({ label: "\"" + who(sickNow[0].st) + " is sick too. You'll make each other worse.\"", cat, truth: true, str: 0.4 });
    } else if (G.id === "wash") {
      A.push({ label: "\"Your hands are dirty right now. That's how it spreads.\"", cat, truth: handsLevel(st, now) > 0.1, str: 0.7 });
      const n = recent("touch");
      A.push({ label: "\"" + Math.max(1, n) + " " + (Math.max(1, n) === 1 ? "person" : "people") + " here caught something from touching things.\"", cat, truth: n >= 1, str: 0.6 });
    } else A.push({ label: "\"I've seen people believe that and get sick anyway.\"", cat, truth: true, str: 0.6 });
  } else if (cat === "myth") {
    const m = GOAL_MYTH[G.id];
    if (m) A.push({ label: "\"Didn't you know? " + cap(MYTHS[m].say) + ".\"", cat, myth: m });
  } else if (cat === "lie") {
    for (const id in LIES) if (LIES[id].goal === G.id) A.push({ label: "\"Trust me: " + LIES[id].say + ".\"", cat, lie: id });
  } else if (cat === "threat") {
    A.push({ label: "\"Do it, or else.\"", cat });
    A.push({ label: "\"Do it, or you'll regret it.\"", cat });
  }
  return A;
}
function chance(s, G, a) {
  const st = s.st;
  const P = st.ps;
  const gul = st.gul || 0;
  const o = openness(st, s.g, s.pk);
  const falseFact = a.cat === "evidence" && !a.truth;
  let base = 0;
  if (a.cat === "safety") base = 0.25 + 0.25 * st.germ + (P === "anxious" ? 0.2 : 0) - (P === "grumpy" ? 0.1 : 0) - (P === "cheerful" ? 0.05 : 0);
  else if (a.cat === "favour") base = 0.1 + 0.45 * Math.max(0, trustOf(st, s.pk)) + (P === "cheerful" ? 0.15 : 0) - (P === "grumpy" ? 0.15 : 0) + (a.gift ? 0.25 : 0) + (s.gift ? 0.1 : 0);
  else if (falseFact) base = 0.15 + 0.6 * gul + 0.2 * (a.str || 0.5) - (P === "blunt" ? 0.1 : 0);
  else if (a.cat === "evidence") base = 0.2 + 0.45 * (a.str || 0.5) + (P === "blunt" ? 0.15 : 0) + (P === "grumpy" ? 0.1 : 0);
  else if (a.cat === "myth") base = 0.05 + 0.6 * gul + (P === "anxious" ? 0.1 : 0) - (P === "blunt" ? 0.1 : 0);
  else if (a.cat === "lie") base = 0.1 + 0.75 * gul - (P === "blunt" ? 0.1 : 0);
  else if (a.cat === "threat") base = 0.2 + (P === "anxious" ? 0.3 : 0) + (P === "secretive" ? 0.05 : 0) - (P === "grumpy" ? 0.2 : 0) - (P === "blunt" ? 0.1 : 0);
  let resist = 0;
  const stub = st.stub || 0;
  if (G.id === "new" || G.id === "move") resist = stub * (a.cat === "evidence" && !falseFact ? 0.3 : 0.55); // facts get through to stubborn people best
  if (G.id === "move" && stub >= STUB_STAY) resist += 0.25;
  if (G.id === "wash") resist = 0.15 * (1 - st.germ);
  if (G.id === "drop") resist = 0.15 + 0.2 * stub;
  if (G.id === "rest" && mythEffect(st, "rest-")) resist += 0.2;
  const tr = a.cat === "threat" ? 0 : 0.35 * o;
  if (st.hk) {
    if (!(st.srm > nowTicks())) return HECK_PERSUADE; // a heckler: 1 in 1,000 without a serum
    return clamp(base + 0.25 + Math.max(tr, 0) - resist * 0.3, 0.15, 0.9); // calmed: grudges and stubbornness set aside for a day
  }
  if (s.g && s.g.members.some((m) => m.st.hk && m.st !== st)) base -= HECK_DRAG; // someone has been talking them out of it
  if (st.edu) {
    if (a.cat === "evidence" && !falseFact) {
      base += 0.25; // the educated are moved by facts
      resist *= 0.4;
    } else if (falseFact) base -= 0.2; // and check them
    else if (a.cat === "myth" || a.cat === "lie") base -= 0.1;
  }
  return clamp(base + tr - resist, 0.02, 0.95);
}
function applyGoal(s, G, how) {
  const { st, now } = s;
  if (G.id === "new") {
    if (how === "threat") st.cmp = ["new", Math.round(now + THREAT_COMPLY_DAYS * DAY)];
    else st.acc = now;
  } else if (G.id === "rest") st.br = Math.round(now + (how === "threat" ? THREAT_COMPLY_DAYS : 4) * DAY);
  else if (G.id === "wash") st.germ = Math.min(0.95, st.germ + (how === "threat" ? 0.05 : 0.15));
  else if (G.id === "drop") dropBelief(st, G.code);
  else if (G.id === "move") {
    saveState(s.e, st);
    const m = s.g.members.find((x) => x.e.id === s.e.id);
    if (m) system.runTimeout(() => moveTo(m, s.g, G.dest, nowTicks(), "persuaded"), 40);
  }
}
const YES = {
  safety: ["You're right. Better safe than sorry.", "Alright. I don't want to get sick."],
  favour: ["For you? Alright.", "Fine, since you asked nicely."],
  evidence: ["Hm. I can't argue with that.", "Well. When you put it like that..."],
  myth: ["Really? Then I'd better!", "I had no idea! Of course."],
  lie: ["Really? Then I will.", "Oh! Well, if you say so."],
};
const NO = {
  safety: ["I'll take my chances.", "I'm safe enough as I am."],
  favour: ["I don't owe you anything.", "Sorry. Not even for you."],
  evidence: ["That proves nothing.", "Maybe. I'm still not doing it."],
  myth: ["That's an old wives' tale.", "I don't believe that."],
  lie: ["I don't believe you.", "Hm. No."],
};
function attempt(s, G, a) {
  const { st, pk, now } = s;
  const isLie = a.cat === "lie" || (a.cat === "evidence" && !a.truth);
  if (a.cat === "threat") return threaten(s, G);
  const p = chance(s, G, a);
  const ok = Math.random() < p;
  if (ok && st.hk) reformHeckler(s.e, st, pk);
  const P = st.ps;
  let t;
  if (a.gift && giftInHand(s.p)) giveGiftSilently(s);
  if (ok) {
    if (isLie) addBelief(st, "l:" + (a.lie || (G.id === "drop" ? "trader" : G.id === "move" ? "plenty" : G.id === "rest" ? "die" : G.id === "wash" ? "rich" : "cure")), pk, now);
    if (a.cat === "myth") addBelief(st, "m:" + a.myth, pk, now);
    if (a.cat === "favour") addTrust(st, pk, -0.04); // a favour spends a little goodwill
    applyGoal(s, G, isLie ? "lie" : a.cat);
    t = pick(YES[isLie ? "lie" : a.cat] || YES.lie);
    if (G.id === "move") t += " I'll pack my things.";
    note(s, "p", "agreed: " + G.label.replace(/\.$/, "").toLowerCase() + " (" + (isLie ? "you lied" : a.cat) + ")");
  } else {
    if (!st.pf) st.pf = {};
    st.pf[G.id] = now;
    const caught = isLie && (st.gul || 0) < GULLIBLE_TRUE && Math.random() < 0.55 + (P === "blunt" ? 0.3 : 0) - (st.gul || 0);
    if (caught) {
      addTrust(st, pk, -TRUST_CAUGHT);
      bump(st, "lc", pk);
      t = pick(["That's not true, and you know it.", "You're lying to me.", "Do you think I'm a fool?"]);
      note(s, "p", "caught you lying");
    } else if (a.cat === "myth" && P === "blunt") {
      addTrust(st, pk, -0.08);
      t = "That's nonsense, and you know it.";
      note(s, "p", "refused: " + G.label.replace(/\.$/, "").toLowerCase());
    } else {
      t = pick(NO[isLie ? "lie" : a.cat] || NO.lie);
      note(s, "p", "refused: " + G.label.replace(/\.$/, "").toLowerCase());
    }
  }
  saveState(s.e, st);
  dbg(who(st) + (ok ? " agreed to " : " refused to ") + G.id + " (" + a.cat + (isLie ? ", untrue" : "") + ", chance " + p.toFixed(2) + ")");
  if (ok && G.id === "move") {
    showMenu(s, voice(s, t), [["Safe travels.", endTalk]]);
    return;
  }
  say(s, t, [["Ask something else.", back], ["Goodbye.", bye]]);
}
function giveGiftSilently(s) {
  const gi = giftInHand(s.p);
  if (!gi) return;
  consumeHeld(s.p);
  if (gi.food) {
    const inv = invOf(s.e);
    if (inv) addItems(inv, gi.id, 1);
  }
  addTrust(s.st, s.pk, TRUST_GIFT / 3);
}
// a threat always costs trust (with them and with anyone watching); they may give in, run, or run to the golem
function threaten(s, G) {
  const { st, pk, e, p } = s;
  const ok = Math.random() < chance(s, G, { cat: "threat" });
  addTrust(st, pk, -TRUST_THREAT);
  bump(st, "thr", pk);
  witnesses(e, pk, -TRUST_WITNESS, 10);
  const P = st.ps;
  let t;
  if (ok) {
    applyGoal(s, G, "threat");
    t = pick(["F-fine! Fine! Just leave me alone!", "Alright! Alright. I'll do it."]);
    note(s, "p", "gave in to a threat: " + G.label.replace(/\.$/, "").toLowerCase() + " (for now)");
    saveState(e, st);
    say(s, t, [["Good.", endTalk]]);
    if (Math.random() < 0.4) system.runTimeout(() => runFrom(s), 30);
    return;
  }
  note(s, "p", "was threatened and refused");
  saveState(e, st);
  if ((P === "grumpy" || P === "blunt") && Math.random() < 0.5) {
    say(s, pick(["You don't scare me.", "Is that a threat? Get out of my sight."]), [["...", endTalk]]);
    return;
  }
  const golem = golemNear(e);
  if (golem && Math.random() < 0.6) {
    tell(p, "\u00a7c" + who(st) + ": " + voice(s, "Help! Golem! HELP!"));
    endTalk(s);
    const g = golem.location;
    lures.set(e.id, { x: g.x, y: g.y, z: g.z, until: system.currentTick + 200 });
    system.runTimeout(() => {
      try {
        if (golem.isValid !== false) golem.applyDamage(1, { cause: "entityAttack", damagingEntity: p }); // the golem takes it as an attack on the village
      } catch (err) {}
    }, 40);
    return;
  }
  tell(p, "\u00a7c" + who(st) + ": " + voice(s, "Get away from me!"));
  endTalk(s);
  runFrom(s);
}
function runFrom(s) {
  try {
    startFlee({ e: s.e, st: s.st }, { e: s.p, st: { n: 0 } }, "panic", 1);
  } catch (err) {}
}
function golemNear(e) {
  try {
    const list = e.dimension.getEntities({ type: "minecraft:iron_golem", location: e.location, maxDistance: 24 });
    return list && list.length ? list[0] : null;
  } catch (err) {
    return null;
  }
}
// leave for another village along the road (shared by resettling and persuasion)
function moveTo(m, g, dest, now, why) {
  const { e, st } = m;
  if (!e || e.isValid === false || transit.length >= TRANSIT_MAX) return false;
  delete st.hl;
  delete st.hs;
  saveState(e, st);
  const saved = e.getDynamicProperty("vc:data");
  errands.delete(e.id);
  dropErrand(e.id);
  goneNow(e, st, "l");
  const bd = Math.hypot(dest.x - g.x, dest.z - g.z);
  transit.push({ s: saved, nm: (e.nameTag || "").startsWith("\u00a7") ? who(getState(e)) : e.nameTag || "", lk: captureLook(e), to: dest.id, at: now + (bd * TRANSIT_TICKS_PER_BLOCK) / ROAD_SPEED / Math.max(0.01, CFG.speed), via: "road", tries: 0 });
  world.sendMessage("\u00a7e[Cold] " + who(st) + (why === "persuaded" ? " packs up and sets out along the road to " : " has no bed in " + vname(g.entry) + " and sets out along the road to ") + vname(dest) + (why === "persuaded" ? "." : ", which has a spare one."));
  try {
    e.remove();
  } catch (err) {
    try {
      e.kill();
    } catch (err2) {}
  }
  g.members = g.members.filter((x) => x !== m);
  roadsDirty = true;
  return true;
}

// ---- events: sneak + tap to talk; hitting a villager; the notebook item
function talkTap(p, target) {
  if (inDanger(target.id)) {
    system.run(() => {
      try {
        const st = getState(target);
        bar(p, "§c" + who(st) + (isBaby(target) ? " is too scared to talk!" : " is running for their life, not talking!"));
      } catch (err) {}
    });
    return;
  }
  const cur = talks.get(p.id);
  if (cur && system.currentTick - (cur.t || 0) < 1200) return; // already talking (a form left open for a minute no longer counts)
  talks.delete(p.id);
  system.run(() => {
    try {
      openTalk(p, target);
    } catch (err) {
      talks.delete(p.id);
      console.warn("[Cold] talk error: " + err);
    }
  });
}
try {
  if (world.afterEvents.entityHurt)
    world.afterEvents.entityHurt.subscribe((ev) => {
      try {
        const victim = ev.hurtEntity;
        const att = ev.damageSource && ev.damageSource.damagingEntity;
        if (!victim || !att || att.typeId !== "minecraft:player" || !isVillagerType(victim.typeId)) return;
        const pk = pkey(att);
        const st = getState(victim);
        addTrust(st, pk, -TRUST_HIT);
        saveState(victim, st);
        witnesses(victim, pk, -TRUST_WITNESS, 10);
      } catch (err) {}
    });
} catch (e) {}

// ---- not every villager wants to talk: too busy, too sick, or just not in the mood
function refusal(s) {
  const { st, e, pk, now } = s;
  if (st.hk && !(st.srm > now) && Math.random() < 0.6) {
    showMenu(s, voice(s, pick(HECK_JEERS)), [["...", endTalk]]);
    return true;
  }
  if (CFG.talkRefuse === false) return false;
  const P = st.ps;
  const tr = trustOf(st, pk);
  if (Array.isArray(st.nt) && st.nt[0] === pk && now < st.nt[1]) {
    showMenu(s, voice(s, pick(["I told you, not now.", "Not now. I mean it.", "Still no."])), [["...", endTalk]]);
    return true;
  }
  // too sick: a rough or moderate case at its worst, or laid up in bed
  const sev = st.gi && st.gi.stage === "sick" ? st.gi.sev : st.stage === "peak" ? st.sev : null;
  const r = rest.get(e.id);
  const sickP = (sev === "rough" ? 0.6 : sev === "moderate" ? 0.3 : 0) + (r && r.on ? 0.25 : 0);
  if (sickP > 0 && Math.random() < sickP) {
    note(s, "s", "was too ill to talk");
    showMenu(s, voice(s, pick(["*cough* Not now... I can barely stand.", "Please. I just need to lie down.", "*groan* Come back when I'm better."])), [
      ["Get some rest.", endTalk],
      ["Can I just ask how you're feeling?", (s2) => (Math.random() < 0.5 + 0.3 * tr ? healthOpen(s2) : (say(s2, "...Not today.", [["Alright.", endTalk]])))],
    ]);
    return true;
  }
  // too busy: in the middle of an errand, or just working
  let tod = 6000;
  try {
    tod = timeOfDay(now);
  } catch (err) {}
  const onErrand = errands.has(e.id) || drinking.has(e.id) || washing.has(e.id) || cleaning.has(e.id);
  const busyP = onErrand ? 0.55 : !st.old && tod > 1000 && tod < 11000 ? 0.08 : 0;
  if (Math.random() < busyP) {
    const t = onErrand ? pick(["Can't stop, I'm in the middle of something!", "Not now, I've got my hands full.", "Later! This won't carry itself."]) : pick(["Sorry, I'm busy. Work to do.", "Can it wait? I'm working.", "Not now, I'm behind as it is."]);
    showMenu(s, voice(s, t), [["It'll only take a minute.", persist], ["Alright, another time.", endTalk]]);
    return true;
  }
  // not in the mood
  const sadNow = moodNow(st, now);
  const moodP = 0.04 + (sadNow && sadNow.sad ? 0.15 : 0) + (tr < -0.25 ? 0.45 : 0) + (P === "grumpy" ? 0.12 : 0) + (P === "secretive" ? 0.06 : 0) - Math.max(0, tr) * 0.1;
  if (Math.random() < moodP) {
    const t = tr < -0.25 ? pick(["I've nothing to say to you.", "Leave me alone.", "Go away."]) : P === "grumpy" ? pick(["Not in the mood.", "Go bother someone else."]) : pick(["I don't feel like talking right now.", "Maybe another time.", "Sorry. Not today."]);
    showMenu(s, voice(s, t), [["Please?", persist], ["Fine.", endTalk]]);
    return true;
  }
  return false;
}
// pushing past a "not now": sometimes they give in; otherwise they remember you pushed
function persist(s) {
  const o = openness(s.st, s.g, s.pk);
  if (Math.random() < 0.25 + 0.4 * Math.max(0, o)) {
    s.n++;
    const tv = voice(s, pick(["Fine. Quickly, then.", "Alright, alright. What is it?", "*sigh* Go on."]));
    s.cur = { text: tv, opts: rootOpts(s) };
    showMenu(s, tv, s.cur.opts);
    return;
  }
  s.st.nt = [s.pk, Math.round(s.now + 1000)]; // won't talk to you for about an hour
  addTrust(s.st, s.pk, -0.02);
  showMenu(s, voice(s, pick(["I said not now.", "No means no.", "You're not listening, are you?"])), [["...", endTalk]]);
}

// ---- tangents: whatever you are talking about, they may bring something else up (being ill, a pattern, a rumour, a sick neighbour)
function tangent(s, cat) {
  const st = s.st;
  const P = PERSONALITIES[st.ps] || PERSONALITIES.blunt;
  if (Math.random() >= 0.3 * (0.4 + P.talk)) return "";
  const ways = [];
  if (feelsSick(st) && cat !== "health" && !s.hide && !s.said.has("tg:sick") && Math.random() < P.open) {
    ways.push(() => {
      s.said.add("tg:sick");
      const d = fuzzNum(s, Math.max(0, Math.floor((s.now - illSince(st, s.now)) / DAY)));
      note(s, "s", "mentioned having " + symptomsOf(curSid(st)) + " " + sinceWord(d));
      s.extra.push(["You don't sound well. Are you alright?", healthOpen]);
      return pick(["*cough* Sorry. ", "*sniff* Excuse me. ", ""]) + "I've had " + symptomsOf(curSid(st)) + " " + sinceWord(d) + ".";
    });
  }
  const ps = cat !== "health" ? selfPatterns(st, s.now) : [];
  if (ps.length && !s.said.has("tg:pat")) {
    ways.push(() => {
      s.said.add("tg:pat");
      const top = ps[0];
      if (top.k === "food") {
        top.w = fuzzFood(s, top.w);
        s.extra.push(["Does anyone else get sick from " + top.w + "?", (s2) => hFoodOthers(s2, top.w)]);
      }
      note(s, top.k === "food" ? "f" : top.k === "water" ? "w" : "s", patternLine(top, false));
      return "Funny thing. " + patternLine(top, true);
    });
  }
  const bel = st.bel || [];
  if (bel.length && cat !== "know" && !s.said.has("tg:bel")) {
    ways.push(() => {
      s.said.add("tg:bel");
      const b = pick(bel);
      note(s, "b", "believes " + beliefText(b[0]));
      return "Oh, and you know what they say: " + beliefText(b[0]) + ".";
    });
  }
  const md = moodNow(st, s.now);
  if (md && md.sad && !s.said.has("tg:gone") && !s.said.has("gone")) {
    ways.push(() => {
      s.said.add("tg:gone");
      const g = goneRec(md.n);
      if (g) s.extra.push(["What happened to " + g[1] + "?", (s2) => kGone(s2, md.n)]);
      return goneLine(st, md.n, md.kind, false);
    });
  }
  const sickO = liveMembers(s).filter((m) => m.e.id !== s.e.id && feelsSick(m.st));
  if (sickO.length && !s.said.has("tg:other")) {
    ways.push(() => {
      s.said.add("tg:other");
      const m = pick(sickO);
      const nm = fuzzName(s, who(m.st));
      note(s, "v", "mentioned " + nm + " has " + symptomsOf(curSid(m.st)));
      if (!s.said.has("o:" + nm)) {
        s.said.add("o:" + nm);
        s.extra.push(["How is " + nm + " doing?", (s2) => hOther(s2, nm, rootOpts)]);
      }
      return "Poor " + nm + " is laid up with " + symptomsOf(curSid(m.st)) + ", you know.";
    });
  }
  return ways.length ? " " + pick(ways)() : "";
}

// ---- "Let's just chat."
function chatOpen(s) {
  say(s, pick(["Sure! What's on your mind?", "I could use a break.", "Chat? Alright."]) + tangent(s, "chat"), chatOpts(s));
}
function chatOpts(s) {
  const o = [];
  const add = (key, label, fn) => {
    if (!s.said.has(key)) o.push([label, (s2) => { s2.said.add(key); fn(s2); }, key]);
  };
  add("c:day", "How's your day going?", cDay);
  add("c:weather", "What do you make of the weather?", cWeather);
  add("c:work", "What keeps you busy?", cWork);
  add("c:home", "What was it like where you grew up?", cHome);
  add("c:family", "Got any family?", cFamily);
  add("c:story", "Tell me a story.", cStory);
  o.push(["Let's talk about something else.", back]);
  return o;
}
function chatSay(s, t) {
  say(s, t + tangent(s, "chat"), chatOpts(s));
}
function cDay(s) {
  const st = s.st;
  const t = feelsSick(st) ? "Slow. Everything takes twice as long when you feel like this." : st.hunger < 0.35 ? "Hungry, mostly. Can't think of much else." : st.hl ? "Long. I didn't sleep well out there." : (st.stress || 0) > 0.3 ? "Long. I'm worn out." : pick(["Busy, but good.", "Can't complain. The sun's out, more or less.", "Quiet. I like quiet."]);
  about(s, feelsSick(st) ? { k: "i", sid: curSid(st), n: st.n } : st.hl ? { k: "me" } : { k: "work" });
  chatSay(s, t);
}
function cWeather(s) {
  const st = s.st;
  const env = envCache.get(s.e.id);
  const wet = !!(env && env.raining);
  const t = wet
    ? st.rg === "desert" ? "Rain! A blessing. Truly." : st.rg === "swamp" ? "Wet. Same as always." : "Wet and miserable. It gets into my bones."
    : st.rg === "snow" ? "Cold, as always. You get used to it." : st.rg === "desert" ? "Hot. Always hot." : pick(["Fine day for it.", "Nice enough. Could use a breeze.", "Clear skies. Can't ask for more."]);
  if (wet) about(s, { k: "rain" });
  about(s, { k: "r", rg: st.rg });
  chatSay(s, t);
}
function cWork(s) {
  const st = s.st;
  const en = s.g ? s.g.entry : null;
  let t = st.carryW ? "Hauling water, mostly. Up and down, all day." : st.carry ? "Bringing in the harvest. My back knows it." : pick(["There's always something to do around here.", "Oh, this and that. Mostly that.", "Work, eat, sleep. Same as everyone."]);
  if (en && (en.m || []).includes("workers")) t += " There's more of it now, with so many down sick.";
  about(s, { k: "work" });
  chatSay(s, t);
}
function cHome(s) {
  const R = REGIONS[s.st.rg] || REGIONS.plains;
  note(s, "a", "grew up in " + R.label);
  about(s, { k: "r", rg: s.st.rg });
  chatSay(s, R.home + ". " + pick(TALES[s.st.rg] || TALES.plains));
}
function cFamily(s) {
  const st = s.st;
  const babies = liveMembers(s).filter((m) => m.baby).length;
  let t;
  if (st.bred !== undefined && s.now - st.bred < 3 * DAY) t = "We just had a little one! Barely sleeps, but what a joy.";
  else if (st.old) t = babies ? "Grandchildren running everywhere. I can't keep track of their names." : "They've all grown and gone. It's quiet now.";
  else t = babies ? "Not of my own yet. But the little ones here keep us all busy." : "Just me. And this village, I suppose.";
  about(s, { k: "fam" });
  chatSay(s, t);
}
function cStory(s) {
  let t = pick(STORIES);
  if (s.st.old) t = "When I was young... " + t + " Or was that my brother? Ha.";
  about(s, { k: "me" });
  chatSay(s, t);
}

// ---- more of what they "know" (it can be wrong)
function kTips(s) {
  const st = s.st;
  const myth = (st.bel || []).find((b) => b[0].startsWith("m:"));
  let t;
  let real = true;
  if (myth && Math.random() < 0.5 + 0.4 * (st.gul || 0)) {
    t = "Easy. Everyone knows " + beliefText(myth[0]) + ".";
    real = false;
  } else if (germNow(st) >= 0.6) t = pick(["Wash your hands before you eat. And keep away from anyone sneezing.", "Clean water and clean hands. That's all there is to it.", "If someone's coughing, give them room. And cook your meat."]);
  else t = pick(["Eat well and don't fuss. Fussing makes you sick.", "Never been sick a day... well, not many days.", "A good night's sleep in a proper bed. Nothing better."]);
  if (!real) about(s, { k: "b", code: myth[0] });
  note(s, "b", "advice: " + t.replace(/^Easy\. Everyone knows /, "").replace(/\.$/, "") + (real ? "" : " (a belief)"));
  say(s, t + tangent(s, "know"), knowOpts(s));
}
function kPeople(s) {
  const mem = liveMembers(s).filter((m) => m.e.id !== s.e.id && !m.baby);
  const facts = [];
  for (const m of mem) {
    const st = m.st;
    const nm = who(st);
    if (st.carrier) facts.push([nm, "washes their hands all day long. Scrubs till they're red. Odd, isn't it?", "washes their hands constantly"]);
    if (st.seeker) facts.push([nm, "keeps hanging around whoever's sick. Strange one.", "hangs around sick people"]);
    if (st.germ < 0.25) facts.push([nm, "never washes. Never! I've watched.", "never washes their hands"]);
    if (st.germ > 0.85) facts.push([nm, "won't touch a door handle without a rag.", "very careful about germs"]);
    if (st.hl) facts.push([nm, "sleeps outside. No bed, poor thing.", "sleeps outside"]);
    if ((st.weak || 0) >= 0.3) facts.push([nm, "has never been the same since that bad fever.", "weak since a bad illness"]);
    if ((st.ill || []).filter((x) => s.now - x[1] <= 10 * DAY).length >= 3) facts.push([nm, "is always sick. Always.", "is sick all the time"]);
  }
  let t;
  if (!facts.length) t = "Not really. We're a dull lot.";
  else {
    const f = pick(facts);
    const nm = fuzzName(s, f[0]);
    t = nm + " " + f[1];
    about(s, { k: "p", nm });
    s.conf = true;
    note(s, "v", "says " + nm + " " + f[2]);
  }
  say(s, t + tangent(s, "know"), knowOpts(s));
}
function kOthers(s) {
  const en = s.g ? s.g.entry : null;
  const others = vil.v.filter((c) => en && c.id !== en.id && c.d === en.d && connected(en.id, c.id));
  let t;
  if (!others.length) t = "We don't hear much from outside. No road goes anywhere from here.";
  else {
    const c = pick(others);
    const wrong = Math.random() < (s.st.old ? 0.35 : 0.15); // traveller's tales get mixed up
    let fact = c.g ? "nobody lives there any more" : c.u >= UNSUP_DECLINE ? "they're struggling, and people are leaving" : (c.m || []).length ? "they're short of " + c.m.map((x) => (x === "shelter" ? "beds" : x === "outbreak" ? "healthy people" : x)).join(" and ") : "they're doing well";
    if (wrong) fact = fact === "they're doing well" ? "they've got a sickness going round" : "they're doing well";
    t = "Travellers from " + vname(c) + " say " + fact + ".";
    about(s, { k: "v", id: c.id });
    note(s, "v", "heard " + vname(c) + ": " + fact + " (traveller's tale)");
  }
  say(s, t + tangent(s, "know"), knowOpts(s));
}

// ---------- Who likes whom, and noticing who is gone (v0.39) ----------
// Liking is mostly chemistry (a fixed roll per pair) plus personality, a shared home region, family, and grudges
// (someone who made you sick). When a villager disappears, the ones who saw it know what happened (died, left, changed);
// the rest find out by gossip, or after a while assume they went missing. How they feel depends on how they felt about them.
const GONE_KINDS = { d: "died", l: "left", c: "changed", m: "missing" };
function loadGone() {
  try {
    const raw = world.getDynamicProperty("vc:gone");
    if (typeof raw === "string") gone = JSON.parse(raw);
    const ro = world.getDynamicProperty("vc:ro");
    if (typeof ro === "string") rosters = JSON.parse(ro);
  } catch (err) {}
  if (!Array.isArray(gone)) gone = [];
  if (!rosters || typeof rosters !== "object") rosters = {};
}
function saveGone() {
  try {
    world.setDynamicProperty("vc:gone", JSON.stringify(gone));
    for (const k of Object.keys(rosters)) if (!vil.v.some((c) => String(c.id) === k)) delete rosters[k]; // forgotten villages
    world.setDynamicProperty("vc:ro", JSON.stringify(rosters));
  } catch (err) {}
}
function goneRec(n) {
  for (let i = gone.length - 1; i >= 0; i--) if (gone[i][0] === n) return gone[i];
  return null;
}
function liveMembers(s) {
  return ((s.g && s.g.members) || []).filter((m) => {
    try {
      return m.e.isValid !== false; // the dead and departed are not part of the village any more
    } catch (err) {
      return false;
    }
  });
}
function hash2(a, b) {
  let h = (Math.min(a, b) * 73856093) ^ (Math.max(a, b) * 19349663);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// how st feels about villager o ({ n, rg }): -1 hates, 1 loves
function liking(st, o) {
  let r = -0.3 + 0.8 * hash2(st.n, o.n);
  if (st.ps === "cheerful") r += 0.15;
  if (st.ps === "grumpy") r -= 0.15;
  if (st.rg && st.rg === o.rg) r += 0.1;
  if ((st.fam || []).includes(o.n)) r += 0.6;
  r += (st.rel && st.rel[o.n]) || 0;
  return clamp(r, -1, 1);
}
function nudgeRel(st, n, d) {
  if (!st.rel) st.rel = {};
  st.rel[n] = Math.round(clamp((st.rel[n] || 0) + d, -0.8, 0.8) * 100) / 100;
  const keys = Object.keys(st.rel);
  if (keys.length > 8) {
    keys.sort((a, b) => Math.abs(st.rel[a]) - Math.abs(st.rel[b]));
    delete st.rel[keys[0]];
  }
}
function addFam(st, n) {
  if (!Array.isArray(st.fam)) st.fam = [];
  if (!st.fam.includes(n)) st.fam.push(n);
  while (st.fam.length > 6) st.fam.shift();
}
// someone has gone: write it down, and those who saw it know at once
function goneNow(e, st, kind) {
  try {
    if (!st || goneRec(st.n)) return;
    const g = groupOf(e);
    const p = e.location;
    const wit = [];
    const pool = g ? g.members : lastAll.map((v) => ({ e: v.e, st: v.st, baby: v.baby }));
    for (const m of pool) {
      if (m.e.id === e.id || m.baby) continue;
      try {
        if (m.e.isValid === false) continue;
        const near = m.e.dimension.id === e.dimension.id && dist(m.e.location, p) <= 16 && m.e.isSleeping !== true;
        if (kind === "l" || near) wit.push(m); // everyone knows when someone packs up and leaves
      } catch (err) {}
    }
    const now = nowTicks();
    const rec = [st.n, who(st), g ? g.entry.id : -1, now, kind, wit.map((m) => m.st.n).slice(0, 12), st.rg || ""];
    gone.push(rec);
    while (gone.length > 40) gone.shift();
    saveGone();
    for (const m of wit) learnGone(m.e, m.st, rec, kind, now, true);
  } catch (err) {}
}
// what a villager believes happened to someone, and how they take it
function learnGone(e, st, rec, kind, now, saw) {
  const n = rec[0];
  if (st.n === n) return;
  if (!st.kn) st.kn = {};
  if (st.kn[n] && st.kn[n][0] === kind) return;
  const first = !st.kn[n];
  st.kn[n] = [kind, saw ? 1 : 0];
  const ks = Object.keys(st.kn);
  if (ks.length > 8) delete st.kn[ks[0]];
  if (!first && kind !== "d") return; // learning that a missing friend died hurts again; the rest is old news
  const r = liking(st, { n, rg: rec[6] });
  if (r >= 0.25) {
    st.stress = clamp((st.stress || 0) + 0.06 + 0.12 * r, 0, 0.6); // grief wears on them
    st.mood = [1, n, now, kind];
    dbg(who(st) + " is upset: " + rec[1] + " " + GONE_KINDS[kind] + (saw ? " (saw it)" : ""));
  } else if (r <= -0.35) {
    st.stress = clamp((st.stress || 0) - 0.03, 0, 0.6);
    st.mood = [2, n, now, kind];
    dbg(who(st) + " isn't sorry " + rec[1] + " " + (kind === "m" ? "is missing" : GONE_KINDS[kind]));
  }
  if (e) saveState(e, st);
}
function moodNow(st, now) {
  if (!Array.isArray(st.mood) || now - st.mood[2] > 3 * DAY) return null;
  return { sad: st.mood[0] === 1, glad: st.mood[0] === 2, n: st.mood[1], kind: (st.kn && st.kn[st.mood[1]] && st.kn[st.mood[1]][0]) || st.mood[3] };
}
// once a minute per village: keep a roster; someone who has not been seen for a while (with the village in view) is missed
function rosterStep(g, now, all) {
  const en = g.entry;
  if (!rosters[en.id]) rosters[en.id] = {};
  const ro = rosters[en.id];
  const here = new Set();
  let back = false;
  for (const m of g.members) {
    if (m.e.isValid === false) continue;
    here.add(String(m.st.n));
    ro[m.st.n] = [who(m.st), 0, m.st.rg || ""];
    const rec = goneRec(m.st.n);
    if (rec && rec[4] === "m") {
      // turned up again: everyone stops worrying
      gone = gone.filter((r) => r[0] !== m.st.n);
      for (const o of g.members) if (o.st.kn) delete o.st.kn[m.st.n];
      world.sendMessage("\u00a7a[Cold] " + who(m.st) + " has turned up again in " + vname(en) + ".");
      back = true;
    }
  }
  if (back) saveGone();
  const loaded = new Set(all.map((v) => String(v.st.n)));
  const inView = playerPos.some((p) => p.dim === g.dim && Math.hypot(p.x - g.x, p.z - g.z) <= 40);
  for (const k of Object.keys(ro)) {
    if (here.has(k)) continue;
    const n = Number(k);
    const r = ro[k];
    if (loaded.has(k) || goneRec(n)) {
      delete ro[k]; // alive somewhere else (moved on), or already accounted for
      continue;
    }
    if (!inView) continue;
    r[1]++;
    if (r[1] < MISSING_MINUTES) continue;
    delete ro[k];
    const rec = [n, r[0], en.id, now, "m", [], r[2]];
    gone.push(rec);
    while (gone.length > 40) gone.shift();
    saveGone();
    world.sendMessage("§7[Cold] People in " + vname(en) + " have noticed " + r[0] + " is missing.");
  }
  if (Math.floor(now / 1200) % 5 === 0) saveGone();
  // everyone who hasn't heard what happened to someone from here assumes they went missing, after a while
  for (const rec of gone) {
    if (rec[2] !== en.id || now - rec[3] < MISSING_ASSUME_DAYS * DAY) continue;
    for (const m of g.members) if (!m.baby && !(m.st.kn && m.st.kn[rec[0]])) learnGone(m.e, m.st, rec, rec[4] === "l" ? "l" : "m", now, false);
  }
}
// gossip passes on the truth about the gone (every 10 seconds, alongside beliefs)
function goneGossip(all, now) {
  for (const A of all) {
    const kn = A.st.kn;
    if (A.baby || !kn) continue;
    const P = PERSONALITIES[A.st.ps] || PERSONALITIES.blunt;
    if (Math.random() >= 0.3 * P.talk) continue;
    for (const B of all) {
      if (B === A || B.baby) continue;
      try {
        if (B.e.dimension.id !== A.e.dimension.id || dist(A.e.location, B.e.location) > GOSSIP_RADIUS) continue;
      } catch (err) {
        continue;
      }
      for (const k in kn) {
        if (kn[k][0] === "m") continue; // a guess is not news
        const have = B.st.kn && B.st.kn[k];
        if (have && have[0] === kn[k][0]) continue;
        const rec = goneRec(Number(k));
        if (rec) learnGone(B.e, B.st, rec, kn[k][0], now, false);
      }
      break;
    }
  }
}
// how they talk about it
function goneLine(st, n, kind, short) {
  const rec = goneRec(n);
  const nm = rec ? rec[1] : "someone";
  const r = liking(st, { n, rg: rec ? rec[6] : "" });
  const saw = st.kn && st.kn[n] && st.kn[n][1];
  if (r <= -0.35) return kind === "d" ? nm + "'s dead. I won't pretend I'm sorry." : kind === "m" ? nm + "'s gone missing, and good riddance." : nm + "'s gone. Fine by me.";
  if (kind === "d") return saw ? "I saw " + nm + " die. I can't stop thinking about it." : nm + " died, they say." + (short ? "" : " I can hardly believe it.");
  if (kind === "l") return nm + " packed up and left." + (r >= 0.25 ? " I miss them already." : "");
  if (kind === "c") return nm + "... changed. Into something else. I don't want to talk about it.";
  return r >= 0.25 ? "Nobody's seen " + nm + " in days. I'm worried sick." : nm + "'s gone missing. Probably wandered off.";
}
function kGone(s, n) {
  const k = s.st.kn && s.st.kn[n];
  const t = k ? goneLine(s.st, n, k[0], false) : "I don't know what happened. Nobody does.";
  const rec = goneRec(n);
  if (rec) note(s, "v", "says " + rec[1] + " " + (k ? (k[0] === "m" ? "went missing" : GONE_KINDS[k[0]]) : "is gone") + (k && k[1] ? " (saw it)" : ""));
  if (rec) about(s, { k: "p", nm: rec[1] });
  if (k && liking(s.st, { n, rg: rec ? rec[6] : "" }) <= -0.35) s.conf = true;
  say(s, t, knowOpts(s));
}
function kGoneAll(s) {
  const kn = s.st.kn || {};
  const ks = Object.keys(kn).slice(-2);
  let t;
  if (!ks.length) t = "Not that I know of. Everyone's where they should be.";
  else {
    t = ks.map((k) => goneLine(s.st, Number(k), kn[k][0], true)).join(" ");
    for (const k of ks) {
      const rec = goneRec(Number(k));
      if (rec) note(s, "v", "says " + rec[1] + " " + (kn[k][0] === "m" ? "went missing" : GONE_KINDS[kn[k][0]]));
    }
  }
  for (const k of ks) {
    const rec = goneRec(Number(k));
    if (rec) about(s, { k: "p", nm: rec[1] });
  }
  say(s, t, knowOpts(s));
}
function qFriends(s) {
  const mem = liveMembers(s).filter((m) => m.e.id !== s.e.id && !m.baby);
  let t;
  if (!mem.length) t = "There's hardly anyone here to get on with.";
  else {
    const scored = mem.map((m) => [m, liking(s.st, m.st)]).sort((a, b) => b[1] - a[1]);
    const best = scored[0];
    const worst = scored[scored.length - 1];
    const bn = fuzzName(s, who(best[0].st));
    t = best[1] >= 0.25 ? (s.st.fam || []).includes(best[0].st.n) ? bn + ". Family comes first." : bn + ", mostly. We look out for each other." : "I keep to myself, really.";
    if (worst[1] <= -0.3 && worst !== best) {
      const wn = who(worst[0].st);
      t += s.st.ps === "secretive" || s.st.ps === "cheerful" ? " There's someone I avoid, but I won't say who." : " And " + wn + " and I... don't get along.";
      if (!(s.st.ps === "secretive" || s.st.ps === "cheerful")) note(s, "v", "doesn't get along with " + wn);
    }
    if (best[1] >= 0.25) about(s, { k: "p", nm: bn });
    if (worst[1] <= -0.3 && worst !== best) {
      about(s, { k: "p", nm: who(worst[0].st) });
      s.conf = true;
    }
    if (best[1] >= 0.25) note(s, "v", "close to " + bn);
  }
  say(s, t + tangent(s, "q"), questionsOpts(s));
}

// ---------- Conversation threads (v0.40) ----------
// Every answer notes what it mentioned (a person, a food, the water, an illness, a belief, a place, home, work, family,
// themselves). The next menu offers questions about those things, and each of those answers mentions more things.
// So a talk can wander from a cough to who they caught it from, to what that person is like, to their family, and on.
function fu(key, label, fn) {
  return [label, (s2) => { s2.said.add(key); fn(s2); }, key];
}
function tb(s) {
  return [["Let's talk about something else.", back]];
}
function memberNamed(s, nm) {
  return liveMembers(s).find((m) => who(m.st) === nm) || null;
}
function goneNamed(nm) {
  for (let i = gone.length - 1; i >= 0; i--) if (gone[i][1] === nm) return gone[i];
  return null;
}
// everything mentioned so far stays in play (newest first), so the talk can loop back to something from earlier
function threadOpts(s) {
  if (!s.pool) s.pool = [];
  for (const sj of s.subj.splice(0)) {
    const key = JSON.stringify(sj);
    s.pool = s.pool.filter((x) => JSON.stringify(x) !== key);
    s.pool.unshift(sj);
  }
  if (s.pool.length > 14) s.pool.length = 14;
  const out = [];
  const seen = new Set();
  for (const sj of s.pool) {
    const key = JSON.stringify(sj);
    if (seen.has(key)) continue;
    seen.add(key);
    let n = 0;
    for (const o of followUps(s, sj)) {
      if (s.said.has(o[2]) || out.some((x) => x[2] === o[2])) continue;
      if (!personalOk(s) && /^(pr:|pf:|ps:|ft|mh|mf|bw:)/.test(o[2])) continue; // they don't talk about that with strangers
      out.push(o);
      if (++n >= 3 || out.length >= 6) break;
    }
    if (out.length >= 6) break;
  }
  return out;
}
function followUps(s, sj) {
  const o = [];
  const st = s.st;
  switch (sj.k) {
    case "p": {
      const nm = sj.nm;
      if (!nm || nm === who(st)) break;
      const m = memberNamed(s, nm);
      const g = !m ? goneNamed(nm) : null;
      if (g) {
        o.push(fu("pg:" + nm, "What happened to " + nm + "?", (s2) => kGone(s2, g[0])));
        o.push(fu("pc:" + nm, "Were you and " + nm + " close?", (s2) => pClose(s2, g)));
        o.push(fu("pb:" + nm, "Do you think " + nm + " will come back?", (s2) => pReturn(s2, g)));
        break;
      }
      if (!m) break;
      if (feelsSick(m.st)) o.push(fu("ph:" + nm, "How is " + nm + " doing?", (s2) => hOther(s2, nm, tb)));
      o.push(fu("pl:" + nm, "What's " + nm + " like?", (s2) => pLike(s2, m)));
      o.push(fu("pk:" + nm, "How do you know " + nm + "?", (s2) => pKnow(s2, m)));
      o.push(fu("ps:" + nm, "Does " + nm + " get sick a lot?", (s2) => pSick(s2, m)));
      o.push(fu("pf:" + nm, "Who is " + nm + " close to?", (s2) => pFriend(s2, m)));
      if ((m.st.bel || []).length) o.push(fu("pr:" + nm, "What does " + nm + " believe in?", (s2) => pBelief(s2, m)));
      break;
    }
    case "f": {
      const w = sj.w;
      o.push(fu("fs:" + w, "Does anyone else get sick from " + w + "?", (s2) => hFoodOthers(s2, w)));
      o.push(fu("ff:" + w, "Where does the " + w + " come from?", (s2) => fFrom(s2, w)));
      o.push(fu("fw:" + w, "Who else eats " + w + "?", (s2) => fWho(s2, w)));
      o.push(fu("fq:" + w, "Will you stop eating " + w + "?", (s2) => fStop(s2, w)));
      break;
    }
    case "w":
      o.push(fu("wt", "What is the water like here?", wTaste));
      o.push(fu("ww", "Do people wash there too?", wWash));
      o.push(fu("wk", "Who looks after the water?", wKeep));
      o.push(fu("ws", "Has anyone got sick from it?", wSickFrom));
      break;
    case "i": {
      const sid = sj.sid;
      const own = sj.n === st.n;
      const label = own ? "it" : "that";
      o.push(fu("io:" + sid, "Have you seen anyone else with " + symptomsOf(sid) + "?", (s2) => iOthers(s2, sid)));
      o.push(fu("is:" + sid + ":" + sj.n, own ? "Did it start after anything?" : "Do you know how they caught it?", (s2) => iStart(s2, sid, sj.n)));
      o.push(fu("ih:" + sid, "What helps with " + label + "?", (s2) => iHelp(s2, sid)));
      if (own && feelsSick(st)) o.push(fu("iw", "Is it getting worse?", iWorse));
      break;
    }
    case "b": {
      const c = sj.code;
      o.push(fu("bw:" + c, "Who told you that?", (s2) => bWho(s2, c)));
      o.push(fu("br:" + c, "Do you really believe that?", (s2) => bReally(s2, c)));
      o.push(fu("bc:" + c, "Does everyone here believe it?", (s2) => bCount(s2, c)));
      break;
    }
    case "v": {
      const c = vil.v.find((x) => x.id === sj.id);
      if (!c) break;
      o.push(fu("vl:" + c.id, "What's it like there?", (s2) => vLike(s2, c)));
      o.push(fu("vt:" + c.id, "Do people go back and forth?", (s2) => vTravel(s2, c)));
      o.push(fu("vm:" + c.id, "Would you ever move there?", (s2) => vMove(s2, c)));
      break;
    }
    case "r": {
      const R = REGIONS[sj.rg] || REGIONS.plains;
      const where = R.label.replace(/^the /, "the ");
      if (sj.rg === st.rg) {
        o.push(fu("rm", "Do you miss " + where + "?", rMiss));
        o.push(fu("rw", "Why did you come here?", rWhy));
        o.push(fu("rf", "What do people eat in " + where + "?", rFood));
      }
      o.push(fu("ro:" + sj.rg, "Is anyone else here from " + where + "?", (s2) => rOthers(s2, sj.rg)));
      break;
    }
    case "l":
      o.push(fu("ls", "Who keeps the larder stocked?", lStock));
      o.push(fu("lf", "Is the food in there fresh?", lFresh));
      break;
    case "rain":
      o.push(fu("rs", "Does the rain make people sick here?", rainSick));
      break;
    case "work":
      o.push(fu("kh", "Is the work hard?", wkHard));
      o.push(fu("kw", "Who do you work with?", wkWith));
      break;
    case "fam":
      if ((st.fam || []).length) o.push(fu("ft", "Tell me about your family.", famTell));
      o.push(fu("fk", "Are there many children here?", famKids));
      break;
    case "me":
      o.push(fu("ml", "How long have you lived here?", meLong));
      o.push(fu("mh", "Are you happy here?", meHappy));
      o.push(fu("mf", "What do you do when you're not working?", meFun));
      break;
  }
  return o;
}
// ---- people
function pLike(s, m) {
  const r = liking(s.st, m.st);
  const nm = who(m.st);
  const desc = pick(PERSON_DESC[m.st.ps] || PERSON_DESC.blunt);
  let t = cap(nm) + "? " + cap(desc) + ".";
  t += r >= 0.5 ? " I'd do anything for them." : r >= 0.2 ? " We get on well." : r <= -0.35 ? " Honestly? I can't stand them." : " We're friendly enough.";
  if (m.st.old) t += " One of our elders, mind you.";
  if (r <= -0.35) s.conf = true;
  note(s, "v", "says " + nm + " " + desc + (r <= -0.35 ? "; dislikes them" : r >= 0.5 ? "; very close" : ""));
  about(s, { k: "p", nm });
  if (m.st.rg && m.st.rg !== s.st.rg) about(s, { k: "r", rg: m.st.rg });
  say(s, t, tb(s));
}
function pKnow(s, m) {
  const st = s.st;
  const nm = who(m.st);
  let t;
  if ((st.fam || []).includes(m.st.n)) {
    const older = (m.st.born ?? 0) < (st.born ?? 0) - 5 * DAY;
    const younger = (m.st.born ?? 0) > (st.born ?? 0) + 5 * DAY;
    t = younger ? nm + "'s my little one." : older ? nm + " raised me." : nm + " and I are a pair. Have been for a while.";
    about(s, { k: "fam" });
  } else if ((st.rel && st.rel[m.st.n]) <= -0.1) t = nm + " gave me a nasty bug once. Hard to forget that.";
  else if (m.st.rg && m.st.rg === st.rg) t = "We both came from " + (REGIONS[st.rg] || REGIONS.plains).label + ". That counts for something out here.";
  else t = liking(st, m.st) >= 0.3 ? "We've been friends since I came here." : "We're neighbours, that's all.";
  note(s, "v", "on " + nm + ": " + t.replace(nm, "they").slice(0, 60));
  about(s, { k: "p", nm });
  say(s, t, tb(s));
}
function pSick(s, m) {
  const nm = fuzzName(s, who(m.st));
  const L = (m.st.ill || []).filter((x) => s.now - x[1] <= 12 * DAY);
  const ps = selfPatterns(m.st, s.now);
  let t;
  if (!L.length) t = "Hardly ever. Tough as old boots, that one.";
  else {
    t = (L.length >= 3 ? "All the time. " : L.length === 2 ? "Now and then. " : "Once, lately. ") + "Last time it was " + symptomsOf(L[L.length - 1][0]) + ".";
    if (ps.length) {
      t += " They " + patternLine(ps[0], false).replace(/\b(is|gets|keeps)\b/, (w) => ({ is: "are", gets: "get", keeps: "keep" })[w]) + ", if you ask me.";
      if (ps[0].k === "food") about(s, { k: "f", w: ps[0].w });
      if (ps[0].k === "water") about(s, { k: "w" });
    }
    about(s, { k: "i", sid: L[L.length - 1][0], n: m.st.n });
    s.conf = true;
  }
  note(s, "s", "says " + nm + " is " + (L.length >= 3 ? "often" : L.length ? "sometimes" : "rarely") + " ill" + (ps.length ? "; " + patternLine(ps[0], false) : ""));
  about(s, { k: "p", nm });
  say(s, t, tb(s));
}
function pFriend(s, m) {
  const others = liveMembers(s).filter((x) => x.e.id !== m.e.id && !x.baby);
  let t;
  if (!others.length) t = "There's nobody else here, really.";
  else {
    const best = others.map((x) => [x, liking(m.st, x.st)]).sort((a, b) => b[1] - a[1])[0];
    const bn = best[0].e.id === s.e.id ? "me" : fuzzName(s, who(best[0].st));
    t = best[1] < 0.2 ? who(m.st) + " doesn't really have close friends." : bn === "me" ? "Me, I like to think." : "They're thick as thieves with " + bn + ".";
    if (bn !== "me" && best[1] >= 0.2) about(s, { k: "p", nm: bn });
  }
  about(s, { k: "p", nm: who(m.st) });
  say(s, t, tb(s));
}
function pBelief(s, m) {
  const b = pick(m.st.bel);
  const t = who(m.st) + " swears " + beliefText(b[0]) + ".";
  note(s, "b", "says " + who(m.st) + " believes " + beliefText(b[0]));
  about(s, { k: "b", code: b[0] });
  s.conf = true;
  say(s, t, tb(s));
}
function pClose(s, g) {
  const r = liking(s.st, { n: g[0], rg: g[6] });
  const t = r >= 0.5 ? "Very. I keep expecting to see them at the door." : r >= 0.2 ? "We were friends. It's strange without them." : r <= -0.35 ? "Close? No. I won't miss them." : "Not especially. But it's sad all the same.";
  if (r <= -0.35) s.conf = true;
  about(s, { k: "p", nm: g[1] });
  say(s, t, tb(s));
}
function pReturn(s, g) {
  const t = g[4] === "d" ? "Come back? They're dead. Nobody comes back from that." : g[4] === "l" ? "Maybe, one day. When things are better here." : g[4] === "c" ? "Not as themselves. Not ever." : (s.st.ps === "anxious" ? "I don't know! I keep thinking the worst." : s.st.ps === "cheerful" ? "Of course they will! They'll turn up any day now." : "I hope so. Nobody knows where they went.");
  say(s, t, tb(s));
}
// ---- food
function fFrom(s, w) {
  const src = { fish: "The river. The fishermen bring it in, or the children catch it.", bread: "The larder. The farmers bake it from the wheat.", potatoes: "The fields, behind the houses.", carrots: "The fields, behind the houses.", beetroot: "The fields.", apples: "The trees by the path.", "that strange meat": "I'd rather not say. Someone found it." }[w] || "The animals, out in the pens. The butcher sees to it.";
  if (w === "fish") about(s, { k: "w" });
  else about(s, { k: "l" });
  about(s, { k: "f", w });
  say(s, src, tb(s));
}
function fWho(s, w) {
  const names = liveMembers(s).filter((m) => m.e.id !== s.e.id && (m.st.ate || []).some((a) => a[0] === w && s.now - a[1] <= 4 * DAY)).map((m) => fuzzName(s, who(m.st)));
  const t = names.length ? names.slice(0, 3).join(", ") + (names.length > 3 ? " and others" : "") + ", lately." : "Nobody else lately, that I've seen.";
  for (const n of names.slice(0, 2)) about(s, { k: "p", nm: n });
  if (names.length) note(s, "f", "says " + names.slice(0, 3).join(", ") + " ate " + w + " lately");
  about(s, { k: "f", w });
  say(s, t, tb(s));
}
function fStop(s, w) {
  const b = s.st.stub || 0;
  const t = b >= 0.6 ? "Stop? I've eaten " + w + " all my life. I'm not changing now." : b >= 0.3 ? "Maybe. If it really is the " + w + "." : "If you think it's the " + w + ", I'll try something else for a while.";
  note(s, "f", b >= 0.6 ? "won't stop eating " + w : "might stop eating " + w);
  say(s, t, tb(s));
}
// ---- water
function nearStation(s) {
  try {
    return nearestStation(s.e, STATION_RANGE, false);
  } catch (err) {
    return null;
  }
}
function wTaste(s) {
  const S = nearStation(s);
  let t;
  if (!S) t = "River water tastes of whatever's upstream. Better not to think about it.";
  else {
    const q = stationQ(S, s.now);
    const dung = poopTaintAt(S.dim, S.x + 0.5, S.z + 0.5) > 0.01;
    const k = stainKind(stainAt(S.dim, S.x, S.z, s.now), q);
    t = dung ? "No. It went off when the animals started wandering near it." : k === "red" ? "It's had a funny taste since the butcher started rinsing up there." : k === "brown" ? "It's gone muddy. The farmers wash up there after the fields." : q >= 0 && q < 0.4 ? "It's been bad for a while. Nobody knows why." : "It's always been fine, as far as I know.";
    if (dung || k) note(s, "w", "says the " + S.type + " water " + (dung ? "went off when animals came near" : k === "red" ? "tastes of the butcher's rinsing" : "is muddy from farmers washing"));
  }
  about(s, { k: "w" });
  say(s, t, tb(s));
}
function wWash(s) {
  const S = nearStation(s);
  const k = S ? stainKind(stainAt(S.dim, S.x, S.z, s.now), stationQ(S, s.now)) : null;
  const t = k === "red" ? "The butcher does. Hands all bloody. I've told him." : k === "brown" ? "The farmers rinse the dirt off there, yes." : k === "murky" ? "Everyone does. Where else would they?" : "Not that I've noticed.";
  if (k) s.conf = true;
  about(s, { k: "w" });
  say(s, t, tb(s));
}
function wKeep(s) {
  const S = nearStation(s);
  let t;
  let nm = null;
  if (S && S.type === "cistern") {
    nm = S.carrier ? nameOfId(S.carrier) : null;
    t = nm ? nm + " hauls water up from the river for it." : "Whoever's free carries water up from the river.";
  } else t = S ? "Nobody, really. It fills itself, slowly." : "Nobody looks after a river.";
  if (nm) about(s, { k: "p", nm });
  say(s, t, tb(s));
}
function wSickFrom(s) {
  const names = liveMembers(s).filter((m) => m.e.id !== s.e.id && (m.st.ill || []).some((x) => x[2] === "water" && s.now - x[1] <= 10 * DAY)).map((m) => fuzzName(s, who(m.st)));
  const t = names.length ? names.slice(0, 3).join(" and ") + (names.length > 1 ? " did. Both went down within days of each other." : ", I'm sure of it. Nobody else drank as much.") : "Not that I know of.";
  for (const n of names.slice(0, 2)) about(s, { k: "p", nm: n });
  if (names.length) {
    note(s, "w", "says " + names.slice(0, 3).join(", ") + " got sick from the water");
    s.conf = true;
  }
  say(s, t, tb(s));
}
// ---- illness
function iOthers(s, sid) {
  const names = liveMembers(s).filter((m) => m.e.id !== s.e.id && (curSid(m.st) === sid && feelsSick(m.st) || (m.st.ill || []).some((x) => x[0] === sid && s.now - x[1] <= 10 * DAY))).map((m) => fuzzName(s, who(m.st)));
  const t = names.length ? names.slice(0, 3).join(", ") + (names.length > 1 ? ". All the same thing." : " had the same thing.") : "No. Just me, I think.";
  for (const n of names.slice(0, 2)) about(s, { k: "p", nm: n });
  if (names.length) note(s, "s", "says " + names.slice(0, 3).join(", ") + " had " + symptomsOf(sid));
  say(s, t, tb(s));
}
function iStart(s, sid, n) {
  const m = n === s.st.n ? { st: s.st } : liveMembers(s).find((x) => x.st.n === n);
  const own = n === s.st.n;
  const L = m ? (m.st.ill || []).filter((x) => x[0] === sid) : [];
  const r = L[L.length - 1];
  let t;
  if (!r) t = own ? "I can't put my finger on it." : "No idea. They don't talk about it.";
  else {
    const bits = [];
    if (r[3]) bits.push((own ? "I'd had " : "they'd had ") + r[3] + " a day or two before");
    if (r[4] & 1) bits.push("it had been raining for days");
    if (r[4] & 2) bits.push(own ? "I'd been sleeping outside" : "they'd been sleeping outside");
    if (r[2] === "water") bits.push(own ? "I'd been drinking from the river" : "they'd been drinking a lot of water");
    if (r[2] === "air" && Math.random() < 0.6) bits.push("someone had been coughing near " + (own ? "me" : "them"));
    t = bits.length ? cap(bits.slice(0, 2).join(", and ")) + "." : "Nothing special. It just came on.";
    if (r[3]) about(s, { k: "f", w: r[3] });
    if (r[4] & 1) about(s, { k: "rain" });
    if (r[2] === "water") about(s, { k: "w" });
  }
  if (!own && m) about(s, { k: "p", nm: who(m.st) });
  note(s, "s", (own ? "own illness" : (m ? who(m.st) : "someone") + "'s illness") + ": " + t.slice(0, 70));
  say(s, t, tb(s));
}
function iHelp(s, sid) {
  const st = s.st;
  const myth = (st.bel || []).find((b) => b[0].startsWith("m:") && ["m:workoff", "m:pillow", "m:carrots", "m:golem", "m:rainwash"].includes(b[0]));
  let t;
  if (myth) {
    t = "Everyone knows " + beliefText(myth[0]) + ".";
    about(s, { k: "b", code: myth[0] });
  } else t = germNow(st) >= 0.6 ? "Rest, clean water, and keep away from everyone till it passes." : st.ps === "grumpy" ? "Nothing helps. You wait." : "Sleep, mostly. And a warm bowl of something.";
  note(s, "b", "remedy: " + t.slice(0, 60));
  say(s, t, tb(s));
}
function iWorse(s) {
  const st = s.st;
  const stage = st.gi ? st.gi.stage : st.stage;
  const t = stage === "early" || stage === "incubating" ? "Worse every hour, I think." : stage === "peak" || stage === "sick" ? "This is as bad as it's been. It has to turn soon." : "Better, slowly. I can feel it lifting.";
  say(s, t, tb(s));
}
// ---- beliefs
function bWho(s, code) {
  const b = (s.st.bel || []).find((x) => x[0] === code);
  const others = liveMembers(s).filter((m) => m.e.id !== s.e.id && hasBelief(m.st, code));
  let t;
  if (b && b[1] && b[1] === s.pk) t = "You did! Don't you remember?";
  else if (b && b[1]) t = "A traveller. Seemed to know what they were talking about.";
  else if (others.length) {
    const nm = fuzzName(s, who(pick(others).st));
    t = "I heard it from " + nm + ".";
    about(s, { k: "p", nm });
  } else t = "My mother. And her mother before her.";
  s.conf = true;
  say(s, t, tb(s));
}
function bReally(s, code) {
  const g = s.st.gul || 0;
  const t = g >= GULLIBLE_TRUE ? "Of course! Why would anyone say it if it wasn't true?" : g >= 0.3 ? "Mostly. It can't hurt, can it?" : "Not really. But you never know.";
  say(s, t, tb(s));
}
function bCount(s, code) {
  const mem = liveMembers(s).filter((m) => !m.baby);
  const n = mem.filter((m) => hasBelief(m.st, code)).length;
  const t = n >= mem.length * 0.6 ? "Nearly everyone." : n >= 3 ? "A fair few of us." : n >= 2 ? "One or two others." : "Just me, I think.";
  note(s, "b", "says " + (n >= mem.length * 0.6 ? "most" : n >= 2 ? "some" : "few") + " here believe " + beliefText(code));
  say(s, t, tb(s));
}
// ---- other villages
function vLike(s, c) {
  const t = c.g ? "Empty, now. Nobody lives there any more." : c.u >= UNSUP_DECLINE ? "Hard times. People are leaving." : (c.m || []).length ? "They're short of " + c.m.map((x) => (x === "shelter" ? "beds" : x === "outbreak" ? "healthy people" : x)).join(" and ") + ", I hear." : "Nice enough. Bigger than here, or so they say.";
  about(s, { k: "v", id: c.id });
  say(s, t, tb(s));
}
function vTravel(s, c) {
  const on = transit.filter((t) => t.to === c.id).length;
  const t = on ? "Someone's on the road there right now." : "Now and then. The road makes it easy.";
  say(s, t, tb(s));
}
function vMove(s, c) {
  const b = s.st.stub || 0;
  const t = b >= STUB_STAY ? "Never. I was born here and I'll die here." : s.st.hl ? "If they've a bed for me, I'd think about it." : b >= 0.5 ? "I doubt it. This is home." : "Maybe, if things get bad here.";
  note(s, "a", b >= STUB_STAY ? "will never leave" : s.st.hl ? "would move for a bed" : "might move if things got bad");
  say(s, t, tb(s));
}
// ---- home
function rMiss(s) {
  about(s, { k: "r", rg: s.st.rg });
  say(s, (REGION_TALK[s.st.rg] || REGION_TALK.plains).miss, tb(s));
}
function rWhy(s) {
  about(s, { k: "r", rg: s.st.rg });
  say(s, (REGION_TALK[s.st.rg] || REGION_TALK.plains).why, tb(s));
}
function rFood(s) {
  about(s, { k: "r", rg: s.st.rg });
  say(s, (REGION_TALK[s.st.rg] || REGION_TALK.plains).food, tb(s));
}
function rOthers(s, rg) {
  const names = liveMembers(s).filter((m) => m.e.id !== s.e.id && m.st.rg === rg).map((m) => who(m.st));
  const t = names.length ? names.slice(0, 3).join(", ") + (names.length > 3 ? ", and a few more." : ".") : "No. Just me.";
  for (const n of names.slice(0, 2)) about(s, { k: "p", nm: n });
  say(s, t, tb(s));
}
// ---- larder, rain, work, family, themselves
function lStock(s) {
  const names = liveMembers(s).filter((m) => m.e.id !== s.e.id && (m.st.carry || 0) > 0).map((m) => who(m.st));
  const t = names.length ? names[0] + " brings the harvest in. Bakes the bread too." : "The farmers, when they're well enough.";
  if (names.length) about(s, { k: "p", nm: names[0] });
  say(s, t, tb(s));
}
function lFresh(s) {
  let days = -1;
  try {
    const L = nearestLarder(s.e, LARDER_RANGE, false);
    if (L) days = larderAge(L, s.now);
  } catch (err) {}
  const t = days < 0 ? "We haven't got a larder." : days > 4 ? "Some of it's been in there a long while. I wouldn't eat the bottom layer." : days > 2 ? "Mostly. Eat the newer stuff first." : "Fresh enough. It goes quickly.";
  if (days > 4) note(s, "f", "says the larder food is old");
  about(s, { k: "l" });
  say(s, t, tb(s));
}
function rainSick(s) {
  const mem = liveMembers(s);
  let n = 0;
  const names = [];
  for (const m of mem) if ((m.st.ill || []).some((x) => x[4] & 1)) {
    n++;
    if (m.e.id !== s.e.id) names.push(who(m.st));
  }
  const t = n >= 3 ? "It does. Every wet spell, half of us start sniffling." : n >= 1 ? "Some. " + (names[0] ? names[0] + " always seems to catch something when it rains." : "I do, at least.") : "Not that I've noticed.";
  if (names[0]) about(s, { k: "p", nm: names[0] });
  if (n) note(s, "s", "says " + (n >= 3 ? "many" : "some") + " get sick in the rain");
  say(s, t, tb(s));
}
function wkHard(s) {
  const st = s.st;
  const en = s.g ? s.g.entry : null;
  const t = feelsSick(st) ? "Everything's hard when you feel like this." : en && (en.m || []).includes("workers") ? "Harder than it should be. Too many are off sick." : (st.stress || 0) > 0.3 ? "Some days. Lately, most days." : "Not so bad. You get used to it.";
  about(s, { k: "work" });
  say(s, t, tb(s));
}
function wkWith(s) {
  const mem = liveMembers(s).filter((m) => m.e.id !== s.e.id && !m.baby);
  let t = "Mostly on my own.";
  if (mem.length) {
    const m = mem.map((x) => [x, liking(s.st, x.st)]).sort((a, b) => b[1] - a[1])[0][0];
    t = who(m.st) + ", mostly. " + (liking(s.st, m.st) >= 0.3 ? "Makes the day go faster." : "We manage.");
    about(s, { k: "p", nm: who(m.st) });
  }
  say(s, t, tb(s));
}
function famTell(s) {
  const st = s.st;
  const fam = (st.fam || []).map((n) => liveMembers(s).find((m) => m.st.n === n) || null);
  const alive = fam.filter(Boolean);
  const lost = (st.fam || []).map((n) => goneRec(n)).filter(Boolean);
  let t = alive.length ? alive.map((m) => who(m.st)).slice(0, 3).join(" and ") + ". They're everything to me." : "There's no one left, now.";
  if (lost.length) t += " And " + lost[0][1] + "... " + (lost[0][4] === "d" ? "we lost them." : "they're gone.");
  for (const m of alive.slice(0, 2)) about(s, { k: "p", nm: who(m.st) });
  if (lost.length) about(s, { k: "p", nm: lost[0][1] });
  say(s, t, tb(s));
}
function famKids(s) {
  const kids = liveMembers(s).filter((m) => m.baby);
  const t = kids.length >= 3 ? "Plenty! You can't walk ten steps without tripping over one." : kids.length ? "A few. " + (kids.some((k) => feelsSick(k.st)) ? "One of them's poorly at the moment." : "Noisy little things.") : "Not right now. It's quiet without them.";
  if (kids.some((k) => feelsSick(k.st))) {
    const k = kids.find((x) => feelsSick(x.st));
    about(s, { k: "p", nm: who(k.st) });
  }
  say(s, t, tb(s));
}
function meLong(s) {
  const st = s.st;
  const d = Math.max(0, Math.floor((s.now - (st.born ?? s.now)) / DAY));
  const t = st.old ? "Longer than anyone. I remember when there were only three houses." : d < 5 ? "Not long at all. I'm still learning everyone's names." : d < 20 ? "A good while now. It feels like home." : "Most of my life.";
  about(s, { k: "me" });
  say(s, t, tb(s));
}
function meHappy(s) {
  const st = s.st;
  const md = moodNow(st, s.now);
  const en = s.g ? s.g.entry : null;
  let t;
  if (md && md.sad) {
    t = "Not lately. " + goneLine(st, md.n, md.kind, true);
    const rec = goneRec(md.n);
    if (rec) about(s, { k: "p", nm: rec[1] });
  } else if (st.hl) t = "I would be, if I had a bed.";
  else if (en && en.u >= UNSUP_DECLINE) t = "How can anyone be happy here, the way things are going?";
  else if (feelsSick(st)) t = "Ask me when I'm well.";
  else t = (st.stress || 0) > 0.3 ? "Mostly. I'm tired, that's all." : st.ps === "grumpy" ? "Happy? I'm content. Don't push it." : "I am. It's a good place.";
  say(s, t, tb(s));
}
function meFun(s) {
  about(s, { k: "me" });
  say(s, PASTIMES[s.st.ps] || PASTIMES.blunt, tb(s));
}

// fresh things to bring up when a thread has run its course
function openers(s) {
  const all = [
    fu("c:day", "So, how's your day going?", cDay),
    fu("c:weather", "What do you make of the weather?", cWeather),
    fu("c:family", "Got any family here?", cFamily),
    fu("c:story", "Tell me a story.", cStory),
    fu("c:home", "Where did you grow up?", cHome),
    fu("rumour", "Heard any rumours lately?", wRumour),
    fu("people", "Anything odd about anyone here?", kPeople),
    fu("sick", "Who's been sick lately?", wSick),
    fu("friends", "Who do you get on with here?", qFriends),
    fu("gone", "Has anyone gone missing?", kGoneAll),
    fu("most", "What does the village need most?", nMost),
    fu("mh", "Are you happy here?", meHappy),
  ].filter((o) => !s.said.has(o[2]));
  const out = [];
  while (all.length && out.length < 2) out.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
  return out;
}

// ---------- Speech above heads (v0.41): what villagers say to each other, only for players close by ----------
// The name tag briefly becomes the line being said, then goes back to their name. At most a few at once near a player.
const speaking = new Map(); // entity id -> { e, nm, until }
function speak(e, st, text, ticks) {
  try {
    if (!e || e.isValid === false || system.currentTick < voiceUntil) return false; // a critter is speaking: nobody else talks
    const p = e.location;
    const near = playerPos.some((q) => q.dim === e.dimension.id && Math.hypot(q.x - p.x, q.z - p.z) <= 10);
    if (!near) return false;
    let busy = 0;
    for (const sp of speaking.values()) {
      try {
        if (sp.e.isValid !== false && Math.hypot(sp.e.location.x - p.x, sp.e.location.z - p.z) <= 16 && sp.e.id !== e.id) busy++;
      } catch (err) {}
    }
    if (busy >= 3) return false; // keep it readable
    let line = String(text);
    if (line.length > 34) {
      const cut = line.lastIndexOf(" ", 34);
      line = line.slice(0, cut > 10 ? cut : 34) + "\n" + line.slice(cut > 10 ? cut + 1 : 34);
    }
    e.nameTag = "§f" + line;
    speaking.set(e.id, { e, nm: who(st), until: system.currentTick + (ticks || 50) });
    return true;
  } catch (err) {
    return false;
  }
}
system.runInterval(() => {
  const t = system.currentTick;
  for (const [id, sp] of speaking) {
    if (t < sp.until) continue;
    speaking.delete(id);
    try {
      if (sp.e.isValid !== false) sp.e.nameTag = sp.nm;
    } catch (err) {}
  }
}, 5);
function faceEach(a, b) {
  try {
    const dx = b.location.x - a.location.x;
    const dz = b.location.z - a.location.z;
    a.setRotation({ x: 0, y: (Math.atan2(-dx, dz) * 180) / Math.PI });
    b.setRotation({ x: 0, y: (Math.atan2(dx, -dz) * 180) / Math.PI });
  } catch (err) {}
}
const pseudoS = (st) => ({ st, used: new Set(), n: 0, confAt: -9 });

// ---------- Meeting up to talk (v0.41) ----------
// Now and then a villager goes looking for someone they like, walks over, and they stop and talk. That is where news
// travels: who is sick, rumours, who has gone, and what they think of you. Players close by can "hear" it.
const meets = []; // { a, b (entity ids), vid, phase: seek|talk, until }
function canMeet(m, now) {
  const { e, st } = m;
  if (m.baby || st.hl || st.slumber || st.quar || st.cave || inDanger(e.id)) return false;
  if (st.stage === "peak" || (st.gi && st.gi.stage === "sick")) return false;
  if (errands.has(e.id) || fleeing.has(e.id) || drinking.has(e.id) || washing.has(e.id) || cleaning.has(e.id) || lures.has(e.id) || speaking.has(e.id)) return false;
  if (meets.some((x) => x.a === e.id || x.b === e.id)) return false;
  for (const s of talks.values()) if (s.e.id === e.id) return false;
  try {
    if (e.isSleeping === true) return false;
  } catch (err) {}
  return true;
}
function meetStep(now, real, startNew) {
  if (CFG.meet === false) return;
  const tod = timeOfDay(now);
  for (let i = meets.length - 1; i >= 0; i--) {
    const M = meets[i];
    const A = entOf(M.a);
    const B = entOf(M.b);
    if (!A || !B || real > M.until || (M.phase === "talk" && real > M.end)) {
      meets.splice(i, 1);
      continue;
    }
    if (M.phase === "talk") {
      // they stand together and face each other for the whole chat
      for (const e of [A, B]) {
        try {
          e.addEffect("slowness", 30, { amplifier: 250, showParticles: false });
        } catch (err) {}
      }
      if (Math.hypot(A.location.x - B.location.x, A.location.z - B.location.z) > 5) meets.splice(i, 1); // one of them wandered off
      else faceEach(A, B);
      continue;
    }
    if (M.phase === "seek") {
      const d = Math.hypot(A.location.x - B.location.x, A.location.z - B.location.z);
      if (d <= 2.6) {
        M.phase = "talk";
        lures.delete(M.a);
        stopDrive(M.a);
        startChat(M, A, B, now);
      } else {
        lures.set(M.a, { x: B.location.x, y: B.location.y, z: B.location.z, until: real + 60 });
        if (d <= 8) {
          try {
            B.addEffect("slowness", 30, { amplifier: 250, showParticles: false }); // they've seen each other: B waits
            faceEach(B, A);
          } catch (err) {}
        }
      }
    }
  }
  if (!startNew || tod < 1000 || tod > 11500) return;
  for (const g of villageGroups) {
    if (meets.some((M) => M.vid === g.entry.id) || Math.random() > 0.12) continue;
    const ok = g.members.filter((m) => canMeet(m, now));
    if (ok.length < 2) continue;
    const a = pick(ok);
    let best = null;
    let bl = 0;
    for (const o of ok) {
      if (o === a) continue;
      try {
        if (o.e.dimension.id !== a.e.dimension.id || dist(o.e.location, a.e.location) > 32) continue;
      } catch (err) {
        continue;
      }
      const l = liking(a.st, o.st) + Math.random() * 0.2;
      if (l > bl) {
        bl = l;
        best = o;
      }
    }
    if (!best) continue;
    meets.push({ a: a.e.id, b: best.e.id, vid: g.entry.id, phase: "seek", until: real + 600 });
    dbg(who(a.st) + " goes looking for " + who(best.st) + " for a chat");
  }
}
// what they talk about comes from what they really know; the news passes on as they talk
function chatLines(A, sa, B, sb, now) {
  const g = groupOf(A);
  const mem = g ? g.members.filter((m) => m.e.isValid !== false && m.e.id !== A.id && m.e.id !== B.id) : [];
  const topics = [];
  const sick = mem.filter((m) => feelsSick(m.st));
  if (sick.length) {
    const x = pick(sick);
    const nm = who(x.st);
    const r = liking(sb, x.st);
    const ps = selfPatterns(x.st, now);
    topics.push({
      lines: [[0, "Did you hear? " + nm + "'s down with " + symptomsOf(curSid(x.st)).split(",")[0] + "."], [1, r >= 0.25 ? "Oh no. Poor " + nm + "." : r <= -0.35 ? "Can't say I'm surprised." : "Again?"], [0, ps.length && ps[0].k === "food" ? "It's the " + ps[0].w + " again, I'm sure of it." : "Keep your distance, that's all I'll say."]],
      apply: () => {
        let mb = heard.get(B.id);
        if (!mb) heard.set(B.id, (mb = new Map()));
        mb.set(x.e.id, now);
        trimHeard(mb);
      },
      hear: "telling " + who(sb) + " that " + nm + " is ill",
    });
  }
  const bel = (sa.bel || []).filter((b) => !hasBelief(sb, b[0]));
  if (bel.length) {
    const b = pick(bel);
    const takes = Math.random() < (sb.gul || 0) * 0.9;
    topics.push({
      lines: [[0, "They say " + beliefText(b[0]) + "."], [1, takes ? "Really? I'll remember that." : pick(["Nonsense.", "Who told you that?", "I don't believe a word of it."])]],
      apply: () => {
        if (takes) addBelief(sb, b[0], b[1], now);
      },
      hear: "telling " + who(sb) + " that " + beliefText(b[0]),
    });
  }
  for (const k in sa.kn || {}) {
    const rec = goneRec(Number(k));
    const kb = sb.kn && sb.kn[k];
    if (!rec || sa.kn[k][0] === "m" || (kb && kb[0] === sa.kn[k][0])) continue;
    topics.push({
      lines: [[0, sa.kn[k][0] === "d" ? rec[1] + " is dead. I saw it." : sa.kn[k][0] === "l" ? rec[1] + " packed up and left." : rec[1] + " changed. Into something else."], [1, liking(sb, { n: rec[0], rg: rec[6] }) >= 0.25 ? "No... not " + rec[1] + "." : "Huh. Well."]],
      apply: () => learnGone(B, sb, rec, sa.kn[k][0], now, false),
      hear: "telling " + who(sb) + " about " + rec[1],
    });
    break;
  }
  for (const p of world.getPlayers()) {
    const pk = pkey(p);
    const t = trustOf(sa, pk);
    if (Math.abs(t) < 0.3) continue;
    let near = false;
    try {
      near = p.dimension.id === A.dimension.id && dist(p.location, A.location) <= 24;
    } catch (err) {}
    const who2 = near ? "that one over there" : "that traveller";
    topics.push({
      lines: t > 0 ? [[0, who2 === "that one over there" ? "See that traveller? Good sort." : "That traveller's been good to me."], [1, "Is that so?"]] : [[0, "Watch out for " + who2 + "."], [1, "Why? What happened?"], [0, "Just... watch out."]],
      apply: () => addTrust(sb, pk, t > 0 ? 0.03 : -0.03), // word of mouth
      hear: (t > 0 ? "speaking well of you to " : "warning " + who(sb) + " about you") + (t > 0 ? who(sb) : ""),
    });
    break;
  }
  topics.push({
    lines: [[0, pick(["Lovely day.", "Busy day?", "Have you eaten?", "How's the family?"])], [1, pick(["Can't complain.", "Same as always.", "Not bad, not bad.", "Could be worse."])]],
    apply: () => {},
    hear: null,
  });
  topics.pop(); // the plain small talk above; startChat fills with its own
  return topics;
}
const SMALL_TALK = [
  [[0, "Lovely day."], [1, "Can't complain."], [0, "Wish it stayed like this."]],
  [[0, "Busy day?"], [1, "Same as always."], [0, "Ha. Isn't it just."]],
  [[0, "Have you eaten?"], [1, "Bread again. Always bread."], [0, "Better than nothing."]],
  [[0, "How's the family?"], [1, "Not bad, not bad."], [0, "Glad to hear it."]],
  [[0, "Did you sleep at all last night?"], [1, "Barely. Someone was coughing."], [0, "Same here."]],
  [[0, "Looks like rain."], [1, "My knees said so this morning."]],
  [[0, "The fields look good this year."], [1, "Ask me again after harvest."]],
  [[0, "Did you see the size of that pumpkin?"], [1, "Ha! I did. Who grew it?"], [0, "No idea. Not me."]],
  [[0, "Heard the bell earlier?"], [1, "I did. Thought it was trouble."], [0, "Just the wind, I think."]],
  [[0, "Those children are loud today."], [1, "We were too, once."], [0, "Were we? I don't remember."]],
  [[0, "Water tastes odd lately."], [1, "Does it? I hadn't noticed."], [0, "Maybe it's just me."]],
  [[0, "I keep meaning to fix my roof."], [1, "You said that last month."], [0, "And I meant it last month too."]],
  [[0, "Any news from the road?"], [1, "Nothing worth telling."]],
  [[0, "My back is killing me."], [1, "Sit down for once, then."], [0, "And who'd do the work?"]],
  [[0, "Well. Nice talking."], [1, "Likewise. Take care of yourself."]],
];
// a chat that runs for a minute or so: real news first, then small talk to fill it out, lines a few seconds apart
function chatScript(A, sa, B, sb, now) {
  const news = chatLines(A, sa, B, sb, now);
  for (let i = news.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [news[i], news[j]] = [news[j], news[i]];
  }
  const parts = news.slice(0, 3);
  const small = SMALL_TALK.slice(0, -1);
  const used = new Set();
  const minT = GOSSIP_MIN_SECS * 20;
  const LINE = 70; // ticks between lines
  const GAP = 50; // pause between topics
  let len = () => parts.reduce((a, T) => a + T.lines.length * LINE + GAP, 0);
  // small talk opens and pads the chat; the news comes in between
  if (len() < minT) {
    const k = Math.floor(Math.random() * small.length);
    used.add(k);
    parts.unshift({ lines: small[k], apply: () => {}, hear: null });
  }
  let guard = 0;
  while (len() < minT && guard++ < 20) {
    let k = Math.floor(Math.random() * small.length);
    if (used.has(k)) continue;
    used.add(k);
    parts.splice(1 + Math.floor(Math.random() * parts.length), 0, { lines: small[k], apply: () => {}, hear: null });
  }
  parts.push({ lines: SMALL_TALK[SMALL_TALK.length - 1], apply: () => {}, hear: null }); // goodbye
  return { parts, LINE, GAP, total: len() };
}
function startChat(M, A, B, now) {
  const sa = getState(A);
  const sb = getState(B);
  const S = chatScript(A, sa, B, sb, now);
  dbg(who(sa) + " and " + who(sb) + " stop to talk");
  M.end = system.currentTick + S.total + 20;
  M.until = M.end + 40;
  faceEach(A, B);
  nudgeRel(sa, sb.n, 0.04); // a good long chat brings people closer
  nudgeRel(sb, sa.n, 0.04);
  let at = 10;
  for (const T of S.parts) {
    const t0 = at;
    system.runTimeout(() => {
      if (!meets.includes(M)) return; // interrupted (danger, someone left)
      try {
        T.apply();
      } catch (err) {}
    }, t0);
    let heardBy = false;
    T.lines.forEach(([who_, line], i) => {
      system.runTimeout(() => {
        if (!meets.includes(M)) return;
        const e = who_ ? B : A;
        const st = who_ ? sb : sa;
        if (speak(e, st, voice(pseudoS(st), line, true), 60)) heardBy = true;
      }, t0 + i * S.LINE);
    });
    at += T.lines.length * S.LINE + S.GAP;
    // a player standing close enough to hear the news notes it down
    if (T.hear) {
      system.runTimeout(() => {
        if (!meets.includes(M)) return;
        try {
          for (const p of world.getPlayers()) {
            if (p.dimension.id !== A.dimension.id || dist(p.location, A.location) > 6) continue;
            const nb = loadNotes(p);
            nb.push([Math.floor(nowTicks() / DAY), who(sa), "overheard " + T.hear, 0, "v"]);
            while (nb.length > NOTEBOOK_MAX) nb.shift();
            saveNotes(p, nb);
            if (!heardBy) bar(p, "§7You overhear " + who(sa) + " and " + who(sb) + " talking.");
          }
        } catch (err) {}
      }, at - S.GAP);
    }
  }
}
// ---------- Kids who want to talk (v0.41) ----------
// Now and then a child runs up to a player in their village. Sneak and tap them to answer: play, or give an excuse.
// Some keep pestering, some get bored, some go off sad if ignored. They never follow you out of the village.
const kids = new Map(); // child entity id -> { pid, vid, cx, cz, phase: come|follow|home, since, pester, arrived }
let kidCool = new Map(); // player id -> tick a child may come again
function kidStep(now, real) {
  if (CFG.kids === false) return;
  const tod = timeOfDay(now);
  for (const [id, k] of kids) {
    const e = entOf(id);
    const p = world.getPlayers().find((q) => q.id === k.pid);
    const st = e ? getState(e) : null;
    if (!e || !st || !p || real - k.since > 20 * 60 * 4) {
      kidDone(id, k, e, st, null);
      continue;
    }
    let pl = null;
    try {
      pl = p.dimension.id === e.dimension.id ? p.location : null;
    } catch (err) {}
    if (!pl) {
      kidDone(id, k, e, st, null);
      continue;
    }
    // never past the edge of the village
    if (Math.hypot(pl.x - k.cx, pl.z - k.cz) > VILLAGE_LINK + 6) {
      speak(e, st, pick(["I'm not allowed past here!", "Mama says not past the houses!", "Bye! Come back!"]), 60);
      kidDone(id, k, e, st, "home");
      continue;
    }
    if (k.phase === "home") continue;
    const d = Math.hypot(pl.x - e.location.x, pl.z - e.location.z);
    if (d > 2.6) lures.set(id, { x: pl.x, y: pl.y, z: pl.z, until: real + 60 });
    if (!k.arrived && d <= 3) {
      k.arrived = real;
      k.phase = "follow";
      tell(p, "§e" + who(st) + " runs up to you and tugs at your sleeve. §7(Sneak and tap them to answer.)");
      fxBurst(e, true, "minecraft:villager_happy", 5);
      playSound(e, "mob.villager.yes", 0.9, 1.7);
      speak(e, st, pick(["Hey! Hey! Mister!", "Wanna play?", "Look what I found!", "Are you a traveller?"]), 60);
    } else if (k.arrived && Math.random() < 0.08) speak(e, st, pick(["Hey! Are you listening?", "Pleeease?", "Watch this!", "Where are you going?", "Can I come?", "Wanna see a bug?"]), 50);
    // ignored for a while
    if (k.arrived && real - k.arrived > 40 * 20 && !k.rolled) {
      k.rolled = true;
      const P = PERSONALITIES[st.ps] || PERSONALITIES.blunt;
      if (Math.random() > P.talk) {
        speak(e, st, pick(["Fine. Nobody ever plays with me.", "...okay.", "You're no fun."]), 70);
        fxBurst(e, true, "minecraft:water_splash_particle", 3);
        kidDone(id, k, e, st, "sad");
        continue;
      }
      k.bored = real + Math.floor(rnd(40, 100)) * 20; // they'll keep tagging along a while
    }
    if (k.bored && real > k.bored) {
      speak(e, st, pick(["Boring!", "I'm gonna go find someone else.", "*yawns*"]), 60);
      kidDone(id, k, e, st, "bored");
    }
  }
  if (tod < 1000 || tod > 11000) return;
  for (const p of world.getPlayers()) {
    if ((kidCool.get(p.id) ?? 0) > real || [...kids.values()].some((k) => k.pid === p.id)) continue;
    let g = null;
    try {
      g = villageGroups.find((x) => x.dim === p.dimension.id && Math.hypot(x.x - p.location.x, x.z - p.location.z) <= VILLAGE_LINK);
    } catch (err) {}
    if (!g) continue;
    const ks = g.members.filter((m) => m.baby && !feelsSick(m.st) && !kids.has(m.e.id) && m.e.isValid !== false);
    if (!ks.length) continue;
    const m = pick(ks);
    const P = PERSONALITIES[m.st.ps] || PERSONALITIES.blunt;
    if (Math.random() > 0.015 * (0.5 + P.talk)) continue; // checked every second: about once every minute or two with a few kids about
    try {
      if (dist(m.e.location, p.location) > 24) continue;
    } catch (err) {
      continue;
    }
    kids.set(m.e.id, { pid: p.id, vid: g.entry.id, cx: g.x, cz: g.z, phase: "come", since: real, pester: 0 });
    kidCool.set(p.id, real + 20 * 60 * 3);
    dbg(who(m.st) + " wants to talk to " + p.name);
  }
}
function kidDone(id, k, e, st, why) {
  kids.delete(id);
  lures.delete(id);
  stopDrive(id);
  if (e && k && why) {
    try {
      lures.set(id, { x: k.cx, y: e.location.y, z: k.cz, until: system.currentTick + 200 }); // back into the village
    } catch (err) {}
  }
}
// sneak + tap a child who came to you
function kidTalk(s) {
  const st = s.st;
  const k = kids.get(s.e.id);
  const opener = k && k.pester ? pick(["But you said later!", "Is it later now?", "Pleeease?"]) : pick(["Hi! Hi! Wanna play tag?", "Look! A beetle! Wanna see?", "Are you a traveller? Where are you from?", "I can jump really high! Watch!"]);
  showMenu(s, opener, [
    ["Sure, let's play!", kidPlay],
    ["Sorry, I'm busy right now.", (s2) => kidExcuse(s2, 0.55)],
    ["Go find your friends.", (s2) => kidExcuse(s2, 0.45)],
    ["Isn't someone calling you?", (s2) => kidExcuse(s2, 0.25, true)],
    ["Not now. Go home.", (s2) => kidExcuse(s2, 0.1, false, true)],
  ]);
}
function kidPlay(s) {
  const st = s.st;
  const k = kids.get(s.e.id);
  addTrust(st, s.pk, 0.08);
  for (const n of st.fam || []) {
    const m = liveMembers(s).find((x) => x.st.n === n);
    if (m) addTrust(m.st, s.pk, 0.04); // their family notices
  }
  fxBurst(s.e, true, "minecraft:villager_happy", 6);
  playSound(s.e, "random.levelup", 0.4, 1.8);
  showMenu(s, pick(["Tag! You're it! *runs off giggling*", "Yay! *shows you a beetle, very proudly*", "*jumps as high as they can* Did you see?! Did you?!"]), [["*laugh* Off you go, then.", endTalk]]);
  if (k) kidDone(s.e.id, k, s.e, st, "happy");
}
// an excuse: some take it, the stubborn keep pestering; a fib may be seen through
function kidExcuse(s, stay, fib, firm) {
  const st = s.st;
  const k = kids.get(s.e.id);
  const P = PERSONALITIES[st.ps] || PERSONALITIES.blunt;
  let keep = Math.random() < stay * (0.5 + P.talk) - (k ? k.pester * 0.2 : 0);
  if (fib && (st.gul || 0) < 0.3 && Math.random() < 0.5) keep = true;
  if (keep && k) {
    k.pester++;
    k.bored = system.currentTick + Math.floor(rnd(30, 80)) * 20;
    showMenu(s, fib ? "No they're not! I'd hear them!" : pick(["But I'm bored!", "Just for a minute?", "Then I'll wait!"]), [["...", endTalk]]);
    return;
  }
  if (firm) addTrust(st, s.pk, -0.02);
  const sad = firm || Math.random() < 0.3;
  showMenu(s, sad ? pick(["...okay.", "*sniff* Fine.", "You're mean."]) : pick(["Okay! Bye!", "Oh! Okay, I'll go!", "Later then! Promise?"]), [["Bye.", endTalk]]);
  if (sad) fxBurst(s.e, true, "minecraft:water_splash_particle", 3);
  if (k) kidDone(s.e.id, k, s.e, st, sad ? "sad" : "ok");
}

// ---------- Getting close (v0.41): conversation changes as trust grows ----------
// stranger -> acquaintance -> friend -> close friend. Strangers deflect personal questions; friends greet you by name,
// talk honestly and share what's really on their mind; close friends tell you secrets and ask small favours.
function tierOf(t) {
  return t < -0.25 ? 0 : t < 0.15 ? 1 : t < 0.45 ? 2 : t < 0.7 ? 3 : 4; // 0 hostile, 1 stranger, 2 acquaintance, 3 friend, 4 close
}
const TIER_NAMES = ["hostile", "a stranger", "an acquaintance", "a friend", "a close friend"];
function trustUp(st, pk, before) {
  const a = tierOf(before);
  const b = tierOf(trustOf(st, pk));
  if (b > a && b >= 2) {
    const p = playerByKey(pk);
    if (p) tell(p, "§a" + who(st) + " has warmed up to you. You're " + TIER_NAMES[b] + " now.");
  }
}
function personalGate(s) {
  const P = PERSONALITIES[s.st.ps] || PERSONALITIES.blunt;
  return tierOf(trustOf(s.st, s.pk)) >= 2 || P.talk >= 0.8 || Math.random() < P.open * 0.5;
}
function trueFeel(s) {
  const st = s.st;
  let t;
  const md = moodNow(st, s.now);
  if (feelsSick(st)) {
    const sev = st.gi ? st.gi.sev : st.sev;
    t = "Honestly? " + (sev === "rough" ? "Awful. " : sev === "moderate" ? "Bad. " : "Not great. ") + "I've had " + symptomsOf(curSid(st)) + ". I don't tell everyone that.";
    about(s, { k: "i", sid: curSid(st), n: st.n });
  } else if (md && md.sad) {
    t = "Not good. " + goneLine(st, md.n, md.kind, true);
    const rec = goneRec(md.n);
    if (rec) about(s, { k: "p", nm: rec[1] });
  } else if (st.hl) t = "Tired. Sleeping outside wears you down more than people think.";
  else if ((st.stress || 0) > 0.3) t = "Worn thin, if I'm honest. Too much on my mind.";
  else t = "Good, actually. Thanks for asking. Not many do.";
  note(s, "s", "told you honestly how they are: " + t.replace(/^Honestly\? /, "").slice(0, 60));
  say(s, t, tb(s));
}
function personalOpen(s) {
  say(s, pick(["Go on, then.", "For you? Ask away.", "Personal? Alright."]), [
    fu("x:fear", "What scares you?", xFear),
    fu("x:trust", "Is there anyone here you don't trust?", xDistrust),
    fu("x:village", "What do you really think of this village?", xVillage),
    ["Let's talk about something else.", back],
  ]);
}
function xFear(s) {
  const st = s.st;
  const t = st.ps === "anxious" ? "Everything. Getting sick. Dying like the others. Being alone." : (st.ill || []).length >= 3 ? "Getting sick again. I always seem to." : moodNow(st, s.now) ? "Losing anyone else." : st.old ? "Being forgotten." : pick(["Zombies, at night. I lock the door twice.", "The village falling apart.", "Fire. I don't know why."]);
  note(s, "a", "fears: " + t.slice(0, 50));
  say(s, t, tb(s));
}
function xDistrust(s) {
  const mem = liveMembers(s).filter((m) => m.e.id !== s.e.id && !m.baby);
  let t = "No. We look out for each other here.";
  if (mem.length) {
    const w = mem.map((m) => [m, liking(s.st, m.st)]).sort((a, b) => a[1] - b[1])[0];
    if (w[1] < 0) {
      t = who(w[0].st) + ". " + (s.st.rel && s.st.rel[w[0].st.n] < 0 ? "They gave me a sickness once and never even said sorry." : "Something about them. I can't explain it.");
      about(s, { k: "p", nm: who(w[0].st) });
      s.conf = true;
      note(s, "v", "doesn't trust " + who(w[0].st));
    }
  }
  say(s, t, tb(s));
}
function xVillage(s) {
  const en = s.g ? s.g.entry : null;
  const t = !en ? "It's home." : en.u >= UNSUP_DECLINE ? "It's dying. Nobody wants to say it, but it is." : (en.m || []).length ? "It's struggling, more than people admit. We need " + en.m.map((x) => (x === "shelter" ? "beds" : x === "outbreak" ? "healthy hands" : x)).join(" and ") + "." : "It's a good place. I'd not live anywhere else.";
  note(s, "n", "really thinks: " + t.slice(0, 60));
  say(s, t, tb(s));
}
// close friends: real secrets
function secretTell(s) {
  const st = s.st;
  const mem = liveMembers(s).filter((m) => m.e.id !== s.e.id && !m.baby);
  const carrier = mem.find((m) => m.st.carrier);
  const ids = Object.keys(st.sus || {});
  const culprit = ids.length ? nameOfId(ids[0]) : null;
  let t;
  if (carrier && germNow(st) >= 0.4) {
    t = "I think " + who(carrier.st) + " carries something. They scrub their hands raw, and people who eat at their table get sick.";
    about(s, { k: "p", nm: who(carrier.st) });
    note(s, "s", "secret: suspects " + who(carrier.st) + " carries a sickness");
  } else if (culprit) {
    t = culprit + " gave me that last sickness. I've never told them I know.";
    about(s, { k: "p", nm: culprit });
    note(s, "s", "secret: caught their last illness from " + culprit);
  } else if ((st.ill || []).length >= 2) {
    t = "I'm sick more than I let on. I hide it so people don't avoid me.";
    note(s, "s", "secret: hides how often they're ill");
  } else t = pick(["I once ate raw chicken on a dare. I was sick for three days and told everyone it was a cold.", "I talk to the iron golem at night. It's a good listener.", "I'm afraid of chickens. Don't laugh."]);
  s.conf = true;
  say(s, t, tb(s));
}
// close friends: a small favour; doing it means a lot
function favourAsk(s) {
  const st = s.st;
  if (Array.isArray(st.req) && s.now - st.req[1] < 2 * DAY) return say(s, st.req[0] === "food" ? "Did you find me something to eat?" : "Did you get to check on " + st.req[2] + "?", tb(s));
  const sickFriend = liveMembers(s).filter((m) => m.e.id !== s.e.id && feelsSick(m.st)).sort((a, b) => liking(st, b.st) - liking(st, a.st))[0];
  let t;
  if (sickFriend && liking(st, sickFriend.st) >= 0.2) {
    st.req = ["check", s.now, who(sickFriend.st)];
    t = "Could you check on " + who(sickFriend.st) + " for me? Ask how they're feeling. I'm worried.";
    about(s, { k: "p", nm: who(sickFriend.st) });
  } else if (st.hunger < 0.6 || (s.g && (s.g.entry.m || []).includes("food"))) {
    st.req = ["food", s.now];
    t = "If you come across some food, I'd be grateful. Times are lean.";
  } else t = "Just keep coming by. That's enough for me.";
  if (st.req) note(s, "p", "asked you: " + (st.req[0] === "food" ? "bring them some food" : "check on " + st.req[2]));
  say(s, t, tb(s));
}
// a favour done: food given, or the friend checked on
function favourDone(st, pk, kind, nm) {
  if (!Array.isArray(st.req) || st.req[0] !== kind || (kind === "check" && st.req[2] !== nm)) return false;
  delete st.req;
  const before = trustOf(st, pk);
  addTrust(st, pk, 0.12);
  trustUp(st, pk, before);
  return true;
}

function personalOk(s) {
  return tierOf(trustOf(s.st, s.pk)) >= 2 || (PERSONALITIES[s.st.ps] || PERSONALITIES.blunt).talk >= 0.8;
}


// ---------- Danger (v0.42) ----------
// A villager near a zombie, an illager, a vex or a ravager, or one that has just been hurt, is frightened: whatever it
// was doing (an errand, a chat, following you, a conversation) stops, nothing of ours steers it, and the game's own
// panic and fleeing take over. It won't stop to talk until it calms down.
const danger = new Map(); // villager id -> real tick until which it is frightened
const THREAT_TYPES = new Set(["minecraft:vex", "minecraft:ravager", "minecraft:zoglin", "minecraft:zombie_villager_v2", "minecraft:zombie_villager", "minecraft:husk", "minecraft:drowned", "minecraft:zombie", "minecraft:pillager", "minecraft:vindicator", "minecraft:evoker", "minecraft:illusioner", "minecraft:witch", "vc:cave_critter", "vc:critter"]);
function inDanger(id) {
  const u = danger.get(id);
  return u !== undefined && system.currentTick < u;
}
function isThreat(m) {
  if (THREAT_TYPES.has(m.typeId)) return true;
  try {
    const f = m.getComponent("minecraft:type_family");
    return !!f && (f.hasTypeFamily("zombie") || f.hasTypeFamily("illager"));
  } catch (err) {
    return false;
  }
}
function frighten(e, why) {
  const id = e.id;
  const was = inDanger(id);
  danger.set(id, system.currentTick + DANGER_SECS * 20);
  noDrive.add(id);
  if (was) return;
  stopDrive(id);
  if (errands.has(id)) dropErrand(id);
  lures.delete(id);
  drinking.delete(id);
  washing.delete(id);
  cleaning.delete(id);
  for (let i = meets.length - 1; i >= 0; i--) if (meets[i].a === id || meets[i].b === id) meets.splice(i, 1);
  const k = kids.get(id);
  const st = cache.get(id);
  if (k) {
    kidDone(id, k, null, st, null);
    const p = world.getPlayers().find((q) => q.id === k.pid);
    if (p && st) tell(p, "§7[Cold] " + who(st) + " runs off, scared.");
  }
  try {
    if (!st || !feelsSick(st)) e.removeEffect("slowness"); // free to run
  } catch (err) {}
  if (st) dbg(who(st) + " is frightened (" + why + ")");
}
function dangerStep(players, all, real) {
  for (const [id, u] of danger) {
    if (real >= u) {
      danger.delete(id);
      noDrive.delete(id);
    }
  }
  if (real % 10 >= 5) return; // twice a second is plenty
  const threats = [];
  const seen = new Set();
  for (const p of players) {
    let ms = [];
    try {
      ms = p.dimension.getEntities({ families: ["monster"], location: p.location, maxDistance: SIM_RADIUS + DANGER_RADIUS });
    } catch (err) {}
    for (const m of ms) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      try {
        if (m.isValid !== false && isThreat(m)) threats.push({ d: m.dimension.id, x: m.location.x, y: m.location.y, z: m.location.z, t: m.typeId });
      } catch (err) {}
    }
  }
  for (const v of all) {
    try {
      const e = v.e;
      const l = e.location;
      const dim = e.dimension.id;
      let why = null;
      for (const t of threats) {
        if (t.d === dim && Math.abs(t.y - l.y) < 6 && Math.hypot(t.x - l.x, t.z - l.z) <= DANGER_RADIUS) {
          why = t.t.replace("minecraft:", "").replace(/_v2$/, "").replace(/_/g, " ") + " nearby";
          break;
        }
      }
      if (!why && e.getComponent("minecraft:onfire")) why = "on fire";
      if (why) frighten(e, why);
    } catch (err) {}
  }
}
try {
  if (world.afterEvents.entityHurt)
    world.afterEvents.entityHurt.subscribe((ev) => {
      try {
        const victim = ev.hurtEntity;
        if (!victim || !isVillagerType(victim.typeId) || !(ev.damage > 0)) return;
        const cause = ev.damageSource && ev.damageSource.cause;
        if (cause === "starve" || cause === "magic" || cause === "wither" || cause === "fall") return; // illness or a tumble, not an attack (owner, Dec 18: a villager that falls must not be frightened)
        frighten(victim, "hurt");
      } catch (err) {}
    });
} catch (e) {
  console.warn("[Cold] danger hurt hook unavailable: " + e);
}

// ---------- Fewer villagers turn into zombies (v0.42) ----------
// When a zombie kills a villager the game may turn it into a zombie villager. Only some of those conversions are kept;
// the rest simply died. (Turning will become a disease of its own later.) The mod's own diseases that turn villagers
// spawn their zombies directly and are not affected.
try {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    try {
      const z = ev.entity;
      if (ev.cause !== "Transformed" || (z.typeId !== "minecraft:zombie_villager_v2" && z.typeId !== "minecraft:zombie_villager")) return;
      if (Math.random() < ZOMBIE_CONVERT_KEEP) return;
      const l = z.location;
      const dim = z.dimension;
      z.remove();
      try {
        dim.spawnParticle("minecraft:basic_smoke_particle", { x: l.x, y: l.y + 1, z: l.z });
      } catch (err) {}
      dbg("A villager killed by a zombie stayed dead instead of turning");
    } catch (err) {}
  });
} catch (e) {
  console.warn("[Cold] conversion hook unavailable: " + e);
}

// ======================================================================
// ---- Educated villagers and scientists (v0.43)
// An educated villager is a custom mob (vc:educated_villager) that lives like any villager here, reads in its free time,
// trades as a scholar, listens to facts, and helps the player reason about remedies. Near a lab bench it becomes a
// scientist (vc:scientist): it asks the sick for blood (often refused), makes trial remedies at the bench, tries them on
// patients and tells the player what it has found. Which remedy base helps which illness is shuffled per world.
// ======================================================================
function particle(dim, id, l) {
  if (!CFG.fx) return;
  try {
    dim.spawnParticle(id, l);
  } catch (err) {}
}
// stand still facing a point (or straight ahead): the driver's hold needs something to look at
function stand(e, at) {
  const p = e.location;
  if (at) return holdStill(e, at.x, at.z);
  let f = { x: 0, z: 1 };
  try {
    const d = e.getViewDirection();
    if (Math.hypot(d.x, d.z) > 0.01) f = d;
  } catch (err) {}
  const n = Math.hypot(f.x, f.z) || 1;
  holdStill(e, p.x + (f.x / n) * 2, p.z + (f.z / n) * 2);
}
const isEdu = (e) => e.typeId === EDU_TYPE;
const isSci = (e) => e.typeId === SCI_TYPE;
const scholarly = (e) => isEdu(e) || isSci(e);
const reading = new Map(); // id -> real tick when they put the book down
const benchTime = new Map(); // educated id -> seconds spent beside a free bench
const sciJobs = new Map(); // scientist id -> { kind: ask|bench|treat, ... }
const nightBed = new Map(); // id -> { day, bed }
let benches = null; // [[dim, x, y, z]] lab benches the mod knows about (saved as vc:lb)
let rxSeed = null;
let remedyWait = []; // [player id, due world tick, line]
const READ_LINES = ["Hm. Fascinating.", "*turns a page*", "So that's how it spreads...", "Just one more chapter.", "I knew it!", "Interesting..."];
const ASK_LINES = ["Might I take a drop of your blood? It's for a cure.", "Just a little blood, please. It could help everyone.", "Would you spare a sample? I'm close to something."];
const BLOOD_NO = ["Absolutely not!", "Keep that needle away from me.", "I'm sick, not a pincushion.", "No. Go away.", "Ask someone else."];
const BLOOD_YES = ["...Fine. Be quick.", "If it helps the others.", "Ow! Alright, alright."];
const TREAT_NO = ["I'm not drinking that.", "What's in it? No.", "I'll just rest, thanks."];
const TREAT_YES = ["Bottoms up, I suppose.", "Ugh. Tastes awful.", "If you think it'll help..."];
const EFFECT_WORD = { 1: "much better", 0.5: "a little better", 0: "no change", "-1": "worse" };
const EFFECT_SHORT = { 1: "works", 0.5: "helps a little", 0: "does nothing", "-1": "makes it worse" };

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rxSeedGet() {
  if (rxSeed !== null) return rxSeed;
  let v;
  try {
    v = world.getDynamicProperty("vc:rx");
  } catch (err) {}
  if (typeof v !== "number") {
    v = Math.floor(Math.random() * 1e9);
    try {
      world.setDynamicProperty("vc:rx", v);
    } catch (err) {}
  }
  rxSeed = v;
  return v;
}
const baseWords = () => Object.values(REMEDY_BASES);
// 1 works, 0.5 helps a little, 0 nothing, -1 makes it worse
function remedyEffect(sid, word) {
  const order = baseWords()
    .map((w) => [hashStr(rxSeedGet() + ":" + sid + ":" + w), w])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1]);
  const i = order.indexOf(word);
  return i === 0 ? 1 : i === 1 || i === 2 ? 0.5 : i === 3 ? -1 : 0;
}
function bestWord(sid) {
  return baseWords().find((w) => remedyEffect(sid, w) === 1);
}
function strainShort(sid) {
  const d = STRAINS[sid] || NORO[sid];
  return sid === "_fp" ? "food poisoning" : d ? d.short || d.label || sid : sid;
}
function makeRemedy(word) {
  const it = new ItemStack("vc:remedy", 1);
  try {
    it.setLore(["Trial remedy: " + word]);
  } catch (err) {}
  return it;
}
function remedyWord(it) {
  try {
    const l = (it.getLore() || [])[0] || "";
    const w = l.replace(/^.*Trial remedy: /, "");
    return baseWords().includes(w) ? w : null;
  } catch (err) {
    return null;
  }
}
const SEV_STEPS = ["silent", "mild", "moderate", "rough"];
// a remedy taken by a sick villager; returns the effect (null if they are not ill)
function applyRemedy(e, st, word, now) {
  if (!feelsSick(st)) return null;
  const sid = curSid(st);
  const eff = remedyEffect(sid, word);
  if (st.fp && sid === "_fp") {
    if (eff > 0) st.fp.end = Math.round(now + (st.fp.end - now) * REMEDY_STAGE_CUT[eff]);
  } else if (st.strain && st.stage && st.stage !== "incubating" && st.stage !== "immune") {
    if (eff > 0 && st.stageEnd < 1e14) {
      st.stageEnd = Math.round(now + Math.max(0, st.stageEnd - now) * REMEDY_STAGE_CUT[eff]);
      if (eff === 1) {
        const i = SEV_STEPS.indexOf(st.sev);
        if (i > 0) st.sev = SEV_STEPS[i - 1];
        if (st.fate && st.fate.die && Math.random() < 0.4) st.fate = { die: false }; // treatment saves some of the doomed
        if (st.caveFate && st.caveFate !== "immune" && st.stage === "early" && Math.random() < 0.35) st.caveFate = "immune";
      }
    } else if (eff < 0) {
      const i = SEV_STEPS.indexOf(st.sev);
      const cap = (STRAINS[sid] || {}).mild ? 2 : 3; // common illnesses stay mild: a bad remedy never makes them rough
      if (i >= 0 && i < cap) st.sev = SEV_STEPS[i + 1];
      st.stress = Math.min(0.6, (st.stress || 0) + REMEDY_HARM_STRESS);
    }
  }
  st.rx = (st.rx || []).concat([[word, sid, eff, Math.round(now)]]).slice(-5);
  return eff;
}
// what an observer sees: usually right, sometimes a little off (recovery is noisy)
function observed(eff) {
  if (Math.random() > 0.1) return eff;
  return eff === 1 ? 0.5 : eff === 0.5 ? pick([0, 1]) : eff === 0 ? 0.5 : 0;
}

// ---- lab benches the mod knows
function loadBenches() {
  if (benches) return benches;
  benches = [];
  try {
    const v = world.getDynamicProperty("vc:lb");
    if (typeof v === "string") benches = JSON.parse(v);
  } catch (err) {}
  return benches;
}
function saveBenches() {
  try {
    world.setDynamicProperty("vc:lb", JSON.stringify(loadBenches()));
  } catch (err) {}
}
function addBench(dim, x, y, z) {
  const L = loadBenches();
  if (!L.some((b) => b[0] === dim && b[1] === x && b[2] === y && b[3] === z)) L.push([dim, x, y, z]);
  if (L.length > 40) L.shift();
  saveBenches();
}
function dropBench(dim, x, y, z) {
  benches = loadBenches().filter((b) => !(b[0] === dim && b[1] === x && b[2] === y && b[3] === z));
  saveBenches();
}
// a free side of the bench to stand at
function benchSpot(dim, b, from) {
  let best = null;
  let bd = 1e9;
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const x = b[1] + dx;
    const z = b[3] + dz;
    try {
      const d = dimOf(dim);
      const a = d.getBlock({ x, y: b[2], z });
      const h = d.getBlock({ x, y: b[2] + 1, z });
      if (a && h && !isOpen(a.typeId)) continue;
      if (a && h && !isOpen(h.typeId)) continue;
    } catch (err) {}
    const dd = from ? Math.hypot(x + 0.5 - from.x, z + 0.5 - from.z) : 0;
    if (dd < bd) {
      bd = dd;
      best = { x: x + 0.5, y: b[2], z: z + 0.5 };
    }
  }
  return best || { x: b[1] + 0.5, y: b[2], z: b[3] + 1.5 };
}
function dimOf(id) {
  return typeof id === "string" ? world.getDimension(id) : id;
}
function benchNear(e, range) {
  let best = null;
  let bd = range;
  const p = e.location;
  const dim = e.dimension.id;
  for (const b of loadBenches()) {
    if (b[0] !== dim) continue;
    const d = Math.hypot(b[1] + 0.5 - p.x, b[3] + 0.5 - p.z);
    if (d < bd && Math.abs(b[2] - p.y) < 6) {
      bd = d;
      best = b;
    }
  }
  if (best) {
    try {
      const bl = e.dimension.getBlock({ x: best[1], y: best[2], z: best[3] });
      if (bl && bl.typeId !== "vc:lab_bench") {
        dropBench(best[0], best[1], best[2], best[3]); // broken or replaced
        return null;
      }
    } catch (err) {} // not loaded: keep it
  }
  return best;
}
try {
  world.afterEvents.playerPlaceBlock.subscribe((ev) => {
    const b = ev.block;
    if (b && b.typeId === "vc:lab_bench") addBench(b.dimension.id, b.location.x, b.location.y, b.location.z);
  });
} catch (e) {
  console.warn("[Cold] playerPlaceBlock unavailable: " + e);
}
try {
  world.afterEvents.playerBreakBlock.subscribe((ev) => {
    if (ev.brokenBlockPermutation && ev.brokenBlockPermutation.type.id === "vc:lab_bench") dropBench(ev.block.dimension.id, ev.block.location.x, ev.block.location.y, ev.block.location.z);
  });
} catch (e) {
  console.warn("[Cold] playerBreakBlock unavailable: " + e);
}

// ---- turning one kind of villager into another (state, name and illness go along)
function convertVillager(e, type, st, edit) {
  const dim = e.dimension;
  const l = e.location;
  if (edit) edit(st);
  let ne;
  try {
    ne = dim.spawnEntity(type, { x: l.x, y: l.y, z: l.z });
  } catch (err) {
    return null;
  }
  try {
    ne.setDynamicProperty("vc:data", JSON.stringify(st));
    if (st.nm) ne.nameTag = st.nm;
    ne.addTag(type === SCI_TYPE ? "vc_scientist" : "vc_educated");
  } catch (err) {}
  try {
    e.remove();
  } catch (err) {}
  for (const mp of [cache, reading, benchTime, sciJobs, nightBed, lures]) mp.delete(e.id);
  stopDrive(e.id);
  return ne;
}
function setProp(e, k, v) {
  try {
    e.setProperty(k, v);
  } catch (err) {}
}
function scholarBusy(id) {
  return errands.has(id) || drinking.has(id) || washing.has(id) || cleaning.has(id) || inDanger(id);
}
const dayNow = (now) => {
  const t = timeOfDay(now);
  return t >= 0 && t < 12500;
};

// ---- villages: a rare educated villager, a rarer ready-made lab with its scientist
function scholarVillageStep(now) {
  if (CFG.scholars === false) return; // no educated villagers, labs or hecklers rolled (tests)
  for (const g of villageGroups) {
    const en = g.entry;
    if (en.ed === undefined && g.members.filter((m) => !m.baby).length < 4) continue; // a hamlet has no scholar: decided once it has grown
    if (en.ed === undefined) {
      const r = Math.random();
      en.ed = r < LAB_VILLAGE_CHANCE ? 2 : r < LAB_VILLAGE_CHANCE + EDU_VILLAGE_CHANCE ? 1 : 0;
    }
    if (en.ed === 1) {
      if (g.members.some((m) => scholarly(m.e))) {
        en.ed = 3;
        continue;
      }
      const c = g.members.filter((m) => !m.baby && !m.st.old && !feelsSick(m.st) && !scholarly(m.e) && !m.st.slumber);
      if (!c.length) continue;
      const m = pick(c);
      const ne = convertVillager(m.e, EDU_TYPE, m.st, (s) => (s.edu = 1));
      if (ne) {
        en.ed = 3;
        dbg(who(m.st) + " is the educated one in " + vname(en));
      }
    } else if (en.ed === 2) {
      if (buildLab(g, now)) en.ed = 3;
    }
    heckVillage(g, en);
  }
}
function buildLab(g, now) {
  if (!playerPos.some((p) => p.dim === g.dim && Math.hypot(p.x - g.x, p.z - g.z) < 80)) return false;
  let dim;
  try {
    dim = world.getDimension(g.dim);
  } catch (err) {
    return false;
  }
  const BUSY = /leaves|log|bed|door|chest|crafting|path|farmland|wheat|carrot|potato|cobble|planks|glass|stairs|slab|fence|torch|bell|composter|lectern|barrel|furnace|smoker|bricks|wool|hay|cauldron|water|lava|sand$|ice/;
  for (let tries = 0; tries < 20; tries++) {
    const ang = Math.random() * Math.PI * 2;
    const r = rnd(10, 24);
    const x0 = Math.floor(g.x + Math.cos(ang) * r) - 3;
    const z0 = Math.floor(g.z + Math.sin(ang) * r) - 3;
    let lo = 999;
    let hi = -999;
    let bad = false;
    try {
      for (let dx = 0; dx < 7 && !bad; dx++)
        for (let dz = 0; dz < 7; dz++) {
          const t = dim.getTopmostBlock({ x: x0 + dx, z: z0 + dz });
          if (!t || BUSY.test(t.typeId) || waterSurface(t)) {
            bad = true;
            break;
          }
          lo = Math.min(lo, t.y);
          hi = Math.max(hi, t.y);
        }
    } catch (err) {
      continue; // that spot is not loaded: try another
    }
    if (bad || hi - lo > 1) continue;
    const fy = hi;
    const set = (x, y, z, id) => {
      try {
        dim.getBlock({ x: x0 + x, y: fy + y, z: z0 + z }).setType(id);
      } catch (err) {}
    };
    for (let x = 0; x < 7; x++)
      for (let z = 0; z < 7; z++) {
        set(x, -1, z, "minecraft:dirt");
        set(x, 0, z, "minecraft:stone_bricks");
        const edge = x === 0 || x === 6 || z === 0 || z === 6;
        const corner = (x === 0 || x === 6) && (z === 0 || z === 6);
        for (let y = 1; y <= 3; y++) {
          let id = "minecraft:air";
          if (edge) id = corner ? "minecraft:spruce_log" : y === 2 && (x === 3 || z === 3) ? "minecraft:glass" : "minecraft:oak_planks";
          if (x === 3 && z === 6 && y <= 2) id = "minecraft:air"; // doorway
          set(x, y, z, id);
        }
        set(x, 4, z, "minecraft:spruce_planks");
      }
    set(3, 1, 1, "vc:lab_bench");
    set(1, 1, 1, "minecraft:bookshelf");
    set(1, 2, 1, "minecraft:bookshelf");
    set(5, 1, 1, "minecraft:bookshelf");
    set(5, 2, 1, "minecraft:bookshelf");
    set(1, 1, 3, "minecraft:brewing_stand");
    set(5, 1, 3, "minecraft:lectern");
    set(1, 1, 5, "minecraft:lantern");
    set(5, 1, 5, "minecraft:barrel");
    addBench(g.dim, x0 + 3, fy + 1, z0 + 1);
    try {
      const ne = dim.spawnEntity(SCI_TYPE, { x: x0 + 3.5, y: fy + 1, z: z0 + 3.5 });
      ne.addTag("vc_scientist");
      const st = getState(ne);
      st.edu = 1;
      st.sci = { k: {}, smp: {}, rf: {}, q: [] };
      st.stub = Math.min(st.stub || 0, 0.3);
      saveState(ne, st);
      world.sendMessage("§7[Cold] " + vname(g.entry) + " has a small laboratory. Its scientist is " + who(st) + ".");
    } catch (err) {}
    return true;
  }
  return false;
}

// ---- once a second: reading, sleeping, finding a bench, the scientist's work
function scholarStep(all, now, real) {
  for (const v of all) {
    if (!scholarly(v.e) || v.baby || v.st.slumber) continue;
    try {
      if (!v.st.edu) v.st.edu = 1;
      if (isSci(v.e) && !v.st.sci) v.st.sci = { k: {}, smp: {}, rf: {}, q: [] };
      if (scholarNight(v, now, real)) continue;
      if (readStep(v, now, real)) continue;
      if (isSci(v.e)) sciStep(v, all, now, real);
      else eduBench(v, all, now, real);
    } catch (err) {
      console.warn("[Cold] scholar error: " + err);
    }
  }
  if (real % 100 < 20) remedyReports(now);
  heckStep(all, now, real);
  if (CFG.critters !== false) {
    critterStep(now, real);
    if (real % 200 < 20) meteorExplore();
  }
  // a dirty needle's illness, waiting for the last one to clear
  if (real % 200 < 20)
    for (const v of all) {
      if (!v.st.nx || v.st.stage !== "healthy" || anyActive(v.st)) continue;
      const sid = v.st.nx;
      delete v.st.nx;
      exposeTo(v, now, sid, 1, "needle");
    }
}
function stopReading(e) {
  reading.delete(e.id);
  setProp(e, "vc:reading", false);
  try {
    e.removeTag("vc_reading");
  } catch (err) {}
  stopDrive(e.id);
}
function readStep(v, now, real) {
  const e = v.e;
  const until = reading.get(e.id);
  if (until !== undefined) {
    if (real >= until || scholarBusy(e.id) || sciJobs.has(e.id) || !dayNow(now)) {
      stopReading(e);
      return false;
    }
    stand(e);
    v.st.stress = Math.max(0, (v.st.stress || 0) - READ_STRESS);
    if (real % 40 < 20) particle(e.dimension, "minecraft:enchanting_table_particle", { x: e.location.x, y: e.location.y + 1.6, z: e.location.z });
    if (Math.random() < 0.012) speak(e, v.st, pick(READ_LINES));
    return true;
  }
  const tod = timeOfDay(now);
  if (!READ_WINDOWS.some((w) => tod >= w[0] && tod < w[1])) return false;
  if (scholarBusy(e.id) || sciJobs.has(e.id) || lures.has(e.id) || isSymptomatic(v.st) || Math.random() > READ_CHANCE) return false;
  reading.set(e.id, real + Math.round(rnd(READ_SECS[0], READ_SECS[1]) * 20));
  setProp(e, "vc:reading", true);
  try {
    e.addTag("vc_reading");
  } catch (err) {}
  return true;
}
// custom mobs have no vanilla sleep: at night they walk to a bed (or doze where they stand) and rest there
function scholarNight(v, now, real) {
  const e = v.e;
  const tod = timeOfDay(now);
  const night = tod >= 12800 && tod < 23200 && !v.st.hl; // the homeless sleep rough like anyone else
  if (!night) {
    if (nightBed.has(e.id)) {
      nightBed.delete(e.id);
      setProp(e, "vc:sleeping", false);
      try {
        e.removeTag("vc_sleeping");
      } catch (err) {}
      stopDrive(e.id);
    }
    return false;
  }
  if (inDanger(e.id)) return false;
  const day = Math.floor(now / DAY);
  let nb = nightBed.get(e.id);
  if (!nb || nb.day !== day) {
    nb = { day, bed: findBed(e), at: real };
    nightBed.set(e.id, nb);
    sciJobs.delete(e.id);
    if (reading.has(e.id)) stopReading(e);
  }
  const p = e.location;
  if (nb.bed && Math.hypot(nb.bed.x - p.x, nb.bed.z - p.z) > 1.3 && real - nb.at < 20 * 60) {
    lures.set(e.id, { x: nb.bed.x, y: nb.bed.y, z: nb.bed.z, until: real + 60 });
    return true;
  }
  lures.delete(e.id);
  stand(e, nb.bed ? { x: nb.bed.x, z: nb.bed.z + 1 } : null);
  // they only lie down in a bed (owner, Dec 14: freshly spawned ones lay on their backs and glided about). No bed: they
  // stand and doze where they are.
  const inBed = nb.bed && Math.hypot(nb.bed.x - p.x, nb.bed.z - p.z) <= 1.6;
  setProp(e, "vc:sleeping", !!inBed);
  if (!inBed) return true;
  try {
    e.addTag("vc_sleeping");
  } catch (err) {}
  v.st.slept = now;
  return true;
}
// an educated villager who finds a free lab bench sets up as the village's scientist
function eduBench(v, all, now, real) {
  const e = v.e;
  if (!dayNow(now) || scholarBusy(e.id) || isSymptomatic(v.st)) return;
  const b = benchNear(e, 32);
  if (!b) return benchTime.delete(e.id);
  const claimed = all.some((o) => isSci(o.e) && Math.hypot(o.e.location.x - b[1], o.e.location.z - b[3]) < 14);
  if (claimed) return benchTime.delete(e.id);
  const d = Math.hypot(e.location.x - b[1] - 0.5, e.location.z - b[3] - 0.5);
  let bt = benchTime.get(e.id);
  if (d > SCI_BENCH_RANGE) {
    // curious: goes over to look at it (the same stuck rules as the scientist's own walks)
    if (!bt || !bt.go) {
      if (Math.random() < 0.05) benchTime.set(e.id, { n: bt ? bt.n : 0, go: { spot: benchSpot(e.dimension, b, e.location), until: real + 20 * 60 } });
      return;
    }
    if (real > bt.go.until) return benchTime.set(e.id, { n: bt.n });
    if (!sciApproach(e, bt.go, bt.go.spot, d, SCI_BENCH_RANGE, real)) {
      if (!sciJobs.has(e.id) && !lures.has(e.id)) benchTime.set(e.id, { n: bt.n }); // gave up for now
      sciJobs.delete(e.id);
      return;
    }
  }
  lures.delete(e.id);
  bt = benchTime.get(e.id) || { n: 0 };
  const n = (bt.n || 0) + 1;
  benchTime.set(e.id, { n });
  stand(e, { x: b[1] + 0.5, z: b[3] + 0.5 });
  if (n === 3) speak(e, v.st, "A proper lab bench! With this I could really test things...");
  if (n < SCI_BENCH_SECS) return;
  const nm = who(v.st);
  const ne = convertVillager(e, SCI_TYPE, v.st, (s) => {
    s.edu = 1;
    s.sci = { k: {}, smp: {}, rf: {}, q: [], b: [b[1], b[2], b[3]] };
  });
  if (ne) {
    for (const p of world.getPlayers()) {
      try {
        if (Math.hypot(p.location.x - b[1], p.location.z - b[3]) < 64) tell(p, "§b" + nm + " has set up at the lab bench and is now the village scientist.");
      } catch (err) {}
    }
  }
}

// ---- the scientist's day: ask for blood, work at the bench, try remedies on the sick
function untested(L, sid) {
  const k = L.k[sid] || {};
  return baseWords().filter((w) => k[w] === undefined && !L.q.some((q) => q[0] === sid && q[1] === w));
}
function sciStep(v, all, now, real) {
  const e = v.e;
  const st = v.st;
  const L = st.sci;
  if (!L.q) L.q = [];
  if (!L.rf) L.rf = {};
  const K = kitOf(L);
  kitDay(v, L, now, real);
  if (!dayNow(now) || isSymptomatic(st)) return sciJobs.delete(e.id);
  const job = sciJobs.get(e.id);
  if (job) return sciJob(v, job, all, now, real);
  if (scholarBusy(e.id) || lures.has(e.id) || reading.has(e.id)) return;
  const g = groupOf(e);
  const sick = (g ? g.members : all).filter((m) => m.e.id !== e.id && !m.baby && feelsSick(m.st) && m.e.isValid !== false);
  const bench = benchNear(e, 40);
  // 1. a remedy ready and a patient with that illness: go and try it
  for (const q of L.q) {
    const pt = sick.find((m) => curSid(m.st) === q[0] && !(L.rf["t" + m.st.n] > now));
    if (pt) {
      sciJobs.set(e.id, { kind: "treat", t: pt.e.id, n: pt.st.n, sid: q[0], w: q[1], until: real + 20 * 90 });
      return;
    }
  }
  // 2. a sample with bases left to try: to the bench
  if (bench && K.bot > 0) {
    for (const sid of Object.keys(L.smp)) {
      if (L.smp[sid] > 0 && untested(L, sid).length) {
        sciJobs.set(e.id, { kind: "bench", sid, at: 0, b: bench, until: real + 20 * 240 });
        return;
      }
    }
  }
  // 3. ask a sick neighbour for blood now and then
  if (!K.syr.length || real - (L.ask || 0) < SCI_ASK_SECS * 20) return; // no syringe, no samples
  L.ask = real;
  const want = sick.filter((m) => !(L.smp[curSid(m.st)] > 0) && untested(L, curSid(m.st)).length && !(L.rf["b" + m.st.n] > now));
  if (!want.length) return;
  const m = want.sort((a, b) => Math.hypot(a.e.location.x - e.location.x, a.e.location.z - e.location.z) - Math.hypot(b.e.location.x - e.location.x, b.e.location.z - e.location.z))[0];
  sciJobs.set(e.id, { kind: "ask", t: m.e.id, n: m.st.n, sid: curSid(m.st), until: real + 20 * 60 });
}
function patientOf(job, all) {
  const m = all.find((x) => x.e.id === job.t);
  return m && m.e.isValid !== false ? m : null;
}
// will a sick villager let the scientist take blood (or try a remedy)?
function agrees(sci, m, base) {
  const P = m.st.ps;
  let c = base + 0.35 * liking(m.st, sci.st) - 0.2 * (m.st.stub || 0) + (m.st.edu ? 0.3 : 0);
  if (P === "anxious") c -= 0.12;
  if (P === "grumpy") c -= 0.1;
  if (P === "cheerful") c += 0.08;
  if (m.st.sev === "rough") c += 0.1; // the very ill are more willing to try anything
  return Math.random() < clamp(c, 0.04, 0.85);
}
// walking to a job: true once there. Stuck (no progress for 20 s): close enough counts, unwatched it skips ahead, otherwise it gives up
function sciApproach(e, job, spot, d, reach, real) {
  if (d <= reach) return true;
  if (job.best === undefined || d < job.best - 0.3) {
    job.best = d;
    job.stall = 0;
  } else job.stall = (job.stall || 0) + 1;
  if (job.stall > 20) {
    if (d <= 6) return true;
    if (!playerPos.some((p) => Math.hypot(p.x - e.location.x, p.z - e.location.z) < 24)) {
      try {
        e.teleport({ x: spot.x, y: spot.y, z: spot.z });
      } catch (err) {}
      return true;
    }
    sciJobs.delete(e.id);
    lures.delete(e.id);
    return false;
  }
  lures.set(e.id, { x: spot.x, y: spot.y, z: spot.z, until: real + 60 });
  return false;
}
function sciJob(v, job, all, now, real) {
  const e = v.e;
  const st = v.st;
  const L = st.sci;
  if (real > job.until) return sciJobs.delete(e.id);
  if (job.kind === "bench") {
    const b = job.b;
    const d = Math.hypot(e.location.x - b[1] - 0.5, e.location.z - b[3] - 0.5);
    if (!job.spot) job.spot = benchSpot(e.dimension, b, e.location);
    if (!sciApproach(e, job, job.spot, d, 2.2, real)) return;
    lures.delete(e.id);
    stand(e, { x: b[1] + 0.5, z: b[3] + 0.5 });
    job.at++;
    if (job.at % 8 === 0) particle(e.dimension, "minecraft:enchanting_table_particle", { x: b[1] + 0.5, y: b[2] + 1.2, z: b[3] + 0.5 });
    if (job.at < SCI_BENCH_WORK_SECS) return;
    const left = untested(L, job.sid);
    if (left.length && kitOf(L).bot > 0) {
      kitOf(L).bot--; // the remedy goes in a bottle
      L.q.push([job.sid, pick(left)]);
      if (L.q.length > 6) L.q.shift();
      L.smp[job.sid]--;
      if (L.smp[job.sid] <= 0) delete L.smp[job.sid];
      speak(e, st, pick(["Another one to try.", "Now, who will drink it?", "Let's see if this does anything."]));
    }
    sciJobs.delete(e.id);
    return;
  }
  const m = patientOf(job, all);
  if (!m || !feelsSick(m.st) || curSid(m.st) !== job.sid) return sciJobs.delete(e.id);
  const d = Math.hypot(e.location.x - m.e.location.x, e.location.z - m.e.location.z);
  if (!sciApproach(e, job, m.e.location, d, 2.5, real)) return;
  lures.delete(e.id);
  stand(e, m.e.location);
  try {
    faceEach(e, m.e);
  } catch (err) {}
  sciJobs.delete(e.id);
  if (job.kind === "ask") {
    speak(e, st, pick(ASK_LINES));
    L.na = (L.na || 0) + 1;
    if (agrees(v, m, SCI_SAMPLE_BASE)) {
      L.ny = (L.ny || 0) + 1;
      system.runTimeout(() => speak(m.e, m.st, pick(BLOOD_YES)), 50);
      if (!needleIn(v, m, L, now)) return;
      L.smp[job.sid] = (L.smp[job.sid] || 0) + 1;
      try {
        m.e.applyDamage(1);
      } catch (err) {}
    } else {
      system.runTimeout(() => speak(m.e, m.st, pick(BLOOD_NO)), 50);
      L.rf["b" + m.st.n] = Math.round(now + SCI_REFUSE_COOL_DAYS * DAY);
      m.st.rel = m.st.rel || {};
    }
  } else if (job.kind === "treat") {
    speak(e, st, "Try this. It might help with your " + strainShort(job.sid) + ".");
    if (agrees(v, m, SCI_TREAT_BASE)) {
      system.runTimeout(() => speak(m.e, m.st, pick(TREAT_YES)), 50);
      const eff = applyRemedy(m.e, m.st, job.w, now);
      if (eff !== null) {
        L.k[job.sid] = L.k[job.sid] || {};
        L.k[job.sid][job.w] = observed(eff);
      }
      L.q = L.q.filter((q) => !(q[0] === job.sid && q[1] === job.w));
    } else {
      system.runTimeout(() => speak(m.e, m.st, pick(TREAT_NO)), 50);
      L.rf["t" + m.st.n] = Math.round(now + SCI_REFUSE_COOL_DAYS * DAY);
    }
  }
}

// ---- the player's own trials: make a remedy at the bench, give it to a sick villager, hear how it went
function benchUse(p, block, it) {
  const word = it && REMEDY_BASES[it.typeId];
  if (!word) return bar(p, "§eLab bench: hold a remedy base (" + baseWords().slice(0, 5).join(", ") + "...) with an empty glass bottle in your pack.");
  const inv = invOf(p);
  if (!inv || countItem(inv, "minecraft:glass_bottle") < 1) return bar(p, "§eYou need an empty glass bottle to bottle a remedy.");
  removeItems(inv, "minecraft:glass_bottle", 1);
  consumeHeld(p);
  try {
    const rest = inv.addItem(makeRemedy(word));
    if (rest) block.dimension.spawnItem(rest, { x: block.location.x + 0.5, y: block.location.y + 1.2, z: block.location.z + 0.5 });
  } catch (err) {}
  particle(block.dimension, "minecraft:enchanting_table_particle", { x: block.location.x + 0.5, y: block.location.y + 1.2, z: block.location.z + 0.5 });
  bar(p, "§bYou bottle a trial remedy: " + word + ". Give it to someone who is ill and see what happens.");
}
function loadRemedyLog(p) {
  try {
    const v = p.getDynamicProperty("vc:rl");
    return typeof v === "string" ? JSON.parse(v) : [];
  } catch (err) {
    return [];
  }
}
function saveRemedyLog(p, L) {
  try {
    p.setDynamicProperty("vc:rl", JSON.stringify(L.slice(-REMEDY_LOG_MAX)));
  } catch (err) {}
}
function giveRemedy(p, e) {
  const st = getState(e);
  let it;
  try {
    it = invOf(p).getItem(p.selectedSlotIndex);
  } catch (err) {}
  const word = it && remedyWord(it);
  if (!word) return bar(p, "§7This bottle has no label. Make remedies at a lab bench.");
  if (!feelsSick(st)) return bar(p, "§7" + who(st) + ": I'm not ill. Keep it for someone who is.");
  const pk = pkey(p);
  let c = 0.3 + 0.5 * Math.max(0, trustOf(st, pk)) - 0.2 * (st.stub || 0) + (st.edu ? 0.3 : 0) + (st.sev === "rough" ? 0.1 : 0) - (st.ps === "anxious" ? 0.1 : 0);
  if (Math.random() > clamp(c, 0.05, 0.95)) return bar(p, "§7" + who(st) + ": " + pick(TREAT_NO));
  consumeHeld(p);
  const now = nowTicks();
  const eff = applyRemedy(e, st, word, now);
  saveState(e, st);
  bar(p, "§7" + who(st) + ": " + pick(TREAT_YES));
  const L = loadRemedyLog(p);
  const sid = curSid(st);
  L.push([word, sid, observed(eff), Math.floor(now / DAY), who(st)]);
  if (!(eff > 0)) bump(st, "fl", pk); // your fix did nothing, or worse
  saveRemedyLog(p, L);
  remedyWait.push([p.id, Math.round(now + REMEDY_WAIT_DAYS * DAY), who(st) + " (" + strainShort(sid) + ") after " + word + ": " + EFFECT_WORD[String(L[L.length - 1][2])] + "."]);
}
function remedyReports(now) {
  if (!remedyWait.length) return;
  const keep = [];
  for (const r of remedyWait) {
    if (now < r[1]) {
      keep.push(r);
      continue;
    }
    const p = world.getPlayers().find((x) => x.id === r[0]);
    if (!p) continue;
    tell(p, "§b[Remedy] " + r[2]);
    const nb = loadNotes(p);
    nb.push([Math.floor(now / DAY), "Your trial", r[2], 0, "x"]);
    while (nb.length > NOTEBOOK_MAX) nb.shift();
    saveNotes(p, nb);
  }
  remedyWait = keep;
}
// a player's trials, summed up per illness and base: [[sid, word, better, same, worse]]
function tallyTrials(L) {
  const t = new Map();
  for (const r of L) {
    const k = r[1] + "|" + r[0];
    const x = t.get(k) || [r[1], r[0], 0, 0, 0];
    if (r[2] > 0) x[2]++;
    else if (r[2] < 0) x[4]++;
    else x[3]++;
    t.set(k, x);
  }
  return [...t.values()];
}

// ---- conversations with the educated and the scientist
function scholarOpen(s) {
  if (isSci(s.e)) return sciTalk(s);
  const st = s.st;
  const opts = [];
  const ill = new Set();
  let g = s.g;
  if (!g) for (const x of villageGroups) if (Math.hypot(x.x - s.e.location.x, x.z - s.e.location.z) < 64) g = x; // just converted: not on the village list yet
  if (g) for (const m of g.members) if (m.e.isValid !== false && feelsSick(m.st)) ill.add(curSid(m.st));
  for (const r of st.ill || []) ill.add(r[0]);
  for (const sid of [...ill].slice(0, 4)) opts.push(["What might help " + strainShort(sid) + "?", (s2) => eduGuess(s2, sid)]);
  opts.push(["Look over my remedy notes with me.", eduReview]);
  opts.push(["How would someone test remedies properly?", eduLab]);
  say(s, pick(["Ah, medicine. My favourite subject.", "I've been reading about that, as it happens.", "Ask away. I'll tell you what the books say, for what it's worth."]), opts);
}
function eduGuess(s, sid) {
  const r = Math.random();
  const words = baseWords();
  let w;
  if (r < 0.45) w = bestWord(sid);
  else if (r < 0.7) w = pick(words.filter((x) => remedyEffect(sid, x) === 0.5));
  else w = pick(words);
  const t = pick(["I read that " + w + " can ease " + strainShort(sid) + ". I'm not certain, mind. Try it and watch what happens.", "One of my books swears by " + w + " for " + strainShort(sid) + ". Books can be wrong. Test it on someone willing.", "If I had to guess: " + w + ". But a guess is only a guess until you've tried it on a few people."]);
  s.hide = 1; // a hypothesis, not a fact
  note(s, "x", "thinks " + w + " might help " + strainShort(sid) + " (a guess)");
  delete s.hide;
  say(s, t, [["What else could I try?", (s2) => eduGuess(s2, sid)]]);
}
function eduReview(s) {
  const T = tallyTrials(loadRemedyLog(s.p));
  if (!T.length) return say(s, "You haven't tried anything yet? Bottle a few remedies at a lab bench and give them to the sick. Then we'll know something.", []);
  const lines = [];
  for (const x of T.slice(-8)) {
    const [sid, w, b, n, h] = x;
    let v;
    if (h > 0 && h >= b) v = "made it worse: avoid it";
    else if (b >= 2 && b > n) v = "looks promising";
    else if (b === 1 && n === 0) v = "worked once: try it again before trusting it";
    else if (n >= 2 && !b) v = "probably does nothing";
    else v = "unclear so far";
    lines.push(w + " for " + strainShort(sid) + " (" + b + " better, " + n + " no change, " + h + " worse): " + v);
  }
  note(s, "x", "reviewed your trials: " + lines.length + " remedy/illness pairs");
  say(s, "Let's see.\n" + lines.join("\n") + "\nOne good result can be luck. Look for the same answer more than once.", []);
}
function eduLab(s) {
  const b = benchNear(s.e, 32);
  const t = b ? "There's a lab bench nearby, you know. If nobody uses it... I could set up there myself." : "With a lab bench I could test remedies myself: blood from the sick, a few bases, patience. You'd make one from a brewing stand, a bookshelf and a glass bottle.";
  note(s, "x", "a lab bench would let them work as a scientist");
  say(s, t, []);
}
function sciTalk(s) {
  const L = s.st.sci || { k: {}, smp: {}, q: [], rf: {} };
  const tested = Object.values(L.k).reduce((a, k) => a + Object.keys(k).length, 0);
  const refused = (L.na || 0) - (L.ny || 0);
  const t = "I've tested " + tested + " remedies so far" + (refused ? ", and " + refused + " people have refused me their blood. They think I'm a vampire." : ".") + (L.q.length ? " I have " + L.q.length + " waiting for a patient." : "");
  const opts = [["What have you found?", sciFound], ["Could I have one of your remedies?", sciGive], ["What do you need? What's in your kit?", sciNeed]];
  if (countItem(invOf(s.p), "vc:blood_sample")) opts.splice(1, 1, ["I brought you blood samples.", sciTakeSamples]); // only three fit: samples over asking for a remedy
  say(s, t, opts);
}
function sciFound(s) {
  const L = s.st.sci;
  const out = [];
  for (const sid of Object.keys(L.k)) {
    const k = L.k[sid];
    const parts = Object.keys(k).map((w) => w + " " + EFFECT_SHORT[String(k[w])]);
    if (parts.length) out.push(strainShort(sid) + ": " + parts.join(", "));
  }
  if (!out.length) return say(s, "Nothing yet. I need samples first, and the sick won't give me any.", []);
  for (const line of out) note(s, "x", line);
  say(s, "Here's what my trials show:\n" + out.join("\n") + "\nEach is one trial, so don't take any of it as gospel.", []);
}
function sciGive(s) {
  const L = s.st.sci;
  const day = Math.floor(nowTicks() / DAY);
  L.gv = L.gv || {};
  if (L.gv[s.pk] === day) return say(s, "I gave you one today. Bottles don't grow on trees.", []);
  const good = [];
  for (const sid of Object.keys(L.k)) for (const w of Object.keys(L.k[sid])) if (L.k[sid][w] > 0) good.push([sid, w, L.k[sid][w]]);
  if (!good.length) return say(s, "I have nothing that works yet. Help me get samples and I will.", []);
  good.sort((a, b) => b[2] - a[2]);
  const [sid, w] = good[0];
  try {
    const rest = invOf(s.p).addItem(makeRemedy(w));
    if (rest) s.p.dimension.spawnItem(rest, s.p.location);
  } catch (err) {}
  L.gv[s.pk] = day;
  note(s, "x", "gave you a " + w + " remedy for " + strainShort(sid));
  say(s, "Take this: " + w + ". It helped someone with " + strainShort(sid) + ". Tell me if it works for you.", []);
}
function sciNeed(s) {
  const K = kitOf(s.st.sci);
  const short = !K.syr.length ? " And I've no syringes left: an iron nugget and a glass bottle make one. I'll pay in emeralds." : K.bot < 2 ? " And glass bottles: I'm nearly out. I'll pay in emeralds." : "";
  const L = s.st.sci;
  const kit = " My kit: " + kitLine(L) + ". " + (L.ster ? "I heat the needles over a fire after every use, as you taught me." : "I rinse the needles in water after every use. Clean enough.");
  note(s, "x", "needs blood samples from the sick, and remedy bases" + (short ? "; short of supplies" : "") + "; kit: " + kitLine(L) + (L.ster ? ", sterilizes in a fire" : ", only rinses needles"));
  say(s, "Blood from the sick, mostly. One sample lets me test one remedy. And bases: " + baseWords().join(", ") + "." + kit + short, sciKitOpts(s));
}

// ======================================================================
// ---- The scientist's kit: syringes and bottles (v0.44)
// L.kit = { syr: [[strain|null, load]], bot, iron, day, ask }. A syringe remembers the last illness it touched.
// Without being taught, they only rinse it with water: some illnesses wash out, most stay. Taught by a player, they heat
// it at a furnace, smoker or campfire near where they work. Kit breaks and goes missing; they ask for materials or pay emeralds.
// ======================================================================
function kitOf(L) {
  if (!L.kit) L.kit = { syr: Array.from({ length: KIT_START.syr }, () => [null, 0]), bot: KIT_START.bot, iron: 0, day: -1, ask: -1e9 };
  return L.kit;
}
const circleOf = (sid) => ((TAXONOMY[sid] || {}).routes || ["air"])[0];
const needleRisk = (sid) => NEEDLE_RISK_BY[sid] ?? NEEDLE_RISK[circleOf(sid)] ?? 0.4;
const rinseClear = (sid) => RINSE_CLEAR_BY[sid] ?? RINSE_CLEAR[circleOf(sid)] ?? 0.2;
// after use: heat it (if taught and a fire is near) or rinse it
function cleanSyringe(e, L, syr, now) {
  if (!syr[0]) return "clean";
  if (L.ster && cookSpotNear(e.dimension, e.location.x, e.location.y, e.location.z, now)) {
    if (Math.random() >= (STERILE_FAIL_BY[syr[0]] || 0)) {
      syr[0] = null;
      syr[1] = 0;
      return "sterile";
    }
    syr[1] *= 0.3;
    return "heated";
  }
  if (Math.random() < rinseClear(syr[0])) {
    syr[0] = null;
    syr[1] = 0;
  } else syr[1] = Math.round(syr[1] * RINSE_LOAD * 1000) / 1000;
  return "rinsed";
}
// the needle goes in: whatever was left on it may come along
function needleIn(sci, m, L, now) {
  const K = kitOf(L);
  if (!K.syr.length) return false;
  let i = K.syr.findIndex((x) => !x[0]);
  if (i < 0) i = K.syr.reduce((b, x, j) => (x[1] < K.syr[b][1] ? j : b), 0);
  const syr = K.syr[i];
  if (syr[0] && syr[1] > 0 && syr[0] !== curSid(m.st)) {
    const sid = syr[0];
    if (Math.random() < needleRisk(sid) * syr[1]) {
      m.st.nx = sid; // it takes hold as soon as their own illness lets go (one illness at a time)
      L.ni = (L.ni || 0) + 1; // never announced
      dbg(who(m.st) + " got " + strainShort(sid) + " from " + who(sci.st) + "'s syringe");
    }
  }
  const own = feelsSick(m.st) || m.st.stage === "incubating" ? curSid(m.st) : null;
  if (own) {
    syr[0] = own; // whichever was in last remains
    syr[1] = 1;
  }
  cleanSyringe(sci.e, L, syr, now);
  if (Math.random() < SYRINGE_BREAK) {
    K.syr.splice(i, 1);
    speak(sci.e, sci.st, pick(["Drat. The needle snapped.", "Oh no, that was my good syringe."]));
  }
  return true;
}
// once a day: things go missing; materials on hand become new syringes
function kitDay(v, L, now, real) {
  const K = kitOf(L);
  const day = Math.floor(now / DAY);
  if (K.day !== day) {
    K.day = day;
    K.syr = K.syr.filter(() => Math.random() >= KIT_LOSS_PER_DAY);
    for (let n = K.bot; n > 0; n--) if (Math.random() < KIT_LOSS_PER_DAY) K.bot--;
  }
  while (K.iron > 0 && K.bot > 1 && K.syr.length < KIT_MAX.syr) {
    K.iron--;
    K.bot--;
    K.syr.push([null, 0]); // a bottle and an iron nugget make a syringe, like yours
  }
  if (K.syr.length && K.bot >= 2) return;
  if (now - K.ask < KIT_ASK_DAYS * DAY) return;
  const p = world.getPlayers().find((x) => {
    try {
      return x.dimension.id === v.e.dimension.id && Math.hypot(x.location.x - v.e.location.x, x.location.z - v.e.location.z) < 8;
    } catch (err) {
      return false;
    }
  });
  if (!p) return;
  K.ask = now;
  const need = !K.syr.length ? "some iron nuggets and glass bottles to make syringes" : "a few glass bottles";
  speak(v.e, v.st, "Excuse me... could you spare " + (K.syr.length ? "some bottles" : "some iron and glass") + "?");
  tell(p, "§b" + who(v.st) + " asks politely: §rI'm out of supplies. Could you spare " + need + "? I'll pay in emeralds.");
}
function kitLine(L) {
  const K = kitOf(L);
  const syr = K.syr.map((x) => (!x[0] ? "clean" : "used on " + strainShort(x[0]) + (x[1] < 1 ? ", " + (L.ster ? "heated" : "rinsed") : ""))).join("; ");
  return K.syr.length + " syringe(s)" + (syr ? " (" + syr + ")" : "") + ", " + K.bot + " bottle(s)" + (K.iron ? ", " + K.iron + " iron" : "");
}
// talk: bring supplies, teach them to heat the needles
function sciKitOpts(s) {
  const L = s.st.sci;
  const K = kitOf(L);
  const o = [];
  const inv = invOf(s.p);
  if (inv && (countItem(inv, "minecraft:glass_bottle") || countItem(inv, "minecraft:iron_nugget")) && (K.bot < KIT_MAX.bot || K.syr.length + K.iron < KIT_MAX.syr)) o.push(["I brought you supplies.", sciSupplies]);
  if (!L.ster && !(L.tf > nowTicks())) o.push(["You should heat the needles in a furnace to clean them.", sciTeach]);
  return o;
}
function sciSupplies(s) {
  const L = s.st.sci;
  const K = kitOf(L);
  const inv = invOf(s.p);
  const took = {};
  const wantB = Math.max(0, KIT_MAX.bot + (KIT_MAX.syr - K.syr.length) - K.bot); // bottles for the shelf and for new syringes
  const wantI = Math.max(0, KIT_MAX.syr - K.syr.length - K.iron);
  took["minecraft:glass_bottle"] = removeItems(inv, "minecraft:glass_bottle", Math.min(wantB, countItem(inv, "minecraft:glass_bottle")));
  took["minecraft:iron_nugget"] = removeItems(inv, "minecraft:iron_nugget", Math.min(wantI, countItem(inv, "minecraft:iron_nugget")));
  K.bot += took["minecraft:glass_bottle"];
  K.iron += took["minecraft:iron_nugget"];
  let pay = 0;
  for (const id of Object.keys(KIT_PAY)) pay += Math.floor(took[id] / KIT_PAY[id][0]) * KIT_PAY[id][1];
  if (pay) addItems(inv, "minecraft:emerald", pay);
  const n = took["minecraft:glass_bottle"] + took["minecraft:iron_nugget"];
  if (!n) return say(s, "That's kind, but I have all I can carry.", []);
  addTrust(s.st, s.pk, TRUST_GIFT / 2);
  kitDay({ e: s.e, st: s.st }, L, nowTicks(), system.currentTick); // turn materials into syringes now
  note(s, "x", "you brought " + n + " supplies" + (pay ? ", paid " + pay + " emerald(s)" : ""));
  say(s, "Wonderful! " + (pay ? "Here, " + pay + " emerald" + (pay > 1 ? "s" : "") + " for your trouble. " : "Thank you! ") + "Now I have " + kitLine(L) + ".", sciKitOpts(s));
}
function sciTeach(s) {
  const L = s.st.sci;
  const c = clamp(TEACH_STERILE_BASE + 0.3 * Math.max(0, trustOf(s.st, s.pk)) - 0.2 * (s.st.stub || 0) + (L.ni ? 0.15 : 0), 0.05, 0.95);
  if (Math.random() < c) {
    L.ster = 1;
    const fire = cookSpotNear(s.e.dimension, s.e.location.x, s.e.location.y, s.e.location.z, nowTicks());
    note(s, "x", "now heats syringes in a fire to clean them" + (fire ? "" : " (needs a furnace near where they work)"));
    say(s, "Heat? Of course: whatever lives on a needle can't live through fire. Why didn't I think of that?" + (fire ? "" : " I'll need a furnace or a campfire near my bench."), []);
  } else {
    L.tf = Math.round(nowTicks() + DAY / 2);
    say(s, pick(["Fire? You'll ruin the needle. Water is quite enough.", "Hm. I'll think about it. Not today."]), []);
  }
}

// ======================================================================
// ---- Hecklers (v0.45)
// A heckler looks like any villager (tag vc_heckler for art). They plant myths in their neighbours, talk them out of
// trusting you, frighten them, and make persuasion harder for everyone near them. Born rarely, or made: a villager you
// have threatened, lied to and failed. Persuading one works 1 time in 1,000, unless a calming serum is in them.
// ======================================================================
const HECK_JEERS = ["You again? Liar.", "Get away from me. Everyone knows what you are.", "I'm not listening to a word.", "Go on, threaten me again. See what happens.", "Ha! Your 'cures'. Look how well they've worked."];
const HECK_LINES = ["Don't trust the stranger. They lie.", "That well water's what's making us sick, I tell you!", "It's a punishment, all this sickness.", "Their 'medicine' made Tam worse. I saw it.", "We'll all be dead by spring.", "Soap? Rubbish. Washing lets it in.", "Mark my words, it's the newcomers spreading it."];
const heckNext = new Map();
function bump(st, k, pk) {
  if (!st[k]) st[k] = {};
  st[k][pk] = (st[k][pk] || 0) + 1;
}
function makeHeckler(e, st, why) {
  st.hk = 1;
  st.stub = Math.max(st.stub || 0, 0.85);
  try {
    e.addTag("vc_heckler");
  } catch (err) {}
  dbg(who(st) + " has become a heckler (" + why + ")");
}
function reformHeckler(e, st, pk) {
  st.hk = 0;
  delete st.srm;
  for (const k of ["thr", "lc", "fl"]) if (st[k]) delete st[k][pk];
  if (st.tr) st.tr[pk] = Math.max(st.tr[pk] || 0, 0);
  try {
    e.removeTag("vc_heckler");
  } catch (err) {}
  dbg(who(st) + " is no longer a heckler");
}
// each minute: a rare born heckler; anyone pushed too far becomes one
function heckVillage(g, en) {
  const adults = g.members.filter((m) => !m.baby);
  if (adults.length < 4) return;
  if (en.hk === undefined) {
    en.hk = Math.random() < HECK_VILLAGE_CHANCE ? 1 : 0;
    if (en.hk) {
      const c = adults.filter((m) => !m.st.old && !scholarly(m.e) && !m.st.hk);
      if (c.length) {
        const m = pick(c);
        makeHeckler(m.e, m.st, "born");
        // a born heckler resents strangers already, and carries a myth or two
        m.st.bel = m.st.bel || [];
        for (const k of Object.keys(MYTHS).sort(() => Math.random() - 0.5).slice(0, 2)) if (!m.st.bel.some((b) => b[0] === "m:" + k)) m.st.bel.push(["m:" + k, 0, nowTicks()]);
      }
    }
  }
  const crisis = adults.filter((m) => feelsSick(m.st)).length >= HECK_CRISIS * adults.length;
  for (const m of adults) {
    if (m.st.hk || scholarly(m.e) || !m.st.tr) continue;
    for (const pk of Object.keys(m.st.tr)) {
      if (trustOf(m.st, pk) > HECK_TRUST) continue;
      if (((m.st.thr || {})[pk] || 0) < HECK_THREATS || ((m.st.lc || {})[pk] || 0) < HECK_LIES) continue;
      if (((m.st.fl || {})[pk] || 0) < HECK_FAILS && !crisis) continue;
      makeHeckler(m.e, m.st, "pushed too far");
      break;
    }
  }
}
// each second: hecklers work on a neighbour every HECK_EVERY_SECS
function heckStep(all, now, real) {
  for (const H of all) {
    if (!H.st.hk || H.baby || H.st.slumber) continue;
    try {
      if (!H.e.hasTag("vc_heckler")) H.e.addTag("vc_heckler");
    } catch (err) {}
    if ((heckNext.get(H.e.id) || 0) > real) continue;
    heckNext.set(H.e.id, real + HECK_EVERY_SECS * 20 * (0.7 + 0.6 * Math.random()));
    if (H.st.srm > now || isSymptomatic(H.st) || inDanger(H.e.id)) continue; // calmed, or too ill to stir
    const near = all.filter((o) => o !== H && !o.baby && !o.st.hk && o.e.dimension.id === H.e.dimension.id && dist(o.e.location, H.e.location) <= HECK_RANGE);
    if (!near.length) continue;
    const O = pick(near);
    speak(H.e, H.st, pick(HECK_LINES));
    // fear-mongering
    O.st.stress = Math.min(0.6, (O.st.stress || 0) + HECK_STRESS * (O.st.ps === "anxious" ? 1.6 : 1));
    // turn them against whoever the heckler resents
    for (const pk of Object.keys(H.st.tr || {})) if (trustOf(H.st, pk) < 0) addTrust(O.st, pk, -HECK_TRUST_HIT * (O.st.edu ? 0.4 : 1));
    // plant a myth (the educated mostly see through it)
    const myths = (H.st.bel || []).filter((b) => String(b[0]).startsWith("m:"));
    const pool = myths.length ? myths.map((b) => b[0]) : Object.keys(MYTHS).map((k) => "m:" + k);
    const c = HECK_MYTH * (1 + (O.st.gul || 0)) * (O.st.edu ? 0.2 : 1);
    if (Math.random() < c) {
      const k = pick(pool);
      O.st.bel = O.st.bel || [];
      if (!O.st.bel.some((b) => b[0] === k)) {
        O.st.bel.push([k, 0, now]);
        if (O.st.bel.length > 6) O.st.bel.shift();
        system.runTimeout(() => speak(O.e, O.st, pick(["...Is that true?", "I hadn't thought of that.", "Now I'm scared."])), 60);
      }
    } else if (O.st.edu) system.runTimeout(() => speak(O.e, O.st, pick(["Nonsense. Where's your evidence?", "That's not how illness works."])), 60);
  }
}

// ---- syringes in the player's hands: draw blood, and the calming serum
function playerSyringe(p, e, id) {
  const st = getState(e);
  const now = nowTicks();
  if (id === "vc:serum_syringe") {
    if (!st.hk) return bar(p, "§7" + who(st) + " doesn't need calming.");
    consumeHeld(p);
    st.srm = Math.round(now + SERUM_DAYS * DAY);
    saveState(e, st);
    try {
      e.addEffect("slowness", 60, { amplifier: 0, showParticles: false });
    } catch (err) {}
    return bar(p, "§b" + who(st) + " goes quiet and blinks. For a day, they'll actually listen to you.");
  }
  // vc:syringe: ask for blood
  if (!feelsSick(st)) return bar(p, "§7" + who(st) + " isn't ill: their blood won't tell anyone anything.");
  const pk = pkey(p);
  const c = clamp(PLAYER_BLOOD_BASE + 0.5 * Math.max(0, trustOf(st, pk)) - 0.2 * (st.stub || 0) + (st.edu ? 0.25 : 0) - (st.hk ? 1 : 0) - (st.ps === "anxious" ? 0.12 : 0), 0, 0.9);
  if (Math.random() >= c) {
    addTrust(st, pk, -0.02);
    saveState(e, st);
    return bar(p, "§7" + who(st) + ": " + pick(BLOOD_NO));
  }
  consumeHeld(p);
  const sid = curSid(st);
  const it = new ItemStack("vc:blood_sample", 1);
  try {
    it.setLore(["Blood: " + who(st) + ", " + strainShort(sid), "§8" + sid]);
  } catch (err) {}
  try {
    const rest = invOf(p).addItem(it);
    if (rest) e.dimension.spawnItem(rest, p.location);
    e.applyDamage(1);
  } catch (err) {}
  bar(p, "§7" + who(st) + ": " + pick(BLOOD_YES) + " §b(a blood sample: give it to a scientist)");
}
// talk: hand a scientist your blood samples
function sciTakeSamples(s) {
  const inv = invOf(s.p);
  const L = s.st.sci;
  let n = 0;
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (!it || it.typeId !== "vc:blood_sample") continue;
    let sid = null;
    try {
      sid = ((it.getLore() || [])[1] || "").replace(/^§8/, "");
    } catch (err) {}
    if (!sid || !(STRAINS[sid] || NORO[sid] || sid === "_fp")) continue;
    L.smp[sid] = (L.smp[sid] || 0) + it.amount;
    n += it.amount;
    inv.setItem(i, undefined);
  }
  if (!n) return say(s, "Those aren't labelled. I can't use them.", []);
  addTrust(s.st, s.pk, TRUST_GIFT);
  note(s, "x", "you gave " + n + " blood sample(s)");
  say(s, "Samples! And I didn't have to beg anyone for them. Thank you. I'll get to work.", []);
}

// ======================================================================
// ---- Cave Critters and their meteor sites (v0.46)
// Meteor sites are found while exploring: each 512-block cell is checked once, and a site is laid down out of sight
// (behind the player, 110-170 blocks away) so it looks as if it was always there: a bowl-shaped pit with the cracked
// meteor at the bottom, tunnels from the pit wall, and one or two dark chambers where the critters sleep.
// Critters are shy: asleep in the chamber until someone walks in or hurts one, and then the whole nest turns hostile.
// Some nights a few roam out. They hate light: one that sees an outdoor light near its site screams, runs at it and smashes it.
// They are not linked to the cave critter disease yet.
// ======================================================================
let meteorSites = null; // [{ d, x, y, z, ch: [[x, y, z]], b: 0 planned | 2 built, w: hostile-until tick, L: [[x, y, z]] lights }]
let meteorCells = null;
let meteorJob = null; // { site, edits, i, ready }
const critters = new Map(); // id -> { m: sleep|roam|hunt|home|hostile, tgt, w, until }
const LIGHT_SET = new Set(LIGHT_BLOCKS);
const SITE_KEEP = /bedrock|chest|barrel|spawner|portal|end_|command|structure|bed$/; // water and lava are not kept: inside the dig they go, beside it they are sealed (meteorPlanGen)
function loadSites() {
  if (meteorSites) return meteorSites;
  meteorSites = [];
  meteorCells = new Set();
  try {
    let v = world.getDynamicProperty("vc:ms");
    for (let i = 1; typeof v === "string"; i++) {
      const more = world.getDynamicProperty("vc:ms" + i);
      if (typeof more !== "string") break;
      v += more;
    }
    if (typeof v === "string") meteorSites = JSON.parse(v);
    const c = world.getDynamicProperty("vc:mc");
    if (typeof c === "string") meteorCells = new Set(JSON.parse(c));
  } catch (err) {}
  return meteorSites;
}
function saveSites() {
  try {
    const all = JSON.stringify(loadSites().slice(-30));
    // one property holds 32k characters at most (a full list is longer, and the save failed silently), so it is split
    for (let i = 0; i < 12; i++) world.setDynamicProperty("vc:ms" + (i || ""), i * 30000 < all.length ? all.slice(i * 30000, (i + 1) * 30000) : undefined);
    world.setDynamicProperty("vc:mc", JSON.stringify([...meteorCells].slice(-400)));
  } catch (err) {}
}
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const SOFT_TOP = /leaves|log|vine|grass$|short_grass|tall_grass|fern|flower|poppy|dandelion|bush|snow_layer|mushroom|sapling|cane|azalea|propagule|dripleaf|_roots|wood$/;
// the plan for a site: block edits [x, y, z, id] (last write wins), the chambers [x, y, z, radius] and what each is.
// topAt(x, z) -> y of the highest block; typeAt(x, y, z) -> block id. A generator (it yields now and then, so laying out
// the plan never stalls a tick); the finished plan is its return value, or null if the spot is unsuitable.
// What it builds: a wide, deep, scorched crater with a thrown-up rim, boulders flung across the land and a few rock spires
// that show from far away; the meteorite itself half-buried in the pit, split open and glowing; spiral tunnels that go
// down and widen as if they might open into something huge; and several chambers. At least one is a den (critters hide
// along the walls of a small, deep cave, weeping) and at least one is empty; the others are random, some are caverns.
// How it came down (owner, Dec 14) sets the shape: "vertical" (straight down: a round bowl), "angled" (an oval bowl, the rim
// thrown up on the far side, the meteorite past the middle), "steep" (a small bowl with a slanted bore punched deep, the meteorite at
// its bottom and up to 3 tunnels from there) or "skid" (a long gouged trench, the meteorite at its far end, up to 3 tunnels).
// The land round it takes its biome's blocks (METEOR_BIOME_BLOCKS). No site within METEOR_WATER_CLEAR of water, or on ice.
const IMPACT_SHAPE = { vertical: [1, 1, 1, 0], angled: [1.35, 0.8, 0.85, 0.3], steep: [0.75, 0.65, 0.9, 0], skid: [2.0, 0.55, 0.45, 0.62] }; // [length, width, depth, where the meteorite lies along it]
function* meteorPlanGen(cx, cz, seed, topAt, typeAt, biomeAt, force) {
  let T0 = Date.now(); // the plan gives the tick back every SLICE_MS (owner, Dec 18: lag whenever a site was made)
  const SLICE_MS = 3;
  const R0 = mulberry(seed);
  const rr = (a) => a[0] + R0() * (a[1] - a[0]);
  const ri = (a) => Math.floor(rr([a[0], a[1] + 1]));
  const pick = (a) => a[Math.floor(R0() * a.length)];
  const ground = (x, z) => {
    let y = topAt(x, z);
    for (let k = 0; k < 24 && SOFT_TOP.test(typeAt(x, y, z)); k++) y--;
    return y;
  };
  const wet = (x, y, z) => /water|lava|ice/.test(typeAt(x, y, z));
  const g = ground(cx, cz);
  if (wet(cx, topAt(cx, cz), cz)) return null;
  const biome = (biomeAt && biomeAt(cx, cz)) || "";
  if (METEOR_BIOME_DENY.test(biome)) return null;
  // no lake, pond, river or ocean (or a sheet of ice over one) anywhere near
  if (!(force && force.wetOk)) {
    let q = 0;
    for (let dx = -METEOR_WATER_CLEAR; dx <= METEOR_WATER_CLEAR; dx += 4)
      for (let dz = -METEOR_WATER_CLEAR; dz <= METEOR_WATER_CLEAR; dz += 4) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        if (dx * dx + dz * dz > METEOR_WATER_CLEAR * METEOR_WATER_CLEAR) continue;
        if (++q % 60 === 0) yield;
        const x = cx + dx;
        const z = cz + dz;
        const top = topAt(x, z);
        if (wet(x, top, z) || /water/.test(typeAt(x, top - 1, z))) return null;
      }
  }
  const imp = (force && force.kind) || (() => {
    const q = R0();
    return q < 0.3 ? "vertical" : q < 0.6 ? "angled" : q < 0.8 ? "steep" : "skid";
  })();
  const [SX, SY, SD, ML] = IMPACT_SHAPE[imp];
  const ha = R0() * Math.PI * 2; // the way it was flying
  const hc = Math.cos(ha);
  const hs = Math.sin(ha);
  const along = (dx, dz) => dx * hc + dz * hs;
  const norm = (dx, dz) => Math.hypot(along(dx, dz) / SX, (-dx * hs + dz * hc) / SY); // its distance in "round bowl" units
  const pal = METEOR_BIOME_BLOCKS.find((b) => b[0].test(biome)) || null;
  const edits = new Map();
  // nothing is ever written beyond what the site's loaded area (4 chunks) covers, or the build would wait for ever
  const put = (x, y, z, id) => {
    if (Math.hypot(x - cx, z - cz) <= 58) edits.set(x + "," + y + "," + z, [x, y, z, id]);
  };
  const pebbles = []; // [x, y, z, rock type], laid last, only where the plan leaves air
  const dirs = ["north", "east", "south", "west"];
  const R = Math.round(rr(CRATER_R));
  const D = Math.round(rr(CRATER_DEPTH));
  const SC = SCORCH_R;
  // the bowl's floor: deepest in the middle; a skid or angled one is shallow where it first hit and deepest where it stopped
  const tilt = (u) => (ML ? Math.max(0.3, Math.min(1.15, 0.65 + (0.55 * u) / (R * SX))) : 1);
  const floorAt = (r, u = 0) => g - Math.round(D * SD * tilt(u) * (1 - Math.min(1, (r / R) * (r / R))));
  const floorXZ = (x, z) => floorAt(norm(x - cx, z - cz), along(x - cx, z - cz));
  const ROCK = pal ? pal[1] : ["minecraft:blackstone", "minecraft:basalt", "minecraft:blackstone", "minecraft:tuff", "minecraft:cobbled_deepslate", "minecraft:coarse_dirt"];
  const BURNT = pal ? pal[2] : ["minecraft:coarse_dirt", "minecraft:gravel", "minecraft:coarse_dirt", "minecraft:tuff", "minecraft:blackstone"];
  const OUTER = pal ? pal[3] : null; // what the outer half of the bowl floor is in this biome
  let n = 0;
  // the crater, its thrown-up rim and the scorched land around it
  const SPAN = Math.ceil(R * Math.max(SX, SY) + SC);
  for (let dx = -SPAN; dx <= SPAN; dx++)
    for (let dz = -SPAN; dz <= SPAN; dz++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const r = norm(dx, dz);
      if (r > R + SC) continue;
      const u = along(dx, dz);
      const fore = ML && u > 0 ? 1 + (0.8 * u) / (R * SX) : 1; // the rim is thrown up highest where it was heading
      if (++n % 250 === 0) yield;
      const x = cx + dx;
      const z = cz + dz;
      const top = topAt(x, z);
      if (r > R && wet(x, top, z)) continue;
      const lg = ground(x, z);
      if (r <= R) {
        const fy = floorAt(r, u);
        for (let y = fy + 1; y <= Math.max(top, g) + 2; y++) put(x, y, z, "minecraft:air");
        for (let y = lg + 1; y < fy; y++) put(x, y, z, "minecraft:dirt"); // a dip in the land: filled up to the bowl
        const q = R0();
        if (R0() < ROCKS_PIT) pebbles.push([x, fy + 1, z, r < R * 0.5 ? (q < 0.35 ? "blackstone" : "basalt") : q < 0.8 ? "stone" : "deepslate"]);
        put(x, fy, z, r < R * 0.5 ? (q < 0.06 ? "minecraft:magma" : q < 0.38 ? "minecraft:blackstone" : q < 0.6 ? "minecraft:basalt" : q < 0.8 ? "minecraft:cobbled_deepslate" : "minecraft:tuff") : OUTER && q < 0.55 ? pick(OUTER) : q < 0.5 ? "minecraft:coarse_dirt" : q < 0.8 ? "minecraft:gravel" : "minecraft:cobbled_deepslate");
      } else if (r <= R + 5) {
        // the rim: earth and rock thrown up out of the pit, highest at the lip
        if (lg > g + 3) continue;
        const h = Math.round(3.4 * fore * (1 - (r - R) / 5) * (0.6 + R0() * 0.8));
        for (let y = lg + 1; y <= lg + h; y++) put(x, y, z, pick(ROCK));
        for (let y = lg + h + 1; y <= Math.min(top, lg + 14); y++) put(x, y, z, "minecraft:air"); // trees and grass gone
        put(x, lg, z, R0() < 0.5 ? "minecraft:coarse_dirt" : "minecraft:gravel");
      } else {
        // scorched land: bare earth near the pit, patchier further out; the trees nearest the pit are gone
        const p = 0.9 * (1 - (r - R - 5) / (SC - 5)) + 0.05;
        if (R0() < p) put(x, lg, z, pick(BURNT));
        if (r <= R + SC * 0.75 && top > lg) for (let y = lg + 1; y <= Math.min(top, lg + 14); y++) put(x, y, z, "minecraft:air");
      }
    }
  yield;
  // What the meteorite is made of (owner, Dec 18): iron | meteoric (vc:meteoric_iron, more iron per block) | mixed (a little gold and iron) |
  // infested (Critters, nests and silk sealed inside) | hot (a glowing crust over lava, with little lava rivers and ponds on 1-deep lava over
  // meteoric iron in place of the flung boulders). A separate random stream, so the rest of the plan is the same as before.
  let hotCells = 0;
  const MR0 = mulberry(seed ^ 0x3e7e0a);
  const mtype = (force && force.type) || (() => {
    const q = MR0();
    return q < METEOR_TYPE_ODDS[0] ? "iron" : q < METEOR_TYPE_ODDS[1] ? "meteoric" : q < METEOR_TYPE_ODDS[2] ? "mixed" : q < METEOR_TYPE_ODDS[3] ? "infested" : "hot";
  })();
  // boulders flung across the land around it
  for (let k = 0; k < (mtype === "hot" ? 0 : DEBRIS); k++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const a = ML && R0() < 0.6 ? ha + (R0() - 0.5) * 1.6 : R0() * Math.PI * 2; // an angled hit throws most of it forward
    const r = (R + 5) * (ML ? 1 + ML * 0.8 : 1) + R0() * (SC + 8);
    const x = Math.floor(cx + Math.cos(a) * r);
    const z = Math.floor(cz + Math.sin(a) * r);
    if (wet(x, topAt(x, z), z)) continue;
    const lg = ground(x, z);
    const sz = 1.2 + R0() * 1.6;
    for (let bx = -2; bx <= 2; bx++)
      for (let bz = -2; bz <= 2; bz++)
        for (let by = -1; by <= 2; by++) if (Math.hypot(bx, by * 1.3, bz) <= sz) put(x + bx, lg + by + 1, z + bz, pick(ROCK));
  }
  yield;
  // tunnels from the pit wall, spiralling down about twice as deep as the first sites (owner, Dec 14). They never run into
  // each other or back into themselves: each step is checked against everything already dug (occ), it steers away, and a
  // tunnel that can't get past ends there as a dead end. Not every tunnel has a chamber; a chamber only goes where it fits.
  // where the meteorite ended up; a steep one punched a slanted bore down into the rock and lies at its bottom
  let mcx = Math.round(cx + hc * R * SX * ML);
  let mcz = Math.round(cz + hs * R * SX * ML);
  let my = floorXZ(mcx, mcz) + 1;
  if (imp === "steep") {
    const blen = 22 + Math.floor(R0() * 10);
    let bx = mcx, bz = mcz, by = my + 2;
    for (let k = 0; k < blen; k++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      bx += hc * 0.55;
      bz += hs * 0.55;
      by -= 0.85;
      const w = k < blen - 4 ? 2.6 : 3.4;
      for (let ox = -4; ox <= 4; ox++)
        for (let oz = -4; oz <= 4; oz++)
          for (let oy = -4; oy <= 4; oy++) if (Math.hypot(ox, oy * 1.2, oz) <= w) put(Math.floor(bx) + ox, Math.floor(by) + oy, Math.floor(bz) + oz, "minecraft:air");
      // the bore's walls are scorched glassy rock
      if (k % 2 === 0) put(Math.floor(bx - hs * 3), Math.floor(by), Math.floor(bz + hc * 3), R0() < 0.5 ? "minecraft:blackstone" : "minecraft:obsidian");
      if (k % 6 === 0) yield;
    }
    mcx = Math.floor(bx);
    mcz = Math.floor(bz);
    my = Math.floor(by) - 3;
  }
  const nT = imp === "steep" || imp === "skid" ? 2 + Math.floor(R0() * 2) : ri(TUNNELS); // a steep or skid hit has up to 3 tunnels
  const nC = Math.min(nT, Math.max(2, ri(CHAMBERS)));
  const kinds = ["den", "empty"]; // at least one active, at least one empty; the rest are random
  while (kinds.length < nC) kinds.push(R0() < 0.4 ? "den" : R0() < 0.7 ? "empty" : "cavern");
  for (let i = kinds.length - 1; i > 0; i--) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const j = Math.floor(R0() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const chambers = [];
  const kindOut = [];
  const tpts = []; // tunnel floor points, where the small Critters are spread
  const spots = [];
  const occ = new Map(); // "x,z" -> [[y, owner, step]]: the dug cells' columns
  const mark = (x, y, z, who, step) => {
    const k = x + "," + z;
    const a = occ.get(k);
    if (a) a.push([y, who, step]);
    else occ.set(k, [[y, who, step]]);
  };
  // something else dug within TUNNEL_GAP sideways and TUNNEL_VGAP up or down of (x, y, z)? (the tunnel's own last stretch doesn't count)
  const clash = (x, y, z, who, step, gap) => {
    for (let ox = -gap; ox <= gap; ox++)
      for (let oz = -gap; oz <= gap; oz++) {
        const a = occ.get(x + ox + "," + (z + oz));
        if (!a) continue;
        for (const [yy, w2, s2] of a) if (Math.abs(yy - y) < TUNNEL_VGAP && (w2 !== who || s2 < step - 14)) return true;
      }
    return false;
  };
  const a0 = R0() * Math.PI * 2;
  const deepest = Math.max(-58, g - 2 * 34);
  const queue = kinds.slice(); // chamber kinds still to place, den and empty first if a tunnel fails
  queue.sort((p1, p2) => (p1 === "den" ? -1 : p2 === "den" ? 1 : p1 === "empty" ? -1 : p2 === "empty" ? 1 : 0));
  const want = nT - nC; // tunnels allowed to be dead ends from the start
  let deadSoFar = 0;
  // a den and an empty chamber are always wanted: if they didn't fit, up to 4 more tunnels try
  // a hot meteor is too fresh for Critters (owner, Dec 18: "it does not generate any chambers or Hollow"): no tunnels, chambers or brood
  for (let t = 0; mtype !== "hot" && (t < nT || (t < nT + (imp === "steep" || imp === "skid" ? 2 : 8) && queue.some((k) => k === "den" || k === "empty"))); t++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    let kind = queue.length && (deadSoFar >= want || R0() < 0.6) ? queue[0] : "dead";
    let a = a0 + (t * Math.PI * 2) / nT + (R0() - 0.5) * 0.4;
    const bias = (R0() < 0.5 ? -1 : 1) * (0.05 + R0() * 0.05); // the tunnel curls as it goes down
    // from the pit wall (an oval one too), or for a steep hit from the bottom of its bore
    const ea = Math.atan2(Math.sin(a) / SY, Math.cos(a) / SX);
    let x = imp === "steep" ? mcx + Math.cos(a) * 3 : cx + (Math.cos(ea) * SX * hc - Math.sin(ea) * SY * hs) * (R - 1);
    let z = imp === "steep" ? mcz + Math.sin(a) * 3 : cz + (Math.cos(ea) * SX * hs + Math.sin(ea) * SY * hc) * (R - 1);
    let y = imp === "steep" ? my - 1 : floorXZ(Math.floor(x), Math.floor(z)) + 1;
    const plan = kind === "den" ? 56 + Math.floor(R0() * 12) : kind === "cavern" ? 36 + Math.floor(R0() * 8) : kind === "empty" ? 28 + Math.floor(R0() * 12) : 20 + Math.floor(R0() * 30);
    const deep = Math.max(deepest, g - plan);
    const CR = kind === "cavern" ? Math.round(rr(CAVERN_R)) : Math.round(rr(CHAMBER_R));
    const lim = 57 - CR; // the chamber must fit inside the loaded ground too
    const len = Math.max(ri(TUNNEL_LEN), Math.ceil((y - deep) / TUNNEL_DROP) + 4);
    let wide = 0;
    for (let i = 0; i < len; i++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      a += (R0() - 0.5) * 0.3 + bias;
      if (Math.hypot(x - cx, z - cz) > lim) a += 0.25 * Math.sign(Math.sin(Math.atan2(cz - z, cx - x) - a)); // never wander off the loaded ground
      // steer round anything already dug: try straight on, then turning further and further either way
      const ny = y > deep ? y - TUNNEL_DROP : y;
      let ok = false;
      for (const turn of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        const tx = x + Math.cos(a + turn);
        const tz = z + Math.sin(a + turn);
        if (imp !== "steep" && norm(tx - cx, tz - cz) < R + 1 && i > 6) continue; // never back into the pit
        if (i > 3 && clash(Math.floor(tx), Math.floor(ny), Math.floor(tz), t, i, TUNNEL_GAP)) continue;
        a += turn;
        ok = true;
        break;
      }
      if (!ok) {
        kind = "dead"; // boxed in: a dead end here, never a chamber halfway up (owner, Dec 15: the den sat just under the pit)
        break;
      }
      x += Math.cos(a);
      z += Math.sin(a);
      y = ny;
      if (i % 9 === 0) wide = R0() < 0.3 ? 1 + Math.floor(R0() * 2) : 0; // here and there the walls draw back: it could open into anything
      const fx = Math.floor(x);
      const fy = Math.floor(y);
      const fz = Math.floor(z);
      const w = 1 + wide;
      for (let ox = -w; ox <= w; ox++) for (let oz = -w; oz <= w; oz++) for (let oy = 0; oy <= 2 + (wide ? 1 : 0); oy++) if (Math.abs(ox) + Math.abs(oz) < w * 2 || !wide) put(fx + ox, fy + oy, fz + oz, "minecraft:air"); // 3 tall: critters are nearly 3 blocks
      mark(fx, fy, fz, t, i);
      if (i % 3 === 0) tpts.push([fx, fy, fz]);
      if (R0() < 0.04) put(fx, fy - 1, fz, "minecraft:gravel");
      if (R0() < ROCKS_TUNNEL) pebbles.push([fx + Math.round(R0() * 2 - 1), fy, fz + Math.round(R0() * 2 - 1), y < g - 8 ? "deepslate" : "stone"]);
      if (i % 12 === 0) yield;
    }
    // a chamber goes at the end only if it has room (nothing else dug where it would be)
    if (kind !== "dead" && y > deep + 4) kind = "dead"; // never got down to its depth
    if (kind !== "dead") {
      const ex = Math.floor(x + Math.cos(a) * (CR - 1));
      const ez = Math.floor(z + Math.sin(a) * (CR - 1));
      if (clash(ex, Math.floor(y), ez, t, -1e9, CR + 2) || Math.hypot(ex - cx, ez - cz) > 57 - CR) kind = "dead";
    }
    if (kind === "dead") {
      deadSoFar++;
      continue;
    }
    queue.shift();
    // the chamber: a den is a small ragged cave with nooks round its edge; an empty one is plainer; a cavern is huge
    const VZ = kind === "cavern" ? 9 : kind === "den" ? 5.5 : 6;
    const mx = Math.floor(x + Math.cos(a) * (CR - 1));
    const mz = Math.floor(z + Math.sin(a) * (CR - 1));
    const floor = Math.floor(y);
    const p1 = R0() * 6.28;
    const p2 = R0() * 6.28;
    const rad = (th) => CR * (kind === "den" ? 0.82 + 0.22 * Math.sin(2 * th + p1) + 0.14 * Math.sin(5 * th + p2) : 0.95 + 0.06 * Math.sin(3 * th + p1));
    const bumpAt = (dx, dz) => (kind === "den" ? Math.round(0.9 * Math.sin(dx * 0.55 + p1) * Math.cos(dz * 0.5 + p2)) : 0); // an uneven floor
    const nooks = [];
    if (kind === "den")
      for (let k = 0; k < 5; k++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        const th = (k / 5) * Math.PI * 2 + R0() * 0.8;
        nooks.push([mx + Math.cos(th) * rad(th) * 0.86, mz + Math.sin(th) * rad(th) * 0.86, th]);
      }
    for (let dx = -CR - 3; dx <= CR + 3; dx++)
      for (let dz = -CR - 3; dz <= CR + 3; dz++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        const th = Math.atan2(dz, dx);
        const q2 = (dx * dx + dz * dz) / (rad(th) * rad(th));
        const bump = bumpAt(dx, dz);
        let carved = false;
        for (let dy = 0; dy <= VZ + 1; dy++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
          const e = q2 + ((dy - 1) * (dy - 1)) / (VZ * VZ);
          let inside = e <= 1;
          for (const nk of nooks) if (!inside && Math.hypot(mx + dx - nk[0], mz + dz - nk[1]) < 2.4 && dy <= 3) inside = true; // a nook in the wall
          if (!inside) continue;
          carved = true;
          put(mx + dx, floor + dy + bump, mz + dz, "minecraft:air");
        }
        if (!carved) continue;
        put(mx + dx, floor - 1 + bump, mz + dz, R0() < 0.06 ? "minecraft:bone_block" : R0() < 0.3 ? "minecraft:gravel" : "minecraft:tuff");
        const dd = kind === "den" ? 0.5 : 1;
        if (R0() < ROCKS_CHAMBER * dd) {
          const q = R0();
          pebbles.push([mx + dx, floor + bump, mz + dz, q < 0.45 ? "tuff" : q < 0.65 ? "deepslate" : q < 0.78 ? "calcite" : q < 0.9 ? "blackstone" : "basalt"]);
        }
        // stalagmites and stalactites of tuff and calcite
        if (q2 < 0.95 && R0() < (kind === "cavern" ? 0.05 : 0.03)) {
          const h = 1 + Math.floor(R0() * (kind === "cavern" ? 4 : 2));
          for (let k = 0; k < h; k++) put(mx + dx, floor + bump + k, mz + dz, k < h - 1 ? "minecraft:tuff" : "minecraft:calcite");
        }
        if (q2 < 0.9 && R0() < (kind === "cavern" ? 0.06 : 0.04)) {
          const top2 = Math.floor(VZ * Math.sqrt(Math.max(0, 1 - q2))) + 1;
          const h = 1 + Math.floor(R0() * (kind === "cavern" ? 5 : 2));
          for (let k = 0; k < h; k++) put(mx + dx, floor + top2 + 1 - k, mz + dz, k === h - 1 ? "minecraft:calcite" : "minecraft:tuff");
        }
      }
    // the tunnel's last stretch reaches into the chamber
    for (let k = 0; k <= CR; k++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const px = Math.floor(x + Math.cos(a) * k);
      const pz = Math.floor(z + Math.sin(a) * k);
      for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) for (let oy = 0; oy <= 2; oy++) put(px + ox, floor + oy, pz + oz, "minecraft:air");
    }
    for (let dx = -CR - 1; dx <= CR + 1; dx++) for (let dz = -CR - 1; dz <= CR + 1; dz++) if (dx * dx + dz * dz <= (CR + 1) * (CR + 1)) for (let dy = 0; dy <= VZ; dy += 3) mark(mx + dx, floor + dy, mz + dz, "ch" + t, 0); // later tunnels keep clear of it
    chambers.push([mx, floor, mz, CR]);
    kindOut.push(kind);
    spots.push(
      kind === "den"
        ? nooks.map((nk) => {
            const bx = Math.floor(nk[0]);
            const bz = Math.floor(nk[1]);
            return [bx, floor + bumpAt(bx - mx, bz - mz), bz, nk[2]];
          })
        : null
    );
    yield;
  }
  // the meteorite itself: half buried in the pit, split open and glowing, with a shard standing up out of it
  const MR = imp === "skid" ? 4.2 : 4.8;
  const tpm = []; // an infested meteorite: where its Critters hatch
  const oreOf = (q2) =>
    mtype === "iron"
      ? q2 < 0.55 ? "minecraft:iron_ore" : q2 < 0.7 ? "minecraft:raw_iron_block" : q2 < 0.85 ? "minecraft:deepslate_iron_ore" : "minecraft:basalt"
      : mtype === "meteoric"
        ? q2 < 0.82 ? "vc:meteoric_iron" : "minecraft:basalt"
        : q2 < 0.2 ? "minecraft:iron_ore" : q2 < 0.34 ? "minecraft:gold_ore" : q2 < 0.4 ? "minecraft:raw_gold_block" : q2 < 0.45 ? "minecraft:raw_iron_block" : q2 < 0.68 ? "vc:meteoric_iron" : "minecraft:basalt";
  for (let dx = -5; dx <= 5; dx++)
    for (let dz = -5; dz <= 5; dz++)
      for (let dy = -3; dy <= 5; dy++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        const d = Math.hypot(dx, dy * 1.1, dz);
        if (d > MR) continue;
        const q = R0();
        const q2 = MR0();
        const crust = q < 0.4 ? "minecraft:blackstone" : q < 0.62 ? "minecraft:basalt" : q < 0.74 ? "minecraft:obsidian" : q < 0.84 ? "minecraft:magma" : q < 0.9 ? "minecraft:gilded_blackstone" : "minecraft:smooth_basalt";
        let id;
        if (mtype === "hot") id = d <= MR - 1.3 ? "minecraft:lava" : q2 < 0.72 ? "vc:hot_meteorite" : q < 0.5 ? "minecraft:blackstone" : "minecraft:magma"; // sealed: the lava stays in until it is cracked open
        else if (mtype === "infested") id = d < 3.1 ? (q2 < 0.45 ? "vc:critter_web" : q2 < 0.62 ? "vc:critter_web_mass" : "minecraft:air") : q2 < 0.1 ? "vc:critter_web_mass" : crust;
        else if (dx > 0 && dz > 0 && dy >= -1 && dy <= 1 && d < 3.2) id = "minecraft:air"; // split open on one side so the inside shows
        else id = d <= MR - 1.3 ? oreOf(q2) : crust;
        put(mcx + dx, my + dy, mcz + dz, id);
      }
  if (mtype === "infested") {
    // eggs in nests on the cavity floor, and the brood sitting among them
    for (const [ox, oz] of [[-1, 0], [1, 1], [0, -1], [1, -1]]) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      put(mcx + ox, my - 2, mcz + oz, "minecraft:air"); // the nest needs air to stand in...
      edits.set(mcx + ox + "," + (my - 2) + "," + (mcz + oz) + "n", [mcx + ox, my - 2, mcz + oz, "vc:critter_nest|" + (ox === 1 && oz === 1 ? 2 : 1)]); // ...and is laid after it (a second key keeps both edits)
    }
    for (const [ox, oz] of [[0, 0], [1, 0], [-1, 1], [0, 1], [-1, -1]]) tpm.push([mcx + ox, my - 1, mcz + oz]);
  }
  const shard = -1; // no shard or spire at all (owner, Dec 15: "random spires get rid of them") // the shard stands up out of the pit (a steep one's meteorite is down its bore)
  for (let yy = 0; yy <= shard; yy++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const w = yy < shard * 0.45 ? 1 : 0;
    for (let ox = -w; ox <= w; ox++) for (let oz = -w; oz <= w; oz++) put(mcx + ox - 1, my + 4 + yy, mcz + oz - 1, yy === shard ? "minecraft:magma" : R0() < 0.75 ? "minecraft:blackstone" : "minecraft:obsidian");
  }
  // water and lava: what is inside the dig is gone, and every pocket, lake or aquifer that touches it is walled off with
  // rock so nothing leaks in (owner, Dec 14: "a wall of water and it was leaking")
  n = 0;
  const seal = [];
  for (const [x, y, z, id] of edits.values()) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    if (id !== "minecraft:air") continue;
    if (++n % 400 === 0) yield;
    for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const k = x + ox + "," + (y + oy) + "," + (z + oz);
      const e2 = edits.get(k);
      if (e2 && e2[3] === "minecraft:air") continue;
      if (y + oy < -64 || y + oy > 319) continue;
      if (/water|lava/.test(e2 ? e2[3] : typeAt(x + ox, y + oy, z + oz))) seal.push([x + ox, y + oy, z + oz]);
    }
  }
  // sand and gravel over anything dug would fall in and plug it: the roof stays up
  n = 0;
  const FALL = /gravel|^minecraft:sand$|red_sand|concrete_powder|suspicious/;
  for (const [x, y, z, id] of [...edits.values()]) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    if (id !== "minecraft:air") continue;
    if (++n % 400 === 0) yield;
    const k = x + "," + (y + 1) + "," + z;
    const up = edits.get(k);
    if (up && up[3] === "minecraft:air") continue;
    const t = up ? up[3] : y + 1 <= 319 ? typeAt(x, y + 1, z) : "";
    if (FALL.test(t)) {
      edits.delete(k);
      edits.set(k, [x, y + 1, z, /sand/.test(t) ? (/red/.test(t) ? "minecraft:red_sandstone" : "minecraft:sandstone") : "minecraft:tuff"]);
    }
  }
  for (const [x, y, z] of seal) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const k = x + "," + y + "," + z;
    edits.delete(k);
    edits.set(k, [x, y, z, y < 0 ? "minecraft:cobbled_deepslate" : y < g - 10 ? "minecraft:stone" : "minecraft:tuff"]); // set straight in: a seal may sit just past the dig's edge
  }
  for (const [x, y, z, t] of pebbles) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
    const below = edits.get(x + "," + (y - 1) + "," + z);
    const here = edits.get(x + "," + y + "," + z);
    if (!here || here[3] !== "minecraft:air" || (below && below[3] === "minecraft:air")) continue;
    edits.delete(x + "," + y + "," + z); // re-added so it lands after everything under it
    put(x, y, z, (t[0] === "!" ? t.slice(1) : "vc:rocks_" + t) + "|" + dirs[Math.floor(R0() * 4)]);
  }
  if (mtype === "hot") {
    // little rivers and ponds of lava where the trail of boulders would be: 1 block deep, flat, ringed with rock, with meteoric iron under them
    const cells = new Map(); // "x,z" -> [x, z, sy, feature, surface]
    const surf = (x, z) => (norm(x - cx, z - cz) <= R ? floorXZ(x, z) : ground(x, z));
    const claim = (x, z, sy, f) => {
      const k = x + "," + z;
      if (cells.has(k) || Math.hypot(x - cx, z - cz) > 54) return;
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const o = cells.get(x + ox + "," + (z + oz));
        if (o && o[3] !== f) return;
      }
      const r = norm(x - cx, z - cz);
      if ((r > R - 1 && r < R + 6.5) || r > R + SC * 0.7 || Math.hypot(x - mcx, z - mcz) < 7 || wet(x, topAt(x, z), z)) return;
      const sf = surf(x, z);
      if (Math.abs(sf - sy) > 4) return;
      for (let y = sy - 4; y < sy; y++) {
        const e2 = edits.get(x + "," + y + "," + z);
        if (e2 && e2[3] === "minecraft:air") return; // a tunnel runs under it
      }
      cells.set(k, [x, z, sy, f, sf]);
    };
    const nPond = 5 + Math.floor(R0() * 4);
    const nRiver = 2 + Math.floor(R0() * 2);
    let fid = 0;
    for (let k = 0; k < nPond + nRiver; k++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      const a = R0() * Math.PI * 2;
      const r0 = Math.sqrt(R0()) * (R + SC * 0.65);
      let px = cx + Math.cos(a) * r0;
      let pz = cz + Math.sin(a) * r0;
      const sy = surf(Math.floor(px), Math.floor(pz));
      const f = ++fid;
      if (k < nPond) {
        const rad = 2 + R0() * 1.6;
        for (let dx = -4; dx <= 4; dx++) for (let dz = -4; dz <= 4; dz++) if (Math.hypot(dx, dz) <= rad) claim(Math.floor(px) + dx, Math.floor(pz) + dz, sy, f);
      } else {
        let h = R0() * Math.PI * 2;
        const len = 14 + Math.floor(R0() * 12);
        for (let i = 0; i < len; i++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
          h += (R0() - 0.5) * 0.7;
          px += Math.cos(h);
          pz += Math.sin(h);
          const rad = 1.2 + R0() * 0.5;
          for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.hypot(dx, dz) <= rad) claim(Math.floor(px) + dx, Math.floor(pz) + dz, sy, f);
        }
      }
      yield;
    }
    for (const [x, z, sy, f, sf] of cells.values()) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      for (let y = sf + 1; y < sy; y++) put(x, y, z, "minecraft:blackstone"); // low ground is filled up to the pool's level
      for (let y = sy + 1; y <= Math.max(sf, sy) + 3; y++) put(x, y, z, "minecraft:air");
      for (let y = sy - 4; y < sy; y++) put(x, y, z, "vc:meteoric_iron");
      put(x, sy, z, "minecraft:lava");
    }
    for (const [x, z, sy] of cells.values())
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        const nx = x + ox;
        const nz = z + oz;
        if (cells.has(nx + "," + nz)) continue;
        for (let y = surf(nx, nz) + 1; y <= sy; y++) put(nx, y, nz, "minecraft:blackstone"); // the bank
      }
    hotCells = cells.size;
    // Dec 21 (owner): "it should start fires ... And it should clear out any trees near it". Every tree near the crater is gone (logs,
    // leaves and vines: leaves left hanging from a tree further out decay once their log is cut), then fires on the scorched ground near
    // the rim (they burn out on their own: nothing near them is left to catch) and a few that never go out, on netherrack set into the crust.
    const RX = Math.ceil(R * Math.max(SX, SY));
    const TR = RX + HOT_TREE_PAD;
    for (let dx = -TR; dx <= TR; dx++)
      for (let dz = -TR; dz <= TR; dz++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
        const r = norm(dx, dz);
        if (r <= R + 5 || Math.hypot(dx, dz) > TR) continue;
        const x = cx + dx, z = cz + dz;
        const top = topAt(x, z);
        const lg = ground(x, z);
        if (top <= lg || wet(x, top, z)) continue;
        for (let y = lg + 1; y <= Math.min(top, lg + 34); y++) put(x, y, z, "minecraft:air");
      }
    const fire = (x, y, z) => {
      edits.delete(x + "," + y + "," + z); // laid after the ground under it
      put(x, y, z, "minecraft:fire");
    };
    for (let dx = -(RX + HOT_FIRE_PAD); dx <= RX + HOT_FIRE_PAD; dx++)
      for (let dz = -(RX + HOT_FIRE_PAD); dz <= RX + HOT_FIRE_PAD; dz++) {
        const r = norm(dx, dz);
        if (r <= R + 5 || r > R + HOT_FIRE_PAD || R0() >= HOT_FIRE_CHANCE) continue;
        const x = cx + dx, z = cz + dz;
        if (cells.has(x + "," + z)) continue;
        fire(x, ground(x, z) + 1, z);
      }
    const nEternal = HOT_ETERNAL[0] + Math.floor(R0() * (HOT_ETERNAL[1] - HOT_ETERNAL[0] + 1));
    for (let k = 0; k < nEternal; k++) {
      const a = R0() * Math.PI * 2, rr2 = R * (0.55 + R0() * 0.35);
      const x = Math.floor(cx + Math.cos(a) * rr2 * SX), z = Math.floor(cz + Math.sin(a) * rr2 * SY);
      if (Math.hypot(x - mcx, z - mcz) < 6) continue;
      const e2 = edits.get(x + "," + floorXZ(x, z) + "," + z);
      if (!e2 || /lava/.test(e2[3])) continue;
      put(x, floorXZ(x, z), z, "minecraft:netherrack");
      fire(x, floorXZ(x, z) + 1, z);
    }
  }
  // the small Critters live all through the tunnels, crowded towards the Cave Critters' den (owner, Dec 14)
  const den = chambers[kindOut.indexOf("den")];
  const tp = [];
  if (tpts.length) {
    const wts = tpts.map((p) => (den ? 1 / (1 + Math.hypot(p[0] - den[0], (p[1] - den[1]) * 1.5, p[2] - den[2]) / 10) ** 2 : 1));
    const sum = wts.reduce((a2, b2) => a2 + b2, 0);
    for (let k = 0; k < 40; k++) { if (Date.now() - T0 > SLICE_MS) { yield; T0 = Date.now(); }
      let q = R0() * sum;
      let j = 0;
      while (j < wts.length - 1 && (q -= wts[j]) > 0) j++;
      tp.push(tpts[j]);
    }
  }
  return { edits: [...edits.values()], chambers, kinds: kindOut, spots, y: g, R, D, meteor: [mcx, my, mcz], imp, tp, biome, mtype, tpm, hotCells, rx: Math.ceil(R * Math.max(SX, SY)) };
}
function siteOf(e) {
  let v;
  try {
    v = e.getDynamicProperty("vc:home");
  } catch (err) {}
  if (typeof v !== "string") return null;
  const [i, c] = JSON.parse(v);
  const s = loadSites()[i];
  return s && s.ch[c] ? { s, i, ch: s.ch[c] } : null;
}
// ---- a meteor site is a no-mob zone (owner, Dec 14): only Cave Critters and Critters live there. Anything else the game
// spawns naturally inside a built site (crater, scorched land and the caves under it) is taken away at once. A mob a
// player spawns (egg or command, always within a few blocks of someone) or one that walks in is left alone.
function inSite(l) {
  for (const s of loadSites()) {
    if (s.b !== 2 || s.d !== "minecraft:overworld") continue;
    if (Math.hypot(l.x - s.x, l.z - s.z) <= SITE_NOMOB_R && l.y <= s.y + 24) return s;
  }
  return null;
}
try {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    try {
      const e = ev.entity;
      if (ev.cause !== "Spawned" || !e || e.typeId === CRITTER_TYPE || e.typeId === SMALL_TYPE || e.typeId === "minecraft:player") return;
      if (e.dimension.id !== "minecraft:overworld" || !e.getComponent("minecraft:health")) return; // items, arrows, xp, the pebble snowballs
      if (!inSite(e.location)) return;
      if (e.dimension.getPlayers({ location: e.location, maxDistance: 8 }).length) return; // a spawn egg or /summon
      e.remove();
    } catch (err) {}
  });
} catch (err) {
  console.warn("[Cold] site no-mob zone unavailable: " + err);
}
// ---- exploring: each cell checked once; a site goes in out of sight, its area held loaded while it is built
function meteorExplore() {
  loadSites();
  if (meteorJob) return;
  for (const p of world.getPlayers()) {
    let l;
    try {
      if (p.dimension.id !== "minecraft:overworld") continue;
      l = p.location;
    } catch (err) {
      continue;
    }
    const key = Math.floor(l.x / METEOR_CELL) + ":" + Math.floor(l.z / METEOR_CELL);
    if (meteorCells.has(key)) continue;
    meteorCells.add(key);
    saveSites();
    const hollowRoll = Math.random() < HOLLOW_CELL_CHANCE; // a Critter Hollow instead (rare), hidden under whatever biome it is
    if (!hollowRoll && Math.random() >= METEOR_CELL_CHANCE) continue;
    let back = 0;
    try {
      const v = p.getViewDirection();
      back = Math.atan2(-v.z, -v.x);
    } catch (err) {}
    const a = back + (Math.random() - 0.5) * 1.2;
    const d = METEOR_DIST[0] + Math.random() * (METEOR_DIST[1] - METEOR_DIST[0]);
    const x = Math.floor(l.x + Math.cos(a) * d);
    const z = Math.floor(l.z + Math.sin(a) * d);
    if (loadSites().some((s) => Math.hypot(s.x - x, s.z - z) < (hollowRoll ? 260 : 200))) continue;
    startSite(x, z, Math.floor(Math.random() * 1e9), hollowRoll ? { hollow: true } : undefined);
    return;
  }
}
function startSite(x, z, seed, force) {
  const site = { d: "minecraft:overworld", x, y: 0, z, ch: [], b: 0, w: 0, L: [], sd: seed };
  meteorJob = { site, edits: null, i: 0, waited: 0, force };
  areaRun(site.d, "tickingarea add circle " + x + " 64 " + z + " 4 vc_meteor");
  if (force && force.hollow) hollowAreas(site.d, x, z, true);
  return meteorJob;
}
// each game tick while a site is being laid down
function meteorTick() {
  const J = meteorJob;
  if (!J) return;
  const dim = world.getDimension(J.site.d);
  if (!J.edits) {
    // the plan is worked out in slices (a few ms a tick); if the ground isn't loaded yet it starts again next tick
    if (!J.gen) {
      const topAt = (x, z) => {
        const t = dim.getTopmostBlock({ x, z });
        if (!t) throw new Error("unloaded");
        return t.y;
      };
      const typeAt = (x, y, z) => {
        const b = dim.getBlock({ x, y, z });
        if (!b) throw new Error("unloaded");
        return b.typeId;
      };
      const biomeAt = (x, z) => {
        try {
          const b = typeof dim.getBiome === "function" ? dim.getBiome({ x, y: 64, z }) : null;
          return b && b.id ? b.id : "";
        } catch (err) {
          return "";
        }
      };
      if (J.force && J.force.hollow) {
        if (METEOR_BIOME_DENY.test(biomeAt(J.site.x, J.site.z))) return endSite(false); // no hollow under an ocean or a frozen river
        J.gen = hollowPlanGen(J.site.x, J.site.z, J.site.sd, topAt, typeAt, { shaft: J.force.shaft });
      } else if (J.phase2) J.gen = hollowPlanGen(J.phase2.x, J.phase2.z, J.site.sd ^ 0x7777, topAt, typeAt, { shaft: J.phase2.shaft });
      else J.gen = meteorPlanGen(J.site.x, J.site.z, J.site.sd, topAt, typeAt, biomeAt, J.force);
    }
    let r;
    const t0 = Date.now();
    try {
      do r = J.gen.next();
      while (!r.done && Date.now() - t0 < 10);
    } catch (err) {
      J.gen = null;
      if (++J.waited > 20 * 120) endSite(false); // the area never loaded
      return;
    }
    if (!r.done) return;
    const plan = r.value;
    J.gen = null;
    if (J.phase2) {
      // the second half: a Critter Hollow under the pit, joined to it by a shaft that goes down and down
      const P = J.phase2;
      J.phase2 = null;
      if (plan) {
        J.edits = P.first.edits.concat(plan.edits);
        J.site.ch = P.first.chambers.concat(plan.chambers);
        J.site.kinds = P.first.kinds.concat(plan.kinds);
        J.site.sp = P.first.spots.concat(plan.spots);
        J.site.imp = "hollow+" + P.first.imp;
        J.site.tph = plan.tp;
        J.site.hl = { p: [plan.meteor[0], plan.meteor[1], plan.meteor[2]], ps: plan.hollow.pouches, f: plan.hollow.floorY, dry: plan.hollow.dry || [], r: [plan.hollow.Rx, plan.hollow.Rz], h: plan.hollow.H }; // p: the middle; ps: the pouches (the first is the open one)
      } else J.edits = P.first.edits; // no room for one: just the meteor
      return;
    }
    if (!plan) return endSite(false); // water: no site here
    if (plan.imp === "hollow") {
      J.site.hl = { p: [plan.meteor[0], plan.meteor[1], plan.meteor[2]], ps: plan.hollow.pouches, f: plan.hollow.floorY, dry: plan.hollow.dry || [], r: [plan.hollow.Rx, plan.hollow.Rz], h: plan.hollow.H }; // p: the middle; ps: the pouches (the first is the open one)
      J.site.tph = plan.tp;
    } else if (!(J.force && (J.force.noHollow || J.force.kind)) && Math.random() < HOLLOW_UNDER_METEOR && plan.meteor && plan.mtype !== "hot") {
      // a shaft from the bottom of the pit to a hollow just below it (planned next tick, in slices like everything else)
      const m = plan.meteor;
      J.phase2 = { first: plan, x: m[0] + 6 + Math.floor(Math.random() * 6), z: m[2] + Math.floor(Math.random() * 8) - 4, shaft: { x: m[0], y: m[1] - 3, z: m[2] } };
      hollowAreas(J.site.d, J.phase2.x, J.phase2.z, true);
      J.site.y = plan.y;
      J.site.ch = plan.chambers;
      J.site.kinds = plan.kinds;
      J.site.sp = plan.spots;
      J.site.m = plan.meteor;
      J.site.mt = plan.mtype;
      J.site.tpm = plan.tpm && plan.tpm.length ? plan.tpm : undefined;
      J.site.R = plan.R;
    J.site.rx = plan.rx; // the crater's widest radius (a stretched bowl)
      J.site.rx = plan.rx;
      J.site.imp = plan.imp;
      J.site.tp = plan.tp;
      return;
    }
    J.edits = plan.edits;
    J.site.y = plan.y;
    J.site.ch = plan.chambers;
    J.site.kinds = plan.kinds; // den (critters live here) | empty | cavern
    J.site.sp = plan.spots; // the nooks round a den's wall where its critters hide
    J.site.m = plan.meteor;
    J.site.mt = plan.mtype;
    J.site.tpm = plan.tpm && plan.tpm.length ? plan.tpm : undefined;
    J.site.R = plan.R;
    J.site.imp = plan.imp; // vertical | angled | steep | skid
    J.site.tp = plan.imp === "hollow" ? [] : plan.tp; // where its Critters hatch (dropped once they have)
    return;
  }
  let cost = 0; // a column fill (a hollow is dug out in columns) counts for more than one block
  const t0 = Date.now(); // and the tick's share is also capped in time (METEOR_BUDGET_MS), so a phone does not stall while a site is laid down (owner, Dec 18: lag at an impact site)
  for (; J.i < J.edits.length && cost < METEOR_EDITS_PER_TICK && !(cost >= 12 && Date.now() - t0 > METEOR_BUDGET_MS); J.i++) {
    const ed = J.edits[J.i];
    const [x, y, z, id] = ed;
    const y1 = ed.length > 4 ? ed[4] : y;
    cost += 1 + (y1 - y) / 16;
    if (y < -64 || y > 319) continue; // outside the world: nothing to place
    let b;
    try {
      b = dim.getBlock({ x, y, z });
    } catch (err) {}
    if (!b) {
      // not loaded yet: try again next tick; a cell that never loads (outside the ticking area, nobody near) is skipped after ~10 s so one bad cell can't freeze the whole build
      J.stuck = (J.stuck || 0) + 1;
      if (J.stuck < 200) return;
      J.skipped = (J.skipped || 0) + 1;
      J.lastSkip = x + "," + y + "," + z;
      J.stuck = 0;
      continue;
    }
    J.stuck = 0;
    try {
      if (y1 > y) fillColumn(dim, x, y, z, y1, id[0] === "~" || id[0] === "^" ? id.slice(1) : id, id[0] === "~" ? 1 : id[0] === "^" ? 2 : 0);
      else if (id[0] === "^") {
        // the Hollow's shell: air (an open cave), water, lava and falling blocks become rock, so the cavity is closed off (owner, Dec 18)
        if (b.isAir || SOFT_RE.test(b.typeId)) b.setType(id.slice(1));
      } else if (id[0] === "~") {
        // only water, lava and falling blocks are replaced (the wall and roof of a hollow, so nothing runs or drops in)
        if (SOFT_RE.test(b.typeId)) b.setType(id.slice(1));
      } else if (id.includes("|")) {
        // a pebble pile, turned: only on a floor that's still solid once the dig is done
        const [rid, dir] = id.split("|");
        const under = b.below();
        if (rid === "vc:critter_nest") {
          // the nest holds the egg in its vc:egg state (0 empty, 1 Cave Critter Egg, 2 Large Egg)
          if (b.typeId === "minecraft:air" && under && !under.isAir && !under.isLiquid) b.setPermutation(BlockPermutation.resolve(rid, { "vc:egg": Number(dir) }));
        } else if (rid === "vc:biofilm" || rid === "vc:biofilm_hang") {
          // Biofilm (Dec 21): a mask of the faces it lies on (bfStates), or a hanging strand (1 = the tip); it grows over web
          if (b.typeId === "minecraft:air" || BF_OVER.test(b.typeId)) b.setPermutation(BlockPermutation.resolve(rid, rid === "vc:biofilm" ? bfStates(Number(dir)) : { "vc:tip": dir === "1" }));
        } else if (rid === "vc:web_film") {
          // a sheet of web film on a wall or the roof: the state is the face of the block it lies on
          if (b.typeId === "minecraft:air") b.setPermutation(BlockPermutation.resolve(rid, { "minecraft:block_face": dir }));
        } else if (b.typeId === "minecraft:air" && under && !under.isAir && !under.isLiquid) b.setPermutation(BlockPermutation.resolve(rid, { "minecraft:cardinal_direction": dir }));
      } else if (!SITE_KEEP.test(b.typeId) && b.typeId !== id) b.setType(id);
    } catch (err) {}
  }
  if (J.i >= J.edits.length) endSite(true);
}
const SOFT_RE = /^minecraft:(flowing_)?(water|lava)$|^minecraft:(gravel|sand|red_sand)$/;
const SOFT_TYPES = ["minecraft:water", "minecraft:flowing_water", "minecraft:lava", "minecraft:flowing_lava", "minecraft:gravel", "minecraft:sand", "minecraft:red_sand"];
// one column of a site in one go (fillBlocks), or block by block where the API does not have it; `only` 1 = just water, lava and falling blocks,
// 2 = those and air too (a Hollow's shell)
const SHELL_TYPES = SOFT_TYPES.concat(["minecraft:air"]);
function fillColumn(dim, x, y, z, y1, id, only) {
  y = Math.max(y, -64);
  y1 = Math.min(y1, 319);
  if (y1 < y) return;
  if (typeof dim.fillBlocks === "function") {
    try {
      dim.fillBlocks(new MC.BlockVolume({ x, y, z }, { x, y: y1, z }), id, only ? { blockFilter: { includeTypes: only === 2 ? SHELL_TYPES : SOFT_TYPES }, ignoreChunkBoundErrors: true } : { ignoreChunkBoundErrors: true });
      return;
    } catch (err) {}
  }
  for (let yy = y; yy <= y1; yy++) {
    const b = dim.getBlock({ x, y: yy, z });
    if (!b) continue;
    if (only ? SOFT_RE.test(b.typeId) || (only === 2 && b.isAir) : !SITE_KEEP.test(b.typeId) && b.typeId !== id) b.setType(id);
  }
}
// a hollow is too wide for one ticking area (4 chunks is the most): four more round it
const HOLLOW_AREAS = [[50, 50], [-50, 50], [50, -50], [-50, -50]];
function hollowAreas(dimId, x, z, add) {
  HOLLOW_AREAS.forEach(([dx, dz], i) => areaRun(dimId, add ? "tickingarea add circle " + (x + dx) + " 64 " + (z + dz) + " 4 vc_meteor" + (i + 1) : "tickingarea remove vc_meteor" + (i + 1)));
}
function endSite(ok) {
  const J = meteorJob;
  meteorJob = null;
  areaRun(J.site.d, "tickingarea remove vc_meteor");
  hollowAreas(J.site.d, 0, 0, false);
  if (!ok || (!J.site.ch.length && J.site.mt !== "hot")) return; // a hot meteor is kept without chambers (its smoke and steam need the record)
  const sites = loadSites();
  sites.push(J.site);
  J.site.b = 2;
  const idx = sites.length - 1;
  const dim = world.getDimension(J.site.d);
  const R = mulberry(J.site.sd ^ 0x5eed);
  J.site.ch.forEach((c, ci) => {
    if ((J.site.kinds || [])[ci] && J.site.kinds[ci] !== "den") return; // only a den has critters in it: the others are empty
    const hollowCh = J.site.hl && ci === J.site.ch.length - 1; // the Critter Hollow's own chamber is always the last one
    const cnt = hollowCh ? HOLLOW_CAVE_CRITTERS : CRITTERS_PER_CHAMBER;
    const nooks = ((J.site.sp || [])[ci] || []).slice();
    if (hollowCh && nooks.length && nooks[0].length > 4) {
      // the Hollow (owner, Dec 21): small huddles crying in the corners, and some frozen alive in web mass (spots from hollow.js)
      for (const nk of nooks) {
        try {
          const at = { x: nk[0] + 0.5, y: nk[1], z: nk[2] + 0.5 };
          const e = dim.spawnEntity(CRITTER_TYPE, at);
          e.setDynamicProperty("vc:home", JSON.stringify([idx, ci]));
          e.setDynamicProperty("vc:spot", JSON.stringify([at.x, at.y, at.z]));
          faceTo(e, at.x + Math.cos(nk[3]) * 5, at.z + Math.sin(nk[3]) * 5);
          if (nk[4] === 1) {
            e.setDynamicProperty("vc:enc", true);
            e.triggerEvent("vc:encase"); // [Mob]: still, not pushable, the frozen pose
          } else {
            e.setDynamicProperty("vc:hud", idx + ":" + nk[5]);
            setProp(e, "vc:sleeping", true);
          }
        } catch (err) {}
      }
      return;
    }
    const n = cnt[0] + Math.floor(R() * (cnt[1] - cnt[0] + 1));
    for (let k = 0; k < n; k++) {
      try {
        // hiding in the shadows along the edge, one to a nook, facing the wall, weeping
        const nk = nooks.length ? nooks[k % nooks.length] : null;
        const at = nk ? { x: nk[0] + 0.5, y: nk[1], z: nk[2] + 0.5 } : { x: c[0] + 0.5 + (R() - 0.5) * 4, y: c[1], z: c[2] + 0.5 + (R() - 0.5) * 4 };
        const e = dim.spawnEntity(CRITTER_TYPE, at);
        e.setDynamicProperty("vc:home", JSON.stringify([idx, ci]));
        if (nk) {
          e.setDynamicProperty("vc:spot", JSON.stringify([at.x, at.y, at.z]));
          faceTo(e, at.x + Math.cos(nk[3]) * 5, at.z + Math.sin(nk[3]) * 5); // out towards the wall
        }
        setProp(e, "vc:sleeping", true);
      } catch (err) {}
    }
  });
  saveSites();
  dbg("meteor site at " + J.site.x + " " + J.site.z + " with " + J.site.ch.length + " chamber(s)");
}
// ---- lights placed near a site are ones its critters can find
function noteLight(b) {
  if (!LIGHT_SET.has(b.typeId)) return;
  for (const s of loadSites()) {
    if (s.d !== b.dimension.id || Math.hypot(s.x - b.location.x, s.z - b.location.z) > CRITTER_LIGHT_SITE_R) continue;
    s.L = (s.L || []).filter((l) => !(l[0] === b.location.x && l[1] === b.location.y && l[2] === b.location.z));
    s.L.push([b.location.x, b.location.y, b.location.z]);
    if (s.L.length > 30) s.L.shift();
    saveSites();
  }
}
try {
  world.afterEvents.playerPlaceBlock.subscribe((ev) => {
    if (ev.block) noteLight(ev.block);
  });
} catch (e) {}
// ---- the voice lines (Dec 14): a distorted, almost-heard villager inside the monster. One critter speaks at a time and nobody else talks while it
// does (villagers' overhead speech waits: see speak()); grunts, screams and weeping may overlap it. tools/gen_sounds.py makes four takes of each.
let voiceUntil = 0;
const VOICE_SND = { help: "vc.cave_critter.voice_help", look: "vc.cave_critter.voice_look", noo: "vc.cave_critter.voice_noo" };
const VOICE_LEN = { help: 4.6, look: 2.0, noo: 2.0 };
function critterVoice(e, line) {
  const t = system.currentTick;
  if (t < voiceUntil) return false;
  try {
    voiceUntil = t + Math.round(VOICE_LEN[line] * 20) + 30;
    e.dimension.playSound(VOICE_SND[line], e.location, { pitch: 0.95 + Math.random() * 0.1, volume: 1.2 }); // quieter until the owner is happy with them (Dec 15)
    return true;
  } catch (err) {
    return false;
  }
}
// does the player have this critter in view?
function seenBy(p, e) {
  try {
    const v = p.getViewDirection();
    const dx = e.location.x - p.location.x;
    const dy = e.location.y + 1.5 - (p.location.y + 1.6);
    const dz = e.location.z - p.location.z;
    const d = Math.hypot(dx, dy, dz);
    return d < 30 && (v.x * dx + v.y * dy + v.z * dz) / (d || 1) > 0.9;
  } catch (err) {
    return false;
  }
}
function scream(e) {
  try {
    // the owner's gritty rock scream (tools/gen_sounds.py): monster wail + growl + crushed pebbles; a touch of the old ghast under it for weight
    // Dec 14, per the lore: the scream is a person whose voice turns into the monster (gen_sounds.py anguish); the roar is the monster alone.
    // Mostly one or the other, now and then both together; the ghast layer is gone (it was the sci-fi part).
    const r = Math.random();
    const pitch = 0.95 + Math.random() * 0.12;
    if (r < 0.6 || r > 0.85) e.dimension.playSound("vc.cave_critter.scream", e.location, { pitch, volume: r > 0.85 ? 2 : 3 });
    if (r >= 0.6) e.dimension.playSound("vc.cave_critter.roar", e.location, { pitch: 0.92 + Math.random() * 0.12, volume: r > 0.85 ? 3 : 4 });
  } catch (err) {}
  setProp(e, "vc:screaming", true);
  system.runTimeout(() => {
    try {
      if (e.isValid) setProp(e, "vc:screaming", false);
    } catch (err) {}
  }, 50);
}
function outdoorLight(dim, l) {
  try {
    const b = dim.getBlock({ x: l[0], y: l[1], z: l[2] });
    if (!b || !LIGHT_SET.has(b.typeId)) return false;
    const t = dim.getTopmostBlock({ x: l[0], z: l[2] });
    return !t || t.y <= l[1]; // nothing above it: it can be seen from outside
  } catch (err) {
    return false;
  }
}
const watchedNear = (l, r) => playerPos.some((p) => Math.hypot(p.x - l.x, p.z - l.z) < r);
// ---- each second: what every critter is doing
// ---- shared: sun, shade, entities by id
function entityById(id) {
  try {
    const e = world.getEntity(id);
    return e && e.isValid !== false ? e : null;
  } catch (err) {
    return null;
  }
}
function healthShare(e) {
  try {
    const h = e.getComponent("minecraft:health");
    return h ? h.currentValue / (h.effectiveMax || h.defaultValue || 40) : 1;
  } catch (err) {
    return 1;
  }
}
// in daylight with nothing overhead
function inSun(e, now, tall) {
  const t = timeOfDay(now);
  if (t >= 12800 && t < 23200) return false;
  try {
    const top = e.dimension.getTopmostBlock({ x: Math.floor(e.location.x), z: Math.floor(e.location.z) });
    return !top || top.y < e.location.y + (tall || 1);
  } catch (err) {
    return false;
  }
}
// a spot nearby with a roof over it (trees, overhangs, a tunnel mouth)
function findShade(e, r, tall) {
  const dim = e.dimension;
  const p = e.location;
  let best = null;
  let bd = Infinity;
  for (let k = 0; k < 48; k++) {
    const a = Math.random() * Math.PI * 2;
    const d = 2 + Math.random() * r;
    const x = Math.floor(p.x + Math.cos(a) * d);
    const z = Math.floor(p.z + Math.sin(a) * d);
    try {
      const top = dim.getTopmostBlock({ x, z });
      for (let y = Math.floor(p.y) + 3; y >= Math.floor(p.y) - 4; y--) {
        if (!isOpen(dim.getBlock({ x, y, z }).typeId) || !isOpen(dim.getBlock({ x, y: y + 1, z }).typeId) || isOpen(dim.getBlock({ x, y: y - 1, z }).typeId)) continue;
        if (top && top.y >= y + (tall || 1) && d < bd) {
          bd = d;
          best = { x: x + 0.5, y, z: z + 0.5 };
        }
        break;
      }
    } catch (err) {}
  }
  return best;
}
// seconds of punching a block takes (null: it can't)
const hitsFor = (id) => {
  for (const [re, n] of BREAK_SECS) if (re.test(id)) return n === null ? null : n * (0.85 + Math.random() * 0.3);
  return 2;
};
function inChamber(s, l) {
  for (let i = 0; i < (s.ch || []).length; i++) {
    const c = s.ch[i];
    if (Math.hypot(l.x - c[0], l.z - c[2]) <= CRITTER_WAKE_R && Math.abs(l.y - c[1]) < 6) return i;
  }
  return -1;
}

// ---- the Cave Critter
// modes: sleep | roam | hunt (a light) | home | windup | rage | agony | stalk | hide | grab (a villager)
const RAGING = ["windup", "rage", "agony", "stalk", "hide"];
// ---- keeping a critter walking. The one-second brain only picks where to go; this renews the walk four times a second.
// (A walk order lasts 14 ticks: renewed once a second, the critter stopped and started and looked lost.)
const cwalks = new Map(); // id -> { e, t, push, w, until, fresh, aimed }
const CHASE_PUSH = ((CHASE_BPS / 20) / WALK_SPEED) * 0.12; // the walk driver's "push" that makes CHASE_BPS blocks a second
function cwalk(e, target, push, w) {
  w.tall = e.typeId === CRITTER_TYPE ? 3 : 2; // a Cave Critter needs three blocks of headroom to path through
  const now = system.currentTick;
  const old = cwalks.get(e.id);
  // a moving target (someone running) is only re-aimed when it has gone a few blocks, or now and then: re-planning
  // at every step stalls the walker and the server
  let t = old && old.t;
  let aimed = old ? old.aimed : 0;
  if (!t || Math.hypot(t.x - target.x, t.z - target.z) > 2.5 || Math.abs(t.y - target.y) > 2.5 || now - aimed > 40) {
    t = { x: target.x, y: target.y, z: target.z };
    aimed = now;
  }
  cwalks.set(e.id, { e, t, push, w, until: now + 40, fresh: true, aimed });
  return walk(e, t, push, w);
}
system.runInterval(() => {
  const now = system.currentTick;
  for (const [id, k] of cwalks) {
    if (!k.fresh || now > k.until || !k.e || k.e.isValid === false) {
      cwalks.delete(id);
      continue;
    }
    try {
      walk(k.e, k.t, k.push, k.w);
    } catch (err) {
      cwalks.delete(id);
    }
  }
}, 4);
// a critter that is standing, not walking: no drive, just turned to face where it should
function faceTo(e, x, z) {
  try {
    const dx = x - e.location.x;
    const dz = z - e.location.z;
    if (Math.hypot(dx, dz) > 0.01) e.setRotation({ x: 0, y: (Math.atan2(-dx, dz) * 180) / Math.PI });
  } catch (err) {}
}
function stillCritter(e) {
  cwalks.delete(e.id);
  stopDrive(e.id);
}
// ---- the chase. Close in, the game's own pathfinding runs it down (it jumps, climbs, goes round corners, and its swings are
// real attacks with the attack animation). Whoever it hunts carries a tag that the critter's targeting looks for.
// Its speed is held to CHASE_BPS (a sprinter is caught, a sprint-jumper is not), and if the game's chase isn't getting it
// anywhere (a creative player is never targeted; a tag that didn't take) the script walks it instead (`drv`).
const chasers = new Map(); // id -> entity in a native chase
function preyHeld(id) {
  for (const c of critters.values()) if (c.vic === id && c.nat) return true;
  return false;
}
function tagPrey(T, on) {
  try {
    if (on) T.addTag(RAGE_PREY_TAG);
    else T.removeTag(RAGE_PREY_TAG);
  } catch (err) {}
}
function startChase(e, c, T) {
  if (c.nat) return;
  c.nat = true;
  c.slow = 0;
  cwalks.delete(e.id);
  stopDrive(e.id);
  try {
    e.removeEffect("slowness"); // the hold from the wind-up
  } catch (err) {}
  tagPrey(T, true);
  chasers.set(e.id, e);
  try {
    e.triggerEvent("vc:chase");
  } catch (err) {}
}
function stopChase(e, c) {
  chasers.delete(e.id);
  if (!c.nat) return;
  c.nat = false;
  try {
    e.triggerEvent("vc:unchase");
  } catch (err) {}
  if (c.vic && !preyHeld(c.vic)) {
    const T = entityById(c.vic);
    if (T) tagPrey(T, false);
  }
}
// Dec 14: the speed regulator that topped up and braked the chase's velocity every second tick is gone: the owner found the chase
// "jittery" and "forced", and impulses on a mob that is pathing look exactly like that. The game's own movement speed (the vc:rage
// group, 0.32) now sets the pace; `report` in the tester prints the measured speed to tune it.
function startRage(e, c, target, real, now) {
  if (RAGING.includes(c.m)) return;
  if (c.breakUntil && real < c.breakUntil) return;
  if (isEncased(e)) return breakOut(e, c, target);
  c.m = "windup";
  setProp(e, "vc:sleeping", false); // never weeping while it rages
  c.vic = target.id;
  c.until = real + RAGE_WINDUP_SECS * 20;
  c.t0 = real;
  c.hardUsed = false;
  c.hard = 0;
  c.imm = 0;
  const day = !(timeOfDay(now) >= 12800 && timeOfDay(now) < 23200);
  c.breakAt = real + (day ? 0 : (RAGE_BREAK_NIGHT_SECS[0] + Math.random() * (RAGE_BREAK_NIGHT_SECS[1] - RAGE_BREAK_NIGHT_SECS[0])) * 20);
  c.angry = day;
  c.hits = {};
  c.nat = false;
  c.smash = null;
  c.wreck = null;
  c.wrecked = false;
  c.drvUntil = 0;
  c.alt = 0;
  c.smashCool = 0;
  c.noSmash = 0;
  c.wide = 0;
  c.chase0 = 0;
  c.swing = 0;
  setProp(e, "vc:smash", false);
  c.stuck = 0;
  c.px = undefined;
  c.w = {};
  cwalks.delete(e.id);
  stopDrive(e.id);
  holdStill(e, target.location.x, target.location.z);
  setProp(e, "vc:sleeping", false);
  setProp(e, "vc:staring", false);
  setProp(e, "vc:hostile", true);
  try {
    e.triggerEvent("vc:rage");
  } catch (err) {}
  scream(e);
  system.runTimeout(() => {
    try {
      if (e.isValid) critterVoice(e, "help");
    } catch (err) {}
  }, 60);
  dbg("a cave critter wakes for " + (target.typeId === "minecraft:player" ? target.name : "a villager"));
  biofilmWake(e, target); // the Biofilm round it lights up and a signal runs to the nearest pouch
}
function endRage(e, c) {
  endWreck(e, c, false);
  endSmash(e, c, 0);
  stopChase(e, c);
  cwalks.delete(e.id);
  stopDrive(e.id);
  try {
    e.removeEffect("slowness");
  } catch (err) {}
  c.m = "home";
  c.vic = null;
  c.w = {};
  setProp(e, "vc:hostile", false);
  setProp(e, "vc:hardened", false);
  try {
    e.triggerEvent("vc:calm");
  } catch (err) {}
}
// placing a block in the cave is a sound (the hush); a light starts the chase at once
try {
  world.afterEvents.playerPlaceBlock.subscribe((ev) => {
    const b = ev.block;
    if (!b || !ev.player) return;
    caveNoise(ev.player, b.location, LIGHT_SET.has(b.typeId) ? "light" : "block");
  });
} catch (e) {}
// hurting one: the attacker becomes its target, unless it already has one: then it swats them away
try {
  world.afterEvents.entityHurt.subscribe((ev) => {
    const e = ev.hurtEntity;
    const by = ev.damageSource && ev.damageSource.damagingEntity;
    if (!e || !by) return;
    if (e.typeId === SMALL_TYPE) return smallHurt(e, by);
    if (by.typeId === SMALL_TYPE && isVillagerType(e.typeId)) return critterBite(e);
    if (e.typeId !== CRITTER_TYPE) return;
    const c = critters.get(e.id) || { m: "sleep", w: {} };
    critters.set(e.id, c);
    const raging = ["windup", "rage", "agony", "stalk", "hide"].includes(c.m);
    if (!raging) return startRage(e, c, by, system.currentTick, nowTicks());
    if (by.id === c.vic) return;
    // anyone else: one swipe that throws them back, then ignored
    try {
      const dx = by.location.x - e.location.x;
      const dz = by.location.z - e.location.z;
      const d = Math.hypot(dx, dz) || 1;
      by.applyKnockback({ x: (dx / d) * RAGE_SWIPE_KNOCK, z: (dz / d) * RAGE_SWIPE_KNOCK }, 0.55);
      by.applyDamage(3, { cause: "entityAttack", damagingEntity: e });
    } catch (err) {}
  });
} catch (e) {}
// ---- smashing through. When a wall really is in the way, it doesn't tap at one block: it rears up and slams, again and
// again, and a doorway three high and SMASH_DEPTH deep gives way. Camera shake for anyone near.
// It only ever starts when there IS a wall to break (never with room to move), it ends when nothing is left to break,
// and a hard timeout ends it whatever happens.
const smashers = new Map(); // id -> entity
const passable = (id) => isOpen(id) && !/door|gate/.test(id); // closed doors and gates are walls to it; glass and panes always were
const unbreakable = (id) => {
  for (const [re, n] of BREAK_SECS) if (re.test(id)) return n === null;
  return false;
};
// all critters together may only break so many blocks a second
let breakLeft = 0;
let breakAt = 0;
function breakOk(n) {
  const t = system.currentTick;
  if (t - breakAt >= 20) {
    breakAt = t;
    breakLeft = SMASH_BREAKS_PER_SEC;
  }
  if (breakLeft < n) return false;
  breakLeft -= n;
  return true;
}
function beginSmash(e, c, mode) {
  if (c.smash) return;
  const t = system.currentTick;
  c.smash = { nx: t + 6, t0: t, wide: 0, mode: mode || "wall" }; // a narrow doorway, never widened (it digs deeper instead)
  smashers.set(e.id, e);
  cwalks.delete(e.id);
  setProp(e, "vc:smash", false); // no slam: each hit is a punch (vc:punch, in slam())
}
function endSmash(e, c, cool) {
  smashers.delete(e.id);
  if (!c.smash) return;
  c.wide = c.smash.wide;
  c.smash = null;
  c.stuck = 0;
  c.smashCool = system.currentTick + (cool === undefined ? SMASH_COOLDOWN_SECS : cool) * 20;
  setProp(e, "vc:smash", false);
  stopDrive(e.id);
  try {
    e.removeEffect("slowness");
  } catch (err) {}
}
// the blocks between it and its prey, in a straight doorway along the longer axis. `core` ones are what actually blocks it
// (a 1-block step it just jumps)
function breachCells(e, T, wide) {
  const p = e.location;
  const dx = T.location.x - p.x;
  const dz = T.location.z - p.z;
  const ax = Math.abs(dx) >= Math.abs(dz) ? { x: Math.sign(dx) || 1, z: 0 } : { x: 0, z: Math.sign(dz) || 1 };
  const px = Math.floor(p.x);
  const py = Math.floor(p.y + 0.05);
  const pz = Math.floor(p.z);
  const rise = Math.max(0, Math.min(4, Math.round(T.location.y - p.y)));
  const out = [];
  for (let s = 1; s <= SMASH_DEPTH; s++)
    for (let w = -wide; w <= wide; w++) {
      const x = px + ax.x * s + (ax.z ? w : 0);
      const z = pz + ax.z * s + (ax.x ? w : 0);
      for (let oy = 0; oy < 3 + (s === 1 ? rise : 0); oy++) out.push({ x, y: py + oy, z, core: s === 1 && w === 0 && oy >= 1 });
      if (T.location.y - p.y < -1.5 && s === 1 && w === 0) out.push({ x, y: py - 1, z, core: true }); // it's below: dig down
    }
  // whoever stands on a pillar right above it loses the pillar
  if (Math.hypot(dx, dz) < 1.8 && T.location.y - p.y >= 2) out.push({ x: Math.floor(T.location.x), y: Math.floor(T.location.y - 0.1) - 1, z: Math.floor(T.location.z), core: true });
  return out;
}
// The Critters' own ground (owner, Dec 18: "in destruction mode it can target player structures but it wont destroy its own chamber or inside the
// Hollow, only anything player made"): inside a Hollow, in any chamber of a site, and deep under a meteor (where the tunnels run) nothing is wrecked.
function ownSpace(x, y, z) {
  for (const s of loadSites()) {
    if (s.hl) {
      const R = s.hl.r || [60, 60];
      const u = (x + 0.5 - s.hl.p[0]) / (R[0] + 6);
      const v = (z + 0.5 - s.hl.p[2]) / (R[1] + 6);
      if (u * u + v * v < 1 && y <= s.hl.f + (s.hl.h || 50) + 2) return true;
    }
    for (const c of s.ch || []) if (Math.hypot(c[0] - x, (c[1] - y) * 1.2, c[2] - z) < (c[3] || 7) + 6) return true;
    if (s.imp && s.imp !== "hollow" && y < s.y - 6 && Math.hypot(s.x - x, s.z - z) < (s.R || 20) + TUNNEL_LEN[1] + 10) return true;
  }
  return false;
}
// "demolish": everything built within DESTROY_SWEEP blocks of it
function sweepCells(e, at) {
  const p = at || e.location;
  const out = [];
  const R = DESTROY_SWEEP;
  for (let dx = -R; dx <= R; dx++)
    for (let dz = -R; dz <= R; dz++) for (let dy = -1; dy <= 7; dy++) out.push({ x: Math.floor(p.x) + dx, y: Math.floor(p.y + 0.05) + dy, z: Math.floor(p.z) + dz, core: false });
  return out;
}
const blockAt = (dim, q) => {
  try {
    return dim.getBlock(q);
  } catch (err) {
    return null;
  }
};
// is there a wall in its way? returns the breakable `core` blocks (the ones that stop it), or null when it has room
function wallAhead(e, T, wide) {
  const dim = e.dimension;
  let core = 0;
  let hard = 0;
  for (const q of breachCells(e, T, wide || 0)) {
    if (!q.core) continue;
    const b = blockAt(dim, q);
    if (!b || passable(b.typeId) || /water|lava/.test(b.typeId)) continue;
    if (unbreakable(b.typeId)) hard++;
    else core++;
  }
  return { core, hard };
}
function destroyBlock(dim, q, drop) {
  if (drop) {
    try {
      dim.runCommand("setblock " + q.x + " " + q.y + " " + q.z + " air destroy");
    } catch (err) {}
  }
  try {
    const nb = dim.getBlock(q);
    if (nb && !isOpen(nb.typeId)) nb.setType("minecraft:air");
    else if (nb && !passable(nb.typeId)) nb.setType("minecraft:air"); // a door or a gate
  } catch (err) {}
}
function slamFx(e, stone) {
  const dim = e.dimension;
  const at = { x: e.location.x, y: e.location.y + 1.5, z: e.location.z };
  try {
    dim.playSound(stone ? "dig.stone" : "mob.zombie.wood", at, { pitch: 0.55, volume: 2 });
    dim.playSound("vc.cave_critter.grind", at, { pitch: 0.9 + Math.random() * 0.2, volume: 1.5 });
    dim.playSound("mob.zombie.woodbreak", at, { pitch: 0.4, volume: 0.8 });
  } catch (err) {}
  try {
    dim.runCommand("camerashake add @a[x=" + Math.floor(at.x) + ",y=" + Math.floor(at.y) + ",z=" + Math.floor(at.z) + ",r=14] " + SMASH_SHAKE + " 0.3 positional");
  } catch (err) {}
}
// the material a block sounds like when it is hit
const hitSound = (id) => (/glass|pane|ice/.test(id) ? "hit.stone" : /planks|log|wood|door|fence|gate|chest|barrel|bookshelf|crafting|ladder|sign|stairs|slab/.test(id) && !/stone|brick/.test(id) ? "hit.wood" : /wool|carpet|bed$|banner/.test(id) ? "hit.cloth" : /dirt|grass|farmland|path|mud/.test(id) ? "hit.gravel" : /sand|gravel/.test(id) ? "hit.sand" : "hit.stone");
// one punch, the way a player mines: one block at a time (and its neighbours crack a little), each taking as long as its
// material does (BREAK_SECS), with the hit sound and dust every punch and the real break (sound, particles, drop) at the
// end. Breaching: the nearest layer of a narrow doorway, SMASH_DEPTH deep. Wrecking: the nearest built block within
// DESTROY_SWEEP; if it is out of reach, c.smash.goal sends it walking there. Returns how many solid blocks are left.
const BUILT_RE = /planks|log$|wood|door|glass|brick|wool|carpet|fence|slab|stairs|bed$|chest|barrel|crafting|furnace|bookshelf|lectern|ladder|sign|lantern|torch|concrete|terracotta|copper|iron_bars|banner|hay|cobblestone|smooth|polished|cut_|smoker|loom|cauldron|composter|campfire|flower_pot|trapdoor|button|lever|pane|scaffolding|anvil|grindstone|stonecutter|fletching|cartography|brewing|jukebox|note_block|lamp|beacon|target|bell/;
function punchPulse(e) {
  setProp(e, "vc:punch", true);
  system.runTimeout(() => {
    try {
      if (e.isValid) setProp(e, "vc:punch", false);
    } catch (err) {}
  }, 6);
}
function slam(e, c, T) {
  const dim = e.dimension;
  const demolish = c.smash.mode === "demolish";
  const chest = { x: e.location.x, y: e.location.y + 1.6, z: e.location.z };
  // reach: its long arms get anything this far round it, from its feet to above its head
  const reach = (q) => {
    const dy = q.y - Math.floor(e.location.y);
    const h = Math.hypot(q.x + 0.5 - chest.x, q.z + 0.5 - chest.z);
    return dy < -2 || dy > 5 ? h + 99 : h;
  };
  const skip = c.smash.skip || (c.smash.skip = new Set()); // blocks it couldn't get to
  const solidAt = (q) => {
    const b = blockAt(dim, q);
    if (!b || passable(b.typeId) || /water|lava/.test(b.typeId) || unbreakable(b.typeId)) return null;
    if (demolish && !BUILT_RE.test(b.typeId)) return null; // flattening a structure, not digging up the hill it stands on
    if (demolish && ownSpace(q.x, q.y, q.z)) return null; // never its own den, tunnels or the Hollow
    return b;
  };
  // what it works on this punch
  let work = [];
  let left = 0;
  if (demolish) {
    if (!c.smash.at) c.smash.at = { x: e.location.x, y: e.location.y, z: e.location.z }; // the house it is taking down
    let best = null;
    let bd = Infinity;
    const cur = c.smash.cur && solidAt(c.smash.cur);
    if (cur && reach(c.smash.cur) <= PUNCH_REACH) {
      // still on the same block: no need to look round again
      c.smash.goal = null;
      work = [{ q: c.smash.cur, b: cur }];
    }
    if (!work.length) for (const q of sweepCells(e, c.smash.at)) {
      const b = solidAt(q);
      if (!b || skip.has(q.x + "," + q.y + "," + q.z)) continue;
      left++;
      const d = reach(q);
      if (d < bd) {
        bd = d;
        best = { q, b };
      }
    }
    if (!work.length && best && bd > PUNCH_REACH) {
      // walk up to it: to the open side of it nearest the critter, not into the block
      const k = best.q.x + "," + best.q.y + "," + best.q.z;
      if (c.smash.gk !== k) {
        c.smash.gk = k;
        c.smash.gBest = bd;
        c.smash.gAt = system.currentTick;
      } else if (bd < c.smash.gBest - 0.4) {
        c.smash.gBest = bd;
        c.smash.gAt = system.currentTick;
      } else if (system.currentTick - c.smash.gAt > 80) {
        skip.add(k); // 4 s without getting closer: it can't reach that one, so the next
        c.smash.gk = null;
        return left;
      }
      const ax = e.location.x - (best.q.x + 0.5);
      const az = e.location.z - (best.q.z + 0.5);
      const n = Math.hypot(ax, az) || 1;
      c.smash.goal = { x: best.q.x + 0.5 + (ax / n) * 1.6, y: Math.floor(e.location.y), z: best.q.z + 0.5 + (az / n) * 1.6 };
      return left;
    }
    if (!work.length) {
      c.smash.goal = null;
      if (best) work = [best];
      c.smash.cur = best ? best.q : null;
    }
    left = Math.max(left, work.length);
  } else {
    const cells = breachCells(e, T, 0);
    const near = new Map(); // depth layer -> cells
    for (const q of cells) {
      const b = solidAt(q);
      if (!b) continue;
      left++;
      const k = Math.round(Math.hypot(q.x + 0.5 - e.location.x, q.z + 0.5 - e.location.z));
      if (!near.has(k)) near.set(k, []);
      near.get(k).push({ q, b });
    }
    if (near.size) work = near.get(Math.min(...near.keys())); // the face of the doorway nearest it
  }
  if (!work.length) {
    if (demolish && c.wreck) c.wreck.flat = (c.wreck.flat || 0) + 1;
    endSmash(e, c, demolish ? 0 : SMASH_COOLDOWN_SECS); // nothing left to break: stop, and do something else
    return 0;
  }
  if (demolish && c.wreck) c.wreck.flat = 0;
  const power = (SMASH_SWING_TICKS / 20) * (c.wreck ? WRECK_SPEED : 1);
  punchPulse(e);
  const hitOne = (q, b, share) => {
    const key = q.x + "," + q.y + "," + q.z;
    const h = c.hits[key] || (c.hits[key] = { need: hitsFor(b.typeId), n: 0 });
    if (h.need === null) return false;
    h.n += power * share;
    if (h.n < h.need || !breakOk(1)) return false;
    destroyBlock(dim, q, true); // the real break: its sound, its particles, its drop
    delete c.hits[key];
    return true;
  };
  let broke = 0;
  let stone = false;
  for (const { q, b } of work) {
    try {
      dim.playSound(hitSound(b.typeId), { x: q.x + 0.5, y: q.y + 0.5, z: q.z + 0.5 }, { pitch: 0.6 + Math.random() * 0.2, volume: 1.4 });
      dim.spawnParticle("minecraft:basic_crit_particle", { x: q.x + 0.5, y: q.y + 0.5, z: q.z + 0.5 });
    } catch (err) {}
    if (!/planks|log|wood|door|fence|chest|barrel|glass|pane|gate|wool/.test(b.typeId)) stone = true;
    if (hitOne(q, b, 1)) broke++;
    if (demolish) {
      // the blocks around the one it hits crack too (a fist that size doesn't hit one block cleanly)
      for (const [ox, oy, oz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const n = { x: q.x + ox, y: q.y + oy, z: q.z + oz };
        const nb = solidAt(n);
        if (nb && hitOne(n, nb, PUNCH_SPLASH)) broke++;
      }
    }
  }
  if (broke) {
    slamFx(e, stone);
    c.stuck = 0;
  }
  return left - broke;
}
system.runInterval(() => {
  const t = system.currentTick;
  for (const [id, e] of smashers) {
    const c = critters.get(id);
    if (!c || !c.smash || !e || e.isValid === false || c.m !== "rage") {
      smashers.delete(id);
      if (c && c.smash && e && e.isValid !== false) endSmash(e, c);
      else if (c) c.smash = null;
      try {
        if (e && e.isValid !== false) setProp(e, "vc:smash", false);
      } catch (err) {}
      continue;
    }
    try {
      if (t - c.smash.t0 > SMASH_MAX_SECS * 20) {
        endSmash(e, c); // never longer than this, whatever is going on
        c.alt = t + 160;
        continue;
      }
      const T = entityById(c.vic);
      if (c.smash.mode === "demolish") {
        const g = c.smash.goal;
        if (g && Math.hypot(g.x - e.location.x, g.z - e.location.z) > 2.2) cwalk(e, g, CHASE_PUSH, c.w || (c.w = {})); // walks up to the next block
        else if (g) holdStill(e, g.x, g.z);
        else holdStill(e, e.location.x + 1, e.location.z);
      } else {
        if (!T) {
          endSmash(e, c);
          continue;
        }
        holdStill(e, T.location.x, T.location.z); // faces them, and doesn't walk off
      }
      if (t < c.smash.nx) continue;
      c.smash.nx = t + SMASH_SWING_TICKS;
      slam(e, c, T);
    } catch (err) {
      smashers.delete(id);
      try {
        setProp(e, "vc:smash", false);
      } catch (err2) {}
      c.smash = null;
    }
  }
}, 2);
// ---- destruction mode. A long night chase makes it lose its temper: it screams, then goes for the nearest village or
// anything built and wrecks it, breaking whatever is in its way. It never lasts longer than DESTROY_MAX_SECS, and each
// 10 s it may lose interest: it kills what is near and goes home.
let BUILD_IDS = null;
function buildIds() {
  if (BUILD_IDS) return BUILD_IDS;
  try {
    BUILD_IDS = MC.BlockTypes.getAll()
      .map((t) => t.id)
      .filter((id) => BUILT_RE.test(id) && !/spawner|portal|bed_rock|pointed|dripstone|stone_button|infested|rooted|mud_brick_wall/.test(id));
  } catch (err) {
    BUILD_IDS = ["minecraft:oak_planks", "minecraft:spruce_planks", "minecraft:birch_planks", "minecraft:oak_door", "minecraft:glass", "minecraft:glass_pane", "minecraft:cobblestone", "minecraft:crafting_table", "minecraft:oak_fence", "minecraft:white_wool", "minecraft:bookshelf", "minecraft:chest"];
  }
  return BUILD_IDS;
}
// the nearest built block to a spot (player-built or not), or null
function nearestBuilt(dim, at, R, avoid, keep) {
  try {
    const vol = new MC.BlockVolume({ x: Math.floor(at.x - R), y: Math.floor(at.y - 10), z: Math.floor(at.z - R) }, { x: Math.floor(at.x + R), y: Math.floor(at.y + 14), z: Math.floor(at.z + R) });
    let best = null;
    let bd = Infinity;
    let n = 0;
    for (const l of dim.getBlocks(vol, { includeTypes: buildIds() }, true).getBlockLocationIterator()) {
      if (++n > 2500) break;
      const d = Math.hypot(l.x + 0.5 - at.x, l.z + 0.5 - at.z);
      if (d < bd && (!keep || keep(l)) && !ownSpace(l.x, l.y, l.z) && !(avoid || []).some((a) => Math.hypot(a.x - l.x, a.z - l.z) < DESTROY_SWEEP + 3)) {
        bd = d;
        best = { x: l.x + 0.5, y: l.y, z: l.z + 0.5, what: "a building" };
      }
    }
    return best;
  } catch (err) {
    return null;
  }
}
// the village a wrecker means to flatten: the villagers within reach of the nearest one, their middle and how far they
// spread (plus a margin for the houses at the edge). Null when there are no villagers near.
function wreckVillage(e) {
  const dim = e.dimension;
  const all = [];
  for (const type of TYPES) {
    try {
      for (const v of dim.getEntities({ type, location: e.location, maxDistance: DESTROY_FIND_R * 3 })) all.push(v.location);
    } catch (err) {}
  }
  if (!all.length) {
    // no villagers in sight: the nearest village the mod knows of, walked to from afar (owner, Dec 15: it wrecked a box by the player)
    let best = null;
    let bd = DESTROY_TRAVEL_R;
    for (const v of vil.v || []) {
      if (v.d && v.d !== dim.id) continue;
      const d = Math.hypot(v.x - e.location.x, v.z - e.location.z);
      if (d < bd) {
        bd = d;
        best = v;
      }
    }
    return best ? { x: best.x, y: e.location.y, z: best.z, r: DESTROY_VILLAGE_R[1], far: true } : null;
  }
  all.sort((a, b) => dist(a, e.location) - dist(b, e.location));
  const near = all.filter((l) => Math.hypot(l.x - all[0].x, l.z - all[0].z) < DESTROY_VILLAGE_R[1]);
  const x = near.reduce((a, l) => a + l.x, 0) / near.length;
  const z = near.reduce((a, l) => a + l.z, 0) / near.length;
  const y = near.reduce((a, l) => a + l.y, 0) / near.length;
  const r = Math.min(DESTROY_VILLAGE_R[1], Math.max(DESTROY_VILLAGE_R[0], Math.max(...near.map((l) => Math.hypot(l.x - x, l.z - z))) + DESTROY_VILLAGE_MARGIN));
  return { x, y, z, r };
}
// the next thing to wreck inside the village: a villager close by first, else the nearest built block (searched
// near the wrecker first, then wider, so a big village is taken house by house), never one it already flattened
function villageTarget(e, V, avoid) {
  const dim = e.dimension;
  const inV = (l) => Math.hypot(l.x - V.x, l.z - V.z) <= V.r;
  for (const type of TYPES) {
    try {
      for (const v of dim.getEntities({ type, location: e.location, maxDistance: 5, closest: 1 })) if (inV(v.location)) return { x: v.location.x, y: v.location.y, z: v.location.z, what: "a villager" }; // only one right beside it: the houses are what it came for
    } catch (err) {}
  }
  const at = { x: e.location.x, y: V.y, z: e.location.z };
  for (const R of [12, 24, Math.ceil(V.r * 2)]) {
    const b = nearestBuilt(dim, at, R, avoid, inV);
    if (b) return b;
  }
  return null;
}
// where a wrecker goes: a village if there is one, else anything built near it or near who it hunts, else nobody
function wreckTarget(e, T, avoid) {
  const dim = e.dimension;
  let best = null;
  let bd = Infinity;
  for (const type of TYPES) {
    try {
      for (const v of dim.getEntities({ type, location: e.location, maxDistance: DESTROY_FIND_R * 3 })) {
        const d = dist(v.location, e.location);
        if (d < bd && !(avoid || []).some((a) => Math.hypot(a.x - v.location.x, a.z - v.location.z) < DESTROY_SWEEP + 8)) {
          bd = d;
          best = { x: v.location.x, y: v.location.y, z: v.location.z, what: "a village" };
        }
      }
    } catch (err) {}
  }
  return best || nearestBuilt(dim, e.location, DESTROY_FIND_R, avoid) || (T ? nearestBuilt(dim, T.location, DESTROY_FIND_R, avoid) : null);
}
// the tester's and the self test's way in: rage now, hardened for the whole wreck so daylight can't end the test
// (the earlier test only hardened it for RAGE_HARD_SECS, so by day the wreck stopped after the first structure)
function forceWreck(e, c, T) {
  if (!RAGING.includes(c.m)) startRage(e, c, T, system.currentTick, nowTicks());
  const real = system.currentTick;
  c.m = "rage";
  c.hardUsed = true;
  c.hard = real + (DESTROY_VILLAGE_SECS + 30) * 20;
  c.hardOn = true;
  setProp(e, "vc:hardened", true);
  c.wrecked = true;
  if (!c.wreck) beginWreck(e, c, T, real);
}
function beginWreck(e, c, T, real) {
  stopChase(e, c);
  endSmash(e, c, 0);
  const vil = wreckVillage(e);
  c.wreck = { until: real + (vil ? DESTROY_VILLAGE_SECS : DESTROY_MAX_SECS) * 20, tgt: null, tk: -999, next: real + 200, done: [], vil };
  c.angry = true;
  c.drvUntil = real + DESTROY_MAX_SECS * 20 + 100;
  c.w = {};
  scream(e);
  system.runTimeout(() => {
    try {
      scream(e);
    } catch (err) {}
  }, 40);
  dbg("a cave critter loses its temper: destruction mode");
}
// it is done: whatever is near is dead, and it goes home
function endWreck(e, c, kill) {
  if (!c.wreck) return;
  c.wreck = null;
  c.drvUntil = 0;
  endSmash(e, c, 0);
  cwalks.delete(e.id);
  if (!kill) return;
  try {
    for (const x of e.dimension.getEntities({ location: e.location, maxDistance: 7 })) {
      if (x.id === e.id || x.typeId === "minecraft:player" || x.typeId === CRITTER_TYPE || x.typeId === SMALL_TYPE || x.typeId === "minecraft:item" || x.typeId === "minecraft:xp_orb") continue;
      try {
        x.kill();
      } catch (err) {}
    }
  } catch (err) {}
  scream(e);
}
function wreckStep(e, c, T, real) {
  const W = c.wreck;
  const p = e.location;
  if (real >= W.until) {
    endWreck(e, c, true);
    return endRage(e, c);
  }
  if (real >= W.next) {
    W.next = real + 200;
    if (!W.vil && Math.random() < DESTROY_BORED) {
      endWreck(e, c, true); // loses interest
      return endRage(e, c);
    }
  }
  // anything alive within reach is struck down, whatever it is
  if (!(W.hit > real)) {
    try {
      for (const x of e.dimension.getEntities({ location: p, maxDistance: 3 })) {
        if (x.id === e.id || x.typeId === CRITTER_TYPE || x.typeId === SMALL_TYPE || x.typeId === "minecraft:item" || x.typeId === "minecraft:xp_orb" || !x.getComponent("minecraft:health")) continue;
        x.applyDamage(RAGE_DAMAGE, { cause: "entityAttack", damagingEntity: e });
        W.hit = real + 14;
        strike(e);
        break;
      }
    } catch (err) {}
  }
  if (c.smash) return; // mid-slam
  if (!W.tgt || real - W.tk > 120 || Math.hypot(W.tgt.x - p.x, W.tgt.z - p.z) < DESTROY_SWEEP + 1) {
    const arrived = W.tgt && Math.hypot(W.tgt.x - p.x, W.tgt.z - p.z) < DESTROY_SWEEP + 1;
    if (arrived) {
      // at the structure: flatten what is built around it; when nothing is left it picks the next
      const left = W.flat >= 2 ? null : nearestBuilt(e.dimension, p, DESTROY_SWEEP + 1);
      if (left) return beginSmash(e, c, "demolish");
      if (W.tgt.what !== "a villager") W.done.push({ x: p.x, z: p.z }); // this one is flat: on to the next (a villager's spot isn't a house)
      W.flat = 0;
    }
    if (W.vil && W.vil.far) {
      // still on its way there: once close, it sizes the village up from its villagers
      if (Math.hypot(W.vil.x - p.x, W.vil.z - p.z) < 40) W.vil = wreckVillage(e) || W.vil;
      if (W.vil.far) {
        if (!arrived && Math.hypot(W.vil.x - p.x, W.vil.z - p.z) < 40) W.vil.far = false; // nobody home: wreck the houses anyway
        W.tgt = W.vil.far ? { x: W.vil.x, y: p.y, z: W.vil.z, what: "the way to a village" } : null;
      }
    }
    if (!W.tgt || W.tgt.what !== "the way to a village") W.tgt = W.vil ? villageTarget(e, W.vil, W.done) : null; // no village: nothing it means to wreck
    W.tk = real;
    if (!W.tgt) {
      // nothing built anywhere near (or the whole village is flat): it has no reason to stay angry
      endWreck(e, c, true);
      return endRage(e, c);
    }
  }
  // on the way: a wall ahead is smashed (no waiting, no cooldown), otherwise it walks
  const probe = { location: W.tgt };
  const wall = wallAhead(e, probe, 0);
  c.stuck = c.px !== undefined && Math.hypot(p.x - c.px, p.z - c.pz) < 0.5 ? (c.stuck || 0) + 1 : 0;
  c.px = p.x;
  c.pz = p.z;
  if (wall.core && c.stuck >= 1 && W.tgt.what !== "the way to a village") return beginSmash(e, c, "wall");
  if (c.stuck >= 2 && ledgeClimb(e, c, W.tgt, real)) return;
  cwalk(e, W.tgt, CHASE_PUSH, c.w);
}
// a script blow: the attack animation (no native swing to play it)
function strike(e) {
  setProp(e, "vc:strike", true);
  system.runTimeout(() => {
    try {
      if (e.isValid) setProp(e, "vc:strike", false);
    } catch (err) {}
  }, 10);
}
// ---- the ledge climb (owner, Dec 15): a ledge 2 or 3 blocks high next to it, facing where it wants to go. It needs the ledge
// block and the one beyond it to stand on, 2 blocks of air above both, and headroom where it stands, so it never squeezes
// through a 1-block gap just because there is room on the other side. It grips the edge, hauls itself up and steps on.
function ledgeSpot(e, goal) {
  const dim = e.dimension;
  const p = e.location;
  const bx = Math.floor(p.x);
  const by = Math.floor(p.y + 0.01);
  const bz = Math.floor(p.z);
  const solid = (x, y, z) => {
    const b = dim.getBlock({ x, y, z });
    return !!b && !b.isAir && !b.isLiquid && !/grass$|short_grass|tall_grass|fern|flower|torch|snow_layer|carpet|button|sign|vine|sapling/.test(b.typeId);
  };
  const air = (x, y, z) => {
    const b = dim.getBlock({ x, y, z });
    return !!b && (b.isAir || /grass$|short_grass|tall_grass|fern|flower|snow_layer|vine/.test(b.typeId));
  };
  const ga = Math.atan2(goal.z - p.z, goal.x - p.x);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort((a, b) => Math.abs(Math.atan2(Math.sin(Math.atan2(a[1], a[0]) - ga), Math.cos(Math.atan2(a[1], a[0]) - ga))) - Math.abs(Math.atan2(Math.sin(Math.atan2(b[1], b[0]) - ga), Math.cos(Math.atan2(b[1], b[0]) - ga))));
  for (const [dx, dz] of dirs.slice(0, 3)) {
    // the wall may be right against it or a block away: a critter that stops short of the face (its hitbox is wide) still has to climb it
    for (const r of [1, 2]) {
      const lx = bx + dx * r;
      const lz = bz + dz * r;
      const ex = bx + dx * (r - 1); // the cell it hauls itself up in, against the wall
      const ez = bz + dz * (r - 1);
      for (const h of LEDGE_HEIGHTS) {
        try {
          let wall = true;
          for (let k = 0; k < h; k++) if (!solid(lx, by + k, lz)) wall = false;
          if (!wall) continue;
          // the ledge block and the next one on both have something to stand on and 2 blocks of air above
          if (!solid(lx + dx, by + h - 1, lz + dz)) continue;
          let ok = true;
          for (const [cx2, cz2] of [[lx, lz], [lx + dx, lz + dz]]) for (let k = 0; k < 2; k++) if (!air(cx2, by + h + k, cz2)) ok = false;
          // headroom to haul itself up where it stands (and, a block short of the wall, in the cell between)
          for (let y = by + 3; y <= by + h + 2 && ok; y++) if (!air(bx, y, bz) || !air(ex, y, ez)) ok = false; // it is 3 tall: room above its head to rise h
          if (r > 1) for (let y = by; y < by + 3 && ok; y++) if (!air(ex, y, ez)) ok = false; // the gap cell is clear
          if (ok) return { x: lx + dx * 0.5 + 0.5, y: by + h, z: lz + dz * 0.5 + 0.5, h, dx, dz, r };
        } catch (err) {}
      }
    }
  }
  return null;
}
function ledgeClimb(e, c, goal, real) {
  if (c.climbUntil > real || (c.climbCool || 0) > real) return c.climbUntil > real;
  if (goal.y !== undefined && goal.y - e.location.y < 1 && c.stuck < 2) return false;
  const L = ledgeSpot(e, goal);
  if (!L) {
    c.climbCool = real + 20;
    return false;
  }
  stopChase(e, c);
  cwalks.delete(e.id);
  const from = { ...e.location };
  const T = LEDGE_TICKS;
  c.climbUntil = real + T + 4;
  c.climbCool = real + T + 40;
  setProp(e, "vc:climbing", true);
  faceTo(e, from.x + L.dx * 5, from.z + L.dz * 5);
  const edge = { x: Math.floor(from.x) + 0.5 + L.dx * (L.r - 1 + 0.35), z: Math.floor(from.z) + 0.5 + L.dz * (L.r - 1 + 0.35) };
  let k = 0;
  const id = system.runInterval(() => {
    try {
      if (!e.isValid || ++k > T) {
        system.clearRun(id);
        if (e.isValid) setProp(e, "vc:climbing", false);
        return;
      }
      const f = k / T;
      // two thirds of the time hauling up against the face, the rest rolling forward onto the ledge
      const up = Math.min(1, f / 0.66);
      const fw = Math.max(0, (f - 0.66) / 0.34);
      const x = edge.x + (L.x - edge.x) * fw;
      const z = edge.z + (L.z - edge.z) * fw;
      const y = from.y + (L.y + 0.05 - from.y) * (1 - (1 - up) * (1 - up));
      e.teleport({ x: k === 1 ? from.x : x, y, z: k === 1 ? from.z : z }, { keepVelocity: false, rotation: { x: 0, y: (Math.atan2(-L.dx, L.dz) * 180) / Math.PI } });
    } catch (err) {
      system.clearRun(id);
    }
  }, 1);
  dbg("a cave critter climbs a " + L.h + "-block ledge");
  return true;
}
function rageStep(e, c, now, real, night) {
  const T = entityById(c.vic);
  const p = e.location;
  const sun = inSun(e, now, 2.5);
  if (!T || (T.getComponent && healthShare(T) <= 0) || T.dimension.id !== e.dimension.id || dist(T.location, p) > RAGE_GIVE_UP) {
    // destruction mode doesn't need its quarry: it has the whole village to wreck (owner, Dec 14). The sun still stops it.
    if (c.wreck && c.m === "rage" && !(sun && !(c.hard > real) && !(c.imm > real))) return wreckStep(e, c, null, real);
    endWreck(e, c, false);
    return endRage(e, c);
  }
  if (c.m !== "rage") {
    endSmash(e, c, 0);
    stopChase(e, c);
    endWreck(e, c, false);
  }
  if (c.climbUntil > real) return; // mid-climb
  if (c.m === "windup") {
    holdStill(e, T.location.x, T.location.z);
    if (real >= c.until) {
      c.m = "rage";
      c.chase0 = real;
    }
    return;
  }
  if (c.m === "agony") {
    holdStill(e, p.x + 1, p.z);
    if (real < c.until) return;
    c.hard = real + RAGE_HARD_SECS * 20; // hardened skin: the sun can't stop it for a while
    setProp(e, "vc:hardened", true);
    c.m = "rage";
    return;
  }
  const hard = c.hard > real;
  if (c.hard && !hard && c.hardOn) {
    c.hardOn = false;
    setProp(e, "vc:hardened", false);
  }
  if (hard) c.hardOn = true;
  // "they hate the fact that you can see them": looked at, it begs you to look away
  if (c.m === "rage" && T.typeId === "minecraft:player" && real >= (c.voiceAt || 0) && seenBy(T, e)) {
    c.voiceAt = real + 20 * (12 + Math.floor(Math.random() * 12));
    critterVoice(e, "look");
  }
  if (c.m === "rage" && real >= (c.growlAt || 0)) {
    // a low growl every few seconds while it hunts (tools/gen_sounds.py, Dec 8)
    c.growlAt = real + 100 + Math.floor(Math.random() * 140);
    try {
      e.dimension.playSound("vc.cave_critter.growl", p, { pitch: 0.92 + Math.random() * 0.16, volume: 2.2 });
    } catch (err) {}
  }
  // the sun
  if (c.m === "rage" && sun && !hard && !(c.imm > real)) {
    endSmash(e, c, 0);
    stopChase(e, c);
    endWreck(e, c, false);
    if (!c.hardUsed) {
      c.hardUsed = true;
      c.m = "agony";
      c.until = real + RAGE_AGONY_SECS * 20;
      scream(e);
      critterVoice(e, "noo");
      return;
    }
    // softened: it panics. Strong enough, it stalks you from the shade; hurt, it hides till it can go home
    c.m = healthShare(e) >= RAGE_STALK_HEALTH ? "stalk" : "hide";
    c.shade = findShade(e, 20, 3);
    c.w = {};
  }
  if (c.m === "stalk" || c.m === "hide") {
    if (night) {
      if (c.m === "hide") return endRage(e, c); // dark again: safe to go home
      c.m = "rage";
      return;
    }
    if (!c.shade || (sun && Math.hypot(c.shade.x - p.x, c.shade.z - p.z) < 1.5)) c.shade = findShade(e, 20, 3);
    if (sun && c.shade) {
      cwalk(e, c.shade, CHASE_PUSH, c.w);
      try {
        if (!(c.burn > real)) {
          e.setOnFire(2, true);
          c.burn = real + 40;
        }
      } catch (err) {}
      return;
    }
    stillCritter(e);
    faceTo(e, T.location.x, T.location.z); // in the shadows, watching
    if (c.m === "stalk" && dist(T.location, p) < 48 && Math.random() < 0.08) {
      c.imm = real + RAGE_SPRINT_SECS * 20; // a dash across the open ground towards you
      c.m = "rage";
      c.w = {};
      scream(e);
    }
    return;
  }
  // the chase
  if (c.imm && c.imm <= real && sun) {
    c.imm = 0;
    c.m = "stalk";
    c.shade = findShade(e, 20, 3);
    return;
  }
  // a long night chase: it loses its temper
  if (night && !c.wreck && !c.wrecked && real - (c.chase0 || real) > DESTROY_AFTER_SECS * 20) {
    c.wrecked = true;
    beginWreck(e, c, T, real);
  }
  if (c.wreck) return wreckStep(e, c, T, real);
  const d = dist(T.location, p);
  const dh = Math.hypot(T.location.x - p.x, T.location.z - p.z);
  const moved = c.px === undefined ? 9 : Math.hypot(p.x - c.px, p.z - c.pz); // blocks in the last second
  c.px = p.x;
  c.pz = p.z;
  if (c.smash) return;
  const drv = real < (c.drvUntil || 0) || real < (c.alt || 0); // the script is walking it for a while
  if (drv && c.nat) stopChase(e, c);
  if (!drv && !c.nat && dh <= RAGE_NATIVE_R) startChase(e, c, T);
  else if (c.nat && dh > RAGE_NATIVE_R + 10) stopChase(e, c);
  // stuck = barely moving this second, or going nowhere over the last few seconds (pacing back and forth at a wall is stuck too)
  const trail = (c.trail = c.trail || []);
  trail.push({ x: p.x, z: p.z });
  if (trail.length > 4) trail.shift();
  const going = trail.length >= 4 && Math.hypot(p.x - trail[0].x, p.z - trail[0].z) < 1.5;
  const stalled = d > 2.8 && (moved < 0.5 || going);
  c.stuck = stalled ? (c.stuck || 0) + 1 : 0;
  // up onto a ledge 2-3 blocks high when its prey is up there or out of reach (owner, Dec 15)
  if ((c.stuck >= 1 || (dh < 10 && T.location.y - p.y >= 1.5)) && ledgeClimb(e, c, T.location, real)) return;
  // a wall in the way is smashed, after a few seconds (more by night); with room to move it never smashes
  if (c.stuck >= RAGE_STUCK_SECS && real >= c.breakAt && real >= (c.smashCool || 0) && real >= (c.noSmash || 0)) {
    const w = wallAhead(e, T, c.wide || 0);
    if (w.core) {
      if (!c.angry) {
        c.angry = true;
        scream(e); // it's had enough of waiting
      }
      return beginSmash(e, c, "wall");
    }
    if (w.hard) c.noSmash = real + 400; // only things it cannot break: don't keep trying
  }
  // a native chase that isn't getting anywhere (and isn't blocked): the script takes over for a while
  if (c.nat) {
    c.slow = d > 4 && moved < 1.2 ? (c.slow || 0) + 1 : 0;
    if (c.slow >= 5) {
      c.slow = 0;
      c.alt = real + 160;
      stopChase(e, c);
      if (!(c.stallSaid > real)) dbg("native chase stalled: the script walks it for 8 s");
      c.stallSaid = real + 1200; // said once a minute at most
    }
  }
  if (!c.nat) {
    cwalk(e, T.location, CHASE_PUSH, c.w);
    // in reach: the script swings for it
    if (d < 2.6 && Math.abs(T.location.y - p.y) < 2.5 && !(c.hitAt > real)) {
      c.hitAt = real + 16;
      try {
        T.applyDamage(RAGE_DAMAGE, { cause: "entityAttack", damagingEntity: e });
      } catch (err) {}
      strike(e);
    }
  }
}
// ---- the hush (v0.48): one sound near a nest and the whimpering stops. Every head twists round to stare at you.
// A few more sounds are tolerated (HUSH_TRIES); the last of them, or any light put down, starts the chase.
// Works for every Cave Critter, from a meteor site or a spawn egg alike.
const ROCK_SET = new Set(ROCK_BLOCKS);
const hushes = new Map(); // player id -> { tries, last, music }
const stepFrom = new Map(); // player id -> last second's position
const HARD_FLOOR = /stone|deepslate|tuff|andesite|diorite|granite|calcite|basalt|blackstone|gravel|cobble|brick|obsidian|sandstone|terracotta|dripstone|netherrack|_ore$|rocks_/;
const CALM = new Set(["sleep", "home", "roam", "hunt", "stare", "den", "shade"]);
// calm Cave Critters that can hear a sound made here
function earshot(dim, l) {
  try {
    return dim.getEntities({ type: CRITTER_TYPE, location: l, maxDistance: HUSH_HEAR_R }).filter((x) => {
      const c = critters.get(x.id);
      return !c || CALM.has(c.m);
    });
  } catch (err) {
    return [];
  }
}
// silence the world for players near the nest: no music, no lingering sounds
function silence(dim, l) {
  for (const p of world.getPlayers()) {
    try {
      if (p.dimension.id !== dim.id || dist(p.location, l) > HUSH_STARE_R) continue;
      p.runCommand("stopsound @s");
      p.runCommand("music stop 0.5");
    } catch (err) {}
  }
}
function neckCrack(e) {
  try {
    e.dimension.playSound("dig.stone", e.location, { pitch: 0.5 + Math.random() * 0.15, volume: 0.8 });
  } catch (err) {}
}
function caveNoise(player, l, kind) {
  const dim = player.dimension;
  const nest = earshot(dim, l);
  if (!nest.length) return;
  const real = system.currentTick;
  const wake = () => {
    hushes.delete(player.id);
    for (const x of nest) {
      const c = critters.get(x.id) || { m: "sleep", w: {} };
      critters.set(x.id, c);
      startRage(x, c, player, real, nowTicks());
    }
    dbg("the nest wakes: " + kind);
  };
  if (kind === "light") return wake();
  // the way a warden hears: every sound adds anger (35, a projectile 10), it drains 1 a second (hushStep), and at 80 it hunts
  let H = hushes.get(player.id);
  if (!H) hushes.set(player.id, (H = { tries: 0, anger: 0, last: -1e9, music: real, at: { x: l.x, y: l.y, z: l.z }, d: dim.id }));
  if (real - H.last < HUSH_GAP_SECS * 20) return; // vibrations closer together than this count once
  H.last = real;
  H.tries++;
  H.at = { x: l.x, y: l.y, z: l.z };
  H.anger = Math.min(HUSH_ANGER_MAX, H.anger + (kind === "projectile" ? HUSH_ANNOY_PROJECTILE : HUSH_ANNOY));
  if (H.anger >= HUSH_ANGRY_AT) return wake();
  // every critter in earshot freezes and turns its head to the one who made the sound
  for (const x of nest) {
    if (isEncased(x)) continue; // frozen in the web: it does not turn its head
    const c = critters.get(x.id) || { m: "sleep", w: {} };
    critters.set(x.id, c);
    if (c.m !== "stare") c.prev = c.m;
    c.m = "stare";
    c.vic = player.id;
    c.until = real + Math.max(20, H.anger / HUSH_ANGER_DECAY) * 20; // as long as the anger lasts
    stillCritter(x); // frozen where it is; a sleeper stays "asleep" for the animation so it goes straight to the stare, never through the wake-up
    setProp(x, "vc:staring", true);
    stareAt(x, player);
    neckCrack(x);
  }
  silence(dim, l);
  try {
    player.onScreenDisplay.setActionBar(H.anger < HUSH_LISTEN_ANGRY ? "§7...they heard you." : "§8Don't. Make. A. Sound.");
  } catch (err) {}
  if (H.anger >= HUSH_LISTEN_ANGRY && nest.length) {
    try {
      nest[0].dimension.playSound("vc.cave_critter.growl", nest[0].location, { pitch: 0.8, volume: 0.6 }); // "listening_angry"
    } catch (err) {}
  }
  dbg("hush: anger " + H.anger + "/" + HUSH_ANGRY_AT + " (" + kind + ")");
}
// head yaw/pitch toward the target, relative to the body. Behind it, the head goes the long way round (up to 225°)
function stareAt(e, T) {
  const p = e.location;
  const dx = T.location.x - p.x;
  const dz = T.location.z - p.z;
  const want = (Math.atan2(-dx, dz) * 180) / Math.PI;
  // Dec 14: "they all stood up but no one was looking at me". The head twist was relative to a body yaw that could be anything,
  // so now the whole body turns to face the one who made the noise and the head only adds the up/down look.
  try {
    e.setRotation({ x: 0, y: want });
  } catch (err) {}
  const rel = 0;
  const dy = T.location.y + 1.6 - (p.y + 2.7);
  const pitch = Math.max(-70, Math.min(70, (-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI));
  setProp(e, "vc:stare_yaw", Math.round(rel));
  setProp(e, "vc:stare_pitch", Math.round(pitch));
}
function endStare(e, c) {
  setProp(e, "vc:staring", false);
  setProp(e, "vc:stare_yaw", 0);
  setProp(e, "vc:stare_pitch", 0);
  c.vic = null;
  c.m = c.prev === "den" ? "den" : c.prev === "sleep" ? "sleep" : "home";
  if (c.m !== "home") setProp(e, "vc:sleeping", true);
}
// frozen where it stands (nothing moves a critter on its own now: no vanilla wandering or looking about)
function freeze(e) {
  stillCritter(e);
}
function stareStep(e, c, real) {
  const T = entityById(c.vic);
  if (!T || real > c.until || T.dimension.id !== e.dimension.id || dist(T.location, e.location) > HUSH_STARE_R + 20) return endStare(e, c);
  freeze(e);
  stareAt(e, T);
}
// ======================================================================
// ---- Vaccines (v0.48). The Culture Incubator is a bottle on an iron ring and legs (block states vc:stage, vc:egg):
//   0 empty -> 1 water (a bucket, or 3 water bottles) -> 2 an egg in it -> 3 a blood sample injected, growing: sugar every day
//   -> 4 foul water, particles (done) -> 5 boiled by a campfire underneath: the egg hangs in opaque water
// A syringe draws a raw vaccine (stage 5) or a live culture (stage 4, dangerous). A regular egg gives 1 syringe, a large egg 5
// (force-fed chicken), a Cave Critter egg 15 (nest). At a lab bench raw syringes are poured into a vial (5 doses) with up to 3 adjuvants.
// Vaccines spoil: syringes fast, glass vials slowly, iron-sealed vials longest, copper-sealed 25% less (the seal oxidises).
// A vaccinated villager keeps st.vax = [[strain, until, potency, broad, from]]; infect() and startNoro() consult it.
// ======================================================================
const INC_PREFIX = "vc:inc|";
const EGG_IDS = new Set(Object.keys(VAX_EGG_KIND));
const VIAL_TYPES = ["vc:vial", "vc:vial_iron", "vc:vial_copper"];
const FILLED_VIALS = ["vc:vaccine_vial", "vc:vaccine_vial_iron", "vc:vaccine_vial_copper"];
const isVaxItem = (id) => id === "vc:raw_vaccine" || id === "vc:live_culture" || FILLED_VIALS.includes(id);
const vialKind = (id) => (id.endsWith("_iron") ? "iron" : id.endsWith("_copper") ? "copper" : "glass");
const incKey = (b) => INC_PREFIX + b.dimension.id + "|" + b.location.x + "," + b.location.y + "," + b.location.z;
function incGet(b) {
  try {
    const v = world.getDynamicProperty(incKey(b));
    return typeof v === "string" ? JSON.parse(v) : null;
  } catch (err) {
    return null;
  }
}
function incSet(b, d) {
  try {
    world.setDynamicProperty(incKey(b), d ? JSON.stringify(d) : undefined);
  } catch (err) {}
}
function incState(b, stage, egg) {
  try {
    let perm = b.permutation.withState("vc:stage", stage);
    if (egg !== undefined) perm = perm.withState("vc:egg", egg);
    b.setPermutation(perm);
  } catch (err) {}
}
function fireBelow(b) {
  try {
    const u = b.below();
    return !!u && (u.typeId === "minecraft:campfire" || u.typeId === "minecraft:soul_campfire") && u.permutation.getState("extinguished") === false;
  } catch (err) {
    return false;
  }
}
function aimedAtVaxBlock(p) {
  try {
    const h = p.getBlockFromViewDirection({ maxDistance: 6 });
    return !!h && !!h.block && (h.block.typeId === "vc:incubator" || h.block.typeId === "vc:lab_bench");
  } catch (err) {
    return false;
  }
}
function heldStack(p) {
  try {
    return invOf(p).getItem(p.selectedSlotIndex);
  } catch (err) {
    return null;
  }
}
function giveTo(p, it) {
  try {
    const rest = invOf(p).addItem(it);
    if (rest) p.dimension.spawnItem(rest, p.location);
  } catch (err) {}
}
// water bottles: a "minecraft:potion" whose effect is Water (the add-on's own water bottles are handled as items)
function isWaterBottle(it) {
  try {
    if (it.typeId !== "minecraft:potion") return false;
    const pc = it.getComponent("minecraft:potion");
    return !!pc && String(pc.potionEffectType.id).toLowerCase().includes("water");
  } catch (err) {
    return false;
  }
}
// a vaccine's numbers travel in the item's lore: "§8vx|strain|pot|days|broad|onset|gentle|trust|doses|goes-off (thousands of ticks)" plus readable lines
const TEMP = (f) => (f > 0.66 ? "Cool" : f > 0.33 ? "Warm" : "Hot");
const COND = (f) => (f > 0.66 ? "Fresh" : f > 0.33 ? "Warming" : "Overheating");
// 1 = just made (or kept cold), 0 = gone foul
function freshness(v, now) {
  if (!v.exp) return 1;
  const span = Math.max(1, v.exp - (v.made || v.exp - DAY));
  return clamp((v.exp - now) / span, 0, 1);
}
function vaxLore(v, now) {
  const hrs = v.onset * 24;
  const L = ["§7" + strainShort(v.sid), "§8vx|" + [v.sid, v.pot.toFixed(2), v.days.toFixed(1), v.broad.toFixed(2), v.onset.toFixed(2), v.gentle ? 1 : 0, v.trust.toFixed(2), v.doses, Math.round((v.exp || 0) / 10), Math.round((v.made || 0) / 10)].join("|")];
  if (v.live) return L.concat(["§cStill alive: not safe to inject", "§8Boil it first", ...(v.exp ? ["§8Temperature: " + TEMP(freshness(v, now ?? nowTicks())) + " §8(keep it cold)"] : [])]);
  L.push("§8Protection: " + Math.round(v.pot * 100) + "%", "§8Lasts: " + v.days.toFixed(1) + " days", "§8Works after: " + (hrs < 1.5 ? "about an hour" : Math.round(hrs) + " hours"));
  if (v.broad > 0) L.push("§8Related diseases: " + Math.round(v.broad * 100) + "%");
  if (v.gentle) L.push("§8Gentle: no sore arm");
  if (v.trust > 0) L.push("§8Villagers like it");
  if (v.exp) L.push("§8Condition: " + COND(freshness(v, now ?? nowTicks())) + " §8(keep it cold)");
  if (FILLED_VIALS.includes(v.type || "")) L.push("§8Doses: " + v.doses);
  return L;
}
function vaxOf(it) {
  try {
    for (const l of it.getLore() || []) {
      if (!l.startsWith("§8vx|")) continue;
      const q = l.slice(5).split("|");
      return { sid: q[0], pot: +q[1], days: +q[2], broad: +q[3], onset: +q[4], gentle: +q[5] === 1, trust: +q[6], doses: +q[7], exp: (+q[8] || 0) * 10, made: (+q[9] || 0) * 10, live: it.typeId === "vc:live_culture", type: it.typeId };
    }
  } catch (err) {}
  return null;
}
function vaxStack(typeId, v) {
  const it = new ItemStack(typeId, 1);
  v.type = typeId;
  try {
    it.setLore(vaxLore(v));
  } catch (err) {}
  return it;
}
const spoiled = (v, now) => !v.live && v.exp > 0 && now > v.exp;
// protection a villager has right now against a strain (0..1): same strain in full, related strains by relatedness x breadth
function vaxProtection(st, sid, now) {
  let best = 0;
  for (const v of st.vax || []) {
    if (now < v[4] || now > v[1]) continue;
    const k = v[0] === sid ? 1 : relatedness(v[0], sid) * v[3];
    best = Math.max(best, v[2] * k);
  }
  return best;
}
function vaxBlocks(st, sid, now) {
  if (!st.vax || !st.vax.length) return false;
  const pr = vaxProtection(st, sid, now);
  return pr > 0 && Math.random() < pr;
}
const incNote = (p, t) => bar(p, "§7" + t);
// growth is counted only while the culture has sugar (absolute time, so it also catches up after a chunk was unloaded)
function settle(d, now) {
  d.g = (d.g || 0) + Math.max(0, Math.min(now, d.fu || 0) - (d.l || now));
  d.l = now;
}
function hoursLeft(d, now) {
  return Math.max(0, Math.round(((d.fu || 0) - now) / (DAY / 24)));
}
function incubatorUse(p, b, id, it) {
  const now = nowTicks();
  const stage = b.permutation.getState("vc:stage") ?? 0;
  const dim = b.dimension;
  const at = { x: b.location.x + 0.5, y: b.location.y + 0.6, z: b.location.z + 0.5 };
  const snd = (name, o) => {
    try {
      dim.playSound(name, at, o);
    } catch (err) {}
  };
  let d = incGet(b) || {};
  if (stage === 0) {
    let add = 0;
    if (id === "minecraft:water_bucket") {
      add = VAX_WATER_BOTTLES;
      consumeHeld(p);
      giveTo(p, new ItemStack("minecraft:bucket", 1));
    } else if (it && isWaterBottle(it)) {
      add = 1;
      consumeHeld(p);
      giveTo(p, new ItemStack("minecraft:glass_bottle", 1));
    } else if (id && (EGG_IDS.has(id) || id === "vc:syringe" || id === "vc:blood_sample")) return incNote(p, "Add water first: a bucket, or " + VAX_WATER_BOTTLES + " water bottles.");
    else return incNote(p, "Empty. Pour in water: a bucket, or " + (d.w ? VAX_WATER_BOTTLES - d.w + " more water bottle(s)." : VAX_WATER_BOTTLES + " water bottles."));
    d.w = Math.min(VAX_WATER_BOTTLES, (d.w || 0) + add);
    snd("bucket.fill_water", { volume: 0.6 });
    if (d.w >= VAX_WATER_BOTTLES) {
      incState(b, 1);
      incSet(b, { w: d.w });
      return incNote(p, "The bottle is full. Now put an egg in.");
    }
    incSet(b, d);
    return incNote(p, d.w + "/" + VAX_WATER_BOTTLES + " bottles.");
  }
  if (stage === 1) {
    if (!id || VAX_EGG_KIND[id] === undefined) return incNote(p, "Water's in. Put an egg in: a regular egg gives 1 syringe, a large egg 5, a Cave Critter egg 15.");
    consumeHeld(p);
    incSet(b, { w: VAX_WATER_BOTTLES, n: VAX_EGG_DOSES[id] });
    incState(b, 2, VAX_EGG_KIND[id]);
    snd("random.pop", { pitch: 1.1 });
    return incNote(p, "The egg sinks. Inject a blood sample from a sick villager.");
  }
  if (!d.n) {
    incState(b, 0, 0);
    incSet(b, null);
    return incNote(p, "Something went wrong with the culture: it's been emptied out.");
  }
  if (stage === 2) {
    if (id !== "vc:blood_sample") return incNote(p, "An egg floats in clean water. Inject a blood sample.");
    let sid = "";
    try {
      sid = ((it.getLore() || [])[1] || "").replace(/^§8/, "");
    } catch (err) {}
    if (!sid || !(STRAINS[sid] || NORO[sid])) return incNote(p, "That sample isn't labelled: you can't tell what you'd be growing.");
    if (VAX_EXEMPT.includes(sid)) return bar(p, "§7Nothing grows from this sample. Whatever this is, an egg can't hold it.");
    consumeHeld(p);
    giveTo(p, new ItemStack("vc:syringe", 1)); // the empty syringe comes back
    incSet(b, { w: d.w, n: d.n, s: sid, g: 0, fu: 0, l: now });
    incState(b, 3);
    snd("random.fizz", { volume: 0.5, pitch: 1.4 });
    return bar(p, "§bInjected. §7The bacteria need sugar to breed: add some now, and again every day. (" + strainShort(sid) + ")");
  }
  if (stage === 3) {
    settle(d, now);
    if (id === "minecraft:sugar") {
      if ((d.fu || 0) - now > VAX_FEED_WINDOW * DAY) return incNote(p, "Plenty of sugar left in the water (" + hoursLeft(d, now) + " hours).");
      consumeHeld(p);
      d.fu = Math.max(now, d.fu || 0) + DAY;
      incSet(b, d);
      snd("random.pop", { pitch: 0.7 });
      return bar(p, "§bSugar stirred in. §7Growth " + Math.min(99, Math.floor((d.g / (VAX_GROW_DAYS * DAY)) * 100)) + "%: add more tomorrow.");
    }
    incSet(b, d);
    const pct = Math.min(99, Math.floor((d.g / (VAX_GROW_DAYS * DAY)) * 100));
    if (now >= (d.fu || 0)) return incNote(p, "Growth " + pct + "%. The bacteria have eaten all the sugar: add more.");
    return incNote(p, "Growth " + pct + "%. Sugar lasts about " + hoursLeft(d, now) + " more hours.");
  }
  if (id === "vc:syringe") {
    consumeHeld(p);
    const live = stage === 4;
    const v = { sid: d.s, pot: VAX_BASE.pot, days: VAX_BASE.days, broad: VAX_BASE.broad, onset: VAX_BASE.onset, gentle: false, trust: 0, doses: 1, live, exp: now + VAX_SHELF.syringe * DAY, made: now };
    giveTo(p, vaxStack(live ? "vc:live_culture" : "vc:raw_vaccine", v));
    d.n -= 1;
    if (d.n <= 0) {
      incSet(b, null);
      incState(b, 0, 0);
      bar(p, "§7That was the last of it. You empty the bottle out.");
    } else {
      incSet(b, d);
      bar(p, live ? "§cA live culture. Don't inject it: boil it first." : "§bRaw vaccine drawn. §7" + d.n + " left. It goes off in " + VAX_SHELF.syringe + " days: pour it into a vial at a lab bench.");
    }
    return;
  }
  if (stage === 4) return bar(p, "§2Foul-smelling: the culture is done. §7Light a campfire right under the bottle to boil it. (A syringe now draws it live.)");
  if (fireBelow(b)) return incNote(p, "Boiled. " + d.n + " syringe(s) left.");
  return incNote(p, "The egg hangs in opaque water: " + d.n + " syringe(s) left. Use an empty syringe.");
}
// the incubator, the lab bench: before the event so a thrown egg or a stray syringe use is cancelled
try {
  world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
    const b = ev.block;
    const p = ev.player;
    const it = ev.itemStack;
    const id = it && it.typeId;
    if (b.typeId === "vc:incubator") {
      const mine = id && (EGG_IDS.has(id) || VAX_EGG_KIND[id] !== undefined || id === "vc:blood_sample" || id === "vc:syringe" || id === "minecraft:sugar" || id === "minecraft:water_bucket" || id === "minecraft:bucket" || isWaterBottle(it) || TOOL_IDS.has(id));
      if (mine) ev.cancel = true;
      else if (id) return; // a block being placed against it, etc.
      const t = system.currentTick;
      if (t - (lastUse.get(p.id + "inc") ?? -100) < 4) return;
      lastUse.set(p.id + "inc", t);
      system.run(() => {
        try {
          incubatorUse(p, b, id, heldStack(p));
        } catch (err) {
          console.warn("[Cold] incubator: " + err);
        }
      });
    } else if (b.typeId === "minecraft:brewing_stand" && id === "vc:culture_bottle") {
      ev.cancel = true;
      const t = system.currentTick;
      if (t - (lastUse.get(p.id + "brew") ?? -100) < 10) return;
      lastUse.set(p.id + "brew", t);
      system.run(() => brewStart(p, b));
    } else if (b.typeId === "vc:lab_bench" && (id === "vc:live_culture" || id === "vc:blood_sample")) {
      ev.cancel = true;
      const t = system.currentTick;
      if (t - (lastUse.get(p.id + "dist") ?? -100) < 20) return;
      lastUse.set(p.id + "dist", t);
      system.run(() => distil(p));
    } else if (b.typeId === "vc:lab_bench" && id === "vc:raw_vaccine") {
      ev.cancel = true;
      const t = system.currentTick;
      if (t - (lastUse.get(p.id + "form") ?? -100) < 20) return;
      lastUse.set(p.id + "form", t);
      system.run(() => formulate(p));
    }
  });
} catch (e) {
  console.warn("[Cold] playerInteractWithBlock unavailable: " + e);
}
// each 2 seconds: the culture grows, turns foul, boils
system.runInterval(() => {
  let ids = [];
  try {
    ids = world.getDynamicPropertyIds().filter((k) => k.startsWith(INC_PREFIX));
  } catch (err) {
    return;
  }
  const now = nowTicks();
  for (const k of ids) {
    try {
      const [, dimId, pos] = k.split("|");
      const [x, y, z] = pos.split(",").map(Number);
      const dim = world.getDimension(dimId);
      const b = dim.getBlock({ x, y, z });
      if (!b) continue; // not loaded
      if (b.typeId !== "vc:incubator") {
        world.setDynamicProperty(k, undefined);
        continue;
      }
      const d = JSON.parse(world.getDynamicProperty(k));
      const stage = b.permutation.getState("vc:stage");
      const top = { x: x + 0.5, y: y + 1.0, z: z + 0.5 };
      if (stage === 3) {
        settle(d, now);
        if (d.g >= VAX_GROW_DAYS * DAY) {
          incState(b, 4);
          dim.playSound("random.orb", top, { volume: 0.4, pitch: 0.6 });
        }
        world.setDynamicProperty(k, JSON.stringify(d));
      } else if (stage === 4) {
        dim.spawnParticle("vc:haze_brown", top); // the foul smell
        if (fireBelow(b)) {
          d.heat = (d.heat || 0) + 2;
          dim.spawnParticle("minecraft:basic_smoke_particle", top);
          if (d.heat >= VAX_BOIL_SECS) {
            incState(b, 5);
            dim.playSound("random.fizz", top, { volume: 0.6, pitch: 0.8 });
          }
          world.setDynamicProperty(k, JSON.stringify(d));
        }
      } else if (stage === 5 && fireBelow(b)) dim.spawnParticle("minecraft:basic_smoke_particle", top);
    } catch (err) {}
  }
}, 40);
// the lab bench: pour raw syringes into a vial, choosing adjuvants
function formulate(p) {
  const held = heldStack(p);
  const v = held && held.typeId === "vc:raw_vaccine" ? vaxOf(held) : null;
  const now = nowTicks();
  if (!v) return;
  if (spoiled(v, now)) return bar(p, "§7This raw vaccine has gone off.");
  const inv = invOf(p);
  const vials = VIAL_TYPES.filter((t) => countItem(inv, t) > 0);
  if (!vials.length) return bar(p, "§7You need an empty vial: a glass bottle with a button above it.");
  // every good raw syringe of the same strain in the pack
  let avail = 0;
  for (let i = 0; i < inv.size; i++) {
    const s2 = inv.getItem(i);
    if (!s2 || s2.typeId !== "vc:raw_vaccine") continue;
    const w = vaxOf(s2);
    if (w && w.sid === v.sid && !spoiled(w, now)) avail += s2.amount;
  }
  const maxN = Math.min(VAX_VIAL_MAX, avail);
  const have = ADJUVANTS.filter((a) => countItem(inv, a.id) > 0);
  const f = new ModalFormData().title("Vaccine formulation: " + strainShort(v.sid));
  const ix = {};
  let n = 0;
  if (vials.length > 1) {
    ix.vial = n++;
    f.dropdown("Vial", vials.map((t) => ({ glass: "Glass vial (goes off in " + VAX_SHELF.glass + " days)", iron: "Iron-sealed (" + VAX_SHELF.iron + " days)", copper: "Copper-sealed (" + VAX_SHELF.copper + " days)" })[vialKind(t)]), { defaultValueIndex: 0 });
  }
  if (maxN > 1) {
    ix.count = n++;
    f.slider("Syringes to pour in (a vial holds " + VAX_VIAL_MAX + ")", 1, maxN, { valueStep: 1, defaultValue: maxN });
  }
  ix.adj = n;
  for (const a of have) f.toggle(a.name + " x" + countItem(inv, a.id) + ": " + a.note, { defaultValue: false });
  const go = (tries) => {
    f.show(p).then(
      (r) => {
        if (!r || r.canceled) {
          if (r && r.cancelationReason === "UserBusy" && tries < 4) system.runTimeout(() => go(tries + 1), 10);
          return;
        }
        const val = r.formValues || [];
        const vt = vials[ix.vial !== undefined ? val[ix.vial] : 0];
        const pour = ix.count !== undefined ? Math.round(val[ix.count]) : 1;
        const chosen = have.filter((a, i) => val[ix.adj + i] === true);
        if (chosen.length > VAX_MAX_ADJUVANTS) return bar(p, "§7A vial holds at most " + VAX_MAX_ADJUVANTS + " additives.");
        if (!vt || !countItem(inv, vt) || countItem(inv, "vc:raw_vaccine") < pour) return;
        for (const a of chosen) if (!countItem(inv, a.id)) return;
        // take the syringes (same strain, still good)
        let left = pour;
        for (let i = 0; i < inv.size && left > 0; i++) {
          const s2 = inv.getItem(i);
          if (!s2 || s2.typeId !== "vc:raw_vaccine") continue;
          const w = vaxOf(s2);
          if (!w || w.sid !== v.sid || spoiled(w, now)) continue;
          const take = Math.min(left, s2.amount);
          if (take >= s2.amount) inv.setItem(i, undefined);
          else {
            s2.amount -= take;
            inv.setItem(i, s2);
          }
          left -= take;
        }
        const poured = pour - left;
        if (poured <= 0) return;
        let pot = v.pot, days = v.days, broad = v.broad, onset = v.onset, gentle = false, trust = 0, doses = poured;
        for (const a of chosen) {
          pot += a.pot || 0;
          days *= a.dur || 1;
          broad += a.broad || 0;
          if (a.onset !== undefined) onset = Math.min(onset, a.onset);
          if (a.gentle) gentle = true;
          trust += a.trust || 0;
          doses += a.doses || 0;
        }
        const out = { sid: v.sid, pot: clamp(pot, 0.2, 0.97), days, broad: clamp(broad, 0, 1), onset, gentle, trust, doses: Math.min(VAX_VIAL_MAX, doses), live: false, exp: now + VAX_SHELF[vialKind(vt)] * DAY, made: now };
        removeItems(inv, vt, 1);
        for (const a of chosen) removeItems(inv, a.id, 1);
        giveTo(p, new ItemStack("vc:syringe", poured)); // the syringes are emptied
        giveTo(p, vaxStack(vt.replace("vc:vial", "vc:vaccine_vial"), out));
        try {
          p.dimension.playSound("random.pop", p.location, { pitch: 0.8 });
        } catch (err) {}
        bar(p, "§bA vial of " + strainShort(v.sid) + " vaccine: " + out.doses + " dose(s), " + Math.round(out.pot * 100) + "% protection.");
      },
      () => {}
    );
  };
  go(0);
}
const VAX_NO = ["No needles for me, thanks.", "I feel fine. I don't need that.", "What's in it? No.", "Not today."];
// use a vaccine item on a villager
function giveVaccine(p, e, id) {
  const st = getState(e);
  const now = nowTicks();
  const held = heldStack(p);
  const v = held ? vaxOf(held) : null;
  if (!v) return bar(p, "§7This one isn't labelled.");
  const slot = p.selectedSlotIndex;
  const inv = invOf(p);
  if (spoiled(v, now)) {
    // gone off: the contents are wasted, the glass or syringe comes back empty
    inv.setItem(slot, id.startsWith("vc:vaccine_vial") ? new ItemStack(id.replace("vaccine_vial", "vial"), 1) : foulStack(1));
    return bar(p, "§cIt overheated and turned foul. §7Keep vaccines in a cold chest.");
  }
  if (anyActive(st) || feelsSick(st)) return bar(p, "§7" + who(st) + " is already ill: it's too late for a vaccine.");
  const pk = pkey(p);
  const c = clamp(0.55 + 0.4 * trustOf(st, pk) - 0.35 * (st.stub || 0) + (st.edu ? 0.25 : 0) - (st.hk ? 1 : 0) - (st.ps === "anxious" ? 0.1 : 0), 0.05, 0.95);
  if (Math.random() >= c) {
    addTrust(st, pk, -0.02);
    saveState(e, st);
    return bar(p, "§7" + who(st) + ": " + pick(VAX_NO));
  }
  // spend one dose
  if (id.startsWith("vc:vaccine_vial")) {
    v.doses -= 1;
    if (v.doses <= 0) inv.setItem(slot, new ItemStack(id.replace("vaccine_vial", "vial"), 1));
    else {
      try {
        held.setLore(vaxLore(v));
        inv.setItem(slot, held);
      } catch (err) {}
    }
  } else {
    consumeHeld(p);
    giveTo(p, new ItemStack("vc:syringe", 1));
  }
  if (id === "vc:live_culture") {
    if (NORO[v.sid]) startNoro({ e, st, baby: isBaby(e) }, now, v.sid, 1, "live culture");
    else infect(e, st, now, null, "live culture", v.sid);
    return bar(p, "§c...it was still alive. " + who(st) + " will fall ill.");
  }
  const from = now + Math.round(v.onset * DAY);
  st.vax = (st.vax || []).filter((x) => x[1] > now && x[0] !== v.sid);
  const fr = freshness(v, now);
  const mult = fr >= VAX_WEAK_BELOW ? 1 : 0.3 + 0.7 * (fr / VAX_WEAK_BELOW); // heat weakens it before it spoils
  st.vax.push([v.sid, from + Math.round(v.days * DAY), v.pot * mult, v.broad, from]);
  addTrust(st, pk, 0.03 + v.trust);
  let sore = "";
  if (!v.gentle && Math.random() < VAX_BASE.reaction) {
    st.stress = Math.min(1, (st.stress || 0) + 0.05);
    sore = " They rub their arm.";
    try {
      e.addEffect("slowness", 300, { amplifier: 0, showParticles: false });
    } catch (err) {}
  }
  saveState(e, st);
  bar(p, "§b" + who(st) + " is vaccinated against " + strainShort(v.sid) + ". §7" + (v.onset < 0.1 ? "It works within the hour." : "It takes about " + Math.round(v.onset * 24) + " hours to work.") + (mult < 1 ? " §cIt was weakened by heat." : "") + sore);
}
// ---- cold storage and ageing. A syringe or vial slowly overheats until it is useless and turns foul (vc:foul_vaccine).
// A chest with ice touching its top, bottom and back and an air gap at the front ages them slowly (ice < packed ice < blue ice).
// Chests are remembered once opened; each VAX_SCAN_SECS every remembered chest and every pack is aged.
const foulStack = (n) => {
  const it = new ItemStack("vc:foul_vaccine", n);
  try {
    it.setLore(["§cOverheated: it has turned foul", "§8Useless. Don't inject it."]);
  } catch (err) {}
  return it;
};
const FRONT = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] }; // which way the front of a chest faces
function chestFacing(b) {
  try {
    const f = b.permutation.getState("minecraft:cardinal_direction");
    if (typeof f === "string") return f;
    return { 2: "north", 3: "south", 4: "west", 5: "east" }[b.permutation.getState("facing_direction")];
  } catch (err) {
    return undefined;
  }
}
function coldRate(b) {
  const f = chestFacing(b);
  if (!FRONT[f]) return null;
  const [fx, fz] = FRONT[f];
  const { x, y, z } = b.location;
  const at = (dx, dy, dz) => {
    try {
      return b.dimension.getBlock({ x: x + dx, y: y + dy, z: z + dz });
    } catch (err) {
      return undefined;
    }
  };
  const top = at(0, 1, 0), bottom = at(0, -1, 0), back = at(-fx, 0, -fz), front = at(fx, 0, fz);
  if (!top || !bottom || !back || !front || !front.isAir) return null; // the air gap is the front
  const r = [top, bottom, back].map((q) => VAX_COLD_RATES[q.typeId]);
  return r.some((v) => v === undefined) ? null : (r[0] + r[1] + r[2]) / 3;
}
function chestPair(b) {
  const f = chestFacing(b);
  if (!FRONT[f]) return null;
  const sx = FRONT[f][1] !== 0 ? 1 : 0;
  const sz = FRONT[f][0] !== 0 ? 1 : 0;
  for (const k of [1, -1]) {
    try {
      const n = b.dimension.getBlock({ x: b.location.x + sx * k, y: b.location.y, z: b.location.z + sz * k });
      if (n && n.typeId === b.typeId && chestFacing(n) === f) return n;
    } catch (err) {}
  }
  return null;
}
let coldList = null; // [[dim, x, y, z, last scanned tick]]
function coldLoad() {
  if (!coldList) {
    try {
      const r = world.getDynamicProperty("vc:coldchests");
      coldList = typeof r === "string" ? JSON.parse(r) : [];
    } catch (err) {
      coldList = [];
    }
  }
  return coldList;
}
const coldSave = () => {
  try {
    world.setDynamicProperty("vc:coldchests", JSON.stringify(coldList || []));
  } catch (err) {}
};
try {
  world.afterEvents.playerInteractWithBlock.subscribe((ev) => {
    const b = ev.block;
    if (!VAX_COLD_CHESTS.includes(b.typeId)) return;
    const L = coldLoad();
    const l = b.location;
    if (L.some((e) => e[0] === b.dimension.id && e[1] === l.x && e[2] === l.y && e[3] === l.z)) return;
    L.push([b.dimension.id, l.x, l.y, l.z, nowTicks()]);
    if (L.length > 300) L.shift();
    coldSave();
  });
} catch (e) {}
// ages one stack: returns the item to put back, or null when nothing changed
function ageItem(it, now, ext) {
  const v = vaxOf(it);
  if (!v) return null;
  if (ext && v.exp) v.exp += ext;
  if (spoiled(v, now)) return it.typeId === "vc:raw_vaccine" ? foulStack(it.amount) : FILLED_VIALS.includes(it.typeId) ? new ItemStack(it.typeId.replace("vaccine_vial", "vial"), 1) : null;
  const lore = vaxLore(v, now);
  try {
    if (JSON.stringify(lore) === JSON.stringify(it.getLore())) return null;
    it.setLore(lore);
  } catch (err) {
    return null;
  }
  return it;
}
function vaxScan() {
  const now = nowTicks();
  for (const p of world.getPlayers()) {
    try {
      const inv = invOf(p);
      for (let i = 0; i < inv.size; i++) {
        const it = inv.getItem(i);
        if (!it || !isVaxItem(it.typeId)) continue;
        const r = ageItem(it, now, 0);
        if (r) inv.setItem(i, r);
      }
    } catch (err) {}
  }
  const L = coldLoad();
  const done = new Set();
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i];
    try {
      const b = world.getDimension(e[0]).getBlock({ x: e[1], y: e[2], z: e[3] });
      if (!b) continue; // not loaded
      if (!VAX_COLD_CHESTS.includes(b.typeId)) {
        L.splice(i, 1);
        continue;
      }
      const dt = Math.min(now - e[4], VAX_COLD_CAP_DAYS * DAY);
      e[4] = now;
      const key = e[0] + "|" + e[1] + "," + e[2] + "," + e[3];
      if (done.has(key) || dt <= 0) continue;
      done.add(key);
      const pr = chestPair(b);
      if (pr) done.add(e[0] + "|" + pr.location.x + "," + pr.location.y + "," + pr.location.z);
      let rate = coldRate(b);
      if (pr) {
        const r2 = coldRate(pr);
        rate = rate === null || r2 === null ? null : (rate + r2) / 2; // a double chest needs both halves iced
      }
      const ext = rate === null ? 0 : Math.round(dt * (1 - rate));
      const inv = b.getComponent("inventory");
      const c = inv && inv.container;
      if (!c) continue;
      for (let j = 0; j < c.size; j++) {
        const it = c.getItem(j);
        if (!it || !isVaxItem(it.typeId)) continue;
        const r = ageItem(it, now, ext);
        if (r) c.setItem(j, r);
      }
    } catch (err) {}
  }
  coldSave();
}
system.runInterval(vaxScan, VAX_SCAN_SECS * 20);
// ---- distilling: don't throw old needles away. A Live Culture (or a blood sample) + a bottle of water + string, at a lab bench,
// empties the syringe into the bottle: a Culture Bottle. Drinking it makes you ill; brewed with gunpowder at a brewing stand it becomes a
// Contagion Flask, thrown like a splash potion at FLASK_BASE + the syringe's temperature + the water's kind (mundane, thick).
const BREW_PREFIX = "vc:brew|";
// "§8dw|strain|heat|base"
function bottleOf(it) {
  try {
    for (const l of it.getLore() || []) {
      if (!l.startsWith("§8dw|")) continue;
      const q = l.slice(5).split("|");
      return { sid: q[0], heat: +q[1] || 0, base: DISTIL_BASES[q[2]] ? q[2] : "water" };
    }
  } catch (err) {}
  return null;
}
const flaskPot = (b) => clamp(FLASK_BASE + b.heat * FLASK_HEAT + DISTIL_BASES[b.base].pot, 0, FLASK_MAX);
function cultureBottleStack(b) {
  const it = new ItemStack("vc:culture_bottle", 1);
  try {
    it.setLore(["§7" + strainShort(b.sid), "§8dw|" + [b.sid, b.heat.toFixed(2), b.base].join("|"), "§8Water: " + DISTIL_BASES[b.base].name, "§8Temperature: " + TEMP(1 - b.heat), "§cDrinking it makes you ill", "§8Brew it with gunpowder at a brewing stand"]);
  } catch (err) {}
  return it;
}
// which kind of clean water a stack is (null when it isn't one)
function waterKind(it) {
  try {
    if (it.typeId === "vc:water_bottle") return "water";
    if (it.typeId !== "minecraft:potion") return null;
    const id = String(it.getComponent("minecraft:potion").potionEffectType.id).toLowerCase();
    return id.includes("mundane") ? "mundane" : id.includes("thick") ? "thick" : id.includes("water") ? "water" : null;
  } catch (err) {
    return null;
  }
}
function waterHave(inv) {
  const have = {};
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    const k = it && waterKind(it);
    if (k) have[k] = (have[k] || 0) + it.amount;
  }
  return have;
}
function takeWater(inv, kind) {
  for (let i = 0; i < inv.size; i++) {
    const it = inv.getItem(i);
    if (!it || waterKind(it) !== kind) continue;
    if (it.amount <= 1) inv.setItem(i, undefined);
    else {
      it.amount -= 1;
      inv.setItem(i, it);
    }
    return true;
  }
  return false;
}
function distil(p) {
  const held = heldStack(p);
  if (!held || (held.typeId !== "vc:live_culture" && held.typeId !== "vc:blood_sample")) return;
  const inv = invOf(p);
  let sid, heat = 0;
  if (held.typeId === "vc:live_culture") {
    const v = vaxOf(held);
    if (!v) return bar(p, "§7This one isn't labelled.");
    sid = v.sid;
    heat = 1 - freshness(v, nowTicks());
  } else {
    try {
      sid = ((held.getLore() || [])[1] || "").replace(/^§8/, "");
    } catch (err) {}
    if (!sid || !(STRAINS[sid] || NORO[sid] || sid === "_fp")) return bar(p, "§7This sample isn't labelled.");
  }
  if (!countItem(inv, "minecraft:string")) return bar(p, "§7Distilling needs string, and a bottle of water, in your pack.");
  const have = waterHave(inv);
  const kinds = Object.keys(DISTIL_BASES).filter((k) => have[k] > 0);
  if (!kinds.length) return bar(p, "§7Distilling needs a bottle of clean water in your pack (mundane or thick water makes a stronger potion).");
  const done = (kind) => {
    const cur = heldStack(p);
    if (!cur || cur.typeId !== held.typeId || !countItem(inv, "minecraft:string") || !(waterHave(inv)[kind] > 0)) return;
    consumeHeld(p);
    removeItems(inv, "minecraft:string", 1);
    takeWater(inv, kind);
    giveTo(p, new ItemStack("vc:syringe", 1)); // the needle comes back empty and clean
    giveTo(p, cultureBottleStack({ sid, heat, base: kind }));
    try {
      p.dimension.playSound("random.pop", p.location, { pitch: 0.6 });
    } catch (err) {}
    bar(p, "§aDistilled: " + strainShort(sid) + " in " + DISTIL_BASES[kind].name.toLowerCase() + " water. §7Don't drink it. Brew it with gunpowder to make a flask.");
  };
  if (kinds.length === 1) return done(kinds[0]);
  const f = new ModalFormData().title("Distil " + strainShort(sid));
  f.dropdown("Water", kinds.map((k) => DISTIL_BASES[k].name + " water x" + have[k] + (DISTIL_BASES[k].pot ? " (stronger)" : "")), { defaultValueIndex: 0 });
  const go = (tries) => {
    f.show(p).then(
      (r) => {
        if (!r || r.canceled) {
          if (r && r.cancelationReason === "UserBusy" && tries < 4) system.runTimeout(() => go(tries + 1), 10);
          return;
        }
        done(kinds[(r.formValues || [0])[0]] || kinds[0]);
      },
      () => {}
    );
  };
  go(0);
}
// drinking a culture bottle: symptoms for a while (the full player illness comes with the player circle)
function playerSick(p, sid, heat) {
  const list = DRINK_SICK[circleOf(sid)] || DRINK_SICK.air;
  const ticks = Math.round(DRINK_SICK_SECS * 20 * (0.7 + 0.6 * heat));
  for (const [fx, amp] of list) {
    try {
      p.addEffect(fx, ticks, { amplifier: amp, showParticles: false });
    } catch (err) {}
  }
  try {
    p.setDynamicProperty("vc:sick", JSON.stringify({ sid, until: system.currentTick + ticks, list }));
  } catch (err) {}
  bar(p, "§2That was a mistake. §7You feel the " + strainShort(sid) + " settling in.");
}
try {
  world.afterEvents.itemCompleteUse.subscribe((ev) => {
    const it = ev.itemStack;
    if (!it || it.typeId !== "vc:culture_bottle") return;
    const b = bottleOf(it);
    if (b) playerSick(ev.source, b.sid, b.heat);
  });
} catch (e) {
  console.warn("[Cold] itemCompleteUse unavailable: " + e);
}
// brewing: a culture bottle + gunpowder on a brewing stand, a few seconds later a Contagion Flask pops out above it
const brewKey = (b) => BREW_PREFIX + b.dimension.id + "|" + b.location.x + "," + b.location.y + "," + b.location.z;
function brewStart(p, b) {
  const held = heldStack(p);
  const bt = held && held.typeId === "vc:culture_bottle" ? bottleOf(held) : null;
  if (!bt) return bar(p, "§7This bottle isn't labelled.");
  const inv = invOf(p);
  if (!countItem(inv, "minecraft:gunpowder")) return bar(p, "§7Brewing it into a throwable flask needs gunpowder in your pack.");
  try {
    if (world.getDynamicProperty(brewKey(b))) return bar(p, "§7This stand is already brewing something.");
    consumeHeld(p);
    removeItems(inv, "minecraft:gunpowder", 1);
    world.setDynamicProperty(brewKey(b), JSON.stringify({ s: bt.sid, h: bt.heat, b: bt.base, end: nowTicks() + FLASK_BREW_SECS * 20 }));
  } catch (err) {
    return;
  }
  try {
    p.dimension.playSound("random.fizz", b.location, { pitch: 0.7 });
  } catch (err) {}
  bar(p, "§bBrewing... §7a flask will appear above the stand in " + FLASK_BREW_SECS + " seconds.");
}
system.runInterval(() => {
  let ids = [];
  try {
    ids = world.getDynamicPropertyIds().filter((k) => k.startsWith(BREW_PREFIX));
  } catch (err) {
    return;
  }
  const now = nowTicks();
  for (const k of ids) {
    try {
      const [, dimId, pos] = k.split("|");
      const [x, y, z] = pos.split(",").map(Number);
      const dim = world.getDimension(dimId);
      const blk = dim.getBlock({ x, y, z });
      if (!blk) continue; // not loaded
      if (blk.typeId !== "minecraft:brewing_stand") {
        world.setDynamicProperty(k, undefined);
        continue;
      }
      const d = JSON.parse(world.getDynamicProperty(k));
      const top = { x: x + 0.5, y: y + 1.0, z: z + 0.5 };
      if (now < d.end) {
        dim.spawnParticle("vc:haze_brown", top);
        continue;
      }
      world.setDynamicProperty(k, undefined);
      const pot = flaskPot({ heat: d.h, base: d.b });
      const it = new ItemStack("vc:contagion_flask", 1);
      try {
        it.setLore(["§7" + strainShort(d.s), "§8cf|" + [d.s, pot.toFixed(2)].join("|"), "§8Potency: " + Math.round(pot * 100) + "%", "§8Water: " + DISTIL_BASES[d.b].name, "§cThrow it at someone"]);
      } catch (err) {}
      dim.spawnItem(it, top);
      dim.playSound("random.pop", top, { pitch: 0.9 });
    } catch (err) {}
  }
}, 40);
// throwing: a snowball carries the flask (tag vc_fl|strain|potency); where it lands the flask breaks
function throwFlask(p) {
  const held = heldStack(p);
  if (!held || held.typeId !== "vc:contagion_flask") return;
  let data = null;
  try {
    for (const l of held.getLore() || []) if (l.startsWith("§8cf|")) data = l.slice(5).split("|");
  } catch (err) {}
  if (!data) return bar(p, "§7This flask isn't labelled.");
  consumeHeld(p);
  try {
    const dir = p.getViewDirection();
    const h = p.getHeadLocation();
    const sb = p.dimension.spawnEntity("minecraft:snowball", { x: h.x + dir.x * 0.8, y: h.y + dir.y * 0.8, z: h.z + dir.z * 0.8 });
    sb.addTag("vc_fl|" + data[0] + "|" + data[1]);
    const pr = sb.getComponent("minecraft:projectile");
    if (pr) {
      try {
        pr.owner = p;
      } catch (err) {}
      pr.shoot({ x: dir.x * 1.3, y: dir.y * 1.3 + 0.1, z: dir.z * 1.3 });
    }
    p.dimension.playSound("random.bow", p.location, { pitch: 1.3 });
  } catch (err) {
    giveTo(p, held); // couldn't throw: keep it
  }
}
function flaskBurst(proj, loc, dim) {
  let tag = null;
  try {
    for (const t of proj.getTags()) if (t.startsWith("vc_fl|")) tag = t;
  } catch (err) {
    return;
  }
  if (!tag) return;
  const [, sid, ps] = tag.split("|");
  const pot = +ps || FLASK_BASE;
  let thrower = null;
  try {
    const pr = proj.getComponent("minecraft:projectile");
    thrower = pr && pr.owner;
  } catch (err) {}
  try {
    proj.remove();
  } catch (err) {}
  const now = nowTicks();
  let hitV = 0, hitM = 0;
  try {
    dim.playSound("random.glass", loc, { pitch: 0.9 });
    for (let i = 0; i < 10; i++) dim.spawnParticle("vc:haze_brown", { x: loc.x + (Math.random() - 0.5) * 2, y: loc.y + Math.random() * 1.2, z: loc.z + (Math.random() - 0.5) * 2 });
  } catch (err) {}
  let list = [];
  try {
    list = dim.getEntities({ location: loc, maxDistance: FLASK_RADIUS });
  } catch (err) {}
  for (const e of list) {
    try {
      if (e.typeId === "minecraft:player" || e.typeId === "minecraft:item" || e.typeId === "minecraft:snowball" || e.typeId.startsWith("vc:") && !TYPES.includes(e.typeId)) continue;
      const d = Math.hypot(e.location.x - loc.x, e.location.y - loc.y, e.location.z - loc.z);
      const chance = pot * Math.max(0.2, 1 - d / FLASK_RADIUS);
      if (TYPES.includes(e.typeId)) {
        const st = getState(e);
        const v = { e, st, baby: isBaby(e) };
        const sick = exposeTo(v, now, sid, chance, "a thrown flask", 0.8, null);
        if (thrower && thrower.typeId === "minecraft:player") addTrust(st, pkey(thrower), -TRUST_HIT);
        st.stress = Math.min(1, (st.stress || 0) + 0.15);
        saveState(e, st);
        hitV++;
        if (sick) dbg(who(st) + " was splashed with " + sid);
      } else if (typeof e.addEffect === "function") {
        if (Math.random() < chance) {
          if (STRAINS[sid] && !e.hasTag("vc_inf")) infectAnimal(e, sid);
          e.addEffect("weakness", 300, { amplifier: 0, showParticles: true });
          e.addEffect("slowness", 200, { amplifier: 0, showParticles: false });
        }
        hitM++;
      }
    } catch (err) {}
  }
  if (thrower && thrower.typeId === "minecraft:player") bar(thrower, "§7The flask breaks." + (hitV + hitM ? " It caught " + (hitV ? hitV + " villager(s)" : "") + (hitV && hitM ? " and " : "") + (hitM ? hitM + " other creature(s)" : "") + "." : ""));
}
try {
  world.afterEvents.projectileHitBlock.subscribe((ev) => flaskBurst(ev.projectile, ev.location, ev.dimension));
  world.afterEvents.projectileHitEntity.subscribe((ev) => flaskBurst(ev.projectile, ev.location, ev.dimension));
} catch (e) {
  console.warn("[Cold] projectile hits unavailable: " + e);
}
// ---- real-world remedies: edible and drinkable (RX in config.js). Tap a sick villager with one to offer it; drink or eat it yourself.
const rxId = (id) => (id && id.startsWith("vc:rx_") && RX[id.slice(6)] ? id.slice(6) : null);
function pathogenKind(sid) {
  for (const k of Object.keys(PATHOGEN)) if (PATHOGEN[k].includes(sid)) return k;
  return "other";
}
const rxSpec = (rx, sid) => {
  const f = (RX[rx] || {}).fx || {};
  return f[sid] || f[pathogenKind(sid)] || f["*"] || null;
};
// 1 works, 0.5 helps a little, 0 nothing, -1 makes it worse
function rxLevel(spec) {
  if (!spec) return 0;
  if (spec.sev > 0 || spec.poison) return -1;
  if ((spec.cut !== undefined && spec.cut <= 0.6) || spec.save >= 0.5) return 1;
  return spec.cut < 1 || spec.sev < 0 ? 0.5 : 0;
}
function rxApply(e, st, rx, now) {
  const d = RX[rx];
  const sid = curSid(st);
  const spec = rxSpec(rx, sid) || {};
  st.stress = Math.max(0, (st.stress || 0) - (d.calm || 0));
  const step = (sev) => {
    const i = SEV_STEPS.indexOf(sev);
    const cap = (STRAINS[sid] || {}).mild ? 2 : 3; // common illnesses stay mild: a bad remedy never makes them rough
    if (spec.sev < 0 && i > 0) return SEV_STEPS[i - 1];
    if (spec.sev > 0 && i >= 0 && i < cap) return SEV_STEPS[i + 1];
    return sev;
  };
  if (st.fp && sid === "_fp") {
    if (spec.cut < 1) st.fp.end = Math.round(now + (st.fp.end - now) * spec.cut);
  } else if (st.gi && st.gi.stage !== "incubating") {
    if (spec.cut < 1 && st.gi.end < 1e14) st.gi.end = Math.round(now + Math.max(0, st.gi.end - now) * spec.cut);
    if (spec.sev) st.gi.sev = step(st.gi.sev);
  } else if (st.strain && st.stage && st.stage !== "incubating" && st.stage !== "immune") {
    if (spec.cut < 1 && st.stageEnd < 1e14) st.stageEnd = Math.round(now + Math.max(0, st.stageEnd - now) * spec.cut);
    if (spec.sev) st.sev = step(st.sev);
    if (spec.save && st.fate && st.fate.die && Math.random() < spec.save) st.fate = { die: false }; // proper treatment saves the doomed
  }
  if (spec.sev > 0) st.stress = Math.min(0.6, (st.stress || 0) + REMEDY_HARM_STRESS);
  try {
    if (spec.poison) e.addEffect("poison", 100, { amplifier: 0, showParticles: true });
    if (d.vSlow) e.addEffect("slowness", d.vSlow, { amplifier: 1, showParticles: false });
  } catch (err) {}
  return rxLevel(spec);
}
const RX_BOWLS = new Set(["chicken_soup", "bone_broth", "mould_broth", "seed_paste", "carrot_mash"]);
function giveRx(p, e, held) {
  const rx = held && rxId(held.typeId);
  if (!rx) return;
  const st = getState(e);
  if (!feelsSick(st)) return bar(p, "§7" + who(st) + ": I'm not ill. Keep it for someone who is.");
  const pk = pkey(p);
  const c = 0.3 + 0.5 * Math.max(0, trustOf(st, pk)) - 0.2 * (st.stub || 0) + (st.edu ? 0.3 : 0) + (st.sev === "rough" ? 0.1 : 0) - (st.ps === "anxious" ? 0.1 : 0);
  if (Math.random() > clamp(c, 0.05, 0.95)) return bar(p, "§7" + who(st) + ": " + pick(TREAT_NO));
  consumeHeld(p);
  giveTo(p, new ItemStack(RX_BOWLS.has(rx) ? "minecraft:bowl" : "minecraft:glass_bottle", 1)); // the container comes back
  const now = nowTicks();
  const sid = curSid(st);
  const eff = rxApply(e, st, rx, now);
  saveState(e, st);
  bar(p, "§7" + who(st) + ": " + pick(TREAT_YES));
  if (!(eff > 0)) bump(st, "fl", pk);
  remedyWait.push([p.id, Math.round(now + REMEDY_WAIT_DAYS * DAY), who(st) + " (" + strainShort(sid) + ") after " + rx.replace(/_/g, " ") + ": " + EFFECT_WORD[String(observed(eff))] + "."]);
}
try {
  world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
    const id = ev.itemStack && ev.itemStack.typeId;
    if (!rxId(id) || !TYPES.includes(ev.target.typeId)) return;
    ev.cancel = true; // no trade screen: you are offering it
    const t = system.currentTick;
    if (t - (lastUse.get(ev.player.id + "rx") ?? -100) < 10) return;
    lastUse.set(ev.player.id + "rx", t);
    const p = ev.player, tg = ev.target;
    system.run(() => giveRx(p, tg, heldStack(p)));
  });
} catch (e) {
  console.warn("[Cold] remedy offering unavailable: " + e);
}
// a player eats or drinks one: its small perk, and it treats the sickness from a culture bottle the way it would a villager's
try {
  world.afterEvents.itemCompleteUse.subscribe((ev) => {
    const rx = ev.itemStack && rxId(ev.itemStack.typeId);
    if (!rx) return;
    const p = ev.source;
    for (const [fx, secs, amp] of RX[rx].player || []) {
      try {
        p.addEffect(fx, secs * 20, { amplifier: amp, showParticles: false });
      } catch (err) {}
    }
    let sk = null;
    try {
      const r = p.getDynamicProperty("vc:sick");
      sk = typeof r === "string" ? JSON.parse(r) : null;
    } catch (err) {}
    if (!sk || system.currentTick >= sk.until) return;
    const lvl = rxLevel(rxSpec(rx, sk.sid));
    const left = sk.until - system.currentTick;
    const clear = () => {
      for (const [fx] of sk.list) {
        try {
          p.removeEffect(fx);
        } catch (err) {}
      }
    };
    if (lvl === 1) {
      clear();
      p.setDynamicProperty("vc:sick", undefined);
      bar(p, "§bThat worked: the " + strainShort(sk.sid) + " lets go of you.");
    } else if (lvl === 0.5) {
      clear();
      const ticks = Math.round(left * 0.6);
      for (const [fx, amp] of sk.list) {
        try {
          p.addEffect(fx, ticks, { amplifier: amp, showParticles: false });
        } catch (err) {}
      }
      sk.until = system.currentTick + ticks;
      p.setDynamicProperty("vc:sick", JSON.stringify(sk));
      bar(p, "§bYou feel a little better.");
    } else if (lvl < 0) {
      try {
        p.addEffect("nausea", 200, { amplifier: 0, showParticles: false });
      } catch (err) {}
      bar(p, "§cThat made it worse.");
    } else bar(p, "§7Nothing changes.");
  });
} catch (e) {
  console.warn("[Cold] remedy eating unavailable: " + e);
}
// Critters lay eggs in their chamber (called from smallStep)
function layEgg(e, s) {
  try {
    if (s.hl) return layNestEgg(e); // a hollow: the Critters fill the empty nests (owner, Dec 17), never the bare floor
    if (inChamber(s, e.location) < 0 || (s.eg || 0) >= CRITTER_EGG_CAP) return;
    const l = e.location;
    const b = e.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y), z: Math.floor(l.z) });
    const under = b && b.below();
    if (!b || b.typeId !== "minecraft:air" || !under || under.isAir || under.isLiquid) return;
    b.setPermutation(BlockPermutation.resolve("vc:critter_egg", { "minecraft:cardinal_direction": ["north", "east", "south", "west"][Math.floor(Math.random() * 4)] }));
    s.eg = (s.eg || 0) + 1;
    saveSites();
    return true;
  } catch (err) {}
  return false;
}
// an empty Critter Nest within 6 blocks of the Critter gets its egg
function layNestEgg(e) {
  try {
    const l = e.location, dim = e.dimension;
    const R = CRITTER_NEST_REACH;
    const vol = new MC.BlockVolume({ x: Math.floor(l.x) - R, y: Math.floor(l.y) - 3, z: Math.floor(l.z) - R }, { x: Math.floor(l.x) + R, y: Math.floor(l.y) + 3, z: Math.floor(l.z) + R });
    for (const loc of dim.getBlocks(vol, { includeTypes: [NEST_ID] }, true).getBlockLocationIterator()) {
      const b = dim.getBlock(loc);
      if (b && nestState(b) === 0) {
        nestSet(b, 1);
        return true;
      }
    }
  } catch (err) {}
  return false;
}
// is a Cave Critter within CRITTER_JOIN_R of p starting (or in) its rage?
function ragersNear(e, p, cache) {
  const d = e.dimension.id;
  if (!cache.has(d)) {
    const out = [];
    try {
      for (const x of e.dimension.getEntities({ type: CRITTER_TYPE })) {
        const c = critters.get(x.id);
        if (c && ["windup", "rage", "agony", "stalk"].includes(c.m)) out.push(x.location);
      }
    } catch (err) {}
    cache.set(d, out);
  }
  return cache.get(d).some((q) => dist(q, p) < CRITTER_JOIN_R);
}
// a Critter has worked an ore: it becomes its Hollowed twin and the Critter now carries an egg, which goes into an empty nest in reach, or is held until there is one
function hollowOre(e, c, b) {
  const twin = ORE_TWIN[b.typeId];
  if (!twin) return false;
  b.setType(twin);
  try {
    e.dimension.playSound("dig.stone", b.center(), { volume: 0.7, pitch: 0.7 });
  } catch (err) {}
  c.held = true;
  c.heldTry = 0;
  return true;
}
function holdLay(e, c, real) {
  if (!c.held || !layNestEgg(e)) return false;
  c.held = false;
  c.lay = real + 20 * CRITTER_LAY_ANIM_SECS;
  return true;
}
// what a Critter is doing, for its animations: 0 nothing special, 1 gnawing (old), 5 hollowing ore, 2 laying an egg
function smallAct(e, c, v) {
  if (c.act === v) return;
  c.act = v;
  setProp(e, "vc:act", v);
}
// ---- large eggs: sneak + seeds on a chicken force-feeds it. GORGE_SEEDS in a day, GORGE_DAYS days running, and its next egg is a large one
const GORGE_SET = new Set(GORGE_ITEMS);
try {
  world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
    const t = ev.target;
    const id = ev.itemStack && ev.itemStack.typeId;
    if (!t || t.typeId !== "minecraft:chicken" || !id || !GORGE_SET.has(id) || ev.player.isSneaking !== true) return;
    ev.cancel = true; // plain use still feeds a chicken for breeding; only sneaking force-feeds
    const p = ev.player;
    system.run(() => gorge(p, t));
  });
} catch (e) {
  console.warn("[Cold] chicken feeding unavailable: " + e);
}
function gorge(p, ch) {
  try {
    if (ch.getComponent("minecraft:is_baby")) return bar(p, "§7Too young to force-feed.");
    if (ch.hasTag("vc_gorged")) return bar(p, "§7It's stuffed. Its next egg will be a large one.");
    const day = Math.floor(nowTicks() / DAY);
    let g = { d: day, n: 0, s: 0 };
    try {
      const raw = ch.getDynamicProperty("vc:gorge");
      if (typeof raw === "string") g = JSON.parse(raw);
    } catch (err) {}
    if (g.d !== day) {
      g.s = g.d === day - 1 && g.n >= GORGE_SEEDS ? g.s + 1 : 0; // yesterday counts only if it was a full day and nothing was skipped
      g.d = day;
      g.n = 0;
    }
    consumeHeld(p);
    g.n += 1;
    try {
      ch.dimension.playSound("random.eat", ch.location, { pitch: 1.3, volume: 0.6 });
    } catch (err) {}
    if (g.n >= GORGE_SEEDS && g.s + 1 >= GORGE_DAYS) {
      ch.addTag("vc_gorged");
      ch.setDynamicProperty("vc:gorge", undefined);
      return bar(p, "§bThe chicken can't eat another seed. §7Its next egg will be a large one.");
    }
    ch.setDynamicProperty("vc:gorge", JSON.stringify(g));
    bar(p, "§7Seeds today: " + Math.min(g.n, GORGE_SEEDS) + "/" + GORGE_SEEDS + ". Full days in a row: " + (g.n >= GORGE_SEEDS ? g.s + 1 : g.s) + "/" + GORGE_DAYS + ".");
  } catch (err) {}
}
// a stuffed chicken lays a large egg in place of its next ordinary one
try {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    const ent = ev.entity;
    if (!ent || ent.typeId !== "minecraft:item") return;
    system.run(() => {
      try {
        const item = ent.getComponent("minecraft:item");
        if (!item || item.itemStack.typeId !== "minecraft:egg") return;
        const hens = ent.dimension.getEntities({ type: "minecraft:chicken", location: ent.location, maxDistance: 2, tags: ["vc_gorged"] });
        if (!hens.length) return;
        const loc = ent.location;
        ent.remove();
        ent.dimension.spawnItem(new ItemStack("vc:large_egg", 1), loc);
        hens[0].removeTag("vc_gorged");
        ent.dimension.playSound("random.pop", loc, { pitch: 0.7 });
      } catch (err) {}
    });
  });
} catch (e) {}
// digging in a cave is noise too (Dec 15: "making a ruckus and they don't care")
try {
  world.afterEvents.playerBreakBlock.subscribe((ev) => {
    if (ev.player && ev.block) caveNoise(ev.player, ev.block.location, "block");
  });
} catch (e) {}
// the rest of a warden's vibrations: a projectile landing (10 anger) and a player hurting anything (35)
try {
  const landed = (ev) => {
    const who = ev.source;
    if (who && who.typeId === "minecraft:player") caveNoise(who, ev.location || who.location, "projectile");
  };
  world.afterEvents.projectileHitBlock.subscribe(landed);
  world.afterEvents.projectileHitEntity.subscribe(landed);
  world.afterEvents.entityHurt.subscribe((ev) => {
    const who = ev.damageSource && ev.damageSource.damagingEntity;
    if (who && who.typeId === "minecraft:player" && ev.hurtEntity && ev.hurtEntity.typeId !== CRITTER_TYPE) caveNoise(who, ev.hurtEntity.location, "block");
  });
} catch (e) {}
// taking a nest egg is a sound in the cave, like placing a block
try {
  world.afterEvents.playerBreakBlock.subscribe((ev) => {
    if (!ev.brokenBlockPermutation || ev.brokenBlockPermutation.type.id !== "vc:critter_egg") return;
    const l = ev.block.location;
    for (const s of loadSites()) if (s.d === ev.block.dimension.id && (s.ch || []).some((c) => Math.hypot(l.x - c[0], l.z - c[2]) <= CRITTER_WAKE_R + 4)) s.eg = Math.max(0, (s.eg || 0) - 1);
    saveSites();
    caveNoise(ev.player, l, "block");
  });
} catch (e) {}
// a calm critter caught in daylight burns and makes for the shade (a raging one has its own rules: agony, then hardened skin)
function sunBurn(e, c, now) {
  if (!inSun(e, now, 2.5)) return false;
  try {
    e.setOnFire(3, true);
  } catch (err) {}
  try {
    e.applyDamage(CRITTER_SUN_DAMAGE, { cause: "fireTick" });
  } catch (err) {}
  if (!c.shade || real2(c)) c.shade = findShade(e, 24, 3);
  if (c.shade) cwalk(e, c.shade, 0.3, c.w || (c.w = {}));
  return true;
}
const real2 = (c) => !c.shadeAt || system.currentTick - c.shadeAt > 100 ? ((c.shadeAt = system.currentTick), true) : false;
// a critter with no meteor nest (a spawn egg): its den is where it first stood. It sleeps there and whimpers
function denStep(e, c, now, real, night) {
  let den;
  try {
    den = e.getDynamicProperty("vc:den");
  } catch (err) {}
  if (typeof den !== "string") {
    den = JSON.stringify([e.location.x, e.location.y, e.location.z]);
    try {
      e.setDynamicProperty("vc:den", den);
    } catch (err) {}
  }
  if (sunBurn(e, c, now)) {
    setProp(e, "vc:sleeping", false);
    return;
  }
  const [x, y, z] = JSON.parse(den);
  if ((c.m === "roam" || c.m === "hunt") && night) return wanderStep(e, c, real); // a night walk: it hunts light on the way
  c.m = "den";
  if (Math.hypot(e.location.x - x, e.location.z - z) > 3) {
    setProp(e, "vc:sleeping", false);
    cwalk(e, { x, y, z }, 0.12, c.w || (c.w = {}));
    return;
  }
  freeze(e);
  setProp(e, "vc:sleeping", true);
  if (night && real % 1200 < 20 && Math.random() < CRITTER_ROAM_CHANCE) setRoam(e, c, x, y, z);
}
// ---- Rocks: walking onto a pebble pile makes a crackling rock noise that is a real sound.
// The crackle is audible; a pebble drops beside your feet and lands, so sculk sensors and wardens hear it (sneaking or not), and the cave critters hear it too.
const pebbleAt = new Map(); // player id -> "x,y,z" of the pebble pile they're on
function pebbleStep() {
  for (const p of world.getPlayers()) {
    try {
      const l = p.location;
      const b = p.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y), z: Math.floor(l.z) });
      if (!b || !b.typeId.startsWith("vc:rocks_") || p.isOnGround === false) {
        pebbleAt.delete(p.id);
        continue;
      }
      const key = b.x + "," + b.y + "," + b.z;
      if (pebbleAt.get(p.id) === key) continue; // only on stepping onto a new pile
      pebbleAt.set(p.id, key);
      const sneak = p.isSneaking === true;
      const dim = p.dimension;
      const vol = sneak ? 0.6 : 1;
      dim.playSound("step.gravel", l, { pitch: 1.15 + Math.random() * 0.25, volume: vol });
      dim.playSound("dig.stone", l, { pitch: 1.6 + Math.random() * 0.3, volume: vol * 0.45 }); // the sharp crack of small rocks
      system.runTimeout(() => {
        try {
          dim.playSound("step.gravel", l, { pitch: 1.5 + Math.random() * 0.3, volume: vol * 0.7 }); // the second crunch
        } catch (err) {}
      }, 3);
      if (ROCKS_SNEAK_VIBRATION || !sneak) {
        // dropped beside the feet, never inside the player, and falling straight onto the floor under the pebbles
        const a = Math.random() * Math.PI * 2;
        const ball = dim.spawnEntity("minecraft:snowball", { x: l.x + Math.cos(a) * 0.45, y: b.y + 0.4, z: l.z + Math.sin(a) * 0.45 });
        ball.applyImpulse({ x: 0, y: -0.6, z: 0 });
      }
      if (dim.id === "minecraft:overworld") caveNoise(p, l, "pebbles");
    } catch (err) {}
  }
}
system.runInterval(pebbleStep, 4);
// each second: footsteps on rock, the whimpering, keeping the music stopped
function hushStep(list, real) {
  for (const p of world.getPlayers()) {
    try {
      const l = p.location;
      const was = stepFrom.get(p.id);
      stepFrom.set(p.id, { x: l.x, z: l.z });
      if (!was || p.isSneaking === true) continue;
      // Dec 15: "making a ruckus and they don't care". A jump or a sprint is noise anywhere in the cave; walking counts on any hard floor
      if (p.isJumping === true) {
        caveNoise(p, l, "step");
        continue;
      }
      if (p.isOnGround === false) continue;
      if (Math.hypot(l.x - was.x, l.z - was.z) < 0.6) continue;
      if (p.isSprinting === true) {
        caveNoise(p, l, "step");
        continue;
      }
      const below = p.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y - 0.1), z: Math.floor(l.z) });
      if (!below || !(ROCK_SET.has(below.typeId) || HARD_FLOOR.test(below.typeId))) continue;
      if (Math.random() < HUSH_STEP_CHANCE) caveNoise(p, l, "step");
    } catch (err) {}
  }
  for (const [pid, H] of hushes) {
    H.anger -= HUSH_ANGER_DECAY; // hushStep runs once a second
    if (H.anger <= 0) hushes.delete(pid);
    else if (real - H.music > HUSH_MUSIC_EVERY_SECS * 20) {
      H.music = real;
      try {
        silence(world.getDimension(H.d), H.at);
      } catch (err) {}
    }
  }
  // calm and a player near: now and then one calls "Help me!" like a lure (owner, Dec 18); never while anyone near is being stared at, never
  // more than one voice at a time (critterVoice), and a player is lured at most once per LURE_GAP_SECS
  for (const e of list) {
    const c = critters.get(e.id);
    if (!c || RAGING.includes(c.m) || c.m === "windup" || c.m === "agony" || c.m === "stare" || Math.random() >= LURE_CHANCE || isEncased(e)) continue;
    let near = null;
    for (const p of world.getPlayers()) {
      try {
        if (p.dimension.id === e.dimension.id && dist(p.location, e.location) < LURE_R && (lureAt.get(p.id) || 0) <= real) {
          near = p;
          break;
        }
      } catch (err) {}
    }
    if (!near) continue;
    let hushed = false;
    for (const H of hushes.values()) if (H.d === e.dimension.id && dist(H.at, e.location) < HUSH_STARE_R) hushed = true;
    if (hushed) continue;
    if (critterVoice(e, "help")) lureAt.set(near.id, real + LURE_GAP_SECS * 20);
  }
}
const lureAt = new Map(); // player id -> real tick before which no critter lures them again
// ---- light, the way a warden hears: nothing is remembered per block, so every light counts every time.
// Each two seconds a sleeping nest is scanned for any light it can see (placed ever so long ago, dropped, or carried in a hand), and
// anyone near is the one who woke it. A light that has already stirred a nest is ignored for LIGHT_REWAKE_SECS so it can't loop.
const lightWoke = new Map(); // light position -> tick it may stir a nest again
function heldLight(p) {
  try {
    const it = p.getComponent("minecraft:inventory").container.getItem(p.selectedSlotIndex);
    return !!it && LIGHT_SET.has(it.typeId);
  } catch (err) {
    return false;
  }
}
function lightWatch(list, real) {
  if (real % 40 >= 20) return;
  const players = [];
  for (const p of world.getPlayers()) {
    try {
      if (p.dimension.id === "minecraft:overworld") players.push(p);
    } catch (err) {}
  }
  if (!players.length) return;
  // a carried light: it wakes any nest in earshot of the one who holds it
  for (const p of players) if (heldLight(p) && (lightWoke.get("h" + p.id) || 0) <= real) {
    if (earshot(p.dimension, p.location).length) {
      lightWoke.set("h" + p.id, real + 20 * LIGHT_REWAKE_SECS);
      caveNoise(p, p.location, "light");
    }
  }
  let scans = 0;
  const seen = new Set();
  for (const e of list) {
    const c = critters.get(e.id);
    if (c && !CALM.has(c.m)) continue;
    const k = Math.floor(e.location.x / 16) + ":" + Math.floor(e.location.z / 16) + ":" + Math.floor(e.location.y / 8);
    if (seen.has(k) || scans >= 3) continue;
    seen.add(k);
    let near = null;
    for (const p of players) if (dist(p.location, e.location) < 70) near = near || p;
    if (!near) continue;
    scans++;
    for (const l of lightsNear(e.dimension, e.location, 16, 8, 8)) {
      const key = l.x + "," + l.y + "," + l.z;
      if ((lightWoke.get(key) || 0) > real) continue;
      lightWoke.set(key, real + 20 * LIGHT_REWAKE_SECS);
      let who = near;
      for (const p of players) if (dist(p.location, { x: l.x, y: l.y, z: l.z }) < dist(who.location, { x: l.x, y: l.y, z: l.z })) who = p;
      caveNoise(who, { x: l.x, y: l.y, z: l.z }, "light");
      break;
    }
  }
  if (lightWoke.size > 400) for (const [k, t] of lightWoke) if (t < real) lightWoke.delete(k);
}
// ---- each second: what every Cave Critter is doing
function critterStep(now, real) {
  let list = [];
  let small = [];
  try {
    const dim = world.getDimension("minecraft:overworld");
    list = dim.getEntities({ type: CRITTER_TYPE });
    small = dim.getEntities({ type: SMALL_TYPE });
  } catch (err) {
    return;
  }
  const tod = timeOfDay(now);
  const night = tod >= 13000 && tod < 22800;
  const sites = loadSites();
  // a walk is only kept going (four times a second) if the brain asked for it again this second
  for (const k of cwalks.values()) k.fresh = false;
  // nobody keeps the hunted tag once no critter is after them
  if (real % 100 < 20)
    try {
      for (const x of world.getDimension("minecraft:overworld").getEntities({ tags: [RAGE_PREY_TAG] })) if (!preyHeld(x.id)) x.removeTag(RAGE_PREY_TAG);
    } catch (err) {}
  // walking in quietly doesn't wake them: sounds do (the hush). A villager is still seized (critterOne)
  try {
    hushStep(list, real);
    lightWatch(list, real);
  } catch (err) {
    console.warn("[Cold] hush error: " + err);
  }
  for (const e of list) {
    try {
      const c0 = critters.get(e.id);
      // nobody near: nothing to simulate (a raging or staring one is always kept up)
      if (!(c0 && (RAGING.includes(c0.m) || c0.m === "stare")) && !watchedNear(e.location, 110)) continue;
      critterOne(e, now, real, night, sites);
    } catch (err) {
      console.warn("[Cold] critter error: " + err);
    }
  }
  try {
    smallStep(small, sites, now, real);
  } catch (err) {
    console.warn("[Cold] small critter error: " + err);
  }
  if (real % 1200 < 20) for (const id of critters.keys()) if (!list.some((e) => e.id === id) && !small.some((e) => e.id === id)) critters.delete(id);
}
function critterOne(e, now, real, night, sites) {
  const h = siteOf(e);
  let c = critters.get(e.id);
  if (!c) critters.set(e.id, (c = { m: "sleep", w: {} }));
  const p = e.location;
  if (!c.init) {
    // first sight since the world loaded: a critter left raging by a save is calmed (its state lived only in memory)
    c.init = true;
    try {
      if (e.getProperty("vc:hostile") === true && !RAGING.includes(c.m)) {
        setProp(e, "vc:hostile", false);
        setProp(e, "vc:hardened", false);
        setProp(e, "vc:smash", false);
        e.triggerEvent("vc:unchase");
        e.triggerEvent("vc:calm");
      }
    } catch (err) {}
  }
  if (RAGING.includes(c.m)) return rageStep(e, c, now, real, night);
  if (c.breakUntil && real < c.breakUntil) return; // breaking out of its web
  if (isEncased(e)) return; // frozen in the web: no roaming, no sound, nothing, until something wakes it (startRage)
  if (c.swing && c.m !== "hunt") {
    c.swing = 0;
    setProp(e, "vc:smash", false);
  }
  if (c.m === "stare") return stareStep(e, c, real);
  if (!h) return denStep(e, c, now, real, night); // no meteor nest (a spawn egg): it keeps a den where it stands
  const center = { x: h.ch[0] + 0.5, y: h.ch[1], z: h.ch[2] + 0.5 };
  // a den critter has its own nook along the wall; an older one just has the chamber
  if (c.spot === undefined) {
    c.spot = null;
    try {
      const v = e.getDynamicProperty("vc:spot");
      if (typeof v === "string") c.spot = JSON.parse(v);
    } catch (err) {}
  }
  const home = c.spot ? { x: c.spot[0], y: c.spot[1], z: c.spot[2] } : center;
  const atHome = Math.hypot(p.x - home.x, p.z - home.z) < (c.spot ? 2.5 : 5) && Math.abs(p.y - home.y) < 4;
  // a villager who stumbles in: it waits, or closes in, and seizes them
  if (c.m === "sleep" || c.m === "grab") {
    const v = (c.m === "grab" && entityById(c.vic)) || null;
    let prey = v;
    if (!prey && c.m === "sleep" && real % 60 < 20)
      try {
        prey = e.dimension.getEntities({ location: center, maxDistance: CRITTER_WAKE_R }).find((x) => isVillagerType(x.typeId) && Math.abs(x.location.y - home.y) < 6) || null;
      } catch (err) {}
    if (prey && inChamber(h.s, prey.location) >= 0) {
      if (c.m !== "grab") {
        c.m = "grab";
        c.vic = prey.id;
        c.w = {};
        setProp(e, "vc:sleeping", false);
      }
      const d = dist(prey.location, p);
      if (d <= GRAB_R) {
        try {
          prey.kill();
        } catch (err) {}
        scream(e);
        c.m = "home";
        c.vic = null;
        return;
      }
      if (d < 5) holdStill(e, prey.location.x, prey.location.z); // it waits for them to come closer...
      else cwalk(e, prey.location, 0.08, c.w); // ...or creeps towards them
      return;
    }
    if (c.m === "grab") c.m = "home";
  }
  const goHome = () => {
    if (!watchedNear(p, 40) && !watchedNear(home, 40)) {
      e.teleport(home); // nobody to see it slip back down the tunnel
      c.m = "sleep";
      return;
    }
    cwalk(e, home, 0.16, c.w);
  };
  if (sunBurn(e, c, now)) return;
  if (!night && c.m !== "sleep") c.m = "home"; // daylight: back to the dark
  if (c.m === "home") {
    if (atHome) c.m = "sleep";
    else return goHome();
  }
  if (c.m === "sleep") {
    if (!atHome) return goHome();
    stillCritter(e);
    if (real % 100 < 20) faceTo(e, c.spot ? p.x + (p.x - center.x) : home.x + 1, c.spot ? p.z + (p.z - center.z) : home.z); // out at the wall
    setProp(e, "vc:sleeping", true);
    if (night && real % 1200 < 20 && Math.random() < CRITTER_ROAM_CHANCE) setRoam(e, c, h.s.x, h.s.y, h.s.z);
    return;
  }
  wanderStep(e, c, real);
}
// ---- light. A critter hates it. Any light near a roaming critter is found and smashed, whoever put it there and whenever.
const LIGHT_IDS = LIGHT_BLOCKS.filter((id) => {
  try {
    return !MC.BlockTypes || !!MC.BlockTypes.get(id);
  } catch (err) {
    return true;
  }
});
const lightAt = (dim, l) => {
  try {
    const b = dim.getBlock({ x: l[0], y: l[1], z: l[2] });
    return !!b && LIGHT_SET.has(b.typeId);
  } catch (err) {
    return false;
  }
};
// one place records what the last light scan did, for the tester's "report" button
const lightLog = { api: "untried", err: "", scans: 0, found: 0, last: null, skipped: 0 };
let lightBudget = 0; // all critters together: one scan per LIGHT_SCAN_EVERY ticks
const lightBad = new Map(); // "x,y,z" -> tick until: lights it tried to break and couldn't (don't keep trying)
// light blocks within R of a point: [{x,y,z,d}] nearest first (d is flat distance), at most 40
function lightsNear(dim, at, R, up, down) {
  const out = [];
  try {
    const vol = new MC.BlockVolume({ x: Math.floor(at.x - R), y: Math.floor(at.y - (down ?? 8)), z: Math.floor(at.z - R) }, { x: Math.floor(at.x + R), y: Math.floor(at.y + (up ?? 16)), z: Math.floor(at.z + R) });
    const found = dim.getBlocks(vol, { includeTypes: LIGHT_IDS }, true);
    lightLog.api = "ok";
    let n = 0;
    for (const l of found.getBlockLocationIterator()) {
      if (++n > 800) break;
      out.push({ x: l.x, y: l.y, z: l.z, d: Math.hypot(l.x + 0.5 - at.x, l.z + 0.5 - at.z) });
    }
  } catch (err) {
    lightLog.api = "failed";
    lightLog.err = String(err);
    // no block scan available: look at the blocks right around it the slow way
    try {
      const r = Math.min(R, 10);
      for (let x = -r; x <= r; x += 1)
        for (let z = -r; z <= r; z += 1)
          for (let y = -3; y <= 6; y++) {
            const b = dim.getBlock({ x: Math.floor(at.x) + x, y: Math.floor(at.y) + y, z: Math.floor(at.z) + z });
            if (b && LIGHT_SET.has(b.typeId)) out.push({ x: b.x, y: b.y, z: b.z, d: Math.hypot(x, z) });
          }
    } catch (err2) {}
  }
  out.sort((a, b) => a.d - b.d);
  return out.slice(0, 40);
}
// the nearest light a critter could see: one in the open out to CRITTER_SEE_LIGHT, one under a roof only when close
function nearestLight(e, force) {
  const t = system.currentTick;
  if (!force && t < lightBudget) {
    lightLog.skipped++;
    return undefined; // not its turn: ask again soon
  }
  lightBudget = t + LIGHT_SCAN_EVERY;
  lightLog.scans++;
  const dim = e.dimension;
  for (const l of lightsNear(dim, e.location, CRITTER_SEE_LIGHT)) {
    if ((lightBad.get(l.x + "," + l.y + "," + l.z) || 0) > t) continue;
    if (l.d > CRITTER_SEE_LIGHT_ROOFED && !outdoorLight(dim, [l.x, l.y, l.z])) continue;
    lightLog.found++;
    lightLog.last = [l.x, l.y, l.z];
    return [l.x, l.y, l.z];
  }
  return null;
}
// a light near a player that this critter's nest could draw it to (a base lit with torches), within LIGHT_FAR_R
function lightNearPlayer(e) {
  const dim = e.dimension;
  const t = system.currentTick;
  let best = null;
  let bd = Infinity;
  for (const p of world.getPlayers()) {
    try {
      if (p.dimension.id !== dim.id || dist(p.location, e.location) > LIGHT_FAR_R) continue;
      for (const l of lightsNear(dim, p.location, 30, 20, 12)) {
        if ((lightBad.get(l.x + "," + l.y + "," + l.z) || 0) > t || !outdoorLight(dim, [l.x, l.y, l.z])) continue;
        const d = Math.hypot(l.x - e.location.x, l.z - e.location.z);
        if (d < bd) {
          bd = d;
          best = [l.x, l.y, l.z];
        }
        break;
      }
    } catch (err) {}
  }
  return best;
}
// out at night: a roaming critter wanders, looks for light, and when it finds some it screams, goes to it and smashes it
const HUNT_PUSH = (HUNT_BPS / 20 / WALK_SPEED) * 0.12;
const lightKey = (l) => l[0] + "," + l[1] + "," + l[2];
function startHunt(e, c, l, real) {
  const p = e.location;
  c.m = "hunt";
  const dx = p.x - (l[0] + 0.5);
  const dz = p.z - (l[2] + 0.5);
  const dd = Math.hypot(dx, dz) || 1;
  c.tgt = { x: l[0] + 0.5 + (dx / dd) * 1.3, y: l[1], z: l[2] + 0.5 + (dz / dd) * 1.3 }; // the spot in front of it
  c.light = l;
  c.w = {};
  c.swing = 0;
  c.hbest = Infinity;
  c.hat = real;
  c.until = real + 20 * 150;
  setProp(e, "vc:sleeping", false);
  scream(e);
}
function wanderStep(e, c, real) {
  const p = e.location;
  if (c.m === "roam" && real >= (c.lscan || 0)) {
    const l = nearestLight(e);
    if (l === undefined) c.lscan = real + 20; // not its turn to scan yet: again in a second
    else {
      c.lscan = real + CRITTER_LIGHT_EVERY_SECS * 20;
      if (l) startHunt(e, c, l, real);
    }
  }
  if (c.m === "hunt") {
    const l = c.light;
    if (!lightAt(e.dimension, l) || real > c.until) {
      c.m = "roam";
      c.lscan = 0;
      return;
    }
    const d = Math.hypot(l[0] + 0.5 - p.x, l[2] + 0.5 - p.z);
    if (d < 2.6 && Math.abs(l[1] - p.y) < 3.5) {
      stillCritter(e);
      faceTo(e, l[0] + 0.5, l[2] + 0.5);
      if (!c.swing) {
        c.swing = real + 14;
        punchPulse(e); // punches it out (owner: punches, not slams)
      } else if (real >= c.swing) {
        c.swing = 0;
        punchPulse(e);
        destroyBlock(e.dimension, { x: l[0], y: l[1], z: l[2] }, true);
        slamFx(e, true);
        if (lightAt(e.dimension, l)) lightBad.set(lightKey(l), real + 20 * 600); // it would not break: leave that one
        c.m = "roam";
        c.lscan = 0; // and straight on to the next one
      }
      return;
    }
    // not getting any closer for 12 s: it can't be reached, so leave that one alone
    if (d < c.hbest - 0.5) {
      c.hbest = d;
      c.hat = real;
    } else if (real - c.hat > 240) {
      lightBad.set(lightKey(l), real + 20 * 300);
      c.m = "roam";
      c.lscan = real + 60;
      return;
    }
    cwalk(e, c.tgt, HUNT_PUSH, c.w);
    return;
  }
  if (c.m === "roam") {
    if (!c.tgt || Math.hypot(c.tgt.x - p.x, c.tgt.z - p.z) < 2) {
      c.m = "home";
      return;
    }
    cwalk(e, c.tgt, 0.2, c.w);
  }
}
// a sleeper sets out on a night walk: for a lit base near a player if there is one, otherwise just out into the dark
function setRoam(e, c, ox, oy, oz) {
  const real = system.currentTick;
  const far = lightNearPlayer(e);
  if (far) return startHunt(e, c, far, real);
  // the pheromone pouch of a Critter Hollow draws a roaming Cave Critter from far off: it walks to the pouch, then home
  const pull = loadSites().find((s) => s.hl && s.b === 2 && s.d === e.dimension.id && Math.hypot(s.hl.p[0] - ox, s.hl.p[2] - oz) < HOLLOW_PULL_R);
  if (pull && Math.random() < 0.6) {
    const a2 = Math.random() * Math.PI * 2;
    c.m = "roam";
    c.tgt = { x: pull.hl.p[0] + 0.5 + Math.cos(a2) * 9, y: pull.hl.f + 2, z: pull.hl.p[2] + 0.5 + Math.sin(a2) * 9 };
    c.w = {};
    c.lscan = 0;
    setProp(e, "vc:sleeping", false);
    return;
  }
  const a = Math.random() * Math.PI * 2;
  const r = CRITTER_ROAM_R[0] + Math.random() * (CRITTER_ROAM_R[1] - CRITTER_ROAM_R[0]);
  const tx = Math.floor(ox + Math.cos(a) * r);
  const tz = Math.floor(oz + Math.sin(a) * r);
  let ty = oy + 1;
  try {
    const t = e.dimension.getTopmostBlock({ x: tx, z: tz });
    if (t) ty = t.y + 1;
  } catch (err) {}
  c.m = "roam";
  c.tgt = { x: tx + 0.5, y: ty, z: tz + 0.5 };
  c.w = {};
  c.lscan = 0;
  setProp(e, "vc:sleeping", false);
}
// ---- Tester's Clipboard section (tester.js): Cave Critter and Critter buttons for testing on a phone
function nearestOf(p, type) {
  try {
    return p.dimension.getEntities({ type, location: p.location, maxDistance: 48 }).sort((a, b) => dist(a.location, p.location) - dist(b.location, p.location))[0] || null;
  } catch (err) {
    return null;
  }
}
const testSay = (p, t) => {
  try {
    p.sendMessage("\u00a77[Test] " + t);
  } catch (err) {}
};
const testAhead = (p, n) => {
  const a = (p.getRotation().y * Math.PI) / 180;
  return { x: p.location.x - Math.sin(a) * n, y: p.location.y, z: p.location.z + Math.cos(a) * n };
};
// the nearest Cave Critter, with its memory; says so when there is none
function testCave(p) {
  const e = nearestOf(p, CRITTER_TYPE);
  if (!e) {
    testSay(p, "No Cave Critter within 48 blocks: spawn one first.");
    return null;
  }
  let c = critters.get(e.id);
  if (!c) critters.set(e.id, (c = { m: "sleep", w: {} }));
  return { e, c };
}
const testEnrage = (p, skip) => {
  const t = testCave(p);
  if (!t) return;
  if (RAGING.includes(t.c.m)) return testSay(p, "It is already raging (" + t.c.m + ").");
  startRage(t.e, t.c, p, system.currentTick, nowTicks());
  if (skip) t.c.until = system.currentTick;
  testSay(p, skip ? "Enraged: straight to the chase." : "Enraged: " + RAGE_WINDUP_SECS + " s wind-up, then it hunts you.");
};
addTestSection("Cave Critters", [
  {
    label: "Spawn a Cave Critter (asleep)",
    run: (p) => {
      try {
        const e = p.dimension.spawnEntity(CRITTER_TYPE, testAhead(p, 6));
        setProp(e, "vc:sleeping", true);
        testSay(p, "Spawned. It is asleep: a sound near it (placing a block) makes it stare; a light wakes it.");
      } catch (err) {
        testSay(p, "Could not spawn: " + err);
      }
    },
  },
  {
    label: "Spawn a Critter (small)",
    run: (p) => {
      try {
        p.dimension.spawnEntity(SMALL_TYPE, testAhead(p, 4));
        testSay(p, "Spawned. Harmless by day, hostile at night.");
      } catch (err) {
        testSay(p, "Could not spawn: " + err);
      }
    },
  },
  { label: "Enrage nearest Cave Critter", run: (p) => testEnrage(p, false) },
  { label: "Enrage nearest, skip the wind-up", run: (p) => testEnrage(p, true) },
  {
    label: "Sun test: enraged + hardened skin",
    run: (p) => {
      const t = testCave(p);
      if (!t) return;
      if (!RAGING.includes(t.c.m)) startRage(t.e, t.c, p, system.currentTick, nowTicks());
      t.c.m = "rage";
      t.c.hardUsed = true;
      t.c.hard = system.currentTick + RAGE_HARD_SECS * 20;
      t.c.hardOn = true;
      setProp(t.e, "vc:hardened", true);
      testSay(p, "Enraged and hardened (spikes out, dark skin) for " + RAGE_HARD_SECS + " s.");
    },
  },
  {
    label: "Sun test: make it scream in agony",
    run: (p) => {
      const t = testCave(p);
      if (!t) return;
      if (!RAGING.includes(t.c.m)) startRage(t.e, t.c, p, system.currentTick, nowTicks());
      t.c.hardUsed = true;
      t.c.m = "agony";
      t.c.until = system.currentTick + RAGE_AGONY_SECS * 20;
      scream(t.e);
      testSay(p, "Agony, then it hardens and carries on.");
    },
  },
  {
    label: "Calm nearest Cave Critter",
    run: (p) => {
      const t = testCave(p);
      if (!t) return;
      if (RAGING.includes(t.c.m)) endRage(t.e, t.c);
      t.c.m = "home";
      setProp(t.e, "vc:staring", false);
      testSay(p, "Calmed: it goes home.");
    },
  },
  {
    label: "Wake the nest (a light)",
    run: (p) => {
      caveNoise(p, p.location, "light");
      testSay(p, "A light at your feet: every Cave Critter within " + HUSH_HEAR_R + " blocks wakes and hunts you.");
    },
  },
  {
    label: "Hush the nest (a sound)",
    run: (p) => {
      caveNoise(p, p.location, "block");
      testSay(p, "A sound adds " + HUSH_ANNOY + " anger: they freeze and stare. At " + HUSH_ANGRY_AT + " they chase; it drains " + HUSH_ANGER_DECAY + " a second.");
    },
  },
  {
    label: "Send nearest out roaming (night only)",
    run: (p) => {
      const t = testCave(p);
      if (!t) return;
      if (RAGING.includes(t.c.m)) endRage(t.e, t.c);
      setRoam(t.e, t.c, t.e.location.x, t.e.location.y, t.e.location.z);
      testSay(p, "Roaming. It hunts any light within " + CRITTER_SEE_LIGHT + " blocks. By day it just goes home: set the time to night first.");
    },
  },
  {
    label: "Place a torch 12 blocks ahead (bait)",
    run: (p) => {
      try {
        const q = testAhead(p, 12);
        const top = p.dimension.getTopmostBlock({ x: Math.floor(q.x), z: Math.floor(q.z) });
        const at = top && top.above();
        if (!at) return testSay(p, "No ground there.");
        at.setType("minecraft:torch");
        testSay(p, "Torch placed at " + at.location.x + " " + at.location.y + " " + at.location.z + ". A roaming Cave Critter finds it.");
      } catch (err) {
        testSay(p, "Could not place it: " + err);
      }
    },
  },
  {
    label: "Lay a Critter egg here",
    run: (p) => {
      try {
        const l = p.location;
        const b = p.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y), z: Math.floor(l.z) });
        b.setPermutation(BlockPermutation.resolve("vc:critter_egg", { "minecraft:cardinal_direction": "north" }));
        testSay(p, "Egg laid (breaking it is a hush sound near a nest).");
      } catch (err) {
        testSay(p, "Could not place it: " + err);
      }
    },
  },
  {
    label: "Destruction mode: force it now",
    run: (p) => {
      const t = testCave(p);
      if (!t) return;
      forceWreck(t.e, t.c, p);
      testSay(p, "Destruction mode: it heads for the nearest village and punches it down house by house (stops when nothing built is left, or after " + DESTROY_VILLAGE_SECS + " s). Daylight can't stop this test one.");
    },
  },
  {
    label: "Light scan: what can a critter see here?",
    run: (p) => {
      const found = lightsNear(p.dimension, p.location, CRITTER_SEE_LIGHT);
      const roofed = found.filter((l) => !outdoorLight(p.dimension, [l.x, l.y, l.z])).length;
      testSay(p, "Block scan: " + lightLog.api + (lightLog.err ? " (" + lightLog.err + ")" : "") + ". LIGHT_IDS " + LIGHT_IDS.length + "/" + LIGHT_BLOCKS.length + ". Lights within " + CRITTER_SEE_LIGHT + " blocks: " + found.length + " (" + roofed + " under a roof, seen only within " + CRITTER_SEE_LIGHT_ROOFED + "). Nearest: " + (found[0] ? found[0].x + " " + found[0].y + " " + found[0].z + ", " + Math.round(found[0].d) + " blocks" : "none") + ". Scans so far " + lightLog.scans + ", found " + lightLog.found + ", skipped (busy) " + lightLog.skipped + ", given up on " + lightBad.size + ".");
    },
  },
  {
    label: "Build a full meteor site 70 blocks ahead",
    run: (p) => {
      if (meteorJob) return testSay(p, "A site is already being built (" + meteorJob.i + "/" + (meteorJob.edits ? meteorJob.edits.length : "planning") + ").");
      try {
        const v = p.getViewDirection();
        const h = Math.hypot(v.x, v.z) || 1;
        const x = Math.floor(p.location.x + (v.x / h) * 70);
        const z = Math.floor(p.location.z + (v.z / h) * 70);
        startSite(x, z, Math.floor(Math.random() * 1e9));
        testSay(p, "Building a site at " + x + " " + z + ". Stay put until it is done: the plan takes a few seconds, the digging a minute or two. Use the next button to go there.");
      } catch (err) {
        testSay(p, "Could not start: " + err);
      }
    },
  },
  ...["iron", "meteoric", "mixed", "infested", "hot"].map((type) => ({
    label: "Build a " + type + " meteor 70 blocks ahead",
    run: (p) => {
      if (meteorJob) return testSay(p, "A site is already being built (" + meteorJob.i + "/" + (meteorJob.edits ? meteorJob.edits.length : "planning") + ").");
      try {
        const v = p.getViewDirection();
        const h = Math.hypot(v.x, v.z) || 1;
        const x = Math.floor(p.location.x + (v.x / h) * 70);
        const z = Math.floor(p.location.z + (v.z / h) * 70);
        startSite(x, z, Math.floor(Math.random() * 1e9), { type, noHollow: true });
        testSay(p, "Building a " + type + " meteor at " + x + " " + z + ". Stay put until it is done, then use \"Teleport to the nearest meteor site\".");
      } catch (err) {
        testSay(p, "Could not start: " + err);
      }
    },
  })),
  {
    label: "Build a Critter Hollow 80 blocks ahead",
    run: (p) => {
      if (meteorJob) return testSay(p, "A site is already being built (" + meteorJob.i + "/" + (meteorJob.edits ? meteorJob.edits.length : "planning") + ").");
      try {
        const v = p.getViewDirection();
        const h = Math.hypot(v.x, v.z) || 1;
        const x = Math.floor(p.location.x + (v.x / h) * 80);
        const z = Math.floor(p.location.z + (v.z / h) * 80);
        startSite(x, z, Math.floor(Math.random() * 1e9), { hollow: true });
        testSay(p, "Building a Critter Hollow centred at " + x + " " + z + ". Stay put until it is done (the plan takes a few seconds, the digging a few minutes; it is huge). Then use the next two buttons.");
      } catch (err) {
        testSay(p, "Could not start: " + err);
      }
    },
  },
  {
    label: "Teleport to the nearest Hollow's dry spot",
    run: (p) => {
      let best = null;
      for (const s of loadSites()) {
        if (!s.hl || s.b !== 2 || s.d !== p.dimension.id) continue;
        for (const q of s.hl.dry || []) {
          const d = Math.hypot(q[0] - p.location.x, q[2] - p.location.z);
          if (!best || d < best.d) best = { q, d, s };
        }
      }
      if (!best) return testSay(p, "No finished Hollow with a dry spot yet (a Hollow under a meteor has none: its shaft is the way in). Build one with the button above, or try the pouch button.");
      p.teleport({ x: best.q[0] + 0.5, y: best.q[1] + 1.5, z: best.q[2] + 0.5 });
      testSay(p, "On a dry spot (" + best.q[0] + " " + best.q[2] + "): dig down through the coarse dirt cap; the tunnel winds down round the dome to the Hollow. Its pouch is at " + best.s.hl.p.join(" ") + ".");
    },
  },
  {
    label: "Teleport into the nearest Hollow (by its pouch)",
    run: (p) => {
      let best = null;
      for (const s of loadSites()) {
        if (!s.hl || s.d !== p.dimension.id) continue;
        const d = Math.hypot(s.hl.p[0] - p.location.x, s.hl.p[2] - p.location.z);
        if (!best || d < best.d) best = { s, d };
      }
      if (!best) return testSay(p, "No Hollow yet.");
      const h = best.s.hl;
      p.teleport({ x: h.p[0] + 0.5 + 5, y: h.f + 2, z: h.p[2] + 0.5 });
      testSay(p, "In the Hollow, 5 blocks from the pouch (" + h.p.join(" ") + "), on the floor (y " + h.f + "). " + (best.s.b === 2 ? "Built." : "Still being built: wait."));
    },
  },
  {
    label: "Teleport to the nearest meteor site (rim)",
    run: (p) => {
      let best = null;
      for (const s of loadSites()) {
        const d = Math.hypot(s.x - p.location.x, s.z - p.location.z);
        if (!best || d < best.d) best = { s, d };
      }
      if (!best) return testSay(p, "No finished site yet.");
      const R = best.s.R || 18;
      p.teleport({ x: best.s.x + R + 8, y: best.s.y + 6, z: best.s.z });
      testSay(p, "At the site (" + best.s.x + " " + best.s.z + "): " + (best.s.kinds || []).join(", ") + " chambers. Falling a few blocks is fine; the dens are " + (best.s.ch || []).map((c) => c[0] + " " + c[1] + " " + c[2]).join(" | "));
    },
  },
  {
    label: "Spawn a lit torch beside me",
    run: (p) => {
      try {
        const q = testAhead(p, 3);
        const b = p.dimension.getBlock({ x: Math.floor(q.x), y: Math.floor(q.y), z: Math.floor(q.z) });
        b.setType("minecraft:torch");
        testSay(p, "Torch placed 3 blocks ahead.");
      } catch (err) {
        testSay(p, "Could not place it: " + err);
      }
    },
  },
  {
    label: "What is the nearest Cave Critter doing?",
    run: (p) => {
      const t = testCave(p);
      if (!t) return;
      const e = t.e;
      let hostile = false;
      let v = { x: 0, z: 0 };
      try {
        hostile = e.getProperty("vc:hostile") === true;
        v = e.getVelocity();
      } catch (err) {}
      testSay(p, "mode " + t.c.m + ", hostile " + hostile + ", native chase " + !!t.c.nat + ", script walk " + (system.currentTick < (t.c.drvUntil || 0) || system.currentTick < (t.c.alt || 0)) + ", smashing " + !!t.c.smash + ", destruction " + !!t.c.wreck + ", speed " + (Math.hypot(v.x, v.z) * 20).toFixed(1) + " b/s (target " + CHASE_BPS + "), " + Math.round(dist(e.location, p.location)) + " blocks away, health " + Math.round(healthShare(e) * 100) + "%");
    },
  },
]);
// ---- Critters: small, four-legged, the original carriers of the cave disease
const smallSun = new Map(); // id -> sun meter 0..1
function smallSiteOf(e) {
  let v;
  try {
    v = e.getDynamicProperty("vc:home");
  } catch (err) {}
  if (typeof v !== "string") return null;
  const s = loadSites()[JSON.parse(v)[0]];
  return s || null;
}
function critterBite(v) {
  const st = getState(v);
  if (exposeTo({ e: v, st }, nowTicks(), "cave", CRITTER_BITE, "bite")) dbg(who(st) + " was bitten by a critter and caught the cave disease");
  saveState(v, st);
}
function smallHurt(e, by) {
  // hurt: it bolts for the dark unless the pack is with it
  const c = critters.get(e.id);
  if (c && !c.pack) {
    c.m = "flee";
    c.w = {};
    c.tgt = null;
  }
}
function hatch(s, n, spots) {
  const dim = world.getDimension(s.d);
  const m = s.m || [s.x, s.y - 4, s.z];
  const tp = spots && spots.length ? spots : s.tp && s.tp.length ? s.tp : null; // the first brood is spread through the tunnels, crowded towards the den
  for (let k = 0; k < n; k++) {
    try {
      const at = tp ? tp[Math.floor(Math.random() * tp.length)] : null;
      const e = dim.spawnEntity(SMALL_TYPE, at ? { x: at[0] + 0.5, y: at[1], z: at[2] + 0.5 } : { x: m[0] + 0.5 + (Math.random() - 0.5) * 2, y: m[1] + 1, z: m[2] + 0.5 + (Math.random() - 0.5) * 2 });
      e.setDynamicProperty("vc:home", JSON.stringify([loadSites().indexOf(s), 0]));
    } catch (err) {}
  }
}
// a full search of the rock around it, a slice each second (so no single tick does it all); null until done
function findOre(e, c) {
  const R = CRITTER_ORE_R;
  const H = 5;
  const W = 2 * R + 1;
  const total = W * W * (2 * H + 1);
  if (!c.scan) c.scan = { i: 0, o: { x: Math.floor(e.location.x), y: Math.floor(e.location.y), z: Math.floor(e.location.z) }, best: null, bd: Infinity };
  const S = c.scan;
  const dim = e.dimension;
  const end = Math.min(total, S.i + 600);
  for (; S.i < end; S.i++) {
    const dx = (S.i % W) - R;
    const dz = (Math.floor(S.i / W) % W) - R;
    const dy = Math.floor(S.i / (W * W)) - H;
    const x = S.o.x + dx;
    const y = S.o.y + dy;
    const z = S.o.z + dz;
    try {
      const b = dim.getBlock({ x, y, z });
      if (b && ORE_TWIN[b.typeId]) {
        const d = Math.hypot(dx, dy, dz);
        if (d < S.bd) {
          S.bd = d;
          S.best = { x, y, z, id: b.typeId };
        }
      }
    } catch (err) {}
  }
  if (S.i < total) return undefined; // still looking
  c.scan = null;
  return S.best;
}
function smallStep(list, sites, now, real) {
  const tod = timeOfDay(now);
  const night = tod >= 13000 && tod < 22800;
  // sites without their critters yet (new, or from before v0.47): they hatch from the meteor
  for (const s of sites) {
    if (s.cr !== undefined || s.b !== 2) continue;
    if (!playerPos.some((p) => p.dim === s.d && Math.hypot(p.x - s.x, p.z - s.z) < 96)) continue;
    s.cr = 1;
    if (!s.hl || (s.tp && s.tp.length)) hatch(s, CRITTERS_AT_SITE[0] + Math.floor(Math.random() * (CRITTERS_AT_SITE[1] - CRITTERS_AT_SITE[0] + 1)));
    if (s.hl && s.tph) hatch(s, HOLLOW_CRITTERS[0] + Math.floor(Math.random() * (HOLLOW_CRITTERS[1] - HOLLOW_CRITTERS[0] + 1)), s.tph); // "tons of Critters" at the bottom
    if (s.tpm) hatch(s, INFESTED_CRITTERS[0] + Math.floor(Math.random() * (INFESTED_CRITTERS[1] - INFESTED_CRITTERS[0] + 1)), s.tpm); // sealed inside an infested meteorite
    delete s.tpm;
    delete s.tp; // not kept: the saved sites must stay small
    delete s.tph;
    saveSites();
  }
  const ragers = new Map(); // dimension id -> raging Cave Critter positions, looked up once per step
  for (const e of list) {
    const s = smallSiteOf(e);
    let c = critters.get(e.id);
    if (!c) critters.set(e.id, (c = { m: "idle", w: {}, next: real + 20 * (5 + Math.random() * 20), ore: real + 20 * Math.random() * CRITTER_ORE_EVERY_SECS }));
    const p = e.location;
    if (s && CRITTER_FLOOR_EGGS) {
      if (c.egg === undefined) c.egg = real + 20 * CRITTER_EGG_SECS * (0.3 + Math.random() * 0.7);
      else if (real >= c.egg) {
        c.egg = real + 20 * CRITTER_EGG_SECS * (0.7 + Math.random() * 0.6);
        if (layEgg(e, s)) c.lay = real + 20 * CRITTER_LAY_ANIM_SECS;
      }
    }
    // an egg it is holding goes into the first empty nest in reach (checked every couple of seconds)
    if (c.held && real >= (c.heldTry || 0)) {
      c.heldTry = real + 40;
      if (holdLay(e, c, real)) continue;
    }
    // the sun meter
    let m = smallSun.has(e.id) ? smallSun.get(e.id) : 1;
    const sun = inSun(e, now, 0.6);
    m = sun ? Math.max(0, m - 1 / CRITTER_SUN_SECS) : Math.min(1, m + 1 / CRITTER_SHADE_SECS);
    smallSun.set(e.id, m);
    if (sun && m <= 0) {
      try {
        e.setOnFire(2, true);
      } catch (err) {}
    }
    // harmless scuttlers by day; every one of them hunts at night, alone or not, and any time a Cave Critter
    // nearby starts its rage they join the attack
    const pack = c.m !== "flee" && (night || ragersNear(e, p, ragers)); // a critter heading for shade is never hunting
    if (pack !== !!c.pack) {
      c.pack = pack;
      if (pack) c.hissUntil = real + 40; // a hiss as it turns on you
      try {
        e.triggerEvent(pack ? "vc:pack" : "vc:shy");
      } catch (err) {}
      setProp(e, "vc:pack", pack);
    }
    smallAct(e, c, c.m === "eat" ? 5 : c.lay > real ? 2 : c.hissUntil > real ? 3 : 0);
    // Dec 14: "they just stood out in the sun and died". Out in the sun at all: straight back under cover, whatever they were doing, long before
    // the meter runs low. The shade search reaches 40 blocks (and tries again every 3 s); with none, it makes for its chamber.
    if (sun && m < 0.97 && c.m !== "flee") {
      c.m = "flee";
      c.w = {};
      c.tgt = null;
      c.tgtAt = 0;
    }
    if (c.m === "flee") {
      if (!c.tgt && real >= (c.tgtAt || 0)) {
        c.tgtAt = real + 60;
        c.tgt = findShade(e, 40, 1);
        if (!c.tgt) {
          let best = null;
          let bd = Infinity;
          for (const st of sites) for (const ch of st.ch || []) {
            const d = Math.hypot(ch[0] - p.x, ch[2] - p.z);
            if (d < bd) {
              bd = d;
              best = ch;
            }
          }
          if (best) c.tgt = { x: best[0] + 0.5, y: best[1], z: best[2] + 0.5 };
        }
      }
      if (!sun && m > 0.6) c.m = "idle";
      else if (c.tgt) cwalk(e, c.tgt, 0.3, c.w);
      continue;
    }
    if (pack && c.m !== "eat") continue; // the pack hunts with the game's own AI
    // eating ore: chewed out of the rock within reach
    if (c.m === "ore") {
      const o = c.o;
      let b;
      try {
        b = e.dimension.getBlock(o);
      } catch (err) {}
      if (!b || b.typeId !== o.id || real > c.until) {
        c.m = "idle";
        continue;
      }
      if (Math.hypot(o.x + 0.5 - p.x, o.y - p.y, o.z + 0.5 - p.z) < 3.5) {
        c.m = "eat";
        c.until = real + 20 * CRITTER_HOLLOW_SECS;
      } else cwalk(e, { x: o.x + 0.5, y: o.y, z: o.z + 0.5 }, 0.14, c.w);
      continue;
    }
    if (c.m === "eat") {
      holdStill(e, c.o.x + 0.5, c.o.z + 0.5);
      if (real < c.until) continue;
      try {
        const b = e.dimension.getBlock(c.o);
        if (b && b.typeId === c.o.id) {
          hollowOre(e, c, b);
          if (s) {
            s.ore = (s.ore || 0) + 1;
            const count = list.filter((x) => smallSiteOf(x) === s).length;
            if (s.ore >= CRITTER_ORE_PER_HATCH && count < (s.hl ? HOLLOW_CRITTER_CAP : CRITTER_CAP)) {
              s.ore -= CRITTER_ORE_PER_HATCH;
              hatch(s, 1); // fed: one more hatches from the meteor
            }
            saveSites();
          }
        }
      } catch (err) {}
      c.m = "idle";
      continue;
    }
    // now and then one goes looking for ore
    if (real >= c.ore) {
      const o = findOre(e, c);
      if (o === undefined) continue; // still searching
      c.ore = real + 20 * CRITTER_ORE_EVERY_SECS * (0.6 + Math.random() * 0.8);
      if (o) {
        c.m = "ore";
        c.o = o;
        c.until = real + 20 * 60;
        c.w = {};
        continue;
      }
    }
    // otherwise they creep about the pit: down the tunnels, up on the rim
    if (!s) continue;
    if (c.m === "walk" && c.tgt) {
      if (Math.hypot(c.tgt.x - p.x, c.tgt.z - p.z) < 1.5 || real > c.until) {
        c.m = "idle";
        c.next = real + 20 * (5 + Math.random() * 20);
      } else cwalk(e, c.tgt, 0.12, c.w);
      continue;
    }
    if (real < c.next) continue;
    if (s.hl) {
      // a Critter Hollow: they crowd about the pouch (it draws them) and out across the floor
      const a2 = Math.random() * Math.PI * 2;
      const r2 = Math.pow(Math.random(), 1.5) * 24;
      if (m < 0.6 && !night) continue;
      c.m = "walk";
      c.tgt = { x: s.hl.p[0] + Math.cos(a2) * r2 + 0.5, y: s.hl.f + 2, z: s.hl.p[2] + Math.sin(a2) * r2 + 0.5 };
      c.until = real + 20 * 40;
      c.w = {};
      continue;
    }
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() < 0.5 ? 12 + Math.random() * 6 : Math.random() * 8; // the rim, or the pit floor
    const tx = Math.floor(s.x + Math.cos(a) * r);
    const tz = Math.floor(s.z + Math.sin(a) * r);
    let ty = s.y;
    try {
      const t = e.dimension.getTopmostBlock({ x: tx, z: tz });
      if (t) ty = t.y + 1;
    } catch (err) {}
    if (m < 0.6 && !night) continue; // not with the sun meter this low
    c.m = "walk";
    c.tgt = { x: tx + 0.5, y: ty, z: tz + 0.5 };
    c.until = real + 20 * 40;
    c.w = {};
  }
}

// Dec 14: the Critter's airborne animations follow what it is really doing, not just "off the ground":
// vc:leap only when it springs at someone (airborne, rising, with a target ahead), vc:climb while it goes up a wall like a spider.
const airborne = new Map(); // id -> { leap, climb, t }
system.runInterval(() => {
  let list;
  let who = [];
  try {
    const dim = world.getDimension("minecraft:overworld");
    list = dim.getEntities({ type: SMALL_TYPE });
    if (!list.length) return;
    who = dim.getEntities({ families: ["player", "villager"] });
  } catch (err) {
    return;
  }
  const t = system.currentTick;
  for (const e of list) {
    try {
      let a = airborne.get(e.id);
      if (!a) airborne.set(e.id, (a = { leap: false, climb: false, t: 0 }));
      const v = e.getVelocity();
      const up = e.isOnGround === false;
      const vh = Math.hypot(v.x, v.z);
      let leap = a.leap;
      let climb = false;
      if (!up) leap = false;
      else if (!leap && v.y > 0.18 && vh > 0.12) {
        // springing: someone within 7 blocks, in the direction it is going
        for (const w of who) {
          const dx = w.location.x - e.location.x;
          const dz = w.location.z - e.location.z;
          const dd = Math.hypot(dx, dz);
          if (dd < 7 && dd > 0.3 && (dx * v.x + dz * v.z) / (dd * vh) > 0.6) {
            leap = true;
            break;
          }
        }
      }
      if (up && !leap && v.y > 0.05 && vh < 0.2) climb = true;
      if (leap !== a.leap) {
        a.leap = leap;
        setProp(e, "vc:leap", leap);
      }
      if (climb !== a.climb) {
        a.climb = climb;
        setProp(e, "vc:climb", climb);
      }
    } catch (err) {}
  }
  if (t % 400 < 2) for (const id of airborne.keys()) if (!list.some((x) => x.id === id)) airborne.delete(id);
}, 2);

// a site being laid down: a few hundred block edits every game tick
system.runInterval(() => {
  if (!meteorJob) return;
  try {
    meteorTick();
  } catch (err) {
    console.warn("[Cold] meteor error: " + err);
    meteorJob = null;
  }
}, 1);

// ---- Critter Hollow blocks (Dec 16, owner): Critter web holds you like a cobweb; a web mass is sticky and springy like slime and honey, only
// not as high. Blocks have no such components, so this watches every player deep underground (hollows are always below y 70) every 3 ticks.
const WEB_ID = "vc:critter_web";
const MASS_ID = "vc:critter_web_mass";
const massFall = new Map(); // player id -> { vy, t } falling onto a mass
system.runInterval(() => {
  const now = system.currentTick;
  for (const pl of world.getPlayers()) {
    try {
      const p = pl.location;
      if (p.y > 72 || pl.isFlying) continue;
      const d = pl.dimension;
      const bx = Math.floor(p.x);
      const bz = Math.floor(p.z);
      const by = Math.floor(p.y);
      const feet = d.getBlock({ x: bx, y: by, z: bz });
      const head = d.getBlock({ x: bx, y: by + 1, z: bz });
      if ((feet && feet.typeId === WEB_ID) || (head && head.typeId === WEB_ID)) pl.addEffect("slowness", 8, { amplifier: WEB_SLOW, showParticles: false });
      const v = pl.getVelocity();
      let mass = false;
      let near = false; // a mass within 3 blocks below
      for (let k = 0; k <= 3; k++) {
        const b = d.getBlock({ x: bx, y: Math.floor(p.y - 0.1) - k, z: bz });
        if (b && b.typeId === MASS_ID) {
          near = true;
          if (k === 0) mass = true;
          break;
        }
        if (b && !b.isAir && !b.isLiquid && b.typeId !== WEB_ID) break;
      }
      if (near && v.y < -0.45 && !pl.isSneaking) {
        massFall.set(pl.id, { vy: v.y, t: now });
        pl.addEffect("slow_falling", 10, { amplifier: 0, showParticles: false }); // a soft landing: no fall damage
      }
      const f = massFall.get(pl.id);
      if (f && now - f.t > 40) massFall.delete(pl.id);
      if (mass && pl.isOnGround) {
        pl.addEffect("slowness", MASS_STICK_TICKS, { amplifier: 1, showParticles: false }); // it holds on to you a little
        if (f && !pl.isSneaking) {
          massFall.delete(pl.id);
          const up = Math.min(0.9, Math.max(0.25, -f.vy * MASS_BOUNCE));
          try {
            pl.applyKnockback({ x: 0, z: 0 }, up);
          } catch (err) {}
        }
      }
    } catch (err) {}
  }
}, 3);

// ======================================================================
// Critter Hollow part 3 (owner, Dec 17): the nest holds an egg, the silk ground above a hollow, the Critter Bow
// ======================================================================
// ---- the Critter Nest is a pot for an egg: use a Cave Critter Egg or a Large Egg on it; sneak with an empty hand takes it back out
const NEST_ID = "vc:critter_nest";
const NEST_ITEMS = { 1: "vc:critter_egg", 2: "vc:large_egg" };
function nestState(b) {
  try {
    return Number(b.permutation.getState("vc:egg")) || 0;
  } catch (err) {
    return 0;
  }
}
function nestSet(b, n) {
  b.setPermutation(b.permutation.withState("vc:egg", n));
}
try {
  world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
    const b = ev.block;
    if (!ev.isFirstEvent || !b || b.typeId !== NEST_ID) return;
    const p = ev.player;
    const it = ev.itemStack;
    const dim = b.dimension;
    const loc = { x: b.location.x, y: b.location.y, z: b.location.z };
    const have = nestState(b);
    if (!have && it && (it.typeId === NEST_ITEMS[1] || it.typeId === NEST_ITEMS[2])) {
      ev.cancel = true; // not placed beside it
      const kind = it.typeId === NEST_ITEMS[2] ? 2 : 1;
      system.run(() => {
        try {
          const nb = dim.getBlock(loc);
          if (!nb || nb.typeId !== NEST_ID || nestState(nb) !== 0) return;
          nestSet(nb, kind);
          if (String(p.getGameMode()).toLowerCase() !== "creative") consumeHeld(p);
          dim.playSound("dig.moss", { x: loc.x + 0.5, y: loc.y + 0.3, z: loc.z + 0.5 }, { volume: 0.8, pitch: 0.9 });
          caveNoise(p, nb.location, "block"); // putting an egg down is a sound in the cave
        } catch (err) {}
      });
    } else if (have && !it && p.isSneaking) {
      ev.cancel = true;
      system.run(() => {
        try {
          const nb = dim.getBlock(loc);
          if (!nb || nb.typeId !== NEST_ID) return;
          const kind = nestState(nb);
          if (!kind) return;
          nestSet(nb, 0);
          dim.spawnItem(new ItemStack(NEST_ITEMS[kind], 1), { x: loc.x + 0.5, y: loc.y + 0.4, z: loc.z + 0.5 });
          dim.playSound("dig.moss", { x: loc.x + 0.5, y: loc.y + 0.3, z: loc.z + 0.5 }, { volume: 0.8, pitch: 0.7 });
          caveNoise(p, nb.location, "block"); // taking one is a hush sound, as with a floor egg
        } catch (err) {}
      });
    }
  });
} catch (e) {
  console.warn("[Cold] nest eggs unavailable: " + e);
}
// breaking a nest drops what it holds as well (the nest itself drops by its own loot)
try {
  world.afterEvents.playerBreakBlock.subscribe((ev) => {
    const pm = ev.brokenBlockPermutation;
    if (!pm || pm.type.id !== NEST_ID) return;
    const kind = Number(pm.getState("vc:egg")) || 0;
    if (!kind) return;
    const l = ev.block.location;
    ev.block.dimension.spawnItem(new ItemStack(NEST_ITEMS[kind], 1), { x: l.x + 0.5, y: l.y + 0.4, z: l.z + 0.5 });
  });
} catch (e) {}

// ---- the Critter Bow shoots 50% harder (owner: "a new stronger bow"): its arrows get half their speed again, which is half their damage again
try {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    const a = ev.entity;
    if (!a || a.typeId !== "minecraft:arrow") return;
    let owner = null;
    try {
      const pc = a.getComponent("minecraft:projectile");
      owner = pc && pc.owner;
    } catch (err) {}
    if (!owner || owner.typeId !== "minecraft:player") return;
    let held;
    try {
      held = invOf(owner).getItem(owner.selectedSlotIndex);
    } catch (err) {}
    if (!held || held.typeId !== "vc:critter_bow") return;
    system.runTimeout(() => {
      try {
        const v = a.getVelocity();
        a.applyImpulse({ x: v.x * CRITTER_BOW_BOOST, y: v.y * CRITTER_BOW_BOOST, z: v.z * CRITTER_BOW_BOOST });
      } catch (err) {}
    }, 1);
  });
} catch (e) {
  console.warn("[Cold] critter bow boost unavailable: " + e);
}

// ---- the ground above a standalone hollow: a soft squish underfoot, faint motes rising, and passive mobs steering clear
function hollowSites(dimId) {
  return loadSites().filter((s) => s.hl && s.hl.r && s.b === 2 && s.d === dimId);
}
const inHollowArea = (s, x, z, k) => ((x - s.hl.p[0]) / s.hl.r[0]) ** 2 + ((z - s.hl.p[2]) / s.hl.r[1]) ** 2 < k;
const stepAt = new Map(); // player id -> last squish tick
system.runInterval(() => {
  try {
    const tNow = system.currentTick;
    for (const p of world.getPlayers()) {
      const sites = hollowSites(p.dimension.id);
      if (!sites.length) continue;
      const l = p.location;
      const s = sites.find((q) => inHollowArea(q, l.x, l.z, 1.1));
      if (!s) continue;
      const under = p.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y - 0.2), z: Math.floor(l.z) });
      const silk = under && under.typeId.startsWith("vc:silk_");
      const v = p.getVelocity();
      if (silk && p.isOnGround && Math.hypot(v.x, v.z) > 0.04 && tNow - (stepAt.get(p.id) || 0) >= (p.isSprinting ? 6 : 10)) {
        stepAt.set(p.id, tNow);
        p.dimension.playSound(SILK_STEP_SOUND, l, { volume: 0.35, pitch: 0.55 + Math.random() * 0.2 });
      }
      // faint motes from the ground nearby, a few a second
      for (let i = 0; i < SILK_MOTES; i++) {
        const x = Math.floor(l.x + (Math.random() * 2 - 1) * 14), z = Math.floor(l.z + (Math.random() * 2 - 1) * 14);
        if (!inHollowArea(s, x, z, 1.0)) continue;
        try {
          const t = p.dimension.getTopmostBlock({ x, z });
          if (t && t.typeId.startsWith("vc:silk_")) {
            // the owner saw no particles over the Hollow (Dec 18): a vanilla dust as well as our own grey haze, in case one of them doesn't show on the phone
            p.dimension.spawnParticle(i % 2 ? "vc:haze_grey" : "minecraft:mycelium_dust_particle", { x: x + Math.random(), y: t.y + 1.05, z: z + Math.random() });
          }
        } catch (err) {}
      }
    }
  } catch (err) {}
}, 10);
// mobs avoiding the area: passive ones are nudged back out of it (hostile mobs, villagers, Critters and players are not)
system.runInterval(() => {
  try {
    for (const p of world.getPlayers()) {
      const sites = hollowSites(p.dimension.id);
      if (!sites.length) continue;
      for (const s of sites) {
        if (Math.hypot(p.location.x - s.hl.p[0], p.location.z - s.hl.p[2]) > Math.max(s.hl.r[0], s.hl.r[1]) + 40) continue;
        for (const m of p.dimension.getEntities({ location: p.location, maxDistance: 40 })) {
          if (m.typeId === "minecraft:player" || m.typeId.startsWith("vc:") || !inHollowArea(s, m.location.x, m.location.z, 1.0)) continue;
          let fam;
          try {
            fam = m.getComponent("minecraft:type_family");
          } catch (err) {}
          if (!fam || !fam.hasTypeFamily("mob") || fam.hasTypeFamily("monster") || fam.hasTypeFamily("villager")) continue;
          const dx = m.location.x - s.hl.p[0], dz = m.location.z - s.hl.p[2];
          const len = Math.hypot(dx, dz) || 1;
          try {
            m.applyKnockback({ x: (dx / len) * 0.4, z: (dz / len) * 0.4 }, 0.15); // 2.x: (horizontal force vector, vertical strength); the old 3-argument call pushed at full strength 1.0
          } catch (err) {}
        }
      }
    }
  } catch (err) {}
}, 30);

// ---- Biofilm: the Hollow's nerves (owner, Dec 18). It glows faintly (vc:lit 0). A Cave Critter that wakes makes the Biofilm round it pulse a little
// brighter (vc:lit 1) and sends a pulse of light (vc:lit 2, yellow 3) along the Biofilm to the nearest pheromone pouch; so does one that dies. Each signal
// that arrives leaves pheromone in that Hollow, which fades over about 5 minutes; too much, or one yellow signal, and the whole hive wakes with a roar and
// hunts the player who set it off. Now and then a random pulse runs on its own. Lit blocks are tracked here and always put back (state only, never saved).
const BIOFILM = "vc:biofilm";
const BF_HANG = "vc:biofilm_hang";
const BF_TYPES = [BIOFILM, BF_HANG];
const BF_OVER = /^vc:(critter_web|web_film)$/; // the Biofilm grows over web
const BF_BITS = ["vc:d", "vc:u", "vc:n", "vc:s", "vc:e", "vc:w"]; // [Item]: bit 0 on the block below, 1 above, 2 north, 3 south, 4 east, 5 west
function bfStates(m) {
  const o = {};
  BF_BITS.forEach((k, i) => (o[k] = !!(m & (1 << i))));
  return o;
}
// a Biofilm with no face set (put down by hand, or left from before v0.54 when it had one face state) is fitted to the blocks round it
const BF_SIDES = [[0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0]]; // the order of BF_BITS
const BF_NO_HOLD = /^vc:(biofilm|biofilm_hang|critter_web|web_film|critter_nest)$/;
function fixFilm(b) {
  try {
    if (!b || b.typeId !== BIOFILM) return false;
    let perm = b.permutation;
    if (BF_BITS.some((k) => perm.getState(k))) return false;
    let m = 0;
    BF_SIDES.forEach(([dx, dy, dz], i) => {
      const n = b.offset({ x: dx, y: dy, z: dz });
      if (n && !n.isAir && !n.isLiquid && !BF_NO_HOLD.test(n.typeId)) m |= 1 << i;
    });
    BF_BITS.forEach((k, i) => (perm = perm.withState(k, !!((m || 1) & (1 << i)))));
    b.setPermutation(perm);
    return true;
  } catch (err) {
    return false;
  }
}
world.afterEvents.playerPlaceBlock.subscribe((ev) => fixFilm(ev.block));
let bfBare = null;
system.runInterval(() => {
  try {
    bfBare = bfBare || [0, 1, 2, 3].map((lit) => BlockPermutation.resolve(BIOFILM, { ...bfStates(0), "vc:lit": lit }));
    for (const p of world.getPlayers()) {
      try {
        const x = Math.floor(p.location.x), y = Math.floor(p.location.y), z = Math.floor(p.location.z);
        const vol = new MC.BlockVolume({ x: x - 16, y: y - 10, z: z - 16 }, { x: x + 16, y: y + 12, z: z + 16 });
        let n = 0;
        for (const q of p.dimension.getBlocks(vol, { includePermutations: bfBare }, true).getBlockLocationIterator()) {
          fixFilm(p.dimension.getBlock(q));
          if (++n >= 200) break;
        }
      } catch (err) {}
    }
  } catch (err) {}
}, 40);
// ---- the Hollow's Cave Critters (owner, Dec 21): some are frozen alive in web mass. They make no sound and do nothing until something wakes
// them; then they break out of the web ([Mob]'s vc:break_out, 1.3 s) and the rage starts.
const isEncased = (e) => {
  try {
    return e.getDynamicProperty("vc:enc") === true;
  } catch (err) {
    return false;
  }
};
function breakOut(e, c, target) {
  try {
    e.setDynamicProperty("vc:enc", undefined);
    e.triggerEvent("vc:break_out");
    c.breakUntil = system.currentTick + ENCASED_BREAK_TICKS;
    const dim = e.dimension, l = e.location;
    const bx = Math.floor(l.x), by = Math.floor(l.y), bz = Math.floor(l.z);
    for (let dx = -2; dx <= 2; dx++)
      for (let dy = -1; dy <= 3; dy++)
        for (let dz = -2; dz <= 2; dz++) {
          const b = dim.getBlock({ x: bx + dx, y: by + dy, z: bz + dz });
          if (!b || b.typeId !== MASS_ID || (Math.abs(dx) === 2 || Math.abs(dz) === 2 ? Math.random() < 0.5 : false)) continue;
          b.setType("minecraft:air");
          dim.spawnParticle("minecraft:basic_smoke_particle", { x: b.x + 0.5, y: b.y + 0.5, z: b.z + 0.5 });
        }
    dim.playSound("mob.zombie.woodbreak", l, { volume: 1, pitch: 0.6 });
    dim.playSound("block.slime.place", l, { volume: 1, pitch: 0.5 });
  } catch (err) {}
  system.runTimeout(() => {
    try {
      if (!e.isValid) return;
      c.breakUntil = 0;
      startRage(e, c, target, system.currentTick, nowTicks());
    } catch (err) {}
  }, ENCASED_BREAK_TICKS);
}
// huddles weep (owner, Dec 21: "huddled up in a corner crying"): one of each huddle now and then, quietly, never while a stare or rage is on
const weepAt = new Map();
system.runInterval(() => {
  try {
    const real = system.currentTick;
    for (const p of world.getPlayers()) {
      for (const e of p.dimension.getEntities({ type: CRITTER_TYPE, location: p.location, maxDistance: 24 })) {
        const g = e.getDynamicProperty("vc:hud");
        if (typeof g !== "string") continue;
        const c = critters.get(e.id);
        if (c && c.m !== "sleep") continue;
        if ((weepAt.get(g) || 0) > real) continue;
        let hushed = false;
        for (const H of hushes.values()) if (H.d === e.dimension.id && dist(H.at, e.location) < HUSH_STARE_R) hushed = true;
        weepAt.set(g, real + Math.round((HUDDLE_WEEP_SECS[0] + Math.random() * (HUDDLE_WEEP_SECS[1] - HUDDLE_WEEP_SECS[0])) * 20));
        if (hushed) continue;
        e.dimension.playSound("vc.cave_critter.weep", e.location, { volume: 0.8, pitch: 0.92 + Math.random() * 0.16 });
      }
    }
  } catch (err) {}
}, 20);
const bfLit = new Map(); // "dim|x,y,z" -> { dim, x, y, z, until, ph }: Biofilm pulsing round a woken critter
const bfPulses = []; // signals on their way: { dim, x, y, z, goal, site, yellow, seen, steps, ph, by }
const hivePh = new Map(); // site key -> { v, t } pheromone level and the tick it was last worked out
let hiveWaking = false;
const bfKey = (d, x, y, z) => d + "|" + x + "," + y + "," + z;
const siteKey = (s) => s.d + "|" + s.x + "," + s.z;
function setLit(dim, x, y, z, v) {
  try {
    const b = dim.getBlock({ x, y, z });
    if (!b || (b.typeId !== BIOFILM && b.typeId !== BF_HANG)) return false;
    if (b.permutation.getState("vc:lit") !== v) b.setPermutation(b.permutation.withState("vc:lit", v));
    return true;
  } catch (err) {
    return false;
  }
}
const baseLit = (dimId, x, y, z) => (bfLit.has(bfKey(dimId, x, y, z)) ? 1 : 0);
function hollowAt(dimId, x, y, z) {
  return hollowSites(dimId).find((s) => inHollowArea(s, x, z, 1.15) && y > s.hl.f - 6 && y < s.hl.f + (s.hl.h || 50) + 6) || null;
}
function nearestBiofilm(dim, l, r) {
  let best = null, bd = 1e9;
  try {
    const it = dim.getBlocks(new MC.BlockVolume({ x: Math.floor(l.x) - r, y: Math.floor(l.y) - r, z: Math.floor(l.z) - r }, { x: Math.floor(l.x) + r, y: Math.floor(l.y) + r, z: Math.floor(l.z) + r }), { includeTypes: BF_TYPES }, true).getBlockLocationIterator();
    let n = 0;
    for (const q of it) {
      const d = Math.hypot(q.x - l.x, q.y - l.y, q.z - l.z);
      if (d < bd) { bd = d; best = { x: q.x, y: q.y, z: q.z }; }
      if (++n > 400) break;
    }
  } catch (err) {}
  return best;
}
// the Biofilm round a woken critter starts to pulse ("not by a lot just enough so you can see more clearly")
function biofilmGlow(dim, l, secs) {
  const r = BIOFILM_GLOW_R, until = system.currentTick + secs * 20;
  try {
    const it = dim.getBlocks(new MC.BlockVolume({ x: Math.floor(l.x) - r, y: Math.floor(l.y) - r, z: Math.floor(l.z) - r }, { x: Math.floor(l.x) + r, y: Math.floor(l.y) + r, z: Math.floor(l.z) + r }), { includeTypes: BF_TYPES }, true).getBlockLocationIterator();
    let n = 0;
    for (const q of it) {
      if (Math.hypot(q.x - l.x, q.y - l.y, q.z - l.z) > r) continue;
      const k = bfKey(dim.id, q.x, q.y, q.z);
      const o = bfLit.get(k);
      if (o) o.until = Math.max(o.until, until);
      else bfLit.set(k, { dim, x: q.x, y: q.y, z: q.z, until, ph: Math.random() * 6.283 });
      if (++n >= BIOFILM_GLOW_MAX) break;
    }
  } catch (err) {}
}
// a pulse of light from near `l` along the Biofilm to the nearest pouch of that Hollow
function sendSignal(dim, s, l, opts) {
  const ps = (s.hl.ps && s.hl.ps.length ? s.hl.ps : [s.hl.p]).slice();
  ps.sort((a, b) => Math.hypot(a[0] - l.x, a[1] - l.y, a[2] - l.z) - Math.hypot(b[0] - l.x, b[1] - l.y, b[2] - l.z));
  const start = nearestBiofilm(dim, l, 6);
  if (!start) return false;
  const yellow = !!opts.provoked && Math.random() < SIGNAL_YELLOW_CHANCE;
  bfPulses.push({ dim, x: start.x, y: start.y, z: start.z, goal: ps[0], site: siteKey(s), yellow, seen: new Set(), steps: 0, ph: opts.ph || 0, by: opts.by });
  return true;
}
function pheromone(s) {
  const k = siteKey(s);
  const h = hivePh.get(k) || { v: 0, t: system.currentTick };
  h.v = Math.max(0, h.v - ((system.currentTick - h.t) / 20) * HIVE_PH_DECAY);
  h.t = system.currentTick;
  hivePh.set(k, h);
  return h;
}
function signalArrives(P) {
  const s = hollowSites(P.dim.id).find((q) => siteKey(q) === P.site);
  if (!s) return;
  const h = pheromone(s);
  h.v += P.ph;
  // the pouch it reached flashes
  try {
    P.dim.spawnParticle("minecraft:electric_spark_particle", { x: P.goal[0] + 0.5, y: P.goal[1] + 0.5, z: P.goal[2] + 0.5 });
  } catch (err) {}
  if (P.yellow || (P.ph > 0 && h.v >= HIVE_PH_AT)) hiveWake(s, P.dim, P.by);
}
// the whole hive wakes: a roar, the Biofilm flares and sparkles round the player, and every Cave Critter of the Hollow hunts them
function hiveWake(s, dim, byId) {
  const h = pheromone(s);
  h.v = 0;
  // the roar only when there are Cave Critters to wake (owner, Dec 21: "random loud lighting noises" with nothing to show for it)
  let any = false;
  try {
    const R0 = Math.max(s.hl.r[0], s.hl.r[1]) + 20;
    for (const e of dim.getEntities({ type: "vc:cave_critter", location: { x: s.hl.p[0], y: s.hl.f + 10, z: s.hl.p[2] }, maxDistance: R0 })) {
      const c = critters.get(e.id);
      if (!c || !RAGING.includes(c.m)) any = true;
    }
  } catch (err) {}
  if (!any) return;
  let target = null;
  for (const p of world.getPlayers()) {
    if (p.dimension.id !== dim.id) continue;
    if (p.id === byId) target = p;
    if (!target && hollowAt(dim.id, p.location.x, p.location.y, p.location.z) === s) target = p;
  }
  for (const p of world.getPlayers()) {
    if (p.dimension.id !== dim.id || Math.hypot(p.location.x - s.hl.p[0], p.location.z - s.hl.p[2]) > 160) continue;
    try {
      p.playSound("vc.cave_critter.hive_roar", { location: p.location, volume: 1 });
    } catch (err) {}
  }
  if (!target) return;
  biofilmGlow(dim, target.location, 30);
  for (const L of bfLit.values()) if (L.dim.id === dim.id && Math.hypot(L.x - target.location.x, L.y - target.location.y, L.z - target.location.z) < BIOFILM_GLOW_R) L.flare = system.currentTick + 120;
  for (let i = 0; i < 24; i++) {
    try {
      dim.spawnParticle(i % 2 ? "minecraft:electric_spark_particle" : "minecraft:endrod", { x: target.location.x + (Math.random() * 2 - 1) * 9, y: target.location.y + Math.random() * 5, z: target.location.z + (Math.random() * 2 - 1) * 9 });
    } catch (err) {}
  }
  hiveWaking = true;
  try {
    const R = Math.max(s.hl.r[0], s.hl.r[1]) + 20;
    for (const e of dim.getEntities({ type: "vc:cave_critter", location: { x: s.hl.p[0], y: s.hl.f + 10, z: s.hl.p[2] }, maxDistance: R })) {
      let c = critters.get(e.id);
      if (!c) critters.set(e.id, (c = { m: "sleep", w: {} }));
      if (!RAGING.includes(c.m)) startRage(e, c, target, system.currentTick, nowTicks());
      else c.vic = target.id; // they know exactly where you are
    }
  } catch (err) {}
  hiveWaking = false;
  dbg("the hive woke");
}
// called by startRage: a Cave Critter woke up
function biofilmWake(e, target) {
  if (hiveWaking) return;
  try {
    const l = e.location, s = hollowAt(e.dimension.id, l.x, l.y, l.z);
    if (!s) return;
    biofilmGlow(e.dimension, l, BIOFILM_GLOW_SECS);
    sendSignal(e.dimension, s, l, { provoked: true, ph: HIVE_PH_WAKE, by: target && target.typeId === "minecraft:player" ? target.id : undefined });
  } catch (err) {}
}
try {
  world.afterEvents.entityDie.subscribe(
    (ev) => {
      try {
        const e = ev.deadEntity;
        const l = e.location, s = hollowAt(e.dimension.id, l.x, l.y, l.z);
        if (!s) return;
        const by = ev.damageSource && ev.damageSource.damagingEntity;
        biofilmGlow(e.dimension, l, BIOFILM_GLOW_SECS);
        sendSignal(e.dimension, s, l, { provoked: true, ph: HIVE_PH_KILL, by: by && by.typeId === "minecraft:player" ? by.id : undefined });
      } catch (err) {}
    },
    { entityTypes: ["vc:cave_critter"] }
  );
} catch (e) {
  console.warn("[Cold] biofilm death hook unavailable: " + e);
}
// the pulses move, and the lit Biofilm breathes
system.runInterval(() => {
  const now = system.currentTick;
  for (let i = bfPulses.length - 1; i >= 0; i--) {
    const P = bfPulses[i];
    P.seen.add(P.x + "," + P.y + "," + P.z);
    setLit(P.dim, P.x, P.y, P.z, baseLit(P.dim.id, P.x, P.y, P.z)); // the cell it leaves goes back
    const dGoal = Math.hypot(P.goal[0] - P.x, P.goal[1] - P.y, P.goal[2] - P.z);
    if (dGoal < 6) { bfPulses.splice(i, 1); signalArrives(P); continue; }
    let best = null, bd = 1e9;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          if (!dx && !dy && !dz) continue;
          const x = P.x + dx, y = P.y + dy, z = P.z + dz;
          if (P.seen.has(x + "," + y + "," + z)) continue;
          const d = Math.hypot(P.goal[0] - x, P.goal[1] - y, P.goal[2] - z);
          if (d >= bd) continue;
          let b;
          try {
            b = P.dim.getBlock({ x, y, z });
          } catch (err) {}
          if (b && (b.typeId === BIOFILM || b.typeId === BF_HANG)) { bd = d; best = [x, y, z]; }
        }
    if (++P.steps > SIGNAL_MAX_STEPS) { bfPulses.splice(i, 1); if (dGoal < 12) signalArrives(P); continue; }
    if (!best) {
      // a branch that ends: the light runs back along it and takes the next way (the network is one piece, so it always gets there)
      if (!P.trail || !P.trail.length) { bfPulses.splice(i, 1); if (dGoal < 12) signalArrives(P); continue; }
      best = P.trail.pop();
    } else (P.trail || (P.trail = [])).push([P.x, P.y, P.z]);
    [P.x, P.y, P.z] = best;
    setLit(P.dim, P.x, P.y, P.z, P.yellow ? 3 : 2);
  }
  if (now % 6 === 0)
    for (const [k, L] of bfLit) {
      if (now > L.until) { bfLit.delete(k); setLit(L.dim, L.x, L.y, L.z, 0); continue; }
      const flare = L.flare && now < L.flare;
      setLit(L.dim, L.x, L.y, L.z, flare ? (Math.random() < 0.5 ? 2 : 1) : Math.sin(now * 0.12 + L.ph) > -0.2 ? 1 : 0); // a slow, uneven breathing
    }
}, SIGNAL_STEP_TICKS);
// now and then a random pulse; the eerie loop over the Hollow's ground; no monsters spawning in a Hollow
const ambAt = new Map();
system.runInterval(() => {
  try {
    for (const p of world.getPlayers()) {
      const l = p.location;
      for (const s of hollowSites(p.dimension.id)) {
        if (!inHollowArea(s, l.x, l.z, 1.15)) continue;
        const top = s.hl.f + (s.hl.h || 50);
        if (l.y > s.hl.f - 4 && l.y < top + 4) {
          if (Math.random() < BIOFILM_IDLE_CHANCE) {
            const a = { x: l.x + (Math.random() * 2 - 1) * 20, y: l.y + (Math.random() * 2 - 1) * 8, z: l.z + (Math.random() * 2 - 1) * 20 };
            sendSignal(p.dimension, s, a, { provoked: false, ph: 0 });
          }
        } else if (l.y > top + 8 && system.currentTick - (ambAt.get(p.id) || -1e9) >= HOLLOW_AMBIENCE_TICKS) {
          ambAt.set(p.id, system.currentTick);
          try {
            p.playSound("vc.hollow.ambience", { location: l, volume: 0.5 });
          } catch (err) {}
        }
      }
    }
  } catch (err) {}
}, 20);
try {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    try {
      const e = ev.entity;
      if (ev.cause !== "Spawned" || e.typeId.startsWith("vc:") || e.typeId === "minecraft:player") return;
      const l = e.location;
      if (!hollowAt(e.dimension.id, l.x, l.y + 14, l.z)) return; // in the cavity or just under it (owner: "mobs did spawn underneath the Hollow")
      const fam = e.getComponent("minecraft:type_family");
      if (fam && fam.hasTypeFamily("monster")) e.remove();
    } catch (err) {}
  });
} catch (e) {
  console.warn("[Cold] hollow spawn guard unavailable: " + e);
}

// ---- a hot meteor (owner, Dec 18 and 23): steam off the crust, and the air of a basalt delta: grey-violet haze, falling white ash and dust
// kicked up off the ground, thick in the crater and lighter round it. The fogs are the RP's, pushed on and popped off per player.
const smoky = new Map(); // player id -> 1 in the crater, 2 round it
const HOT_FOG = [null, "vc:meteor_smoke", "vc:meteor_haze"];
try {
  world.afterEvents.playerLeave.subscribe((ev) => smoky.delete(ev.playerId));
} catch (e) {}
function hotZone(p) {
  const l = p.location;
  let zone = 0;
  for (const s of loadSites()) {
    if (s.mt !== "hot" || s.d !== p.dimension.id || l.y < (s.y || 64) - 30) continue; // caves far below stay clear
    const past = hotPast(s, l.x, l.z);
    if (past < HOT_SMOKE_PAD) return 1;
    if (past < HOT_HAZE_PAD) zone = 2;
  }
  return zone;
}
function dustPuff(dim, l) {
  const x = Math.floor(l.x + (Math.random() * 2 - 1) * 14), z = Math.floor(l.z + (Math.random() * 2 - 1) * 14);
  try {
    for (let y = Math.floor(l.y) + 6; y > Math.floor(l.y) - 8; y--) {
      const b = dim.getBlock({ x, y, z });
      if (!b || b.isAir) continue;
      if (!b.isLiquid) dim.spawnParticle("vc:ground_dust", { x: x + Math.random(), y: y + 1.1, z: z + Math.random() });
      break;
    }
  } catch (err) {}
}
let hotBeat = 0;
system.runInterval(() => {
  try {
    hotBeat++;
    for (const p of world.getPlayers()) {
      const l = p.location;
      const zone = hotZone(p);
      // (the first pass after joining also clears a haze left on the player from last time)
      if (smoky.get(p.id) !== zone) {
        p.runCommand("fog @s remove vc_smoke");
        if (zone) p.runCommand("fog @s push " + HOT_FOG[zone] + " vc_smoke");
        smoky.set(p.id, zone);
      }
      if (!zone) continue;
      for (let i = 0; i < HOT_ASH[zone - 1]; i++) {
        try {
          p.spawnParticle("vc:ash", { x: l.x + (Math.random() * 2 - 1) * 4, y: l.y + 4, z: l.z + (Math.random() * 2 - 1) * 4 });
        } catch (err) {}
      }
      if (hotBeat % 2) continue;
      for (let i = 0; i < HOT_DUST[zone - 1]; i++) dustPuff(p.dimension, l);
      if (zone !== 1) continue;
      for (let i = 0; i < HOT_STEAM; i++) {
        const x = Math.floor(l.x + (Math.random() * 2 - 1) * 12), z = Math.floor(l.z + (Math.random() * 2 - 1) * 12);
        try {
          for (let y = Math.floor(l.y) + 6; y > Math.floor(l.y) - 8; y--) {
            const b = p.dimension.getBlock({ x, y, z });
            if (!b || b.isAir) continue;
            if (b.typeId === "vc:hot_meteorite" || b.typeId === "minecraft:lava") p.dimension.spawnParticle("minecraft:campfire_smoke_particle", { x: x + Math.random(), y: y + 1.1, z: z + Math.random() });
            break;
          }
        } catch (err) {}
      }
    }
  } catch (err) {}
}, 10);

// a hot meteorite's crust burns whoever stands on it (owner, Dec 18: "standing on it hurts the player"), like a magma block, but sneaking does not save you
system.runInterval(() => {
  try {
    for (const p of world.getPlayers()) {
      if (p.isFlying === true) continue;
      const l = p.location;
      const b = p.dimension.getBlock({ x: Math.floor(l.x), y: Math.floor(l.y - 0.1), z: Math.floor(l.z) });
      if (!b || b.typeId !== "vc:hot_meteorite") continue;
      let proof = false;
      try {
        proof = !!p.getEffect("fire_resistance");
      } catch (err) {}
      if (proof) continue;
      p.applyDamage(2, { cause: "fire" });
      p.dimension.spawnParticle("minecraft:basic_smoke_particle", { x: l.x, y: l.y + 0.1, z: l.z });
    }
  } catch (err) {}
}, HOT_BURN_EVERY);
// Dec 21 (owner): no water in a hot meteor, "reuse the same thing from the nether but if you're 3 blocks away from the rim then yes water can
// be placed", and no snow at all in it or near it. A bucket of water (or of fish) poured in hisses away like in the Nether; snow, powder snow
// and ice can't be placed; water that flows in, snow that falls and ice that forms are cleared by a slow sweep.
const hotPast = (s, x, z) => Math.hypot(x + 0.5 - s.x, z + 0.5 - s.z) - (s.rx || s.R || 20); // how far past the crater's edge
function hotSiteNear(dimId, x, z, pad) {
  for (const s of loadSites()) if (s.mt === "hot" && s.d === dimId && hotPast(s, x, z) < pad) return s;
  return null;
}
const HOT_WET_ITEMS = /^minecraft:(water_bucket|cod_bucket|salmon_bucket|pufferfish_bucket|tropical_fish_bucket|axolotl_bucket|tadpole_bucket)$/;
const HOT_COLD_ITEMS = /^minecraft:(powder_snow_bucket|snow|snow_layer|ice|packed_ice|blue_ice)$/;
const HOT_WET_BLOCKS = ["minecraft:water", "minecraft:flowing_water"];
const HOT_COLD_BLOCKS = ["minecraft:snow_layer", "minecraft:snow", "minecraft:powder_snow", "minecraft:ice", "minecraft:frosted_ice"];
function hiss(dim, l) {
  try {
    dim.playSound("random.fizz", l, { volume: 0.7, pitch: 1.8 + Math.random() * 0.6 });
    for (let i = 0; i < 6; i++) dim.spawnParticle("minecraft:basic_smoke_particle", { x: l.x + Math.random(), y: l.y + Math.random() * 0.6, z: l.z + Math.random() });
  } catch (err) {}
}
try {
  world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
    const it = ev.itemStack;
    if (!it) return;
    const wetItem = HOT_WET_ITEMS.test(it.typeId), coldItem = !wetItem && HOT_COLD_ITEMS.test(it.typeId);
    if (!wetItem && !coldItem) return;
    const o = { up: [0, 1, 0], down: [0, -1, 0], north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0] }[String(ev.blockFace).toLowerCase()] || [0, 1, 0];
    const b = ev.block, at = { x: b.x + o[0], y: b.y + o[1], z: b.z + o[2] };
    if (!hotSiteNear(b.dimension.id, at.x, at.z, wetItem ? HOT_WATER_PAD : HOT_SNOW_PAD)) return;
    ev.cancel = true;
    if (!ev.isFirstEvent) return;
    const dim = b.dimension;
    system.run(() => hiss(dim, at));
  });
} catch (e) {
  console.warn("[Cold] hot meteor water rule unavailable: " + e);
}
let hotSweep = 0;
system.runInterval(() => {
  try {
    const players = world.getPlayers();
    for (const s of loadSites()) {
      if (s.mt !== "hot" || !players.some((p) => p.dimension.id === s.d && Math.hypot(p.location.x - s.x, p.location.z - s.z) < 96)) continue;
      const dim = world.getDimension(s.d);
      const W = Math.ceil((s.rx || s.R || 20) + HOT_SNOW_PAD);
      const strip = 8, n = Math.ceil((2 * W + 1) / strip), k = hotSweep % n; // one strip a second, the whole zone every few seconds
      const z0 = s.z - W + k * strip;
      const vol = new MC.BlockVolume({ x: s.x - W, y: (s.y || 64) - 24, z: z0 }, { x: s.x + W, y: (s.y || 64) + 20, z: Math.min(s.z + W, z0 + strip - 1) });
      let hissed = 0;
      for (const q of dim.getBlocks(vol, { includeTypes: HOT_WET_BLOCKS.concat(HOT_COLD_BLOCKS) }, true).getBlockLocationIterator()) {
        const b = dim.getBlock(q);
        if (!b) continue;
        const wetB = HOT_WET_BLOCKS.includes(b.typeId);
        if (hotPast(s, q.x, q.z) >= (wetB ? HOT_WATER_PAD : HOT_SNOW_PAD)) continue;
        b.setType("minecraft:air");
        if (wetB && hissed++ < 3) hiss(dim, q);
      }
    }
    hotSweep++;
  } catch (err) {}
}, 20);
