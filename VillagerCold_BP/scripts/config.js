// Villager Cold: tuning constants and data tables (strains, biomes, foods). Edit numbers here; no logic lives in this file.
export const DAY = 24000;
export const TYPES = ["minecraft:villager_v2", "minecraft:villager", "vc:educated_villager", "vc:scientist"];

// ---------- Tuning ----------
// Stage lengths in Minecraft days [min, max]
export const STAGE_DAYS = {
  incubating: [1, 3],
  early: [1, 2],
  peak: [2, 4],
  recovery: [2, 4],
  immune: [4, 8],
};
export const NEXT = {
  incubating: "early",
  early: "peak",
  peak: "recovery",
  recovery: "immune",
  immune: "healthy",
};
// How contagious each stage is (sneezes/coughs only happen in early/peak/recovery)
export const CONTAG = { early: 0.4, peak: 1.0, recovery: 0.3 };
// Chance per second of each symptom, by stage (scaled by severity)
export const RATES = {
  early: { sneeze: 1 / 180, cough: 1 / 300, sniffle: 1 / 30 },
  peak: { sneeze: 1 / 45, cough: 1 / 35, sniffle: 1 / 20 },
  recovery: { sneeze: 1 / 240, cough: 1 / 90, sniffle: 1 / 45 },
};
// sym = symptom frequency, slow = slowness amplifier at peak (-1 = none), contag = contagion multiplier
export const SEVERITY = {
  silent: { sym: 0.15, slow: -1, contag: 0.3 },
  mild: { sym: 0.6, slow: -1, contag: 0.7 },
  moderate: { sym: 1.0, slow: 0, contag: 1.0 },
  rough: { sym: 1.5, slow: 1, contag: 1.3 },
};
export const SNEEZE = { radius: 4, base: 0.35 };
export const COUGH = { radius: 3, base: 0.2 };
export const BABY_SUSCEPTIBILITY = 1.5;
export const SEEKER_SUSCEPTIBILITY = 1.3;

// ---------- Avoidance tuning ----------
export const SEEKER_CHANCE = 0.02; // chance a new villager is a Seeker
export const EXTREME_CHANCE = 0.01; // chance a new villager has avoidance of exactly 1.0
export const GERM_BOOST = 0.25; // germaphobe above 0.5 can raise avoidance by at most 25% (scaled)
export const FIT_CHANCE = 0.2; // chance a peak sneeze/cough turns into a fit (scaled by severity)
export const PERCEIVE = { sneeze: 8, cough: 6 }; // blocks within which others notice (x1.3 for fits)
// How villagers move away: they stop once they are 'dist' blocks away, or 'add' blocks farther than they started
// (whichever is larger); push = push strength per 5 ticks, secs = max duration
export const LEVELS = {
  step: { dist: 3, add: 2, push: 0.1, secs: 3, rank: 1 },
  retreat: { dist: 6, add: 3, push: 0.16, secs: 5, rank: 2 },
  flee: { dist: 9, add: 5, push: 0.24, secs: 8, rank: 3 },
  panic: { dist: 14, add: 8, push: 0.38, secs: 12, rank: 4 },
};
export const MEMORY_DAYS = 12; // how long a villager remembers who got them sick
export const REP_DAYS = 15; // window for "always getting sick" reputation

