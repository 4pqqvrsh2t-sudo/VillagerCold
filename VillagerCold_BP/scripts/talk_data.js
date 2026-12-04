// Villager Cold: conversation data (v0.38). Names, region voices, personalities, myths, lies and how villagers describe illness.
// Pure data: main.js does the talking. Names are invented (no real-world peoples), and the regions differ by speech habits only.

// region from the villager's biome type (vanilla villager_v2 mark_variant: 0 plains, 1 desert, 2 jungle, 3 savanna, 4 snow, 5 swamp, 6 taiga)
export const REGION_BY_MARK = ["plains", "desert", "jungle", "savanna", "snow", "swamp", "taiga"];

export const REGIONS = {
  plains: {
    label: "the plains", home: "I grew up among the wheat fields",
    names: ["Wendel", "Mara", "Bram", "Hollis", "Petra", "Alden", "Fern", "Corwin", "Ida", "Jory", "Nell", "Osric", "Rowan", "Tilda", "Hugo", "Elsie", "Barnaby", "Gwen", "Silas", "Maud", "Percy", "Hazel", "Dunstan", "Lottie", "Ambrose", "Clover", "Fenwick", "Bess", "Tobin", "Mabel"],
    open: ["Hello there.", "Oh, hello.", "Good day to you.", "Morning! Or is it?"],
    bye: ["Take care now.", "Good day.", "Mind how you go."],
    pre: ["Well, ", "Honestly, ", "Hm, "], tail: [], swaps: [],
  },
  desert: {
    label: "the desert", home: "I was born where the sand meets the sky",
    names: ["Sarrow", "Dunessa", "Kaith", "Oryn", "Tamsa", "Zahl", "Ressa", "Oddun", "Vashi", "Kelim", "Sorra", "Ambrel", "Ozzan", "Tullo", "Nerra", "Haskel", "Liro", "Saffi", "Korru", "Imbra", "Sefren", "Dallow", "Quessa", "Urrin", "Pell", "Azzo", "Merrow", "Isel", "Tavvi", "Rhune"],
    open: ["Peace on your road.", "Shade and water to you.", "Welcome, traveller. Rest your feet."],
    bye: ["May your well never run dry.", "Walk in the shade.", "Go gently."],
    pre: ["By the sun, ", "Truly, ", "Listen. "], tail: [" The dune that hurries, falls.", " Sand remembers what we forget.", " Patience is a cool well."],
    swaps: [["yes", "truly"], ["don't", "do not"], ["can't", "cannot"], ["i'm", "I am"], ["it's", "it is"], ["isn't", "is not"], ["won't", "will not"], ["i've", "I have"]],
  },
  savanna: {
    label: "the savanna", home: "I come from the wide grass, where the acacias grow",
    names: ["Ombra", "Tawn", "Lessa", "Bako", "Rukka", "Sunna", "Mabbo", "Ilo", "Weth", "Acca", "Torro", "Nima", "Huss", "Elba", "Gorrin", "Pali", "Yetta", "Dombo", "Sali", "Kerrow", "Abbe", "Moro", "Tisk", "Lumba", "Venn", "Orra", "Bessa", "Huli", "Zanno", "Fitta"],
    open: ["Ah, friend. Sit, sit.", "Welcome, welcome.", "Slowly, slowly. Hello."],
    bye: ["Go slowly, friend.", "Until the sun is low again.", "Walk well, friend."],
    pre: ["Ah, ", "Slowly now, ", "Mm. "], tail: [", friend.", ", my friend.", ", you see."], swaps: [["very", "very, very"]],
  },
  taiga: {
    label: "the taiga", home: "I grew up under the spruce, where the berries grow",
    names: ["Eskel", "Tove", "Hakkar", "Sigge", "Ylfa", "Runa", "Ingrel", "Arvo", "Brekka", "Dagny", "Halvar", "Kettil", "Solva", "Torbin", "Ulla", "Vigga", "Bjarke", "Frode", "Gunnel", "Hjalm", "Ivar", "Jorunn", "Leif", "Maja", "Njal", "Oddny", "Ragna", "Stig", "Thyra", "Yngve"],
    open: ["Aye?", "Hail, stranger.", "Well met."],
    bye: ["Mind the wolves.", "Off with ye, then.", "Safe trails."],
    pre: ["Aye, ", "Hm. ", ""], tail: [],
    swaps: [["you", "ye"], ["your", "yer"], ["yes", "aye"], ["isn't", "ain't"], ["myself", "meself"], ["little", "wee"]],
  },
  snow: {
    label: "the snowy lands", home: "I was born in the snow, where the wind never stops",
    names: ["Kalla", "Brisk", "Ivo", "Snell", "Frija", "Olle", "Tundra", "Haldis", "Ekko", "Svell", "Rimma", "Yalle", "Glim", "Norrin", "Vesk", "Aska", "Hoar", "Isla", "Kjell", "Lumi", "Mirka", "Nisse", "Pirra", "Rask", "Sorrel", "Tjelda", "Ulv", "Vinna", "Wint", "Yrsa"],
    open: ["Brr. Hello.", "Come in out of the cold.", "Ah, a visitor. Close the door, eh?"],
    bye: ["Keep warm.", "Mind the ice.", "Bundle up, eh?"],
    pre: ["Brr. ", "Well, ", ""], tail: [", eh?", " Brr."], swaps: [["very", "awful"]],
  },
  swamp: {
    label: "the swamp", home: "I'm swamp born, raised on the reeds and the mud",
    names: ["Murk", "Bettie", "Clem", "Fenna", "Gulch", "Hattie", "Jeb", "Loulie", "Mossy", "Nettie", "Otis", "Pruie", "Reedly", "Sallow", "Tadd", "Wilma", "Bogart", "Cressa", "Dabney", "Ebbie", "Floyd", "Ginny", "Hoke", "Ivy", "Junie", "Lyle", "Merle", "Opal", "Rudd", "Tulie"],
    open: ["Well howdy.", "Evenin'. Or mornin'. Who can tell in this fog.", "Hey there, stranger."],
    bye: ["Y'all take care.", "Watch for the slime.", "Don't let the mud keep ye."],
    pre: ["I reckon ", "Well, ", "Now, "], tail: [], dropG: true,
    swaps: [["you all", "y'all"], ["very", "mighty"], ["going to", "gonna"], ["think", "reckon"]],
  },
  jungle: {
    label: "the jungle", home: "I grew up among the vines and the cocoa",
    names: ["Kiko", "Tala", "Bopo", "Riva", "Zuzu", "Lolo", "Pema", "Vinny", "Ama", "Coco", "Feli", "Gogo", "Haru", "Ixa", "Juma", "Kali", "Lumo", "Mimi", "Nuno", "Oki", "Pippa", "Quill", "Rumi", "Suki", "Tiko", "Uma", "Vela", "Wiki", "Yaya", "Zola"],
    open: ["Hah! A visitor!", "Welcome, welcome! Mind the vines.", "Ooh, hello hello!"],
    bye: ["Bye bye! Watch for ocelots!", "Come back soon!", "Off you go, quick as a parrot!"],
    pre: ["Hah! ", "Ooh, ", "Oh oh, "], tail: [" Like rain on big leaves!", " Busy as a parrot!", "!"], swaps: [["very", "so very"], ["big", "huge"]],
  },
};

