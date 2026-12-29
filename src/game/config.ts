// All tunable numbers live here. World units are "logical pixels";
// the renderer scales WORLD.H to the screen height.

export const WORLD = {
  H: 360,
  GROUND_Y: 300, // top surface of the street
  PLAYER_SCREEN_X: 150, // where Siki sits on screen
  GEN_AHEAD: 1800, // how far ahead of the camera we generate terrain
  CLEAN_BEHIND: 1400, // keep terrain behind — Siki can backtrack safely
  PX_PER_METER: 40,
};

export const PLAYER = {
  W: 28,
  H: 52,
  HITBOX_INSET: 5,
  MAX_HP: 100, // "blood"
};

export const PHYS = {
  GRAVITY: 1550,
  JUMP_V: 640, // ~130px hop — same height every click
  JUMP_CUT: 1, // 1 = no hold-to-go-higher: jump is fixed on click
  COYOTE: 0.09,
  JUMP_BUFFER: 0.12,
  MAX_FALL: 1200,
  JET_VMAX: 380,
  JET_TOP: 30,
  THRUST: 2600, // tilt/button climb accel — must beat GRAVITY to rise
  RUN_SPEED: 400, // px/s at full right tilt — must beat LEVEL.maxSpeed
  RUN_BACK: 0.85, // backpedal is a touch slower than the forward run
  SKATE_JUMP_MUL: 1.12, // SKATE loot: skaters jump a little higher too
};

export const DAMAGE = {
  BLOCK: 10, // side hit on a jumpable block
  DEADLY: 22, // touching the block5 hazard
  PIT: 25,
  INVULN: 1.0,
  RESPAWN_INVULN: 1.6,
  HIT_SLOW_TIME: 0.6,
  HIT_SLOW_FACTOR: 0.55,
};

// Energy is a 0-100% stamina bar: it drains while Siki runs and takes extra
// hits from bad obstacles. At 0 he is EXHAUSTED — slower, weaker jumps —
// until it recovers past RECOVER_AT.
export const ENERGY = {
  MAX: 100,
  DRAIN_BASE: 0.9, // %/s while running
  DRAIN_SPEED: 0.9, // extra %/s at max speed
  COIN: 0.6, // % restored per coin
  HIT: 7, // extra % lost on a normal block hit
  DEADLY: 12,
  PIT: 15,
  RECOVER_AT: 20, // regen until energy reaches this, then exhaustion ends
  REGEN: 6, // %/s while exhausted
  EXHAUSTED_SPEED: 0.55, // run-speed multiplier while exhausted
  EXHAUSTED_JUMP: 0.7, // jump-height multiplier while exhausted
};

export const COP = {
  START_METERS: 55, // distance before Sari3a starts hunting (arcade: climb > 240)
  FIRST_DELAY: 3, // grace seconds after the threshold before the alarm
  WARN_TIME: 2, // alarm before he starts chasing
  CHASE_TIME: 14, // seconds he stays on you per hunt
  BREAK_MIN: 12, // cooldown before the next hunt
  BREAK_MAX: 20,
  ENTER_GAP: 190, // where he appears on the left edge when the hunt starts
  AWAY_GAP: 800, // far off-screen while he is not hunting
  FAJ3A_GAP: 230, // undercover cop starts close enough to be on-screen, then closes his gap
  FAJ3A_REVEAL: 160, // undercover until the gap closes this far — then he's "made"
  ALERT_GAP: 150, // "JAYYEK" proximity shout
  START_GAP: 150,
  MAX_GAP: 420,
  BOOST_CAP: 300, // ally pickups can push the cop this far beyond MAX_GAP
  CATCH_GAP: 34, // gap <= this => busted
  HIT_CLOSE: 70, // gap lost per hit
  PIT_CLOSE: 90,
  CLEAN_RECOVER: 9, // clean run: he matches Siki's pace and slowly falls back
  PRESSURE: 34, // px/s he gains during a siren sprint burst
  SLOW_CLOSE: 95, // px/s he gains while Siki is hurt/stumbled
  SURGE_EVERY: 3.1, // seconds between sprint bursts
  SURGE_TIME: 1.15, // how long each burst lasts
  GHOST_RECOVER: 80,
  JET_RECOVER: 110,
  STUN_RECOVER: 70, // ally fight: Sari3a is pinned down
  DISTRACT_RECOVER: 125, // Susie keeps his attention away
  BREAK_RECOVER: 340, // px/s he falls back while off the hunt
  JUMP_V: 640, // hop impulse — apex ~147px so he can mount the tallest rooftops (~115up)
  HOP_LOOKAHEAD: 110, // how far ahead he scans for a hazard to jump
};