// ---------- v0.5 tuning ----------
export const SIM_RADIUS = 96; // only villagers within this many blocks of a player are simulated
export const SCAN_TICKS = 40; // environment / touching scan per villager every ~2 s
// immune strength = constitution (0.5-0.9) minus stress (0-0.6); stress per second:
export const STRESS_RAIN = 0.0002; // outside in rain
export const STRESS_COLD = 0.0001; // standing on snow or ice
export const STRESS_SLEEPLESS = 0.00015; // more than 1.3 days since last sleep
export const STRESS_DECAY = 0.00006; // natural recovery
export const STRESS_SLEEP_DECAY = 0.0003; // extra recovery while asleep
export const STRESS_FED = 0.00004; // extra recovery while carrying food
export const ACQUIRED_DAYS = 20; // earlier colds this recent give partial immunity (10% each, max 45%)
export const HARD_LIFE_DAYS = 0.8; // virus lifetime on doors, chests, workstations
export const SOFT_LIFE_DAYS = 0.3; // virus lifetime on beds
export const TOUCH_CHANCE = 0.35; // chance to touch a nearby touchpoint per scan
export const FACE_TOUCH_SECS = 150; // on average, one face touch per this many seconds
export const HAND_INFECT = 0.45; // infection chance per face touch with fully contaminated hands (before susceptibility)
export const REST_BONUS = 0.5; // resting in bed speeds the illness along by this fraction
export const SICKDAY_CHANCE = { silent: 0, mild: 0.1, moderate: 0.5, rough: 0.9 }; // chance to stay in bed on a peak day
// v0.10 water: wells, cisterns carrying river water, bottles from the blacksmith
export const WELL_QUALITY = 0.8; // groundwater, protected from rain runoff
export const CISTERN_MAX = 9; // water units; a drink uses 0.5, a bottle 1
export const CISTERN_LOW = 4; // villagers refill it from the river below this
export const POUR_UNITS = 3; // one carried load
export const STATION_RANGE = 32;
export const STATION_MAX = 20;
export const BOTTLE_EVERY = 0.5; // game days between batches from a blacksmith
export const BOTTLE_BATCH = 4;
export const BOTTLE_STOCK_MAX = 12;
export const RIVER_SEARCH = 16; // how far from a cistern the river water is looked for
export const STALE_PER_DAY = 0.1; // stagnant cistern water loses this much quality per game day
export const FORGE = new Set(["minecraft:blast_furnace", "minecraft:smithing_table", "minecraft:grindstone"]); // a blacksmith works near one of these
// v0.10: hunger, eating, and the village larder (a chest plus crafting table where farmers bake bread for everyone)
export const HUNGER_PER_DAY = 0.8; // hunger lost per game day (scaled by the Speed Dial like thirst)
export const HUNGRY_AT = 0.55; // below this a villager starts looking for food (after finishing what they were doing)
export const SATED_AT = 0.9; // they stop eating at this
export const STRESS_HUNGRY = 0.0002; // immune stress per second while very hungry (below 0.2)
export const LARDER_RANGE = 32; // how far villagers will go to a larder
export const LARDER_MAX = 20;
export const CRAFT_MIN_WHEAT = 3; // wheat needed for a loaf; farmers craft every loaf they can
export const KEEP_BREAD = 2; // a farmer keeps this many loaves for himself
export const TAKE_HOME_CHANCE = 0.4; // chance a villager takes some food home instead of only eating at the larder
export const ERRAND_TICKS = 900; // 30 s to get to the larder on foot (unwatched villagers may be moved if they get stuck)
export const FOOD_VALUE = {
  "minecraft:bread": 0.45, "minecraft:baked_potato": 0.4, "minecraft:cooked_beef": 0.5, "minecraft:cooked_porkchop": 0.5,
  "minecraft:cooked_mutton": 0.5, "minecraft:cooked_chicken": 0.45, "minecraft:cooked_salmon": 0.4, "minecraft:cooked_cod": 0.4,
  "minecraft:pumpkin_pie": 0.45, "minecraft:mushroom_stew": 0.4, "minecraft:beetroot_soup": 0.4, "minecraft:apple": 0.25,
  "vc:tainted_meat": 0.35, "minecraft:carrot": 0.2, "minecraft:beetroot": 0.2, "minecraft:potato": 0.15, "minecraft:cookie": 0.15, "minecraft:melon_slice": 0.15,
};
// v0.8: water quality, drinking, waterborne gastroenteritis
export const DRINK_STRESS = 0.06; // immune stress from one drink of the worst water (scaled by badness^1.5)
export const IRRITATION = 0.25; // chance of an upset stomach (vomit) from one drink of the worst water (scaled by badness^2)
export const GI_BASE = 0.6; // chance of catching the waterborne bug from one drink of the worst water (scaled by badness^2)
// Stomach virus (norovirus-style): 12-48 h incubation, 1-3 days of illness with the vomiting up front, then a tired day.
// ---------- Strains of the cold-style engine ----------
// All of these use the same stages (incubating, early, peak, recovery, immune), symptoms, sick days, trade refusal and
// avoidance as the common cold; each strain only changes the numbers and adds a unique hook.
// route weights: air = sneeze/cough droplets, breath = constant close-range shedding, touch = direct contact (1.5 blocks),
//                surface = contaminated hands and touchpoints, food = shared food stores at mealtimes
// sevUp > 0 makes it rougher; baby = susceptibility multiplier for baby villagers; babySevUp = extra roughness in babies
export const STRAINS = {
  rhino: {
    id: "rhino", short: "COMMON COLD", label: "Common cold (Rhinovirus)", days: STAGE_DAYS,
    sym: { sneeze: 1, cough: 1, sniffle: 1 }, sevUp: 0, babySevUp: 0, contag: 1, baby: BABY_SUSCEPTIBILITY,
    route: { air: 1, breath: 0, touch: 0, surface: 1, food: 0 },
  },
  // flu: sudden and hard, spreads fastest in crowds and wet weather, fever slows people early, body aches add stress
  influenza: {
    id: "influenza", short: "INFLUENZA", label: "Influenza",
    days: { incubating: [0.5, 1.5], early: [0.5, 1], peak: [3, 5], recovery: [2, 4], immune: [5, 10] },
    sym: { sneeze: 0.8, cough: 1.4, sniffle: 0.8 }, sevUp: 0.15, babySevUp: 0.1, contag: 1.3, baby: 1.5,
    route: { air: 1.3, breath: 0.8, touch: 0, surface: 0.8, food: 0 }, breathR: 3, crowd: true, rainBoost: 1.3,
    fever: true, aches: 0.0003, sickday: 0.3,
  },
  // seasonal coronavirus: long incubation, long tired recovery, lingering aerosol indoors, loses taste and smell
  coronavirus: {
    id: "coronavirus", short: "WINTER CORONAVIRUS", label: "Seasonal coronavirus (winter cold)",
    days: { incubating: [2, 5], early: [1, 3], peak: [3, 5], recovery: [4, 8], immune: [5, 10] },
    sym: { sneeze: 0.5, cough: 1.2, sniffle: 0.5 }, sevUp: -0.1, babySevUp: 0, contag: 1, baby: 1.5,
    route: { air: 0.8, breath: 1.3, touch: 0, surface: 0.5, food: 0 }, breathR: 4, stale: 1.6,
    tasteLoss: true, tail: true, appetite: { early: 0.7, peak: 0.4, recovery: 0.55 },
  },
  // adenovirus (pink eye): spreads by rubbing eyes and touching things; red eyes; stays contagious long into recovery
  adenovirus: {
    id: "adenovirus", short: "ADENOVIRUS", label: "Adenovirus (pink eye)",
    days: { incubating: [1, 3], early: [1, 2], peak: [2, 5], recovery: [3, 6], immune: [3, 6] },
    sym: { sneeze: 0.5, cough: 0.5, sniffle: 1.2 }, sevUp: 0, babySevUp: 0, contag: 1, baby: 2, contagStage: { recovery: 0.6 },
    route: { air: 0.3, breath: 0.2, touch: 0.8, surface: 1.8, food: 0.3 }, handFloor: 0.6, eyes: true,
    fx: { early: [["minecraft:villager_angry", 0.15, 1]], peak: [["minecraft:villager_angry", 0.25, 1]], recovery: [["minecraft:villager_angry", 0.15, 1]] },
  },
  // RSV: mild in adults, rough in babies; wheezy coughs, worse at night
  rsv: {
    id: "rsv", short: "RSV", label: "RSV (respiratory syncytial virus)",
    days: { incubating: [1, 3], early: [1, 2], peak: [3, 6], recovery: [2, 4], immune: [3, 6] },
    sym: { sneeze: 0.6, cough: 1.5, sniffle: 1 }, sevUp: -0.05, babySevUp: 0.35, contag: 1, baby: 2.5,
    route: { air: 1, breath: 0.6, touch: 0.3, surface: 1, food: 0 }, breathR: 3, night: 1.5, wheeze: true,
    fx: { peak: [["minecraft:basic_smoke_particle", 0.3, 1]] },
  },
  // strep throat (bacterial): barely coughs, very sore throat so they refuse to trade even early; spreads by close breath and shared cups and food
  strep: {
    id: "strep", short: "STREP THROAT", label: "Strep throat (Group A Streptococcus)",
    days: { incubating: [1, 2], early: [0.5, 1], peak: [2, 4], recovery: [1, 3], immune: [3, 6] },
    sym: { sneeze: 0, cough: 0.3, sniffle: 0.6 }, sevUp: 0.05, babySevUp: 0, contag: 1, baby: 1.8,
    route: { air: 0.4, breath: 1, touch: 0.3, surface: 0.4, food: 1.5 }, breathR: 2.5,
    refuse: 1.2, refuseEarly: 0.6, appetite: { early: 0.7, peak: 0.3, recovery: 0.6 },
  },
  // hand, foot and mouth: mostly kids; blisters on the hands keep villagers from working; spreads by touch and surfaces
  hfmd: {
    id: "hfmd", short: "HAND-FOOT-MOUTH", label: "Hand, foot and mouth disease",
    days: { incubating: [1, 3], early: [0.5, 1.5], peak: [2, 4], recovery: [1, 2], immune: [5, 10] },
    sym: { sneeze: 0, cough: 0, sniffle: 0.5 }, sevUp: -0.1, babySevUp: 0.1, contag: 1, baby: 3, contagStage: { early: 0.6 },
    route: { air: 0.1, breath: 0, touch: 1.2, surface: 1.5, food: 0.5 }, handFloor: 0.7, blocksWork: true,
  },
  // SEVERE CORONAVIRUS (SARS-like): a deadly relative of the cold coronaviruses. Airborne and lingering, rough cases are common.
  // Weak villagers (low immune strength, starving, babies, the already frail) and bad cases die; survivors are weakened for life.
  sars: {
    id: "sars", short: "SEVERE CORONAVIRUS", label: "Severe coronavirus (SARS-like)",
    days: { incubating: [2, 6], early: [1, 3], peak: [4, 8], recovery: [4, 8], immune: [8, 15] },
    sym: { sneeze: 0.4, cough: 1.8, sniffle: 0.3 }, sevUp: 0.3, babySevUp: 0.2, contag: 1.2, baby: 2, contagStage: { early: 0.6, recovery: 0.4 },
    route: { air: 1.1, breath: 1.2, touch: 0, surface: 0.8, food: 0.5 }, breathR: 4, stale: 1.6,
    fever: true, aches: 0.0004, tail: true, superspreader: { p: 0.12, big: 6, small: 0.5 }, sickday: 0.4, deadly: true,
    lethal: { silent: 0, mild: 0.02, moderate: 0.1, rough: 0.3, weakHost: 0.25 },
    weakAfter: { silent: 0.1, mild: 0.3, moderate: 0.5, rough: 0.75 },
  },
  // HEMORRHAGIC FEVER (Marburg-like): unrelated to everything else. NOT airborne: it spreads by touching the sick, their blood and
  // fluids (bleeding leaves infectious red puddles), contaminated surfaces, and infected meat. Very deadly; survivors are left frail.
  hemfever: {
    id: "hemfever", short: "HEMORRHAGIC FEVER", label: "Hemorrhagic fever (Marburg-like)",
    days: { incubating: [2, 5], early: [1, 2], peak: [3, 6], recovery: [4, 8], immune: [10, 20] },
    sym: { sneeze: 0, cough: 0.3, sniffle: 0.4 }, sevUp: 0.25, babySevUp: 0.2, contag: 1.1, baby: 2, contagStage: { early: 0.4, recovery: 0.6 },
    route: { air: 0, breath: 0, touch: 1.2, surface: 1.5, food: 0.6 }, handFloor: 0.6, fever: true, aches: 0.0005, sickday: 0.5,
    bleeds: true, deadly: true,
    lethal: { silent: 0, mild: 0.15, moderate: 0.5, rough: 0.95, weakHost: 0.9 },
    weakAfter: { silent: 0.15, mild: 0.4, moderate: 0.65, rough: 0.9 },
    appetite: { early: 0.6, peak: 0.25, recovery: 0.5 },
  },
};
// Shelved for now (v0.15): every disease that spreads by more than one route. Their code stays dormant so they can be reworked later;
// nothing can start them (spread, water, animals, items, commands). Remove an id here to bring it back.
export const RETIRED = new Set(["strep", "hfmd", "norwalk", "sydney", "hemfever"]);
// ---- v0.16: three mild food diseases (food route only). They are meant to teach: an inconvenience, a bad day at worst.
// Raw meat is what starts them: villagers cook meat themselves when a furnace, smoker or campfire is near, otherwise they eat it raw.
Object.assign(STRAINS, {
  // food poisoning (salmonella-like): from raw meat, or from food a sick villager handled. Queasy, off their food for a day or two.
  foodpoison: {
    id: "foodpoison", short: "FOOD POISONING", label: "Food poisoning (salmonella-like)",
    days: { incubating: [0.3, 1.2], early: [0.3, 0.8], peak: [0.5, 1.5], recovery: [0.5, 1], immune: [2, 4] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.2, contag: 0.8, baby: 1.5,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0.6 }, handFloor: 0,
    appetite: { early: 0.6, peak: 0.35, recovery: 0.6 }, queasy: 0.0015, mild: true,
  },
  // staph food poisoning: lightning fast and short. Cooked food that sat next to raw meat in the same larder can carry it.
  staph: {
    id: "staph", short: "STAPH POISONING", label: "Staph food poisoning",
    days: { incubating: [0.1, 0.4], early: [0.1, 0.3], peak: [0.4, 0.9], recovery: [0.3, 0.6], immune: [1, 3] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.2, contag: 0.8, baby: 1.5,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0.9 }, handFloor: 0,
    appetite: { early: 0.6, peak: 0.3, recovery: 0.6 }, queasy: 0.002, mild: true,
  },
  // tapeworm (parasite): only from raw pork, beef or mutton. Does not pass between villagers. A long, dull tiredness and little benefit from meals.
  tapeworm: {
    id: "tapeworm", short: "TAPEWORM", label: "Tapeworm (parasite)",
    days: { incubating: [2, 4], early: [1, 2], peak: [5, 9], recovery: [1, 2], immune: [10, 20] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.1, contag: 0, baby: 1.2,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    appetite: { early: 0.8, peak: 0.55, recovery: 0.8 }, tail: true, mild: true,
  },
});
// ---- v0.16.1: leptospirosis (Weil's-like, mild form). Water-borne through a wound, not person to person.
// Cuts are a new mechanic: a blacksmith working near a forge block can cut their hands. A cut lasts CUT_DAYS.
export const CUT_FORGE_CHANCE = 0.0002; // per second a villager spends near a forge block
export const CUT_DAYS = 3; // how long a cut stays open (blacksmiths and zombie hits alike)
export const LEPTO_QUALITY = 0.45; // water below this quality can carry leptospirosis into a cut
export const LEPTO_WADE = 0.03; // per second standing in such water with a cut, before badness^2 and susceptibility
Object.assign(STRAINS, {
  // leptospirosis: caught by standing in dirty water (animal urine in floodwater) with an open cut. Fever and aches; no coughing.
  lepto: {
    id: "lepto", short: "LEPTOSPIROSIS", label: "Leptospirosis (Weil's-like, mild form)",
    days: { incubating: [1, 2], early: [0.5, 1], peak: [1, 2], recovery: [1, 2], immune: [5, 10] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.1, contag: 0, baby: 1.5,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    fever: true, aches: 0.0003, sickday: 0.3, mild: true, wound: true,
    appetite: { early: 0.7, peak: 0.5, recovery: 0.7 },
  },
});
// ---- v0.18: two mild water diseases, caught by drinking poor water. Neither passes between villagers.
export const WATER_GIARDIA = 0.06; // chance one drink starts giardia, multiplied by badness squared (bad = 1 - quality)
export const WATER_HEPA = 0.015; // chance one drink starts hepatitis A, multiplied by badness squared
const GIARDIA_THIRST = 2.5; // how much faster a giardia patient dries out
Object.assign(STRAINS, {
  // giardia ("beaver fever"): a gut parasite from untreated water. Cramps and watery stools: they lose fluid fast, drink constantly and work slower for a few days.
  giardia: {
    id: "giardia", short: "GIARDIA", label: "Giardia (beaver fever, gut parasite)",
    days: { incubating: [1, 2], early: [0.3, 0.6], peak: [3, 5], recovery: [1, 2], immune: [5, 10] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.2, contag: 0, baby: 1.5,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    thirsty: GIARDIA_THIRST, queasy: 0.0008, sickday: 0.4, mild: true,
    appetite: { early: 0.7, peak: 0.45, recovery: 0.7 },
  },
  // hepatitis A: a liver infection from contaminated water. Slow to show, then weeks of tiredness and low appetite; rarely serious in healthy adults.
  hepa: {
    id: "hepa", short: "HEPATITIS A", label: "Hepatitis A (liver infection)",
    days: { incubating: [3, 6], early: [1, 2], peak: [5, 8], recovery: [3, 5], immune: [30, 60] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.1, contag: 0, baby: 1.2,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    tail: true, queasy: 0.0004, sickday: 0.6, mild: true,
    appetite: { early: 0.7, peak: 0.4, recovery: 0.6 },
  },
});
// ---- v0.19: two mild mob diseases. Cows and cats carry them; a villager who stays close to a sick animal can catch them.
export const ANIMAL_INFECT_MILD = 0.08; // chance a newly spawned cow or cat is sick
export const ANIMAL_SEED_MILD = 0.0002; // per 10 seconds: an existing healthy cow or cat falls sick (about 2% a day)
export const ANIMAL_SPILL_MILD = 0.012; // per second: a villager within 2.5 blocks of a sick cow or cat may catch it
Object.assign(STRAINS, {
  // cattle pox (cowpox-like): blister-like sores on the hands from touching a sick cow. Not passed between villagers.
  cattlepox: {
    id: "cattlepox", short: "CATTLE POX", label: "Cattle pox (cowpox-like)",
    days: { incubating: [1, 3], early: [0.5, 1], peak: [3, 5], recovery: [2, 4], immune: [10, 20] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.1, contag: 0, baby: 1.2,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    sickday: 0.5, mild: true, appetite: { early: 0.8, peak: 0.7, recovery: 0.85 },
  },
  // ringworm: an itchy fungal rash from cats, dogs and cattle. Mild, but it does pass from villager to villager by touch.
  ringworm: {
    id: "ringworm", short: "RINGWORM", label: "Ringworm (fungal skin rash)",
    days: { incubating: [1, 3], early: [0.5, 1], peak: [5, 8], recovery: [2, 4], immune: [5, 10] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.1, contag: 0.6, baby: 1.2,
    route: { air: 0, breath: 0, touch: 0.5, surface: 0, food: 0 }, handFloor: 0,
    sickday: 0, mild: true, appetite: { early: 0.9, peak: 0.85, recovery: 0.9 },
  },
});
// ---- v0.20: cat scratch fever, and wild cats. Cats near a village are sick at the standard rate; wild cats away from villages are sick more often.
export const CAT_STRAINS = [["ringworm", 0.4], ["catscratch", 0.3], ["toxoplasmosis", 0.3]]; // what a sick cat carries
export const CAT_WILD_INFECT = 0.3; // chance a cat that spawns away from any village is sick
export const CAT_VILLAGE_DIST = 48; // a cat this close to a village or a villager counts as a village cat
export const CAT_WILD_CAP = 3; // wild cats are only added while fewer than this many cats are near the player
export const CAT_WILD_CHANCE = 0.25; // per 30 seconds, while under the cap
Object.assign(STRAINS, {
  // cat scratch fever (bartonella): a scratch from a sick cat. A swollen gland, a low fever and tiredness for about a week.
  catscratch: {
    id: "catscratch", short: "CAT SCRATCH FEVER", label: "Cat scratch fever (bartonella)",
    days: { incubating: [1, 3], early: [1, 2], peak: [4, 7], recovery: [2, 4], immune: [20, 40] },
    sym: { sneeze: 0, cough: 0, sniffle: 0 }, sevUp: -0.1, babySevUp: 0.1, contag: 0, baby: 1.2,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    fever: true, sickday: 0.4, mild: true, appetite: { early: 0.8, peak: 0.6, recovery: 0.8 },
  },
});
// ---- v0.17: cave critter disease (modelled on the Woodlands National Park analog series, cordyceps-like). Uncommon, mob-borne, spreads through food.
// A zombie with an open cut taints crops and larders it walks over; eating tainted food starts it. Fate is rolled at infection: 45% die, 45% turn, 10% recover.
export const CAVE_CUT_HIT = 0.25; // chance a hit leaves a cut (on a villager, a player or a zombie)
export const CAVE_DIE = 0.45;
export const CAVE_TURN = 0.45; // the rest (10%) recover fully after the first stage
export const CAVE_FOOD_INFECT = 0.6; // chance per tainted raw meal (before susceptibility)
export const CAVE_HANDS_INFECT = 0.5; // eating with hands that touched the blood puddle (scaled by how dirty the hands are)
export const CAVE_FARM_DAYS = 3; // a tainted farm patch is cleared after this long (it gets harvested and regrown)
export const CAVE_FARM_CELL = 8; // blocks: a zombie taints the 8x8 patch of crops it walks on
export const CAVE_SEARCH = 300; // blocks: how far a villager looks for a cave
export const CAVE_ATTACK = 0.0001; // per second: a zombie within 8 blocks of a nearly turned villager hits it (rare: about 2 hits over the whole wait)
export const CAVE_SAFE_FOOD = new Set(["minecraft:bread", "minecraft:baked_potato", "minecraft:cooked_porkchop", "minecraft:cooked_beef", "minecraft:cooked_mutton", "minecraft:cooked_chicken", "minecraft:cooked_rabbit", "minecraft:cookie", "minecraft:pumpkin_pie", "minecraft:cake"]); // cooked food is safe
export const ZOMBIE_TYPES = new Set(["minecraft:zombie", "minecraft:husk", "minecraft:drowned", "minecraft:zombie_villager_v2", "minecraft:zombie_villager"]);
export const CROP_BLOCKS = new Set(["minecraft:wheat", "minecraft:carrots", "minecraft:potatoes", "minecraft:beetroot", "minecraft:farmland", "minecraft:melon_block", "minecraft:pumpkin"]);
Object.assign(STRAINS, {
  cave: {
    id: "cave", short: "CAVE CRITTER DISEASE", label: "Cave critter disease (cordyceps-like)",
    // stage 1 (early): bloody cough, light sensitivity, bed rest by day. stage 2 (peak): out only at night, called to a cave. late (recovery): at the cave until the end.
    days: { incubating: [0.3, 0.5], early: [2, 2], peak: [4, 4], recovery: [18, 18], immune: [10, 20] },
    sym: { sneeze: 0, cough: 1.4, sniffle: 0 }, sevUp: 0, babySevUp: 0.2, contag: 0, baby: 1.5,
    route: { air: 0, breath: 0, touch: 0, surface: 0, food: 0 }, handFloor: 0,
    blocksWork: true, sickday: 1, appetite: { early: 0.7, peak: 0.5, recovery: 0.5 },
  },
});
// ---- v0.25: fourteen more diseases (air 3, water 3, food 3, mobs 3, transformative 3)
export const WATER_CHOLERA = 0.02; // chance one drink starts cholera, times badness squared
export const WATER_CRYPTO = 0.02; // cryptosporidium: chlorine does not stop it, so even fairly clean water carries a little (scaled by 0.4 + 0.6 * bad)
export const WATER_TYPHOID = 0.012; // times badness squared
export const WATER_FLUKE = 0.01; // dusk fluke, from swampy water: times badness squared, only for water worse than 0.5
export const TYPHOID_CARRIER = 0.15; // chance a typhoid survivor keeps carrying it, unseen
export const CARRIER_HANDS = 0.5; // how dirty a carrier's hands are kept
export const LISTERIA_DAYS = 3; // food in a larder untouched for this long can grow listeria
export const LISTERIA_OLD = 0.035; // chance per meal from such a larder
export const BOTULISM_DAYS = 6; // old stored food (not bread) can carry botulism
export const BOTULISM_OLD = 0.025;
export const ERGOT_DAYS = 4; // bread that has sat in a larder this long can be mouldy with ergot
export const ERGOT_OLD = 0.03;
export const RABIES_DIE = 0.9; // once infected; the rest clear it after the first stage
export const RABIES_BITE = 0.6; // chance a bite from a rabid villager passes it on
export const RABIES_BITE_RATE = 0.12; // per second: a rabid villager within 2.5 blocks bites
const RABIES_ANIMAL = 0.01; // chance a newly spawned wolf, fox or bat carries rabies
export const WASTING_TURN = 0.7; // wasting tremor ends in a zombie villager; the rest simply die
export const FLUKE_RANGE = 28; // blocks: how far an infected villager is drawn toward a hostile mob at night
const BRUCELLA_RELAPSES = 2; // brucellosis can return up to this many times
const NOSYM = { sneeze: 0, cough: 0, sniffle: 0 };
const NOROUTE = { air: 0, breath: 0, touch: 0, surface: 0, food: 0 };
Object.assign(STRAINS, {
  // WHOOPING COUGH: long fits of coughing that last weeks, worse at night; very hard on babies
  pertussis: {
    id: "pertussis", short: "WHOOPING COUGH", label: "Whooping cough (pertussis)",
    days: { incubating: [2, 4], early: [1, 3], peak: [8, 14], recovery: [4, 8], immune: [20, 40] },
    sym: { sneeze: 0.2, cough: 2.4, sniffle: 0.4 }, sevUp: 0.1, babySevUp: 0.35, contag: 1.1, baby: 3, contagStage: { recovery: 0.4 },
    route: { air: 1, breath: 0.5, touch: 0, surface: 0.4, food: 0 }, breathR: 3, night: 1.8, tail: true, sickday: 0.3, mild: true,
  },
  // MEASLES: the most contagious thing in the game; fever and rash. Afterwards the body forgets its earlier infections (immune amnesia).
  measles: {
    id: "measles", short: "MEASLES", label: "Measles",
    days: { incubating: [3, 6], early: [1, 2], peak: [3, 5], recovery: [2, 4], immune: [60, 120] },
    sym: { sneeze: 0.7, cough: 1.2, sniffle: 0.8 }, sevUp: 0.2, babySevUp: 0.2, contag: 2.8, baby: 2.5, contagStage: { early: 1.2 },
    route: { air: 1.6, breath: 1.2, touch: 0, surface: 0.4, food: 0 }, breathR: 5, stale: 2, fever: true, aches: 0.0002, sickday: 0.5, amnesia: true,
    deadly: true, noFear: true,
    lethal: { silent: 0, mild: 0, moderate: 0.02, rough: 0.1, weakHost: 0.12 },
    weakAfter: { silent: 0, mild: 0.05, moderate: 0.1, rough: 0.2 },
  },
  // TUBERCULOSIS: slow and stubborn; spreads only through long close breathing in crowded rooms; wears the villager down over weeks
  tuberculosis: {
    id: "tuberculosis", short: "TUBERCULOSIS", label: "Tuberculosis (consumption)",
    days: { incubating: [6, 12], early: [4, 8], peak: [12, 20], recovery: [6, 10], immune: [20, 40] },
    sym: { sneeze: 0, cough: 1, sniffle: 0.1 }, sevUp: 0.1, babySevUp: 0.2, contag: 0.6, baby: 2, contagStage: { early: 0.5, recovery: 0.4 },
    route: { air: 0.2, breath: 1, touch: 0, surface: 0, food: 0 }, breathR: 2.5, stale: 1.5, crowd: true, tail: true, sickday: 0.5, aches: 0.0001,
    deadly: true, noFear: true,
    lethal: { silent: 0, mild: 0.01, moderate: 0.06, rough: 0.3, weakHost: 0.35 },
    weakAfter: { silent: 0, mild: 0.1, moderate: 0.2, rough: 0.35 },
  },
  // CHOLERA: a few hours to a few days of violent fluid loss; the thirst is overwhelming
  cholera: {
    id: "cholera", short: "CHOLERA", label: "Cholera",
    days: { incubating: [0.3, 1.5], early: [0.2, 0.5], peak: [2, 4], recovery: [1, 3], immune: [20, 40] },
    sym: NOSYM, sevUp: 0.15, babySevUp: 0.3, contag: 0, baby: 2, route: NOROUTE, handFloor: 0,
    thirsty: 5, queasy: 0.0015, sickday: 0.8, deadly: true, noFear: true,
    lethal: { silent: 0, mild: 0.01, moderate: 0.05, rough: 0.25, weakHost: 0.35 },
    weakAfter: { silent: 0, mild: 0.05, moderate: 0.1, rough: 0.25 },
    appetite: { early: 0.6, peak: 0.3, recovery: 0.6 },
  },
  // CRYPTOSPORIDIUM: survives chlorine; two weeks of watery stomach trouble
  crypto: {
    id: "crypto", short: "CRYPTOSPORIDIUM", label: "Cryptosporidium (chlorine-resistant gut parasite)",
    days: { incubating: [1, 3], early: [0.3, 0.8], peak: [6, 10], recovery: [2, 4], immune: [10, 20] },
    sym: NOSYM, sevUp: -0.05, babySevUp: 0.2, contag: 0, baby: 1.5, route: NOROUTE, handFloor: 0,
    thirsty: 1.8, queasy: 0.0005, sickday: 0.3, mild: true, appetite: { early: 0.7, peak: 0.5, recovery: 0.7 },
  },
  // TYPHOID: fever and weakness for a week or two; some survivors keep carrying it and dirty the hands, larders and surfaces they touch
  typhoid: {
    id: "typhoid", short: "TYPHOID", label: "Typhoid fever",
    days: { incubating: [3, 6], early: [1, 2], peak: [5, 8], recovery: [3, 6], immune: [30, 60] },
    sym: NOSYM, sevUp: 0.1, babySevUp: 0.2, contag: 0, baby: 2, route: { air: 0, breath: 0, touch: 0, surface: 1, food: 1 }, handFloor: 0,
    fever: true, aches: 0.0002, sickday: 0.8, carrier: TYPHOID_CARRIER, deadly: true, noFear: true,
    lethal: { silent: 0, mild: 0.01, moderate: 0.05, rough: 0.25, weakHost: 0.3 },
    weakAfter: { silent: 0, mild: 0.05, moderate: 0.1, rough: 0.2 },
    appetite: { early: 0.7, peak: 0.4, recovery: 0.6 },
  },
  // LISTERIA: grows in food that has sat too long, even cool; barely a day's upset for adults, dangerous for babies
  listeria: {
    id: "listeria", short: "LISTERIA", label: "Listeria",
    days: { incubating: [1, 4], early: [0.5, 1], peak: [2, 4], recovery: [1, 3], immune: [10, 20] },
    sym: NOSYM, sevUp: -0.05, babySevUp: 0.4, contag: 0, baby: 3, route: NOROUTE, handFloor: 0,
    fever: true, sickday: 0.4, mild: true, appetite: { early: 0.8, peak: 0.5, recovery: 0.7 },
  },
  // BOTULISM: toxin in badly kept stored food; creeping paralysis (slowness), then collapse
  botulism: {
    id: "botulism", short: "BOTULISM", label: "Botulism",
    days: { incubating: [0.3, 1], early: [0.5, 1], peak: [3, 6], recovery: [4, 8], immune: [20, 40] },
    sym: NOSYM, sevUp: 0.2, babySevUp: 0.2, contag: 0, baby: 1.5, route: NOROUTE, handFloor: 0,
    fever: true, tail: true, blocksWork: true, sickday: 1, deadly: true, noFear: true,
    lethal: { silent: 0, mild: 0.02, moderate: 0.1, rough: 0.4, weakHost: 0.3 },
    weakAfter: { silent: 0, mild: 0.1, moderate: 0.2, rough: 0.3 },
    appetite: { early: 0.6, peak: 0.3, recovery: 0.5 },
  },
  // ERGOTISM (St. Anthony's fire): a fungus in old bread; burning pain, twitching and hallucinations (erratic stumbling)
  ergotism: {
    id: "ergotism", short: "ERGOTISM", label: "Ergotism (St. Anthony's fire, mouldy grain)",
    days: { incubating: [0.3, 1], early: [0.5, 1], peak: [3, 5], recovery: [2, 4], immune: [5, 10] },
    sym: NOSYM, sevUp: 0, babySevUp: 0.1, contag: 0, baby: 1.3, route: NOROUTE, handFloor: 0,
    erratic: 6, queasy: 0.0006, sickday: 0.6, mild: true, appetite: { early: 0.7, peak: 0.5, recovery: 0.7 },
    fx: { peak: [["minecraft:villager_angry", 0.2, 1]] },
  },
  // PSITTACOSIS (parrot fever): a chest infection from sick parrots
  psittacosis: {
    id: "psittacosis", short: "PARROT FEVER", label: "Psittacosis (parrot fever)",
    days: { incubating: [1, 4], early: [1, 2], peak: [4, 7], recovery: [2, 5], immune: [10, 20] },
    sym: { sneeze: 0, cough: 1.2, sniffle: 0.2 }, sevUp: 0, babySevUp: 0.1, contag: 0, baby: 1.3, route: NOROUTE, handFloor: 0,
    fever: true, sickday: 0.5, mild: true, appetite: { early: 0.8, peak: 0.6, recovery: 0.8 },
  },
  // BRUCELLOSIS (undulant fever): from cows, sheep and goats; a fever that comes back in waves
  brucellosis: {
    id: "brucellosis", short: "BRUCELLOSIS", label: "Brucellosis (undulant fever)",
    days: { incubating: [2, 5], early: [1, 2], peak: [3, 5], recovery: [2, 3], immune: [20, 40] },
    sym: NOSYM, sevUp: 0, babySevUp: 0.1, contag: 0, baby: 1.2, route: NOROUTE, handFloor: 0,
    fever: true, aches: 0.0002, sickday: 0.5, mild: true, relapse: BRUCELLA_RELAPSES, appetite: { early: 0.8, peak: 0.6, recovery: 0.8 },
  },
  // TOXOPLASMOSIS: a cat parasite; barely noticed by adults, hard on babies
  toxoplasmosis: {
    id: "toxoplasmosis", short: "TOXOPLASMOSIS", label: "Toxoplasmosis (cat parasite)",
    days: { incubating: [3, 7], early: [1, 2], peak: [4, 8], recovery: [2, 4], immune: [30, 60] },
    sym: NOSYM, sevUp: -0.1, babySevUp: 0.5, contag: 0, baby: 3, route: NOROUTE, handFloor: 0,
    sickday: 0.2, mild: true, appetite: { early: 0.9, peak: 0.8, recovery: 0.9 },
  },
  // RABIES: from the bite of a sick wolf, fox or bat. Long quiet incubation, then fear of water and rage; the rabid bite others; nearly always fatal.
  rabies: {
    id: "rabies", short: "RABIES", label: "Rabies",
    days: { incubating: [5, 12], early: [1, 2], peak: [2, 4], recovery: [1, 2], immune: [10, 20] },
    sym: NOSYM, sevUp: 0.3, babySevUp: 0.2, contag: 0, baby: 1.5, route: NOROUTE, handFloor: 0,
    rabid: true, fear: true, erratic: 10, blocksWork: true, sickday: 0, spill: 0.02, animalP: RABIES_ANIMAL,
    appetite: { early: 0.5, peak: 0.1, recovery: 0.1 },
  },
  // WASTING TREMOR (a prion disease, mad-cow-like): from meat of sick cows and sheep, and cooking does not help. Years of quiet, then tremors, stumbling, collapse.
  wasting: {
    id: "wasting", short: "WASTING TREMOR", label: "Wasting tremor (prion disease)",
    days: { incubating: [10, 20], early: [3, 6], peak: [4, 8], recovery: [3, 5], immune: [10, 20] },
    sym: NOSYM, sevUp: 0, babySevUp: 0, contag: 0, baby: 1, route: NOROUTE, handFloor: 0,
    erratic: 5, blocksWork: true, sickday: 0.8, fear: true, appetite: { early: 0.8, peak: 0.5, recovery: 0.4 },
  },
  // DUSK FLUKE: a brain parasite from swampy water. By day they seem fine; at dusk the parasite drags them out toward danger.
  duskfluke: {
    id: "duskfluke", short: "DUSK FLUKE", label: "Dusk fluke (brain parasite)",
    days: { incubating: [3, 6], early: [2, 4], peak: [8, 12], recovery: [3, 5], immune: [20, 40] },
    sym: NOSYM, sevUp: 0, babySevUp: 0.1, contag: 0, baby: 1.3, route: NOROUTE, handFloor: 0,
    fluke: true, sickday: 0, mild: true,
  },
});
Object.assign(STRAINS, {
  // SLEEPING WILLOW: a bee sting leaves them drowsy. They can hold out until night, but the first time they fall asleep they never wake: not dead, just in an endless sleep.
  sleepwillow: {
    id: "sleepwillow", short: "SLEEPING WILLOW", label: "Sleeping Willow (endless sleep)",
    days: { incubating: [1, 3], early: [3, 6], peak: [2, 5], recovery: [2, 3], immune: [20, 40] },
    sym: NOSYM, sevUp: 0, babySevUp: 0, contag: 0, baby: 1, route: NOROUTE, handFloor: 0,
    slumber: true, mild: true, sickday: 0, pollen: 8, // spreads by closeness; a bee that has just pollinated (pollen trail) is about eight times as infectious. Stings are for the player later. appetite: { early: 0.9, peak: 0.8, recovery: 0.9 },
  },
});
Object.assign(STRAINS, {
  // WANDER FEVER: a wandering trader hands a villager a strange potion; a few days later the villager is a wandering trader
  wanderfever: {
    id: "wanderfever", short: "WANDER FEVER", label: "Wander fever (becomes a wandering trader)",
    days: { incubating: [2, 4], early: [1, 2], peak: [0.1, 0.2], recovery: [1, 1], immune: [20, 40] },
    sym: NOSYM, sevUp: 0, babySevUp: 0, contag: 0, baby: 1, route: NOROUTE, handFloor: 0,
    wander: true, mild: true, sickday: 0, appetite: { early: 0.9, peak: 0.9, recovery: 0.9 },
  },
});
Object.assign(STRAINS, {
  // IRONLUNG (siderosis): iron dust from smithing blocks, breathed for many days; the end is an iron golem
  ironlung: {
    id: "ironlung", short: "IRONLUNG", label: "Ironlung (becomes an iron golem)",
    days: { incubating: [8, 14], early: [6, 10], peak: [0.1, 0.2], recovery: [1, 1], immune: [20, 40] },
    sym: { sneeze: 0, cough: 0.8, sniffle: 0 }, sevUp: 0, babySevUp: 0, contag: 0, baby: 1, route: NOROUTE, handFloor: 0,
    golem: true, mild: true, sickday: 0.3, appetite: { early: 0.9, peak: 0.9, recovery: 0.9 },
  },
});
export const IRON_DUST = 0.00005; // per second a healthy villager spends beside a forge block (about 6% a day of steady forge work)
export const TRADER_GIFT = 0.0006; // per second: a wandering trader near villagers sets off to give one a potion
export const TRADER_RANGE = 40; // blocks: how far away a trader looks for a villager
export const TRADER_GIVE_DIST = 2.5;
export const TRADER_POTION = 0.3; // share of wandering traders that carry the potion at all (decided once per trader)
// which animals carry which diseases, and how often each one is the strain a sick animal has
export const MOB_STRAINS = {
  "minecraft:cow": [["cattlepox", 0.55], ["brucellosis", 0.25], ["wasting", 0.2]],
  "minecraft:sheep": [["brucellosis", 0.6], ["wasting", 0.4]],
  "minecraft:goat": [["brucellosis", 1]],
  "minecraft:parrot": [["psittacosis", 1]],
  "minecraft:cat": [["ringworm", 0.4], ["catscratch", 0.3], ["toxoplasmosis", 0.3]],
  "minecraft:wolf": [["rabies", 1]],
  "minecraft:fox": [["rabies", 1]],
  "minecraft:bat": [["rabies", 1]],
  "minecraft:bee": [["sleepwillow", 1]],
};
export const RAW_COOKED = { "minecraft:porkchop": "minecraft:cooked_porkchop", "minecraft:beef": "minecraft:cooked_beef", "minecraft:mutton": "minecraft:cooked_mutton", "minecraft:chicken": "minecraft:cooked_chicken", "minecraft:rabbit": "minecraft:cooked_rabbit" };
export const TAPEWORM_MEATS = new Set(["minecraft:porkchop", "minecraft:beef", "minecraft:mutton"]);
export const COOK_BLOCKS = new Set(["minecraft:furnace", "minecraft:lit_furnace", "minecraft:smoker", "minecraft:lit_smoker", "minecraft:blast_furnace", "minecraft:lit_blast_furnace", "minecraft:campfire", "minecraft:soul_campfire"]);
export const COOK_RANGE = 6; // blocks: a villager cooks their own meat if one of these is this close to where they eat
export const RAW_FOODPOISON = 0.5; // chance one raw meal starts food poisoning (before susceptibility)
export const RAW_TAPEWORM = 0.3; // chance one raw pork, beef or mutton meal starts a tapeworm
export const STAPH_CROSS = 0.08; // chance a cooked meal from a larder that also holds raw meat starts staph poisoning
export const STRAIN_ORDER = ["rhino", "influenza", "coronavirus", "adenovirus", "rsv", "strep", "hfmd", "norwalk", "sydney", "sars", "hemfever", "foodpoison", "staph", "tapeworm", "lepto", "giardia", "hepa", "cattlepox", "ringworm", "catscratch", "cave", "pertussis", "measles", "tuberculosis", "cholera", "crypto", "typhoid", "listeria", "botulism", "ergotism", "psittacosis", "brucellosis", "toxoplasmosis", "rabies", "wasting", "duskfluke", "sleepwillow", "wanderfever", "ironlung"].filter((id) => !RETIRED.has(id));
export const BREATH_BASE = 0.009; // per second, within the strain's breath radius (scaled by proximity, severity, stage, air factor)
export const TOUCH_BASE = 0.008; // per second, within 1.5 blocks of a sick villager with a touch route
export const sdef = (st) => STRAINS[(st && st.strain) || "rhino"] || STRAINS.rhino;
export const normPath = (p) => (!p || p === "cold" ? "rhino" : p);

// ---------- Disease families and strains ----------
// Family "noro" (norovirus) has two strains with different routes. The common cold is its own family (rhinovirus).
// A strain is mostly data: timings, vomiting, immunity, and which routes spread it. Routes are implemented below.
export const NORO = {
  // GI.1 "Norwalk": water + vomit (hardy in the environment)
  norwalk: {
    id: "norwalk", short: "NORWALK GI.1", label: "Norwalk (Norovirus GI.1)",
    days: { incubating: [0.5, 2.0], sick: [1.0, 3.0], recovering: [0.5, 1.0] }, // game days
    vomits: { silent: [0, 0], mild: [2, 4], moderate: [4, 7], rough: [6, 10] },
    immuneDays: 4, protection: 0.85, mild: 0,
  },
  // GII.4 "Sydney": airborne + surfaces + food (the very contagious person-to-person strain)
  sydney: {
    id: "sydney", short: "SYDNEY GII.4", label: "Sydney (Norovirus GII.4)",
    days: { incubating: [0.5, 1.5], sick: [0.8, 2.0], recovering: [0.4, 0.8] },
    vomits: { silent: [0, 0], mild: [1, 3], moderate: [3, 5], rough: [5, 8] },
    immuneDays: 3, protection: 0.85, mild: 0.1, // more mild and silent cases
  },
};
// How closely related two strains are (0 to 1). Cross-protection = protection x relatedness, so it is "somewhat, not much".
// The cold (rhinovirus) is unrelated to norovirus. A later feature can compute this from how close diseases are.
export const RELATED = { "norwalk|sydney": 0.3, "rhino|coronavirus": 0.2, "coronavirus|sars": 0.5, "rhino|sars": 0.15, "influenza|sars": 0.1 }; // hemfever is unrelated to everything
export const NORO_SEV_CONTAG = { silent: 0.5, mild: 0.7, moderate: 1.0, rough: 1.3 };
export const GI_SEVERITY_DAYS = 8; // bouts this recent make the next one milder
// Norwalk routes
export const VIRAL_WATER = 0.2; // extra infection chance per unit of infectious vomit near the water you drink
export const SPLASH_RADIUS = 2; // blocks: vomit splash at the moment of vomiting
export const SPLASH_BASE = 0.3;
export const PUDDLE_INFECT_DAYS = 0.6; // how long a Norwalk vomit puddle stays infectious
export const PUDDLE_TOUCH = 0.08; // chance per scan to get it on the hands when standing within 1.3 blocks of an infectious puddle
// Sydney routes
export const AIR_SYDNEY = 0.012; // per second, within 3 blocks of a sick villager (scaled by proximity, severity, air factor)
export const BURST_SYDNEY = 0.15; // aerosolised retching: chance within 3 blocks at each vomit
export const FOOD_INFECT = 0.5; // chance at a meal per unit of contamination on the food store
export const STRESS_DEHYDRATION = 0.0002; // per second while sick and badly in need of a drink
export const RUNOFF_PER_PUDDLE = 0.15; // water quality lost per vomit puddle within 6 blocks (set to 0 to switch off)
// biome base water quality (0 = terrible, 1 = perfectly clean). First matching rule wins.
// Real-life reasoning plus free-play: green or warm, stagnant looking water counts as bad even where it would be fine in real life.
export const BIOME_RULES = [
  [/mangrove_swamp/, 0.1], [/swamp/, 0.15], [/warm_ocean|lukewarm/, 0.3], [/deep_dark/, 0.3],
  [/mushroom/, 0.4], [/jungle|bamboo/, 0.35], [/dark_forest/, 0.45], [/desert|badlands/, 0.45],
  [/savanna/, 0.5], [/beach|stony_shore/, 0.5], [/ocean/, 0.4], [/^river$/, 0.7],
  [/frozen_peaks|jagged_peaks|snowy_slopes|grove/, 0.93], [/ice_spikes|snowy|frozen/, 0.85],
  [/stony_peaks|meadow|cherry_grove|windswept|dripstone/, 0.8], [/taiga|birch|old_growth|pale_garden/, 0.75],
  [/forest|plains|sunflower/, 0.65],
];
// v0.7: vomit, cleanup, quarantine, hand washing, loneliness, gossip, food poisoning
export const PUDDLE_DAYS = 1.0; // a vomit puddle dries up after this long
export const CLEAN_GERM = 0.95; // only true germaphobes clean up vomit
export const CLEAN_CHANCE = 0.015; // per scan (about 2 s) for a true germaphobe near a puddle
export const VOMIT_PERCEIVE = 12; // blocks within which villagers react to someone vomiting
export const FP_DAYS = 0.5; // food poisoning lasts this long (game days)
export const QUARANTINE_DAYS = [3, 5]; // a true 1.0 villager who panics at vomit stays in for this long
export const GOSSIP_DAYS = 1; // villagers remember who they heard was sick for this long
export const GOSSIP_RADIUS = 4; // villagers this close share what they have heard
export const GOSSIP_BONUS = 0.2; // extra avoidance toward someone they heard is sick (fades over the day)
export const LONELY_TICKS = 600; // ticks a "lonely" tear stays after the last time someone avoided them
export const WATER_SEARCH = 8; // how far a germaphobe looks for water to wash in
// v0.6: night coughing, appetite, trade refusal
export const NIGHT_COUGH = 2.0; // coughs are this much more frequent while asleep (sneezes x0.4, sniffles x0.5)
export const DISTURB_RADIUS = 5; // sleepers this close to a night cough lose some rest
export const DISTURB_STRESS = 0.004; // stress added to a disturbed sleeper
export const REFUSE_TRADE = { silent: 0, mild: 0.15, moderate: 0.5, rough: 1.0 }; // chance a peak-stage villager refuses to trade
export const APPETITE_TARGET = { early: 0.9, peak: 0.45, recovery: 0.75 }; // appetite while sick (scaled by severity)
export const APPETITE_SEV = { silent: 0.2, mild: 0.5, moderate: 1, rough: 1.3 };
export const HARD_BLOCKS = new Set(["minecraft:chest", "minecraft:trapped_chest", "minecraft:barrel", "minecraft:composter", "minecraft:smoker", "minecraft:blast_furnace", "minecraft:cartography_table", "minecraft:fletching_table", "minecraft:smithing_table", "minecraft:grindstone", "minecraft:lectern", "minecraft:loom", "minecraft:stonecutter_block", "minecraft:brewing_stand", "minecraft:cauldron", "minecraft:bell"]);

// v0.11 villager AI
export const WELL_MAX = 15; // wells hold more than cisterns
export const WELL_SEEP_PER_DAY = 3; // groundwater seeps into a well (units per game day)
export const BREAK_CHANCE = { silent: 0, mild: 0.004, moderate: 0.01, rough: 0.02 }; // per second: a sick villager stops to rest instead of working
export const STUMBLE_CHANCE = { silent: 0, mild: 0.003, moderate: 0.008, rough: 0.02 }; // per second: a dizzy stumble
export const WAKE_CHANCE = 0.35; // chance a night cough actually wakes a sleeper nearby

// v0.12 deadly strains
export const DEADLY_WEAK_IMMUNE = 0.4; // a host below this immune strength is "already weak" and likely to die
export const WEAK_LIFE_MAX = 0.9; // the most permanent weakness a survivor can carry
export const ANIMALS = { "minecraft:pig": "sars", "minecraft:horse": "hemfever" }; // which animal carries which deadly strain
ANIMALS["minecraft:cow"] = "cattlepox"; // v0.19: mild mob diseases
ANIMALS["minecraft:cat"] = "ringworm";
for (const [t, l] of Object.entries(MOB_STRAINS)) ANIMALS[t] = l[0][0]; // v0.25: every animal in MOB_STRAINS
export const ANIMAL_INFECT_CHANCE = 0.015; // chance a newly spawned pig or horse is infected
export const ANIMAL_SPILLOVER = 0.004; // per second: a villager within 2.5 blocks of an infected animal may catch it
export const TAINT_INFECT = 0.7; // chance eating infected meat infects (before susceptibility)
export const FEAR_RADIUS = 7; // villagers keep this far from a villager sick with a deadly strain
export const BLEED_EVERY = [40, 100]; // seconds between bleeding events at the peak of hemorrhagic fever
export const RAW_MEATS = new Set(["minecraft:porkchop", "minecraft:beef", "minecraft:mutton", "minecraft:chicken", "minecraft:rabbit"]);

// v0.12.1 hardening
export const BUDGET_MS = 18; // if one tick of this mod takes longer, heavy steps run every other second until things calm down
export const SURFACE_CAP = 150; // contaminated surfaces kept in the saved data
export const STALE_TICKS = 12000; // a villager not seen for this long (10 minutes) is dropped from memory

// v0.13: villages, hardship and roads
export const VILLAGE_SAME = 64; // two village centres this close are one village (one was counted twice, Dec 15)
export const VILLAGE_LINK = 40; // villagers whose beds are this close belong to the same village
export const WORKERS_MIN = 0.6; // at least this share of adults must be well enough to work
export const UNSUP_DECLINE = 3; // hardship points at which a village is in decline (1 per day with one need missing, 2 with two or more)
export const LEAVE_BASE = 0.3; // daily chance a healthy adult leaves a declining village to look for help (scaled by constitution)
export const STAY_DEATH_AFTER = 5; // hardship points after which sick, frail or starving villagers who stayed may succumb
export const STAY_DEATH_CHANCE = 0.12; // daily chance for each of them
export const DEPART_DIST = 56; // a villager who leaves walks this far out (toward where they're going) before vanishing...
export const DEPART_MIN_DIST = 24; // ...and is removed once at least this far out and no player can see them
export const DEPART_SEEN_R = 96; // a player this close, looking that way with a clear line, still sees them
export const DEPART_MAX_SECS = 120; // gone after this long whatever happens
export const TREK_MAX = 220; // how far someone will set out across open country (no road) toward a supported village
export const TREK_SUCCESS = 0.5; // chance such a trek arrives
export const TRANSIT_TICKS_PER_BLOCK = 6; // travel time per block on foot (road travel is faster)
export const ROAD_SPEED = 1.6; // how much faster travel is along a road
export const ROAD_MIN = 80; // villages closer than this do not get a road
export const ROAD_MAX = 170; // villages farther than this do not get a road
export const ROAD_CHANCE = 0.3; // chance per day per unconnected pair of known villages that a dirt road appears
export const ROADS_MAX = 12; // saved roads
export const ROAD_TILES_PER_DAY = 30; // how much road the villagers build each Minecraft day (owner, Dec 15: roads are built over days, never just appear)
export const ROAD_TILES_PER_SEC = 14; // path blocks laid per second while a player is near the road
export const CELL = 16; // roads are tracked on a grid of cells this big (small saves)
export const CELL_MIN_TILES = 4; // path blocks a player lays in a cell before it counts as road
export const AID_MAX = 16; // most food items one connected village sends per day
export const AID_KEEP_PER_VILLAGER = 2; // a supporting village keeps this much food per villager before it sends any
export const GHOST_RANGE = 56; // a struggling village with nobody left is called a ghost town when a player is this close
export const VILLAGES_MAX = 24; // saved villages
export const TRANSIT_MAX = 24; // villagers on the road at once
export const PATH_CONVERTIBLE = new Set(["minecraft:grass_block", "minecraft:dirt", "minecraft:coarse_dirt", "minecraft:podzol"]);
export const PATH_IDS = new Set(["minecraft:grass_path", "minecraft:dirt_path"]);
export const WORKERS_CRISIS = 0.3; // fewer than this share of adults fit to work counts as a plague crisis (an extra missing need)
export const ONE_NEED_HARDSHIP = 0.25; // hardship per day with a single need missing: stores and neighbours soften it
export const NEGLECT_RAMP = 0.15; // each consecutive day of shortfall (up to 10) makes the slide this much faster

// ---------- Disease map (v0.14) ----------
// Every disease belongs to a category (so far only "common"). Inside a category, five circles say how a disease spreads;
// a disease can sit in one circle or overlap several. A disease can also be a deadlier variant of another one.
export const ROUTES = {
  air: { name: "Air", note: "coughs, sneezes and close contact, including hands and surfaces that people share", built: true },
  water: { name: "Water", note: "wells, cisterns, rivers and bottles", built: true },
  food: { name: "Food", note: "bread, meat and anything handled by a sick villager", built: true },
  mobs: { name: "Mobs", note: "animals and zombies that carry a disease and pass it on", built: true },
  player: { name: "Player", note: "you catch it, and you can carry it to villages", built: false },
  transformative: { name: "Transformative", note: "diseases that turn a villager or player into something new", built: true },
};
export const CATEGORIES = { common: { name: "Common", note: "the everyday illnesses every village meets: mild or short, five for each circle" }, uncommon: { name: "Uncommon", note: "serious, slow or rarer illnesses a village meets now and then" } };
export const TAXONOMY = {
  rhino: { cat: "common", routes: ["air"] },
  influenza: { cat: "common", routes: ["air"] },
  coronavirus: { cat: "common", routes: ["air"] },
  adenovirus: { cat: "common", routes: ["air"] },
  rsv: { cat: "common", routes: ["air"] },
  strep: { cat: "common", routes: ["air", "food"] },
  hfmd: { cat: "common", routes: ["air", "food"] },
  norwalk: { cat: "common", routes: ["water", "food"] },
  sydney: { cat: "common", routes: ["water", "food", "air"], variantOf: "norwalk" },
  sars: { cat: "uncommon", routes: ["air"], deadly: true },
  hemfever: { cat: "common", routes: ["air", "food"], deadly: true },
  foodpoison: { cat: "common", routes: ["food"] },
  staph: { cat: "common", routes: ["food"] },
  tapeworm: { cat: "common", routes: ["food"] },
  lepto: { cat: "common", routes: ["water"], wound: true },
  giardia: { cat: "common", routes: ["water"] },
  hepa: { cat: "common", routes: ["water"] },
  cattlepox: { cat: "common", routes: ["mobs"] },
  ringworm: { cat: "common", routes: ["mobs"] },
  catscratch: { cat: "common", routes: ["mobs"] },
  cave: { cat: "uncommon", routes: ["transformative"], via: ["food", "mobs"], deadly: true },
  pertussis: { cat: "uncommon", routes: ["air"] },
  measles: { cat: "uncommon", routes: ["air"], deadly: true },
  tuberculosis: { cat: "uncommon", routes: ["air"], deadly: true },
  cholera: { cat: "common", routes: ["water"], deadly: true },
  crypto: { cat: "common", routes: ["water"] },
  typhoid: { cat: "uncommon", routes: ["water"], deadly: true },
  listeria: { cat: "common", routes: ["food"] },
  botulism: { cat: "uncommon", routes: ["food"], deadly: true },
  ergotism: { cat: "common", routes: ["food"] },
  psittacosis: { cat: "common", routes: ["mobs"] },
  brucellosis: { cat: "uncommon", routes: ["mobs"] },
  toxoplasmosis: { cat: "common", routes: ["mobs"] },
  rabies: { cat: "uncommon", routes: ["transformative"], via: ["mobs"], deadly: true },
  wasting: { cat: "common", routes: ["transformative"], via: ["food"], deadly: true },
  duskfluke: { cat: "common", routes: ["transformative"], via: ["water"] },
  sleepwillow: { cat: "common", routes: ["transformative"], via: ["mobs"] },
  wanderfever: { cat: "common", routes: ["transformative"], via: ["mobs"] },
  ironlung: { cat: "common", routes: ["transformative"], via: ["blocks"] },
};
for (const id of RAW_MEATS) FOOD_VALUE[id] = 0.3; // villagers will eat raw meat if it is all there is (cooking it first when they can)

// ---- v0.21: the cave journey. They set out at night, follow roads where there are any, and cluster where others went.
export const CAVE_NIGHT_FROM = 12600; // time of day (ticks) the sick may set out
export const CAVE_NIGHT_TO = 23000;
export const CAVE_PATH_FACTOR = 0.6; // walking time on a road, compared with open ground
export const CAVE_CLUSTER_WEIGHT = 40; // each villager already at a cave counts as this many blocks nearer
export const CAVE_SITE_SCATTER = 3; // arrivals spread out this far around the cave spot
export const PROF_EVENTS = ["minecraft:become_armorer", "minecraft:become_butcher", "minecraft:become_cartographer", "minecraft:become_cleric", "minecraft:become_farmer", "minecraft:become_fisherman", "minecraft:become_fletcher", "minecraft:become_leatherworker", "minecraft:become_librarian", "minecraft:become_mason", "minecraft:become_sheperd", "minecraft:become_toolsmith", "minecraft:become_weaponsmith"];
export const CAVE_SHADE_RANGE = 20; // blocks: how far a sick villager looks for shade when the sun comes up

// ---- v0.23: which villages stay alive far from the player (ticking areas)
export const AREA_CAP = 3; // the most ticking areas the mod holds at once (keeps phones fast)
export const AREA_CHUNKS = 3; // radius of each area in chunks (3 = a 7 by 7 chunk patch, about 112 blocks across)
export const VISIT_RADIUS = 48; // blocks from a village centre that count as visiting it
export const AREA_VISITED_LOAD = 200; // a visited village gets an area while a player is within this
export const AREA_VISITED_DROP = 280; // ...and keeps it until a player is farther than this
export const AREA_RING_MIN = 70; // an unvisited village gets an area once a player is this far out or more (just past normal range)
export const AREA_RING_MAX = 170; // ...up to this far
export const AREA_RING_DROP = 210; // ...and keeps it until a player is farther than this
export const AREA_EVERY = 200; // ticks between checks

// ---------- Water pollution, animal dung and staining (v0.33) ----------
export const POOP_ANIMALS = ["minecraft:cow", "minecraft:pig", "minecraft:sheep", "minecraft:chicken", "minecraft:goat", "minecraft:horse", "minecraft:donkey", "minecraft:mule", "minecraft:llama"];
export const POOP_EVERY_DAYS = 0.6; // an animal drops dung about this often (game days)
export const POOP_BLOCK_CHANCE = 0.25; // share of droppings that leave a block; the rest are a puff that dips the water once
export const POOP_RADIUS = 4; // blocks: water this close to dung is tainted
export const POOP_TAINT = 0.25; // quality lost per dung block within the radius
export const POOP_TAINT_MAX = 0.6;
export const POOP_PUFF_DROP = 0.08; // one-off quality dip from a puff (it fades back over DIP_DAYS)
export const DIP_DAYS = 2;
export const POOP_LIFE_DAYS = [3, 5]; // a dung block lasts this long (rain speeds it up)
export const POOP_RAIN_SPEED = 2.5;
export const POOP_FARMER_CLEAR = 0.3; // chance per minute that a farmer villager within 6 blocks clears a dung block
export const POOP_MAX = 60; // dung blocks in the world at once (the oldest go first)
export const POOP_RANGE = 48; // blocks from a player where animals are simulated for dung
export const STAIN_BUTCHER = 0.08; // red stain added to the water per wash by a butcher
export const STAIN_FARMER = 0.06; // brown stain per wash by a farmer (or anyone carrying a harvest)
export const STAIN_OTHER = 0.006; // slight grey murk from anyone else, even with clean hands
export const RINSE_CHANCE = 0.01; // per second, a villager with clean hands beside water rinses them anyway
export const STAIN_RED_Q = 0.55; // quality lost at full red stain
export const STAIN_BROWN_Q = 0.4;
export const STAIN_GREY_Q = 0.25;
export const STAIN_SHOW = 0.12; // stain level where the haze, coloured bottles and names appear
export const STAIN_DECAY_FLOW = 1.0; // per game day in flowing river water
export const STAIN_DECAY_STILL = 0.4; // per game day in still water (ponds)
export const MIX_DIRTY_BIAS = 1; // when waters mix, dirty water counts up to this much extra (1 = double at its worst)
export const LEAK_Q = 0.5; // a well whose walls were breached can never be better than this
export const TABLET_Q = 1; // the cleaning tablet sets a station's water to this quality
export const DRINK_RINSE = 0.4; // chance a villager dips their hands at the station while drinking

// ---------- Air spread (v0.35): lingering room air, sneeze direction, spread before symptoms, walls make a room ----------
// seconds for a cough or sneeze cloud to lose half its strength in a closed room (outdoors it is CLOUD_OUT_HALF)
export const LINGER = { rhino: 20, influenza: 90, coronavirus: 180, adenovirus: 45, rsv: 60, sars: 240, pertussis: 90, measles: 900, tuberculosis: 600 };
export const CLOUD_OUT_HALF = 4; // outdoors a cloud blows away in seconds
export const CLOUD_HALF_OPEN = 0.5; // a room with an open side (open door, missing wall) clears twice as fast
export const CLOUD_BASE = 0.006; // per second, chance to catch it standing in a full-strength cloud (before susceptibility)
export const CLOUD_RADIUS = 2.5; // blocks around the cloud centre
export const CLOUD_MAX = 40; // clouds at once (the weakest go first)
export const CLOUD_MERGE = 2; // a new cloud this close to one of the same strain tops it up instead
// sneezes and coughs go forward: chance and reach by where the other villager is relative to the way the sneezer faces
export const CONE = { front: 1.3, side: 0.8, back: 0.25, frontReach: 1.5, backReach: 0.6 };
// a room needs a roof and solid walls on at least this many of the four sides (looked for up to WALL_REACH blocks away)
export const INDOOR_WALLS = 3;
export const WALL_REACH = 5;
// some strains spread a little before symptoms show: in the last `days` of incubation, breath only, at `contag` of the early-stage strength
const PRESYM = { influenza: { days: 1, contag: 0.35 }, coronavirus: { days: 1.5, contag: 0.3 }, measles: { days: 2, contag: 0.5 } };
for (const k in PRESYM) if (STRAINS[k]) STRAINS[k].preSym = PRESYM[k];

// ---------- v0.36: population, breeding and homeless villagers ----------
// A village's room to grow: beds first, then what its food and water can carry. A few extra villagers beyond that "comfortable" number
// still get beds (the village keeps spare ones) and eat from the same stores, which is the stress. Breeding fills the gap.
export const POP_PLOT_FEEDS = 0.3; // villagers one growing crop plot (farmland with a crop on it) can feed
export const POP_ITEMS_PER_HEAD = 5; // stocked food items (larder and packs) that count as one villager's keep (about three days)
export const POP_WATER_PER_HEAD = 1.7; // water supply units per villager (same ratio the water need uses)
export const POP_EXTRA_MID = 15; // beds from which a village carries 2 extras
export const POP_EXTRA_BIG = 25; // beds from which it carries 3
export const BED_SCAN_DAYS = 0.5; // how often a village is re-scanned for beds and crops (game days)
export const BREED_UPKEEP_PER_DAY = 0.6; // courtships per game day while the village is a little under its target
export const BREED_URGENT_GAP = 3; // a gap this big (or the share below, whichever is larger) makes the village actively rebuild
export const BREED_URGENT_SHARE = 0.2;
export const BREED_URGENT_PER_GAP = 0.35; // courtships per day per missing villager while rebuilding
export const BREED_URGENT_MIN = 1.5;
export const BREED_URGENT_MAX = 6;
export const BREED_COOLDOWN_DAYS = 0.75; // a parent waits this long before the next child
export const BREED_COOLDOWN_URGENT = 0.4; // ... and this long while the village is rebuilding
export const BREED_HUNGER_MIN = 0.45; // hungry villagers do not start families
export const BREED_WEAK_MAX = 0.2; // nor do frail ones
export const BREED_STRESS_MAX = 0.35; // nor very stressed ones
export const BREED_PAIR_RANGE = 24; // two villagers this close can court
export const BREED_DAY_SHARE = 0.475; // share of a game day in which families are started (daylight, 600 to 12000)
export const COURT_SECS = 30; // they have this long to walk up to each other
export const BIRTH_FOOD = 2; // food items a birth costs the village (from the larder, or the parents' packs)
export const BABY_BASE_SPREAD = 0.08; // a child's constitution is the parents' average plus or minus this
// homeless: more adults than beds. They sleep rough at night, ideally somewhere dry.
export const ROUGH_FROM = 12600; // time of day they settle down
export const ROUGH_TO = 23400;
export const ROUGH_RATE = 0.0004; // immune stress per second while sleeping rough, until it reaches the ceiling for the spot
export const ROUGH_CEIL = { open: 0.32, roof: 0.16, room: 0.08 }; // how stressed a villager gets: open ground, under a roof or a tree, inside walls
export const ROUGH_SLEEP = 0.3; // share of a bed's recovery that sleeping on the ground still gives
export const ROUGH_RANGE = 15; // how far they look for a dry spot
export const RESETTLE_DAYS = 2; // a villager without a bed for this long may look for a spare bed in a linked village
export const RESETTLE_CHANCE = 0.08; // chance per village check (a minute) that one of them sets out
// stubbornness (st.stub, 0 open to new things .. 1 conservative)
export const STUB_ADOPT_DAYS = 8; // a villager with stub 1.0 ignores a newly built well, cistern or larder for this many days (scales with stub squared)
export const STUB_STAY = 0.85; // villagers at or above this never leave a village in decline

// ---- v0.38 conversations: elders, trust, beliefs, persuasion
export const ELDER_AGE_DAYS = 40; // an adult becomes elderly after this many days
export const ELDER_SPAWN = 0.12; // a villager the mod meets for the first time is already elderly this often (never a newborn)
export const ELDER_MIN = 3; // every village keeps at least this many elders (a small one: a quarter of its adults)
export const ELDER_IMMUNE = 0.1; // elders' immune strength is this much lower
export const TRUST_PERSONAL = 0.6; // how open someone is to you: this share is their own trust, the rest is the village's
export const TRUST_CHAT = 0.03; // the first friendly chat of the day
export const TRUST_GIFT = 0.12; // a gift of food or an emerald (a second gift the same day counts a third as much)
export const TRUST_CAUGHT = 0.3; // caught lying
export const TRUST_THREAT = 0.35; // threatened
export const TRUST_WITNESS = 0.15; // saw you threaten or hit someone
export const TRUST_HIT = 0.3; // you hit them
export const TRUST_HELP = 0.05; // you built a well, cistern or larder in their village
export const ROAD_WORD = 0.15; // visiting a village on the same road as one that trusts you: this share of that trust comes with you (once a day)
export const GULLIBLE_TRUE = 0.6; // at or above this, a villager believes a lie completely and never finds out
export const LIE_FIND_PER_DAY = 0.15; // chance per day that someone less gullible works out a lie
export const BELIEF_SPREAD = 0.15; // chance every 10 seconds that a villager passes a belief to someone beside them (times how talkative)
export const PERSUADE_COOL_DAYS = 0.5; // after a no, they won't hear the same request for this long
export const THREAT_COMPLY_DAYS = 1; // a threatened villager only goes along with it this long
export const NOTEBOOK_MAX = 80; // notes kept per player
export const FOLK_MYTH_CHANCE = 0.25; // a villager starts out believing one old folk myth

// ---- v0.39 noticing who is gone
export const MISSING_MINUTES = 10; // minutes (with the village in view) before an unseen villager with no known fate is counted missing
export const MISSING_ASSUME_DAYS = 0.4; // after this, villagers who never heard what happened to someone assume they went missing

// ---- v0.42: danger, gossip length, zombie conversion ----
export const DANGER_RADIUS = 10; // a zombie, illager, vex or ravager this close frightens a villager: errands and talk stop, the game's own panic takes over
export const DANGER_SECS = 12; // they stay frightened this long after the last threat or hit
export const GOSSIP_MIN_SECS = 60; // a meet-up chat lasts at least this long
export const ZOMBIE_CONVERT_KEEP = 0.25; // share of vanilla zombie conversions that are kept (the rest simply die); turning will be its own disease later

// ---- Educated villagers and scientists (v0.43)
export const EDU_TYPE = "vc:educated_villager";
export const SCI_TYPE = "vc:scientist";
export const EDU_VILLAGE_CHANCE = 0.2; // a village (first found) gets one educated villager
export const LAB_VILLAGE_CHANCE = 0.05; // a village (first found) has a lab with a scientist already in it
export const SCI_BENCH_RANGE = 4; // an educated villager this close to a lab bench for a while becomes a scientist
export const SCI_BENCH_SECS = 30;
export const READ_WINDOWS = [[5200, 6200], [9800, 11800]]; // time of day: lunch and evening, when the educated read
export const READ_CHANCE = 0.02; // per second in a free window
export const READ_SECS = [30, 90];
export const READ_STRESS = 0.0004; // per second of reading: it calms them
export const SCI_ASK_SECS = 90; // between blood-sample requests
export const SCI_SAMPLE_BASE = 0.25; // a sick villager agrees to give blood (before liking, trust and personality)
export const SCI_REFUSE_COOL_DAYS = 0.5;
export const SCI_BENCH_WORK_SECS = 40; // at the bench per trial remedy
export const SCI_TREAT_BASE = 0.35; // a sick villager agrees to try the scientist's remedy
export const REMEDY_WAIT_DAYS = 0.25; // how long before you hear how a remedy you gave went
export const REMEDY_STAGE_CUT = { 1: 0.4, 0.5: 0.75 }; // works / helps a little: share of the stage left
export const REMEDY_HARM_STRESS = 0.08;
// ---- Real-world remedies (v0.49): edible/drinkable, crafted at a crafting table (tools/gen_remedies.py makes the items and recipes).
// What each strain is: the kind of germ decides what can work (antibiotics do nothing to a virus).
export const PATHOGEN = {
  virus: ["rhino", "influenza", "coronavirus", "adenovirus", "rsv", "hfmd", "norwalk", "sydney", "sars", "hemfever", "hepa", "cattlepox", "rabies", "measles"],
  bacteria: ["strep", "foodpoison", "_fp", "lepto", "catscratch", "pertussis", "tuberculosis", "cholera", "typhoid", "listeria", "psittacosis", "brucellosis"],
  parasite: ["tapeworm", "giardia", "crypto", "toxoplasmosis", "duskfluke"],
  toxin: ["staph", "botulism", "ergotism"],
  other: ["ringworm", "cave", "wasting", "sleepwillow", "wanderfever", "ironlung"],
};
// per remedy: fx = what it does to a strain (looked up by strain id, then by germ kind, then "*").
//   cut: share of the current stage left (0.5 = twice as fast), sev: -1 milder / +1 worse, save: chance a doomed villager is saved,
//   poison: harms them. calm: stress taken off. player: [effect, seconds, amplifier] given to a player who drinks it.
// Most illnesses have no cure: the point is that the real ones are few, the comforting ones do nothing, and a few folk cures are dangerous.
export const RX = {
  honey_soother: { calm: 0.05, player: [["regeneration", 4, 0]], fx: { rhino: { sev: -1 }, influenza: { sev: -1 }, coronavirus: { sev: -1 }, pertussis: { sev: -1 }, strep: { sev: -1 } } }, // honey does ease a cough
  elderberry_syrup: { calm: 0.03, player: [["absorption", 20, 0]], fx: { influenza: { cut: 0.6 }, coronavirus: { cut: 0.8 }, rhino: { cut: 0.85 } } }, // elderberry may shorten flu
  chicken_soup: { calm: 0.1, player: [["saturation", 2, 0], ["regeneration", 4, 0]], fx: { rhino: { cut: 0.8 }, influenza: { cut: 0.8 }, coronavirus: { cut: 0.8 }, adenovirus: { cut: 0.85 }, rsv: { cut: 0.85 } } }, // fluids, rest and a little anti-inflammatory
  bone_broth: { calm: 0.12, player: [["saturation", 3, 0]], fx: {} }, // comforting, feeds you, cures nothing
  rehydration_drink: { calm: 0.04, player: [["saturation", 1, 0]], fx: { cholera: { cut: 0.5, save: 0.85 }, norwalk: { cut: 0.6, sev: -1 }, sydney: { cut: 0.6, sev: -1 }, giardia: { cut: 0.8 }, crypto: { cut: 0.8 }, foodpoison: { cut: 0.6, sev: -1 }, _fp: { cut: 0.6, sev: -1 }, typhoid: { cut: 0.9, save: 0.3 }, staph: { cut: 0.6, sev: -1 } } }, // sugar, salt (kelp) and water: oral rehydration saves most cholera patients
  charcoal_slurry: { calm: 0, player: [["nausea", 4, 0]], fx: { foodpoison: { cut: 0.5, sev: -1 }, _fp: { cut: 0.5, sev: -1 }, staph: { cut: 0.5, sev: -1 } } }, // activated charcoal binds ingested toxins
  bark_tea: { calm: 0.03, player: [["resistance", 15, 0]], fx: { influenza: { sev: -1 }, coronavirus: { sev: -1 }, sars: { sev: -1 }, measles: { sev: -1 }, typhoid: { sev: -1 }, brucellosis: { sev: -1 }, catscratch: { sev: -1 }, hfmd: { sev: -1 }, strep: { sev: -1 }, rsv: { sev: -1 }, hemfever: { sev: 1 } } }, // willow bark (salicin, aspirin's parent) eases fever and aches but doesn't cure; aspirin is dangerous in haemorrhagic fevers
  poppy_tea: { calm: 0.15, vSlow: 600, player: [["slowness", 20, 0], ["regeneration", 3, 0]], fx: { pertussis: { sev: -1 }, tuberculosis: { sev: -1 }, influenza: { sev: -1 }, strep: { sev: -1 }, typhoid: { sev: 1 }, foodpoison: { sev: 1 }, _fp: { sev: 1 }, cholera: { sev: 1 }, listeria: { sev: 1 } } }, // opium quiets a cough and pain, drowses, and in gut infections slowing the bowel traps the germs
  mould_broth: { calm: 0, player: [["nausea", 5, 0]], fx: { strep: { cut: 0.4, sev: -1 }, tuberculosis: { cut: 0.85 }, pertussis: { cut: 0.85 }, bacteria: { cut: 0.5, sev: -1, save: 0.5 } } }, // penicillin-like mould: kills bacteria, does nothing to viruses
  allium_tonic: { calm: 0.02, player: [], fx: {} }, // garlic may keep colds away, it doesn't treat them
  vitamin_cordial: { calm: 0.02, player: [["absorption", 20, 0]], fx: {} }, // vitamin C doesn't cure a cold
  raw_egg_tonic: { calm: 0, player: [["hunger", 10, 1], ["nausea", 5, 0]], fx: { "*": { sev: 1 } } }, // a raw-egg tonic carries salmonella
  lily_tea: { calm: 0, player: [["poison", 5, 0], ["nausea", 8, 0]], fx: { "*": { sev: 1, poison: true } } }, // lily of the valley is poison to the heart
  dandelion_tea: { calm: 0.04, player: [], fx: {} }, // a pleasant "liver tonic" with nothing in it
  chamomile_tea: { calm: 0.25, player: [["slowness", 10, 0]], fx: {} }, // calms and sends you to sleep; the infection is untouched
  seed_paste: { calm: 0, player: [], fx: { tapeworm: { cut: 0.5, sev: -1 } } }, // pumpkin seeds were an old cure for tapeworm
  carrot_mash: { calm: 0.03, player: [["night_vision", 20, 0]], fx: { measles: { cut: 0.8, sev: -1, save: 0.5 } } }, // vitamin A cuts measles deaths
};
export const REMEDY_LOG_MAX = 30;
// trial-remedy bases: each illness has one that works, two that help a little, one that makes it worse, the rest do nothing.
// Which is which is shuffled per world, so it has to be found out by trial and error.
export const REMEDY_BASES = {
  "minecraft:honey_bottle": "honey",
  "minecraft:sweet_berries": "sweet berries",
  "minecraft:glow_berries": "glow berries",
  "minecraft:dried_kelp": "dried kelp",
  "minecraft:charcoal": "charcoal",
  "minecraft:golden_carrot": "golden carrot",
  "minecraft:glistering_melon_slice": "glistering melon",
  "minecraft:fermented_spider_eye": "spider eye",
  "minecraft:brown_mushroom": "brown mushroom",
  "minecraft:sugar": "sugar",
  "minecraft:beetroot": "beetroot",
  "minecraft:pumpkin_seeds": "pumpkin seeds",
};

// ---- The scientist's kit: syringes and bottles (v0.44)
export const KIT_START = { syr: 2, bot: 4 };
export const KIT_MAX = { syr: 4, bot: 8 };
// a dirty needle: chance to infect the next person = risk x load. By circle, then per disease (blood-borne ones are worst)
export const NEEDLE_RISK = { air: 0.35, water: 0.5, food: 0.45, mobs: 0.55, transformative: 0.7 };
export const NEEDLE_RISK_BY = { hemfever: 0.95, cave: 0.9, wasting: 0.85, hepa: 0.8, typhoid: 0.7, brucellosis: 0.7, rabies: 0.6, measles: 0.5, sars: 0.5 };
// a rinse with water clears the needle this often (enveloped viruses die easily, bacteria and prions do not)
export const RINSE_CLEAR = { air: 0.35, water: 0.15, food: 0.2, mobs: 0.2, transformative: 0.1 };
export const RINSE_CLEAR_BY = { wasting: 0, cave: 0.05, hemfever: 0.1 };
export const RINSE_LOAD = 0.6; // what is left on a rinsed but uncleared needle
export const STERILE_FAIL_BY = { wasting: 0.3 }; // prions survive a furnace now and then
export const SYRINGE_BREAK = 0.06; // per use
export const KIT_LOSS_PER_DAY = 0.04; // per item: mislaid or broken
export const KIT_ASK_DAYS = 0.5; // between polite requests to a nearby player
export const KIT_PAY = { "minecraft:glass_bottle": [4, 1], "minecraft:iron_nugget": [3, 1] }; // they pay [items, emeralds]
export const TEACH_STERILE_BASE = 0.45;

// ---- Hecklers (v0.45): ordinary-looking villagers who work against you
export const HECK_VILLAGE_CHANCE = 0.03; // a village (4+ adults, decided once) has a born heckler
export const HECK_TRUST = -0.75; // a villager turns heckler only at this trust or lower...
export const HECK_THREATS = 2; // ...after this many threats from you...
export const HECK_LIES = 1; // ...this many lies caught...
export const HECK_FAILS = 2; // ...and this many of your fixes failing on them (or the village in crisis)
export const HECK_CRISIS = 0.3; // share of adults ill that counts as a crisis
export const HECK_PERSUADE = 0.001; // 1 in 1,000, unless calmed with a serum
export const HECK_EVERY_SECS = 20; // how often a heckler works on a neighbour
export const HECK_RANGE = 10;
export const HECK_MYTH = 0.5; // chance to plant a myth in the neighbour (more if gullible)
export const HECK_TRUST_HIT = 0.03; // their trust in you, per visit
export const HECK_STRESS = 0.03; // fear-mongering, per visit
export const HECK_DRAG = 0.1; // persuading anyone in a village with a heckler is this much harder
export const SERUM_DAYS = 1; // a calming serum lets a heckler listen normally for this long
export const PLAYER_BLOOD_BASE = 0.2; // a sick villager lets you take blood (before trust)

// ---- Cave Critters and their meteor sites (v0.46)
export const CRITTER_TYPE = "vc:cave_critter";
export const METEOR_CELL = 512; // the world is split into cells this wide; each is checked once when a player first enters it
export const METEOR_CELL_CHANCE = 0.3; // a cell has a meteor site
export const METEOR_DIST = [110, 170]; // placed this far from the player who found the cell, behind them: it was always there
export const METEOR_EDITS_PER_TICK = 300; // block edits per game tick while a site is being laid down
export const METEOR_BUDGET_MS = 8; // ...and at most this many milliseconds of a tick (at least 12 edits), so slow devices keep running smoothly while it builds
export const CRATER_R = [16, 22]; // pit radius: a wide impact bowl
export const SCORCH_R = 12; // the land is scorched and the trees are gone this far beyond the rim
export const DEBRIS = 22; // boulders flung across the land around the crater
export const CRATER_DEPTH = [8, 12];
export const METEOR_WATER_CLEAR = 45; // no site within this many blocks of a lake, pond, river or ocean (owner: 30-60)
export const METEOR_BIOME_DENY = /ice_spikes|frozen_ocean|frozen_river|deep_frozen|ocean|river|legacy_frozen/; // ice over water, or water
// the land round a site takes its biome's blocks: [biome id test, thrown-up rim rock, scorched ground, outer bowl floor]
export const METEOR_BIOME_BLOCKS = [
  [/badlands|mesa/, ["minecraft:terracotta", "minecraft:red_sandstone", "minecraft:orange_terracotta", "minecraft:blackstone", "minecraft:brown_terracotta"], ["minecraft:red_sand", "minecraft:terracotta", "minecraft:red_sand", "minecraft:coarse_dirt"], ["minecraft:red_sandstone", "minecraft:terracotta"]],
  [/desert|beach/, ["minecraft:sandstone", "minecraft:sandstone", "minecraft:blackstone", "minecraft:smooth_sandstone", "minecraft:basalt"], ["minecraft:sand", "minecraft:sandstone", "minecraft:sand", "minecraft:coarse_dirt"], ["minecraft:sandstone", "minecraft:tinted_glass", "minecraft:sand"]],
  [/snow|frozen|ice|grove|jagged|frozen_peaks|cold/, ["minecraft:packed_ice", "minecraft:snow", "minecraft:cobblestone", "minecraft:blackstone", "minecraft:stone"], ["minecraft:snow", "minecraft:gravel", "minecraft:coarse_dirt", "minecraft:snow"], ["minecraft:packed_ice", "minecraft:gravel"]],
  [/jungle|swamp|mangrove/, ["minecraft:mud", "minecraft:packed_mud", "minecraft:rooted_dirt", "minecraft:blackstone", "minecraft:coarse_dirt"], ["minecraft:mud", "minecraft:podzol", "minecraft:coarse_dirt", "minecraft:rooted_dirt"], ["minecraft:packed_mud", "minecraft:mud"]],
  [/peaks|stony|windswept|mountain|meadow/, ["minecraft:stone", "minecraft:cobblestone", "minecraft:andesite", "minecraft:blackstone", "minecraft:tuff"], ["minecraft:gravel", "minecraft:stone", "minecraft:cobblestone", "minecraft:coarse_dirt"], ["minecraft:andesite", "minecraft:gravel"]],
  [/mushroom/, ["minecraft:dirt", "minecraft:mycelium", "minecraft:blackstone", "minecraft:coarse_dirt"], ["minecraft:mycelium", "minecraft:coarse_dirt", "minecraft:dirt"], null],
];
export const TUNNELS = [4, 6]; // tunnels from the pit wall
export const TUNNEL_LEN = [32, 40]; // kept short enough that the whole site fits a 4-chunk ticking area while it is built
export const CHAMBERS = [3, 5]; // tunnels that end in a chamber (the rest dead-end): at least one is a den (critters), at least one empty
export const CAVERN_R = [11, 14]; // some chambers are huge empty caverns
export const CHAMBER_R = [5, 7]; // chamber half-width; height is about 4 each way (critters are nearly 3 blocks tall)
export const SITE_NOMOB_R = 60; // no natural mob spawns this far from a built site's middle, crater down to the deepest cave (owner, Dec 14)
export const TUNNEL_DROP = 0.8; // blocks down per block along a tunnel
export const TUNNEL_GAP = 5; // tunnels keep at least this far apart sideways (centre to centre) ...
export const TUNNEL_VGAP = 7; // ... unless one passes this far above or below the other: they never cut into each other (owner, Dec 14)
export const CRITTERS_PER_CHAMBER = [2, 4];
export const CRITTER_WAKE_R = 10; // walking this close to a chamber's centre wakes the nest
export const CRITTER_CALM_SECS = 120; // hostile this long after the last intruder leaves
export const CRITTER_ROAM_CHANCE = 0.3; // per minute at night, per sleeping critter (a nest sends one out every few minutes)
export const CRITTER_ROAM_R = [20, 60]; // how far from the pit (or the den) they wander
export const CRITTER_SEE_LIGHT = 28; // a roaming critter notices any light this close (placed by anyone, whenever)
export const CRITTER_SEE_LIGHT_ROOFED = 12; // ...and one under a roof (a house, a cave) only this close
export const CRITTER_LIGHT_EVERY_SECS = 4; // how often a roaming critter looks around for one
export const CRITTER_LIGHT_SITE_R = 96; // lights placed this close to a site are ones its critters can find
export const LIGHT_BLOCKS = ["minecraft:torch", "minecraft:wall_torch", "minecraft:soul_torch", "minecraft:soul_wall_torch", "minecraft:lantern", "minecraft:soul_lantern", "minecraft:campfire", "minecraft:soul_campfire", "minecraft:glowstone", "minecraft:sea_lantern", "minecraft:shroomlight", "minecraft:jack_o_lantern", "minecraft:lit_pumpkin", "minecraft:redstone_lamp", "minecraft:lit_redstone_lamp", "minecraft:end_rod", "minecraft:froglight", "minecraft:ochre_froglight", "minecraft:verdant_froglight", "minecraft:pearlescent_froglight", "minecraft:copper_torch", "minecraft:copper_lantern"];

// ---- The Cave Critter's rage (v0.47): it wakes, crouches screaming, then hunts down whoever disturbed it
export const RAGE_WINDUP_SECS = 4; // crouched, screaming: your warning to run
export const RAGE_PUSH = 0.38; // chase speed (0.12 is a villager's walk)
export const RAGE_DAMAGE = 8; // (the real hit is `minecraft:attack` in cave_critter.json: keep them the same)
export const RAGE_GIVE_UP = 320; // the target got this far away (or died): it goes home
export const RAGE_HARD_SECS = 300; // hardened skin: this long in the sun
export const RAGE_AGONY_SECS = 3; // first touch of the sun: it stops and screams in agony
export const RAGE_SPRINT_SECS = 30; // a stalker's dash across open ground
export const RAGE_STALK_HEALTH = 0.5; // softened skin: at or above this share of health it stalks; below, it hides
export const RAGE_BREAK_NIGHT_SECS = [30, 60]; // at night it starts breaking blocks after this; by day at once
export const RAGE_STUCK_SECS = 3; // it hasn't moved for this long and the target is out of reach: it smashes what's in the way
export const RAGE_NATIVE_R = 34; // closer than this, the game's own pathfinding runs it down (jumps, climbs, goes round); further, the script walks it
export const RAGE_PREY_TAG = "vc_prey"; // whoever a critter hunts carries this, and the critter's targeting looks for it
export const SMASH_SWING_TICKS = 8; // one punch (vc:punch pulses on each)
export const SMASH_DEPTH = 3; // blocks deep it breaches: a narrow doorway (1 wide, 3 high) punched 3 deep (owner: "a smaller radius but a little deeper")
export const SMASH_SHAKE = 0.15; // camera shake for players nearby with every slam
export const RAGE_SWIPE_KNOCK = 2.6; // someone else hitting it is swatted away
export const RAGE_STIR = 0.3; // others in the chamber also wake for the same intruder
// the chase and the smash (Dec 7): tuned against the player's speeds
export const CHASE_BPS = 6.35; // blocks per second: a sprinting player does about 5.6, a sprint-JUMPER about 7. Only constant sprint-jumping stays ahead.
export const SMASH_MAX_SECS = 10; // one smash always ends after this
export const SMASH_COOLDOWN_SECS = 6; // and it can't start another straight away
export const SMASH_BREAKS_PER_SEC = 24; // block breaks per second, all critters together (the server's budget)
export const LIGHT_SCAN_EVERY = 20; // ticks between light scans, all critters together (one scan per second at most)
export const LIGHT_FAR_R = 140; // a light near a player this close to a nest draws a roaming critter to it
export const HUNT_BPS = 5; // blocks per second when it goes for a light
// destruction mode: a long night chase makes it lose its temper and wreck whatever has been built
export const DESTROY_AFTER_SECS = 100; // chasing this long at night: it screams and goes into destruction mode
export const DESTROY_MAX_SECS = 240; // and it never lasts longer than this
export const DESTROY_BORED = 0.1; // chance per 10 s that it loses interest: it kills what is near and goes home
export const DESTROY_TRAVEL_R = 320; // with no villagers in sight it walks to the nearest known village this close (never wrecks the player's own builds)
export const LEDGE_HEIGHTS = [2, 3]; // ledges it climbs (owner, Dec 15): 2-3 blocks high, no higher
export const LEDGE_TICKS = 22; // how long the haul up takes
export const DESTROY_FIND_R = 48; // how far it looks for a village or a built structure
export const DESTROY_SWEEP = 6; // when it reaches a structure it flattens everything built within this many blocks
export const DESTROY_VILLAGE_R = [24, 72]; // a village it wrecks: villagers this close to the first one count, and the area is at least/most this wide (radius)
export const DESTROY_VILLAGE_MARGIN = 14; // beyond the outermost villager: the houses at the edge
export const DESTROY_VILLAGE_SECS = 1200; // wrecking a village never loses interest; it stops when every built block is gone, at sunrise, or after this long
export const GRAB_R = 2.2; // a villager this close in the chamber is seized
// how long it takes to break a block, in seconds of punching (by name pattern, first match wins; null = it can't), the
// way a player mines (owner, Dec 14: "like the Cave Dwellers breaks blocks like an actual player"): glass shatters at a
// touch, wood takes a moment, stone longer, deepslate and metal much longer. Each block's time varies by +-15%.
export const BREAK_SECS = [
  [/bedrock|barrier|obsidian|reinforced|command|structure|end_portal|ancient_debris|netherite_block|respawn_anchor/, null],
  [/iron_block|iron_door|iron_trapdoor|iron_bars|anvil/, 7],
  [/gold_block|diamond_block|emerald_block|copper_block|lapis_block|redstone_block|_copper$/, 8],
  [/deepslate|blackstone|end_stone|basalt|tuff/, 3.6],
  [/stone|cobble|brick|terracotta|concrete|sandstone|andesite|diorite|granite|prismarine|quartz/, 2.6],
  [/glass|leaves|torch|lantern|flower|short_grass|tall_grass|fern|snow_layer|carpet|pane/, 0.25],
  [/wool|hay|bed$|banner|sponge/, 0.7],
  [/dirt|sand|gravel|clay|mud|farmland|path|grass_block|snow/, 0.6],
  [/planks|log|wood|door|trapdoor|fence|gate|stairs|slab|bookshelf|chest|barrel|crafting|ladder|sign|composter|lectern|loom/, 1.4],
  [/./, 2],
];
export const PUNCH_REACH = 4.2; // it punches blocks this far from its chest; further ones it walks up to
export const WRECK_SPEED = 2.5; // in a temper it punches this much harder (a whole village has to come down in one night)
export const PUNCH_SPLASH = 0.35; // each punch also cracks the blocks touching the one it hits, by this share

// ---- Critters (v0.47): small four-legged cave crawlers, the true source of the cave critter disease
export const SMALL_TYPE = "vc:critter";
export const CRITTERS_AT_SITE = [7, 10]; // the first brood, spread through every tunnel and crowded towards the den (owner, Dec 14); later ones hatch from the meteor
export const CRITTER_CAP = 14; // per site
export const CRITTER_SUN_SECS = 45; // a full sun meter lasts this long in daylight...
export const CRITTER_SHADE_SECS = 30; // ...and refills in the dark in this long
export const CRITTER_RETREAT_AT = 0.3; // below this they rush back inside; at nothing they burn
export const CRITTER_PACK = 3; // this many together (within 10 blocks) find the nerve to attack
export const CRITTER_BITE = 0.35; // a bitten villager catches cave critter disease (before their own resistance)
export const CRITTER_ORE_EVERY_SECS = 90; // how often one goes looking for ore
export const CRITTER_ORE_R = 12;
export const CRITTER_ORE_PER_HATCH = 3; // ore eaten at a site per new critter
export const CRITTER_SPENT_COAL = "vc:spent_coal"; // what a coal ore becomes once eaten (placeholder: to be defined)

// ---- The hush (v0.48): a sound in the cave silences the nest; every head twists round to stare at you
export const HUSH_HEAR_R = 34; // blocks from a chamber centre (and roofed over) that count as "in the cave"
// Dec 18 (owner: "copy and paste the way the warden hears into the Cave Critters"): the numbers are Mojang's warden.json (bedrock-samples
// 1.27.0.22): default_annoyingness 35 per vibration, 10 for a projectile, angry_threshold 80, max_anger 150,
// anger_decrement_interval 1 s; listening sound from anger 40. The warden's sniff was removed (owner, Dec 18: "remove the whole sniffing thing").
export const HUSH_ANNOY = 35; // anger added by each sound a player makes in earshot
export const HUSH_ANNOY_PROJECTILE = 10; // an arrow or snowball landing
export const HUSH_ANGRY_AT = 80; // at this much anger the nest wakes and hunts (two sounds stare, the third chases)
export const HUSH_ANGER_MAX = 150;
export const HUSH_ANGER_DECAY = 1; // anger lost per second
export const HUSH_LISTEN_ANGRY = 40; // from here a heard sound is answered with a growl
export const HUSH_TRIES = 3; // more sounds after the first stare; the last of these starts the chase
export const HUSH_GAP_SECS = 3; // sounds closer together than this count once
export const HUSH_FORGET_SECS = 60; // silent this long (or gone) and they go back to whimpering; the count resets
export const HUSH_STARE_R = 60; // critters this close to the sound turn to stare
export const HUSH_MUSIC_EVERY_SECS = 8; // music and sounds are stopped again this often while they stare
export const HUSH_STEP_CHANCE = 0.55; // per second of walking on rock (sprinting always makes noise; sneaking never does)
export const HUSH_TWIST_MAX = 225; // degrees the head can twist past the body
// The calm weeping is gone (owner, Dec 18: "get rid of the old whimpering/crying effects for when the Cave Critter is calm"). In its place a calm Cave
// Critter now and then calls "Help me!" like a lure, rarely, when a player is near ("so when the player is nearby one of them says it to get their attention").
export const LURE_CHANCE = 0.01; // per second, per calm Cave Critter with a player within LURE_R (about once every 100 s each)
export const LURE_R = 32; // a player this close can be lured
export const LURE_GAP_SECS = 75; // after one calls, no critter calls to that player again for this long
export const ROCK_BLOCKS = ["minecraft:stone", "minecraft:cobblestone", "minecraft:mossy_cobblestone", "minecraft:gravel", "minecraft:tuff", "minecraft:deepslate", "minecraft:cobbled_deepslate", "minecraft:andesite", "minecraft:diorite", "minecraft:granite", "minecraft:calcite", "minecraft:blackstone", "minecraft:basalt", "minecraft:smooth_basalt", "minecraft:bone_block", "minecraft:dripstone_block", "minecraft:pointed_dripstone", "minecraft:magma", "minecraft:obsidian", "minecraft:coal_ore", "minecraft:deepslate_coal_ore", "minecraft:iron_ore", "minecraft:deepslate_iron_ore", "vc:spent_coal"];

// ---- Rocks (v0.48): loose pebbles. Stepping on them is always a sound, even sneaking (see gen_rocks.py for the types)
export const ROCKS_TYPES = ["stone", "cobblestone", "andesite", "diorite", "granite", "deepslate", "tuff", "calcite", "blackstone", "basalt"];
export const ROCKS_CHAMBER = 0.22; // share of a chamber's floor strewn with pebbles
export const ROCKS_TUNNEL = 0.05; // per step of a tunnel
export const ROCKS_PIT = 0.06; // per block of the scorched pit floor
export const ROCKS_SNEAK_VIBRATION = true; // sneaking over pebbles still sets off sculk and wardens (a dropped "pebble" lands)

// ---- Vaccines (v0.48): a bottle of water, an egg, a blood sample and daily sugar grow a culture; boiling neutralises it
export const VAX_WATER_BOTTLES = 3; // water bottles to fill the incubator (a bucket does it in one)
export const VAX_GROW_DAYS = 3; // days of sugar-fed growth the culture needs
export const VAX_FEED_WINDOW = 0.25; // sugar can be added again once less than this share of a day of food is left
export const VAX_BOIL_SECS = 45; // a lit campfire under the finished culture this long boils it
export const VAX_EGG_DOSES = { "minecraft:egg": 1, "minecraft:brown_egg": 1, "minecraft:blue_egg": 1, "vc:large_egg": 5, "vc:critter_egg": 15 }; // syringes an egg yields
export const VAX_EGG_KIND = { "minecraft:egg": 0, "minecraft:brown_egg": 0, "minecraft:blue_egg": 0, "vc:large_egg": 1, "vc:critter_egg": 2 }; // the egg model shown
export const VAX_VIAL_MAX = 5; // doses a vial holds
export const VAX_SHELF = { syringe: 2, glass: 6, iron: 20, copper: 15 }; // days before the vaccine goes off; copper oxidises the seal (25% less than iron)
export const VAX_MAX_ADJUVANTS = 3;
export const VAX_EXEMPT = ["cave"]; // nothing grows from these: the cave disease can't be vaccinated against (yet)
export const VAX_BASE = { pot: 0.5, days: 3, broad: 0, onset: 0.5, reaction: 0.35 }; // a plain vaccine: protection, days it lasts, share carried over to related strains, days to kick in, sore-arm chance
export const GORGE_SEEDS = 12; // seeds force-fed (sneak + seeds on a chicken) in one day...
export const GORGE_DAYS = 3; // ...for this many days running, and its next egg is a large egg
export const GORGE_ITEMS = ["minecraft:wheat_seeds", "minecraft:beetroot_seeds", "minecraft:melon_seeds", "minecraft:pumpkin_seeds"];
export const CRITTER_EGG_SECS = 240; // a Critter in its chamber lays an egg about this often
export const CRITTER_JOIN_R = 24; // Critters this close to a raging Cave Critter join its attack (day or night)
export const CRITTER_LAY_ANIM_SECS = 3; // how long a Critter squats over a freshly laid egg (its laying animation)
export const CRITTER_EGG_CAP = 6; // eggs a site's nest holds at once (taking one frees room)
export const VAX_COLD_RATES = { "minecraft:ice": 0.4, "minecraft:packed_ice": 0.25, "minecraft:blue_ice": 0.12 }; // how fast vaccines age in a chest with this ice on top, below and behind (1 = normal)
export const VAX_COLD_CHESTS = ["minecraft:chest", "minecraft:trapped_chest"];
export const VAX_SCAN_SECS = 10; // how often vaccines in packs and opened chests are aged
export const VAX_COLD_CAP_DAYS = 1; // a chest nobody looked at for longer than this counts for no more
export const VAX_WEAK_BELOW = 0.5; // below this freshness the shot starts to weaken (down to 30% at the end)
// distilling: a Live Culture (or a blood sample) + a bottle of water + string at a lab bench empties the syringe into the bottle.
// The water's kind changes the potion: pot adds to the thrown potency. Drinking the bottle makes the player ill; brewing it with gunpowder at a brewing stand makes a throwable flask.
export const DISTIL_BASES = {
  water: { name: "Water", pot: 0 },
  mundane: { name: "Mundane", pot: 0.1 },
  thick: { name: "Thick", pot: 0.2 },
};
export const FLASK_BASE = 0.3; // thrown potency before heat and water kind
export const FLASK_HEAT = 0.4; // + this x the syringe's temperature (0 = cold, 1 = fully overheated)
export const FLASK_MAX = 0.95;
export const FLASK_RADIUS = 4; // blocks; chance falls off toward the edge
export const FLASK_BREW_SECS = 20; // time at a brewing stand
export const DRINK_SICK_SECS = 90; // how long a drinker feels ill (longer when the bottle was hot)
// symptoms by circle for a player who drank a culture (placeholder until the player circle exists): [effect, amplifier]
export const DRINK_SICK = {
  air: [["weakness", 0], ["slowness", 0]],
  water: [["nausea", 0], ["hunger", 1]],
  food: [["hunger", 1], ["nausea", 0]],
  mobs: [["weakness", 1], ["nausea", 0]],
  transformative: [["mining_fatigue", 0], ["slowness", 0]],
};
// each ore / crystal does a different thing. pot: + protection; dur: x lasts; broad: + protection from related strains; onset: kicks in after this many days;
// gentle: no sore arm; trust: + goodwill from the villager; doses: + doses in the vial
export const ADJUVANTS = [
  { id: "minecraft:iron_ingot", name: "Iron Ingot", note: "stronger shot", pot: 0.12 },
  { id: "minecraft:diamond", name: "Diamond", note: "much stronger shot", pot: 0.25 },
  { id: "minecraft:gold_ingot", name: "Gold Ingot", note: "lasts 1.6x longer", dur: 1.6 },
  { id: "minecraft:quartz", name: "Quartz", note: "slightly stronger, lasts longer", pot: 0.06, dur: 1.25 },
  { id: "minecraft:copper_ingot", name: "Copper Ingot", note: "partly guards against related diseases", broad: 0.4 },
  { id: "minecraft:amethyst_shard", name: "Amethyst Shard", note: "strongly guards against related diseases", broad: 0.7 },
  { id: "minecraft:redstone", name: "Redstone", note: "works within an hour", onset: 0.04 },
  { id: "minecraft:lapis_lazuli", name: "Lapis Lazuli", note: "gentle: no sore arm", gentle: true },
  { id: "minecraft:emerald", name: "Emerald", note: "villagers trust you more for it", trust: 0.08 },
  { id: "minecraft:coal", name: "Coal", note: "+2 doses, but diluted", doses: 2, pot: -0.05 },
];
export const CRITTER_SUN_DAMAGE = 2; // per second a calm Cave Critter stands in daylight (it burns and heads for shade)

// <test-syringes> written by tools/gen_test_syringes.py
export const TEST_SYRINGES = {
  "vc:dx_01_foodpoison": "foodpoison",
  "vc:dx_02_staph": "staph",
  "vc:dx_03_tapeworm": "tapeworm",
  "vc:dx_04_lepto": "lepto",
  "vc:dx_05_giardia": "giardia",
  "vc:dx_06_hepa": "hepa",
  "vc:dx_07_cattlepox": "cattlepox",
  "vc:dx_08_ringworm": "ringworm",
  "vc:dx_09_catscratch": "catscratch",
  "vc:dx_10_crypto": "crypto",
  "vc:dx_11_listeria": "listeria",
  "vc:dx_12_ergotism": "ergotism",
  "vc:dx_13_psittacosis": "psittacosis",
  "vc:dx_14_toxoplasmosis": "toxoplasmosis",
  "vc:dx_15_duskfluke": "duskfluke",
  "vc:dx_16_sleepwillow": "sleepwillow",
  "vc:dx_17_wanderfever": "wanderfever",
  "vc:dx_18_ironlung": "ironlung",
  "vc:dx_19_rhino": "rhino",
  "vc:dx_20_influenza": "influenza",
  "vc:dx_21_coronavirus": "coronavirus",
  "vc:dx_22_adenovirus": "adenovirus",
  "vc:dx_23_rsv": "rsv",
  "vc:dx_24_pertussis": "pertussis",
  "vc:dx_25_brucellosis": "brucellosis",
  "vc:dx_26_cholera": "cholera",
  "vc:dx_27_wasting": "wasting",
  "vc:dx_28_sars": "sars",
  "vc:dx_29_cave": "cave",
  "vc:dx_30_measles": "measles",
  "vc:dx_31_tuberculosis": "tuberculosis",
  "vc:dx_32_typhoid": "typhoid",
  "vc:dx_33_botulism": "botulism",
  "vc:dx_34_rabies": "rabies",
};
// </test-syringes>

// ---- v0.49: hygiene tools (copper plates, cloths, antiseptic, limewash, bed sheets, the boiling pot). Logic lives in hygiene.js.
export const PLATE_FACTOR = 0.04; // germs that still settle on a copper-plated face (4%)
export const PLATE_CAP = 800; // plated blocks remembered
export const LIME_FACTOR = 0.25; // germs that still settle on a fresh limewashed face
export const LIME_USES = 25; // faces one bucket of limewash does
export const LIME_LIFE_DAYS = 6; // days the limewash protects before it needs doing again
export const LIME_SMELL_DAYS = 3; // days before it starts to smell (nausea within SMELL_RADIUS)
export const LIME_GONE_DAYS = 12; // days before an unwashed coat crumbles away (smell with it)
export const LIME_CAP = 600; // limewashed faces remembered
export const SMELL_RADIUS = 4; // blocks
export const SMELL_EVERY_TICKS = 100;
export const SMELL_NAUSEA_TICKS = 160;
export const SPRAY_SOAKS = 6; // cloths one antiseptic bottle soaks
export const SOAKED_WIPES = 8; // surfaces (or pairs of hands) one soaked cloth wipes before it is dirty
export const CLOTHS_PER_WOOL = 9;
export const CLOTH_DIRT_CHANCE = 0.34; // washing limewash off: chance the clean cloth comes away dirty
export const BED_MAX = 300; // bare beds remembered
export const SHEET_COLORS = ["white", "orange", "magenta", "light_blue", "yellow", "lime", "pink", "gray", "light_gray", "cyan", "purple", "blue", "brown", "green", "red", "black"];
// where copper plates and limewash can't go (also the dropped coat/plate blocks themselves): soil, sand, plants, liquids, snow, ice, fittings
export const PLATE_DENY = ["dirt", "coarse_dirt", "rooted_dirt", "grass_block", "grass_path", "dirt_path", "short_grass", "tall_grass", "fern", "large_fern", "sand", "red_sand", "suspicious_sand", "gravel", "suspicious_gravel", "mud", "clay", "farmland", "podzol", "mycelium", "moss_block", "snow", "snow_layer", "powder_snow", "ice", "packed_ice", "blue_ice", "frosted_ice", "water", "flowing_water", "lava", "flowing_lava", "fire", "soul_fire", "soul_sand", "soul_soil", "vine", "glow_lichen", "sculk_vein", "kelp", "seagrass", "sugar_cane", "cactus", "bamboo", "wheat", "carrots", "potatoes", "beetroot", "melon_stem", "pumpkin_stem", "sweet_berry_bush", "web", "torch", "soul_torch", "ladder", "scaffolding", "lily_pad", "dandelion", "poppy", "cornflower", "allium", "azure_bluet", "oxeye_daisy", "lily_of_the_valley", "wither_rose", "sunflower", "lilac", "rose_bush", "peony", "air", "structure_void", "barrier"];
export const PLATE_DENY_ENDS = ["_leaves", "_sapling", "_carpet", "_flower", "_tulip", "_torch", "_sign", "_banner", "_button", "_pressure_plate", "_coral", "_coral_fan", "_roots", "_fungus", "_vines", "_bed", "_rail", "rail", "_mushroom", "_grass", "_plant", "_bush", "_candle", "candle", "_lantern", "lantern", "_head", "_skull", "_pane", "_wall_sign", "_hanging_sign", "_propagule"];
export const PLATE_DENY_HAS = ["dripleaf", "fire", "water", "lava", "snow", "crop", "_stem"];
export const PLATED_BLOCKS = ["oak_planks", "stone", "cobblestone"]; // vc:plated_<name>, made from 4 plates around the plain block
// quarantine flag (yellow, as on a quarantined ship): a placed block
export const FLAG_DAYS = 7; // how long a raised flag counts
export const FLAG_HOME_R = 8; // blocks: sick villagers this close to the flag stay in
export const FLAG_AVOID_MIN = 4; // blocks: healthy villagers between this and FLAG_AVOID_MAX turn back
export const FLAG_AVOID_MAX = 9;
export const FLAG_EVERY_TICKS = 100;
export const FLAG_CAP = 40;

export const LIGHT_REWAKE_SECS = 90; // a light that stirred a nest is ignored for this long, so one torch cannot loop the chase

// ---- Critter Hollow (owner's idea, Dec 16): a rare, huge web-filled cavity with a pheromone pouch; planned in hollow.js
export const HOLLOW_R = [55, 75]; // radius of the cavity (x and z picked separately): owner, "big like the axolotl caves... a massive dug out cavity"
export const HOLLOW_H = [44, 56]; // height, floor to the top of the dome
export const HOLLOW_NESTS = [40, 56]; // egg nests on the floor
export const HOLLOW_BROOD = 140; // brood spots planned (Critters hatch at these, crowded towards the middle and the nests)
export const HOLLOW_CELL_CHANCE = 0.12; // chance a new 512-block cell has a hollow under it (rare, like the meteor)
export const HOLLOW_UNDER_METEOR = 0.3; // chance a meteor site has a shaft that keeps going down to one
export const HOLLOW_CRITTERS = [30, 40]; // Critters hatched at a hollow ("tons of Critters")
export const HOLLOW_CRITTER_CAP = 52;
export const HOLLOW_CAVE_CRITTERS = [3, 4]; // (no longer used for a Hollow: its Cave Critters are the huddles and the encased below)
export const HOLLOW_HUDDLES = [2, 3]; // groups of Cave Critters huddled crying in a corner of a Hollow (owner, Dec 21)
export const HOLLOW_HUDDLE_SIZE = [2, 3]; // Cave Critters in each huddle
export const HOLLOW_ENCASED = [2, 4]; // Cave Critters frozen in web mass ("frozen alive"), silent until woken, then they break out
export const HUDDLE_WEEP_SECS = [8, 20]; // a huddle weeps this often (vc.cave_critter.weep, [Mob], quiet, heard within 16 blocks)
export const ENCASED_BREAK_TICKS = 26; // the break_out gesture before the rage starts ([Mob]: 1.3 s)
export const HOLLOW_PULL_R = 90; // the pouch draws Critters and roaming Cave Critters from this far
// The Hollow's rock frame (owner, Dec 18: "arch's and pillars of rock holding the Hollow together like they carved it out", "a few like random cliffs in
// the rock arches. So instead of it going all the way to the top they kinda stop abruptly"): how many of each, [min, max]
export const HOLLOW_PILLARS = [3, 5]; // floor to roof, wider at both ends
export const HOLLOW_BRACES = [5, 8]; // slanted struts from the floor to the roof, crossing each other (the X shapes in the sketch)
export const HOLLOW_ARCHES = [3, 5]; // floor to floor, high in the middle
export const HOLLOW_CLIFFS = [3, 4]; // struts that curl up from the floor and stop short of the roof; the first holds the exposed pouch
export const HOLLOW_POUCHES = [5, 8]; // pheromone pouches set inside the rock frame, hidden (plus the one exposed on a cliff)
export const HOLLOW_SPIRALS = [12, 18]; // small spirals of Hollowed ore wound round the arches
export const HOLLOW_FLOOR_VEINS = [26, 38]; // Hollowed ore veins in the floor, like ordinary ore veins
// Biofilm (owner, Dec 18): faint blue-violet glow, "practically all over the place especially on the arches and a decent bit on the floor"
export const BIOFILM_ON_FRAME = 0.55; // about this share of the rock frame's faces, in broad patches grown out from the network
export const BIOFILM_NERVES = [34, 46]; // strands routed over the rock from the floor and walls to a pouch or into the network (the way a signal runs)
export const BIOFILM_VEINS = [150, 210]; // thin lines branching off the network over walls, roof and floor (8-35 cells each)
export const BIOFILM_MAX = 16000; // cells: a cap on the frame coating
export const BIOFILM_HANG_CHANCE = 0.22; // a roof or underside cell becomes strands hanging 1-5 down (vc:biofilm_hang)
export const HOLLOW_WATER_CLEAR = 8; // no silk ground or dry spot within this of water (owner: "the dry spots can't and neither can the greyer blocks")
// Biofilm as nerves (owner, Dec 18): a woken Cave Critter makes the Biofilm round it pulse a little brighter, and sends a pulse of light along it to the
// nearest pouch. Pheromone builds up in the Hollow with every signal and fades over about 5 minutes; too much and the whole hive wakes
// ("All of the Cave Critters have woken up and they know exactly where you are"). Any provoked signal may instead be yellow, and a yellow one always wakes it.
export const BIOFILM_GLOW_R = 10; // Biofilm round a woken Cave Critter that pulses
export const BIOFILM_GLOW_SECS = 40; // how long it keeps pulsing
export const BIOFILM_GLOW_MAX = 90; // most Biofilm blocks lit at once round one critter (each one is a block change)
export const SIGNAL_STEP_TICKS = 2; // a pulse moves one block this often
export const SIGNAL_MAX_STEPS = 300;
export const SIGNAL_YELLOW_CHANCE = 0.06; // chance a signal from a woken or killed Cave Critter is yellow (owner: "there's always a chance a signal causes the hive to wake up")
export const HIVE_PH_WAKE = 1; // pheromone a Cave Critter's waking signal adds when it reaches a pouch
export const HIVE_PH_KILL = 1.5; // and its dying signal
export const HIVE_PH_DECAY = 2.5 / 300; // lost a second: one wake and kill fade in 5 minutes (owner: "wait 5 minutes in between so the pheromones go away")
export const HIVE_PH_AT = 3.5; // the hive wakes at this much (a second wake and kill within a few minutes)
export const BIOFILM_IDLE_CHANCE = 0.05; // a second, per Hollow with a player inside: a random pulse ("every now and then you'll see a random pulse")
export const HOLLOW_AMBIENCE_TICKS = 700; // the eerie loop over the Hollow's ground (vc.hollow.ambience, 30 s) starts again this often
// Dec 23 (owner): "make it look like the ambient from the basalt in the nether since there's a lot of hot ash and dust kicked up ... and
// surrounding the impact site make it less but there's still dust kicked up". Two zones: the crater (thick) and the ground round it (light).
export const HOT_SMOKE_PAD = 4; // the thick haze (fog vc:meteor_smoke) reaches this far past the crater's edge
export const HOT_HAZE_PAD = 40; // the light haze (vc:meteor_haze) reaches this far past it
export const HOT_ASH = [3, 1]; // ash bursts round a player twice a second: [crater, around it]
export const HOT_DUST = [6, 2]; // dust puffs kicked off the ground a second: [crater, around it]
export const HOT_STEAM = 4; // steam puffs tried a second round a player near a hot meteorite
// Dec 21 (owner): "for the hot meteor it should start fires but also snow or water can't be placed inside of it ... water can't be placed inside
// of the hot meteor so reuse the same thing from the nether but if you're 3 blocks away from the rim then yes water can be placed ... snow no.
// And it should clear out any trees near it". Distances are past the crater's edge (its rim is 5 wide).
export const HOT_WATER_PAD = 8; // no water within the crater and 5 + 3 blocks past its edge (3 past the rim), like the Nether
export const HOT_SNOW_PAD = 20; // no snow, powder snow or ice this far past the crater's edge
export const HOT_TREE_PAD = 26; // every tree (logs, leaves, vines) within this far past the crater's edge is gone
export const HOT_FIRE_CHANCE = 0.05; // fires lit on the scorched ground near the rim
export const HOT_FIRE_PAD = 9; // ...out to this far past the crater's edge
export const HOT_ETERNAL = [5, 9]; // fires in the crater that never go out (on netherrack set into the crust)
export const WEB_SLOW = 4; // slowness amplifier while standing in Critter web (about a cobweb)
export const MASS_BOUNCE = 0.55; // how much of a fall comes back off a web mass (a slime block is 1)
export const MASS_STICK_TICKS = 14; // how long it holds you after you touch it
export const CRITTER_BOW_BOOST = 0.5; // the Critter Bow's arrows get this much more speed (so damage): owner picked +50%
export const SILK_STEP_SOUND = "mob.slime.small"; // the soft squish of silk underfoot; [Mob] may replace it with a custom sound
export const SILK_MOTES = 5; // faint motes tried per player every half second above a hollow


// ---- What a meteorite holds (owner, Dec 18: "inside the Meteor's I'd like there to be stuff inside so either it's full of iron or meteoric iron which grants more iron per block ... a mixed meteor which has a bit of gold and iron ... an infested meteorite filled with Critters and silk ... still hot")
export const METEOR_TYPE_ODDS = [0.28, 0.52, 0.68, 0.84]; // cumulative: iron 28%, meteoric iron 24%, mixed 16%, infested 16%, hot 16%
export const INFESTED_CRITTERS = [9, 13]; // the brood hatched inside an infested meteorite (on top of the usual first brood)
export const HOT_BURN_EVERY = 20; // ticks: standing on a hot meteorite crust hurts this often

// ---- Hollowing ore (owner, Dec 18: "when a Critter goes on top of an ore block it'll ... do a little animation ... and then the block gets replaced with the Hollowed out version.
// this is also how the cave critters produce their eggs. If there's no nest to be found then they just hold it in till a nest is placed down.") Quartz and ancient debris are left alone.
export const ORE_TWIN = (() => {
  const m = { "minecraft:nether_gold_ore": "vc:depleted_nether_gold" };
  for (const o of ["coal", "iron", "copper", "gold", "redstone", "lapis", "emerald", "diamond"]) {
    m["minecraft:" + o + "_ore"] = "vc:depleted_" + o;
    m["minecraft:deepslate_" + o + "_ore"] = "vc:depleted_deepslate_" + o;
  }
  return m;
})();
export const CRITTER_HOLLOW_SECS = 4; // how long a Critter works at an ore (the `hollow` animation, vc:act 5)
export const CRITTER_NEST_REACH = 8; // a Critter holding an egg lays it into an empty nest this close
export const CRITTER_FLOOR_EGGS = false; // the old timed egg on a chamber floor: off, eggs now come from hollowing ore and go into nests