// personality: how much they say (talk), how willing they are to talk about their own health (open), how easy they are to read (clear)
export const PERSONALITIES = {
  talkative: { label: "talkative", w: 18, talk: 1, open: 0.9, clear: 0.9 },
  secretive: { label: "secretive", w: 12, talk: 0.3, open: 0.3, clear: 0.7 },
  guarded: { label: "hard to read", w: 12, talk: 0.4, open: 0.6, clear: 0.35 },
  anxious: { label: "anxious", w: 14, talk: 0.7, open: 0.9, clear: 0.6 },
  cheerful: { label: "cheerful", w: 16, talk: 0.8, open: 0.8, clear: 0.7 },
  grumpy: { label: "grumpy", w: 14, talk: 0.3, open: 0.6, clear: 0.8 },
  blunt: { label: "blunt", w: 14, talk: 0.5, open: 1, clear: 1 },
};
export const PERSONALITY_BITS = {
  talkative: { pre: ["Oh, where do I start? ", "You know, "], tail: [" Did I tell you about my cousin's goat? Never mind.", " But enough about that!", " Anyway, anyway."] },
  secretive: { pre: ["Hm. ", "Well... "], tail: [" That's all I'll say.", " Anyway."] },
  guarded: { pre: ["Hm. ", ""], tail: [" That's all.", ""] },
  anxious: { pre: ["I-I ", "Oh no, ", "Um, "], tail: [" Is that bad? That sounds bad.", " I worry, you know.", " Should I be worried?"] },
  cheerful: { pre: ["Oh! ", "Ha! ", ""], tail: [" Could be worse!", " Lovely day though!", ""] },
  grumpy: { pre: ["Hmph. ", "What now? ", ""], tail: [" Now leave me be.", " Happy?", ""] },
  blunt: { pre: [""], tail: [""] },
};
// elders: slow and a little unreliable
export const ELDER_BITS = { pre: ["Eh? ", "Let me think... ", "Ah, yes. ", "Hm, where was I? Ah. ", "Eh? Speak up. "], tail: [" Or was that last year?", " My memory isn't what it was.", " ...", ""] };
// babies: nonsense or a few simple words
export const BABBLE = ["Ba!", "Goo?", "Hehe!", "Bah-bah.", "*giggles*", "Ball!", "Uppy!", "Mmm!", "Da!", "*blows a bubble*", "No nap!", "Pfffbt."];