// The game has one level: Siki City.
export const LEVEL = {
  label: "Siki City",
  baseSpeed: 212,
  maxSpeed: 345,
  accel: 2.7, // px/s gained per second
  damageMul: 1.0,
  density: 0.65, // 0..1 obstacle density
  copPatience: 1.0, // >1 = cop closes slower
  lootMul: 1.0,
  xpMul: 1.0,
};

export type EffectKind = "jetpack" | "ghost" | "double" | "shield" | "magnet" | "boost" | "calm" | "balloon" | "fourza" | "phase" | "skate";

export const EFFECTS: Record<
  EffectKind,
  { duration: number; label: string; desc: string }
> = {
  jetpack: { duration: 6.8, label: "LSD", desc: "Good trip — fly 6.8s taking no blood/energy/obstacle damage." },
  ghost: { duration: 20, label: "SHROOMS", desc: "Long colorful trip — invisible to Sari3a for 20s." },
  double: { duration: 10, label: "EXTA", desc: "Rave mode — every point counts twice." },
  shield: { duration: 12, label: "SHIELD", desc: "Absorbs the next hit." },
  magnet: { duration: 8, label: "MAGNET", desc: "Pulls nearby pickups to you." },
  boost: { duration: 10, label: "BOOST", desc: "Street speed — Siki runs faster for a few seconds." },
  calm: { duration: 9, label: "CALM", desc: "Cop chill — eases the pressure from Sari3a." },
  balloon: { duration: 10, label: "PARACHUTE", desc: "Krid's parachute — float safe over pits and blocks!" },
  fourza: { duration: 9, label: "FOURZA", desc: "Damz's moto — top speed + phase through obstacles." },
  phase: { duration: 6, label: "PHASE", desc: "TN3 — immune to obstacles for a few seconds." },
  skate: { duration: 8, label: "SKATE", desc: "Skate shoes — faster, higher jumps + phase through obstacles." },
};
export const EFFECT_KINDS = Object.keys(EFFECTS) as EffectKind[];

// Weighted loot table for the green bottles ("street loot")
export const LOOT_TABLE: { kind: EffectKind | "heal"; weight: number }[] = [
  { kind: "heal", weight: 22 },
  { kind: "shield", weight: 18 },
  { kind: "magnet", weight: 16 },
  { kind: "double", weight: 16 },
  { kind: "ghost", weight: 14 },
  { kind: "jetpack", weight: 14 },
];
export const HEAL_AMOUNT = 25;
export const MAGNET_RADIUS = 170;

export type BlockKind = "block" | "block3" | "block4" | "fragile" | "deadly" | "roof";
export const NORMAL_BLOCKS: BlockKind[] = ["block", "block3", "block4"]; // normal rooftop variants
export const BLOCK_SIZE = { W: 96, H: 22 };

// Siki's allies. They spawn as pickups and help fight Sari3a, inspired by
// the character drops in the Free Siki arcade game.
export type AllyId =
  | "boz" | "bozza" | "susie" | "sandy" | "khazzar" | "damz" | "azpi" | "krid"
  | "rettila" | "tamsouh" | "namoussa" | "oldman" | "bedis" | "5anfous";
export const ALLIES: Record<
  AllyId,
  {
    label: string;
    points: number;
    gap?: number; // extra distance given to Sari3a
    stun?: number; // seconds Sari3a is pinned down
    distract?: number; // seconds Susie distracts him
    effect?: EffectKind;
    randomEffect?: boolean;
    rareDrugs?: boolean; // Khazzar only serves exta / lsd / shrooms
    heal?: number; // Zangodcha serves Sousou
    gamble?: boolean; // Mahboul Hlif: 50/50 good or bad deal
    jetpackBonus?: number; // extra jetpack seconds from Damz
    energy?: number; // instant stamina reward
    coins?: number; // instant wallet/run coins
    joujou?: boolean; // gives the Joujou recovery pickup
    speedBoost?: number; // short movement multiplier duration
  }
> = {
  boz: { label: "Boz", points: 40, gap: 120, stun: 8 },
  bozza: { label: "Bozza", points: 50, gap: 70, stun: 5 },
  susie: { label: "Susie", points: 40, gap: 120, distract: 18 },
  sandy: { label: "Sandy", points: 25, gap: 100, stun: 1 },
  khazzar: { label: "Khazzar", points: 30, rareDrugs: true },
  damz: { label: "Damz", points: 40, effect: "fourza" },
  azpi: { label: "Zangodcha", points: 240, heal: 35 },
  krid: { label: "Krid", points: 70, effect: "balloon" },
  rettila: { label: "Rettila", points: 10, effect: "shield" },
  tamsouh: { label: "Tamsouh", points: 10, effect: "magnet" },
  namoussa: { label: "Namoussa", points: 10, gap: 70, distract: 14 },
  oldman: { label: "Mahboul Hlif", points: 10, gamble: true },
  bedis: { label: "Bedis", points: 45, effect: "skate" }, // skater boy — Siki lifts his skate
  "5anfous": { label: "5anfous", points: 35, energy: 25, coins: 15, joujou: true, speedBoost: 1.4 },
};
export const ALLY_IDS = Object.keys(ALLIES) as AllyId[];