// how villagers describe an illness in their own words (they don't know disease names): noun phrases, so "I have ..." and "Tom has had ..." both read well
export const SYMPTOMS = {
  rhino: "a runny nose and a lot of sneezing",
  influenza: "a fever, and aches in every bone",
  coronavirus: "a cough, and no sense of taste",
  adenovirus: "sore red eyes and the sniffles",
  rsv: "a wheezy cough that gets worse at night",
  sars: "a burning fever and trouble breathing",
  foodpoison: "an upset stomach",
  staph: "sudden bouts of throwing up",
  tapeworm: "a hunger that never stops, and weight loss",
  lepto: "a fever and aching legs",
  giardia: "belly cramps and a constant thirst",
  hepa: "a deep tiredness and yellowing skin",
  cattlepox: "sores on the hands",
  ringworm: "an itchy red ring on the skin",
  catscratch: "a swollen lump and a fever",
  cave: "a strange hunger, and the light hurts",
  pertussis: "coughing fits that end in a whoop",
  measles: "a fever and a spotty rash",
  tuberculosis: "a deep cough that won't leave, and night sweats",
  cholera: "endless runs and a terrible thirst",
  crypto: "stomach cramps and the runs",
  typhoid: "a fever that climbs higher every day",
  listeria: "a fever and a stiff neck",
  botulism: "drooping eyelids and trouble swallowing",
  ergotism: "burning fingers, and seeing things that aren't there",
  psittacosis: "a fever and a dry cough",
  brucellosis: "fevers that come and go, and sore joints",
  toxoplasmosis: "tiredness and a swollen neck",
  rabies: "a dread of water and a terrible temper",
  wasting: "shaking hands that won't stop",
  duskfluke: "a pull towards dark places",
  sleepwillow: "a sleepiness that won't lift",
  wanderfever: "a restless longing for the road",
  ironlung: "a heavy chest, like it's full of metal",
  norwalk: "throwing up and the runs",
  sydney: "throwing up and the runs",
  _fp: "an upset stomach from something bad they ate",
};

// what villagers call their food (pattern clues are about these words)
export const FOOD_WORDS = {
  "minecraft:bread": "bread", "minecraft:baked_potato": "potatoes", "minecraft:potato": "potatoes", "minecraft:cooked_beef": "beef", "minecraft:beef": "beef",
  "minecraft:cooked_porkchop": "pork", "minecraft:porkchop": "pork", "minecraft:cooked_mutton": "mutton", "minecraft:mutton": "mutton", "minecraft:cooked_chicken": "chicken",
  "minecraft:chicken": "chicken", "minecraft:rabbit": "rabbit", "minecraft:cooked_rabbit": "rabbit", "minecraft:cooked_salmon": "fish", "minecraft:salmon": "fish", "minecraft:cooked_cod": "fish",
  "minecraft:cod": "fish", "minecraft:pumpkin_pie": "pie", "minecraft:mushroom_stew": "mushroom stew", "minecraft:beetroot_soup": "beetroot", "minecraft:beetroot": "beetroot",
  "minecraft:apple": "apples", "minecraft:carrot": "carrots", "minecraft:cookie": "cookies", "minecraft:melon_slice": "melon", "vc:tainted_meat": "that strange meat",
};

// folk beliefs. Some change behaviour (effect); "cause" ones are what people blame an illness on; "folk" ones can be held from the start, the others are planted by a player's argument
export const MYTHS = {
  nightair: { say: "the night air carries sickness", folk: true , cause: true },
  washweak: { say: "washing too often lets sickness in through the skin", folk: true, effect: "wash-" , cause: true },
  workoff: { say: "you can work a fever off", folk: true, effect: "rest-" },
  breath: { say: "holding your breath keeps a sneeze from reaching you", folk: true, effect: "avoid-" },
  golem: { say: "standing near the iron golem keeps sickness away", folk: true },
  carrots: { say: "a raw carrot a day keeps every sickness away", folk: true },
  cats: { say: "cats bring bad luck and fevers", folk: true , cause: true },
  rainwash: { say: "rain washes sickness out of the air", folk: true },
  haunted: { say: "old wells and larders are haunted, and new ones are blessed", effect: "new+" , cause: true },
  cursed: { say: "this village is cursed", effect: "leave+" , cause: true },
  pillow: { say: "bed rest draws sickness out through the pillow", effect: "rest+" },
  luck: { say: "washing your hands washes away bad luck", effect: "wash+" },
};
// which myth a player can use to argue for each goal
export const GOAL_MYTH = { new: "haunted", move: "cursed", rest: "pillow", wash: "luck" };

// lies a player can tell for each goal; check = how a non-gullible villager may find out (sick: they get ill anyway, time: slowly, arrive: on arrival)
export const LIES = {
  cure: { goal: "new", say: "the new one cures sickness", check: "sick" },
  poison: { goal: "new", say: "the old one is poisoned", check: "time" },
  plenty: { goal: "move", say: "the other village has plenty of food and beds", check: "arrive" },
  die: { goal: "rest", say: "working while sick will kill you", check: "time" },
  rich: { goal: "wash", say: "people with clean hands live twice as long", check: "time" },
  trader: { goal: "drop", say: "that rumour was made up by a wandering trader", check: "time" },
};

// how much someone trusts you, in words
// [up to, "I/they ...", "she/he ..."]
export const TRUST_WORDS = [[-0.6, "can't stand you", "can't stand you"], [-0.25, "don't trust you", "doesn't trust you"], [0.1, "don't know you well yet", "doesn't know you well yet"], [0.4, "like you", "likes you"], [0.7, "trust you", "trusts you"], [2, "trust you completely", "trusts you completely"]];

// small talk: a story each region tells about home, and stories anyone might tell
export const TALES = {
  plains: ["The harvest festival is the best night of the year. Everyone dances, even old Wendel.", "When the wind runs through the wheat, it sounds like the sea. Or so I'm told."],
  desert: ["When I was small, a sandstorm buried our well. We dug for three days.", "At night the desert is cold enough to freeze your water skin. Nobody believes that."],
  savanna: ["Under the acacias we tell stories until the stars come out. Slowly, slowly.", "The horses there run free. I used to chase them, and never once caught one."],
  taiga: ["We pick sweet berries all autumn. Mind the thorns, they bite.", "The wolves sing at night. Ye learn to sleep through it."],
  snow: ["We cut blocks of ice for the cellar every winter. Kept the fish fresh for months.", "Once the snow came up past the doors. We dug tunnels from house to house."],
  swamp: ["Slimes come out under a full moon. We'd watch them bounce from the porch.", "The witch in the hut down the way? Sold my pa a potion once. He glowed for a week."],
  jungle: ["The parrots copy everything you say. I taught one to sneeze!", "Cocoa beans straight off the vine. Nothing tastes better."],
};
export const STORIES = [
  "A creeper once blew a hole in the bakery. We ate charcoal bread for a week.",
  "I saw a pillager patrol on the hill last spring. Hid in the hay bales until dark.",
  "A wandering trader tried to sell me a bucket of fish. I asked what the fish had done to deserve it.",
  "The iron golem picked me a poppy once. I still have it, pressed in a book.",
  "I fell in the well when I was little. Took them half a day to notice.",
  "A cat followed me home and never left. It sleeps on my bed. My bed.",
  "Two of the farmers argued over a carrot for a whole morning. A carrot!",
  "I tried to tame a fox once. It stole my boots.",
];