export type TnKind = "tn" | "tn2" | "tn3" | "tn4" | "tn5" | "tn6";

// Druggies / street loot found on the way. Rarity lives in spawner.ts
// ITEM_WEIGHTS: commons are celtia/gzez/joujou/felsa/express, mediums are
// sousou & lyrica, the rest are rare — shrooms is the rarest drug.
export type ItemKind =
  | "celtia" | "gzez" | "joujou" | "felsa" | "express"
  | "chafra" | "lyrica" | "sousou" | "lsd" | "shrooms" | "cocaine"
  | "exta" | "skate" | "fourza";
export const ITEMS: Record<
  ItemKind,
  {
    label: string;
    points: number;
    effect?: EffectKind | "heal";
    energy?: number; // flat energy restore on pickup
    heal?: number; // custom blood restore (overrides HEAL_AMOUNT)
    copChill?: boolean; // Exta: breaks the cop's chase entirely
  }
> = {
  celtia: { label: "Celtia", points: 15, effect: "heal", heal: 12 },
  gzez: { label: "Gzez", points: 15, effect: "heal", heal: 12 },
  joujou: { label: "Joujou", points: 18, effect: "heal", heal: 15, energy: 20 },
  felsa: { label: "Felsa", points: 30, effect: "heal", heal: 15, energy: 20 },
  express: { label: "Express", points: 25, effect: "heal", heal: 18, energy: 30 },
  chafra: { label: "Chafra", points: 25, effect: "calm" },
  lyrica: { label: "Lyrica", points: 45, effect: "calm" },
  sousou: { label: "Sousou", points: 60, effect: "heal", heal: 40, energy: 35 },
  lsd: { label: "LSD", points: 40, effect: "jetpack" },
  shrooms: { label: "Shrooms", points: 55, effect: "ghost" },
  cocaine: { label: "Cocaine", points: 50, effect: "boost" },
  exta: { label: "Exta", points: 50, effect: "calm", copChill: true },
  skate: { label: "Skate", points: 45, effect: "skate" },
  fourza: { label: "Fourza", points: 55, effect: "fourza" },
};
export const ITEM_KINDS = Object.keys(ITEMS) as ItemKind[];

// Tunisian train-line stations — every distance milestone puts a city sign
// on the track and Siki strikes his arm-of-honor pose on arrival.
export interface Station { m: number; name: string; img?: string }
export const STATIONS: Station[] = [
  { m: 600, name: "RIADH", img: "stRiadh" },
  { m: 1200, name: "BORJ CEDRIA", img: "stBorjCedria" },
  { m: 1800, name: "BIR BAY", img: "stBirBay" },
  { m: 2000, name: "HAMMAM CHOTT", img: "stHamamChott" },
  { m: 2700, name: "TAHER SFAR", img: "stTaherSfar" },
  { m: 3700, name: "ARRET DU STADE", img: "stArretStade" },
  { m: 4200, name: "HLIF", img: "stHlif" },
  { m: 4900, name: "BOUGUARNINE", img: "stBouguarnine" },
  { m: 5400, name: "EZZAHRA LYCEE", img: "stEzzahraLycee" },
  { m: 6000, name: "EZZAHRA", img: "stEzzahra" },
  { m: 7000, name: "RADES MELIANE", img: "stRadesMeliane" },
  { m: 8000, name: "RADES", img: "stRades" },
  { m: 8600, name: "LYCEE RADES", img: "stLyceeRades" },
  { m: 9500, name: "SIDI RZIG", img: "stSidiRzig" },
  { m: 10100, name: "MEGRINE", img: "stMegrine" },
  { m: 10900, name: "MEGRINE RIADH", img: "stMegrineRiadh" },
  { m: 11900, name: "JBAL JLOUD", img: "stJbelJloud" },
  { m: 13000, name: "CENTRE VILLE", img: "stCentreVille" },
];
export const STATION_POSE_TIME = 1.6; // seconds of arm-of-honor pose
export const STATION_TOAST_TIME = 2.6; // seconds the city name stays on screen

export const COMBO = {
  WINDOW: 1.2, // seconds between pickups to keep the combo alive
  STEP: 10, // every N combo adds +0.5x
  MAX_MULT: 4,
  COIN_POINTS: 10,
};