// said after something they'd rather not have said out loud (gossip, a dislike, admitting they're ill). Never twice in one talk.
export const CONF_TAILS = {
  secretive: [" Don't let that get around.", " That's between us, mind.", " You didn't hear it from me.", " Keep that to yourself, would you?", " I'd rather the others didn't know I said that.", " Not a word to anyone.", " I shouldn't have said that."],
  anxious: [" Please don't tell anyone I said that.", " Oh, I hope that doesn't get back to them.", " Was that awful of me to say?"],
  talkative: [" Oh, I shouldn't gossip! But still.", " You didn't hear it from me!", " But who am I to talk?"],
  guarded: [" I've said too much.", " Leave it there."],
  grumpy: [" And you can tell them I said so.", " Not that anyone listens to me."],
  cheerful: [" But let's not dwell on it!", " Still, they mean well."],
  blunt: [" Someone had to say it.", " I'd say it to their face."],
};
// what someone is like, as their neighbours describe them
export const PERSON_DESC = {
  talkative: ["never stops talking", "knows everyone's business", "could talk the leaves off a tree"],
  secretive: ["keeps to themselves", "you never know what they're thinking", "always whispering about something"],
  guarded: ["hard to read", "quiet and careful", "doesn't let anyone in"],
  anxious: ["a worrier", "jumps at every sneeze", "frets about everything"],
  cheerful: ["always smiling", "the cheeriest soul here", "kind to everyone"],
  grumpy: ["a grump, but harmless", "complains about everything", "hard to please"],
  blunt: ["says exactly what they think", "honest to a fault", "never sugar-coats anything"],
};
// more about home, per region
export const REGION_TALK = {
  plains: { miss: "Not really. The plains are all around us. Same wheat, same sky.", why: "There was work here, and a bed. That's all it takes.", food: "Bread, mostly. And whatever the cows can spare." },
  desert: { miss: "Every day. The quiet of the dunes at night. Here, someone is always coughing.", why: "The well went dry. When the well goes dry, you walk.", food: "Rabbit and dried dates. Nothing goes to waste in the sand." },
  savanna: { miss: "Sometimes. The evenings, slowly, under the trees.", why: "I followed a friend, and stayed for the friend. Slowly, slowly, it became home.", food: "Mutton roasted over the fire. Everyone eats together." },
  taiga: { miss: "Aye. The smell of spruce and smoke.", why: "Wolves took our sheep two winters running. We gave up and came down.", food: "Berries, fish and whatever ye can trap." },
  snow: { miss: "The snow? No. The people, yes.", why: "Too cold to grow anything. A body needs bread, eh?", food: "Fish through the ice. Always fish. Brr." },
  swamp: { miss: "Miss the mud? I reckon I do, a little.", why: "The witch moved in next door. That was that.", food: "Fish, mushrooms, and you don't ask what's in the stew." },
  jungle: { miss: "So much! The noise, the colours, the cocoa!", why: "A parrot stole my hat and I chased it all the way here. Hah! No, really, I came for work.", food: "Melon, cocoa, fish from the rivers. So much fruit!" },
};
// what they do with a free hour, by personality
export const PASTIMES = {
  talkative: "Visiting. There's always someone to catch up with.",
  secretive: "I have my own ways of passing the time.",
  guarded: "Reading. Alone, if I can manage it.",
  anxious: "Checking the doors are shut. And then checking again.",
  cheerful: "Dancing! When nobody's watching. Or when they are.",
  grumpy: "Sitting. Quietly. Without being asked questions.",
  blunt: "Fixing things other people broke.",
};
