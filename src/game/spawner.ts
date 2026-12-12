import {
  LEVEL, NORMAL_BLOCKS, PHYS, WORLD,
} from "./config";
import type { AllyId, BlockKind, ItemKind, TnKind } from "./config";
import { nextRand, range } from "./rng";
import { HEROES } from "./heroes";
import type { GameState } from "./types";

const COIN = 13; // smaller pickup — 5dt coins are little
const ITEM_W = 30;
const ITEM_H = 44;
const ALLY_W = 30;
const ALLY_H = 46;
const AIR_TIME = (2 * PHYS.JUMP_V) / PHYS.GRAVITY;

const id = (s: GameState) => s.nextId++;

function addGround(s: GameState, x: number, w: number) {
  s.ground.push({ id: id(s), x, y: WORLD.GROUND_Y, w, h: 80 });
}
function addCoin(s: GameState, x: number, y: number) {
  s.pickups.push({ id: id(s), x, y, w: COIN, h: COIN, kind: "coin", taken: false });
}
function addItem(s: GameState, x: number, y: number, item: ItemKind) {
  s.pickups.push({ id: id(s), x, y, w: ITEM_W, h: ITEM_H, kind: "item", item, taken: false });
}
function addAlly(s: GameState, x: number, y: number, ally: AllyId) {
  s.pickups.push({ id: id(s), x, y, w: ALLY_W, h: ALLY_H, kind: "ally", ally, taken: false });
}
function addPlatform(s: GameState, x: number, y: number, w: number, h: number, block: BlockKind, spring = false, tn: TnKind = "tn") {
  s.platforms.push({ id: id(s), x, y, w, h, block, broken: false, brokenAt: 0, fallDir: 0, spring, tn });
}
function coinLine(s: GameState, x: number, y: number, n: number, step = 48) {
  for (let i = 0; i < n; i++) addCoin(s, x + i * step, y);
}
// Parabola of coins over a jump (peak ~ 110px above start)
function coinArc(s: GameState, x0: number, x1: number, baseY: number, peak = 95) {
  const n = Math.max(3, Math.floor((x1 - x0) / 48));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    addCoin(s, x0 + t * (x1 - x0), baseY - 4 * peak * t * (1 - t));
  }
}

const ALLY_WEIGHTS: { id: AllyId; weight: number }[] = [
  { id: "sandy", weight: 22 },
  { id: "boz", weight: 18 },
  { id: "susie", weight: 16 },
  { id: "damz", weight: 14 },
  { id: "bozza", weight: 14 },
  { id: "rettila", weight: 7 },
  { id: "tamsouh", weight: 7 },
  { id: "namoussa", weight: 7 },
  { id: "azpi", weight: 6 },
  { id: "krid", weight: 9 },
  { id: "oldman", weight: 4 },
  { id: "khazzar", weight: 8 },
  { id: "bedis", weight: 9 },
  { id: "5anfous", weight: 7 },
];

function randomAlly(s: GameState): AllyId {
  const total = ALLY_WEIGHTS.reduce((n, a) => n + a.weight, 0);
  let r = nextRand(s) * total;
  for (const a of ALLY_WEIGHTS) {
    r -= a.weight;
    if (r <= 0) return a.id;
  }
  return "sandy";
}

function maybeAllyOnGround(s: GameState, x: number, w: number) {
  // First ~150m is friendlier — allies show up more so players learn them.
  const early = s.cursor / WORLD.PX_PER_METER < 150;
  if (nextRand(s) < (early ? 0.28 : 0.16)) {
    // Allies stand ON the street — feet at ground level, not floating.
    addAlly(s, x + range(s, 30, Math.max(34, w - 64)), WORLD.GROUND_Y - ALLY_H - 2, randomAlly(s));
  }
}

// Rarity tiers: commons (celtia/gzez/joujou/felsa/express), medium
// (sousou, lyrica), rare drugs (chafra, lsd, cocaine, exta), skate & fourza
// as the rare vitesse loot — shrooms stays the rarest drug in the game.
const ITEM_WEIGHTS: { id: ItemKind; weight: number }[] = [
  { id: "celtia", weight: 150 }, { id: "gzez", weight: 150 }, { id: "joujou", weight: 150 },
  { id: "felsa", weight: 140 }, { id: "express", weight: 130 },
  { id: "sousou", weight: 60 }, { id: "lyrica", weight: 25 },
  { id: "chafra", weight: 10 }, { id: "lsd", weight: 12 }, { id: "cocaine", weight: 12 },
  { id: "exta", weight: 10 },
  { id: "skate", weight: 8 }, { id: "fourza", weight: 12 }, { id: "shrooms", weight: 3 },
];
const COMMON_ITEMS = new Set<ItemKind>(["celtia", "gzez", "joujou", "felsa", "express"]);

// Distance gates: the flashy/rare stuff unlocks as Siki City opens up, so
// the first metres teach the basics before the weird drugs show up.
function itemAllowed(id: ItemKind, meters: number): boolean {
  if (id === "skate" || id === "fourza") return meters >= 150;
  if (id === "shrooms") return meters >= 450;
  if (id === "cocaine" || id === "exta" || id === "lsd" || id === "chafra") return meters >= 150;
  return true;
}

function randomItem(s: GameState): ItemKind {
  const meters = s.cursor / WORLD.PX_PER_METER;
  const pool = ITEM_WEIGHTS.filter((a) => itemAllowed(a.id, meters));
  s.itemStreak++;
  // Pity timer: after ~12 straight common-ish drops, force a non-common so a
  // unlucky streak can never starve the player of real loot. Khazzar's
  // connections cut that threshold to 8.
  const pityAt = HEROES[s.hero].pity ?? 10;
  const rarePool = pool.filter((a) => !COMMON_ITEMS.has(a.id));
  const use = s.itemStreak >= pityAt && rarePool.length ? rarePool : pool;
  const total = use.reduce((n, a) => n + a.weight, 0);
  let r = nextRand(s) * total;
  let picked: ItemKind = "celtia";
  for (const a of use) {
    r -= a.weight;
    if (r <= 0) { picked = a.id; break; }
  }
  if (!COMMON_ITEMS.has(picked)) s.itemStreak = 0;
  return picked;
}

function pickTn(s: GameState): TnKind {
  const r = nextRand(s);
  if (r < 0.56) return "tn";
  if (r < 0.72) return "tn2";
  if (r < 0.8) return "tn3";
  if (r < 0.88) return "tn4";
  if (r < 0.96) return "tn5";
  return "tn6";
}

/** Longest gap Siki can clear at the speed we expect when the chunk is reached. */
export function maxPitWidth(speed: number) {
  return speed * AIR_TIME * 0.55;
}
/** Flat run-up required between hazards so reaction is always possible. */
export function safeRunway(speed: number) {
  return speed * 0.55 + 90;
}

type Pattern = (s: GameState, speed: number) => void;

const flat: Pattern = (s) => {
  const len = range(s, 260, 520);
  const x = s.cursor;
  addGround(s, x, len);
  coinLine(s, x + 40, WORLD.GROUND_Y - 40, Math.floor(len / 95));
  maybeAllyOnGround(s, x + len * 0.35, len * 0.3);
  // street loot drops right on the run — drugs should be everywhere
  const early = s.cursor / WORLD.PX_PER_METER < 150;
  if (nextRand(s) < (early ? 0.38 : 0.24)) {
    addItem(s, x + range(s, 60, Math.max(80, len - 110)), WORLD.GROUND_Y - ITEM_H - 14, randomItem(s));
  }
  s.cursor += len;
};

const pickNormalBlock = (s: GameState): BlockKind =>
  NORMAL_BLOCKS[Math.floor(nextRand(s) * NORMAL_BLOCKS.length)];

// ---- Platform shapes ----
// Three block kinds only: deadly (red), fragile (zebla can), and the normal
// platform — a wide flat surface that is SAFE to land on and run across.
type Shape = { w: number; h: number; y: number };

// Normal platform — a floating island in the air: top 58-105up so it clears
// the runner's head (~52up) and you mount it with a jump. The street below
// stays runnable — platforms are "in space", not street-level obstacles.
function platformShape(s: GameState): Shape {
  const w = range(s, 200, 380);
  const h = range(s, 12, 18);
  const y = WORLD.GROUND_Y - range(s, 58, 105);
  return { w, h, y };
}

// Deadly blocks get their own fair shapes. They hurt on ANY touch and can
// never be landed on, so every one must be either runnable-under or
// jumpable-over with real margin — never a tall pillar (that combo was
// literally unbeatable: top too high to clear, base too wide to run under).
function deadlyShape(s: GameState): { w: number; h: number; y: number } {
  if (nextRand(s) < 0.55) {
    const w = range(s, 130, 200);
    const h = range(s, 14, 20);
    if (nextRand(s) < 0.5) {
      // high slab — run underneath it (>=66px clearance over the street)
      const bottom = WORLD.GROUND_Y - range(s, 66, 96);
      return { w, h, y: bottom - h };
    }
    // low slab — jump over it (top <=95 up; the ~132px hop clears it easy)
    return { w, h, y: WORLD.GROUND_Y - range(s, 45, 95) };
  }
  // cube — jump-over only; its bottom never reaches the street
  const side = range(s, 42, 60);
  return { w: side, h: side, y: WORLD.GROUND_Y - side - range(s, 6, 34) };
}

const blocks: Pattern = (s, speed) => {
  const run = safeRunway(speed);
  const n = 2 + Math.floor(nextRand(s) * 3); // 2-4 obstacles per chunk
  const spacing = range(s, 175, 235); // room to land on top and run across
  const x0 = s.cursor;

  let bx = x0 + run;
  let prevDeadly = false;
  for (let i = 0; i < n; i++) {
    const roll = nextRand(s);
    let block: BlockKind =
      roll < 0.08 ? "deadly" : roll < 0.30 ? "fragile" : pickNormalBlock(s);
    if (block === "deadly" && prevDeadly) block = pickNormalBlock(s); // never two in a row
    let w: number, h: number, y: number, px = bx;
    if (block === "fragile") {
      // Zebla trash can — always standing on the street, never floating
      w = range(s, 44, 64);
      h = range(s, 48, 66);
      y = WORLD.GROUND_Y - h;
    } else if (block === "deadly") {
      ({ w, h, y } = deadlyShape(s));
    } else {
      ({ w, h, y } = platformShape(s));
    }
    const spring = block !== "deadly" && block !== "fragile" && nextRand(s) < 0.22;
    addPlatform(s, px, y, w, h, block, spring, spring ? pickTn(s) : "tn");
    let adv = w;
    if (block !== "deadly") {
      // coins arc over the shape and a short line through the gap after it
      coinArc(s, px - 20, px + w + 20, y - 30, 78);
      if (i < n - 1) coinLine(s, px + w + 14, WORLD.GROUND_Y - 46, 2, 44);
    }
    // Rooftop allies: homies sometimes hang out on top of normal platforms.
    if (block === "block" && nextRand(s) < 0.08) {
      addAlly(s, px + w / 2 - ALLY_W / 2, y - ALLY_H - 2, randomAlly(s));
    }
    // Rooftop chain: normal platforms sometimes link into a same-height run —
    // land on one and keep flowing across the next without breaking stride.
    if ((block === "block" || block === "block3" || block === "block4") && nextRand(s) < 0.16) {
      const w2 = range(s, 160, 300);
      const gap2 = range(s, 40, 90);
      const cx2 = px + w + gap2;
      addPlatform(s, cx2, y, w2, h, "block", false, "tn");
      coinLine(s, cx2 + 8, y - 26, Math.max(2, Math.floor(w2 / 48)), 44);
      adv = w + gap2 + w2;
    }
    // Deadly blocks get extra breathing room on both sides.
    const gapMul = block === "deadly" || prevDeadly ? 1.6 : 1;
    bx += adv + spacing * range(s, 0.8, 1.1) * gapMul;
    prevDeadly = block === "deadly";
  }
  // Ground is sized AFTER layout so wide platforms never hang over a pit.
  const len = bx - x0 + range(s, 170, 250);
  addGround(s, x0, len);
  s.cursor += len;
};

// Skyline: a rising stack of squares/pillars you weave around or fly over.
const stairs: Pattern = (s, speed) => {
  const run = safeRunway(speed) * 0.85;
  const n = 3 + Math.floor(nextRand(s) * 2); // 3-4 towers
  const x0 = s.cursor;

  let bx = x0 + run;
  let y = WORLD.GROUND_Y - range(s, 48, 68); // tower tops stay in the floating band
  for (let i = 0; i < n; i++) {
    const { w, h: hh } = platformShape(s);
    const block: BlockKind = i === n - 1 && nextRand(s) < 0.4 ? "fragile" : pickNormalBlock(s);
    const spring = block !== "fragile" && nextRand(s) < 0.25;
    // fragile = zebla can standing on the street; others keep the tower top
    const towerY = Math.max(WORLD.GROUND_Y - 105, y - hh);
    const fw = block === "fragile" ? range(s, 44, 64) : w;
    const fh = block === "fragile" ? range(s, 48, 66) : hh;
    const py = block === "fragile" ? WORLD.GROUND_Y - fh : towerY;
    addPlatform(s, bx, py, fw, fh, block, spring, spring ? pickTn(s) : "tn");
    coinLine(s, bx + 6, py - 26, Math.max(2, Math.floor(fw / 40)), 44);
    bx += w + range(s, 56, 84);
    y -= range(s, 18, 32);
  }
  const len = bx - x0 + 240;
  addGround(s, x0, len);
  s.cursor += len;
};

// Rooftop run: wide flat platforms you can actually run across — the safe
// breather between hazard chunks. Low ones are step-up jumps, high ones need
// a real hop; coins lines reward crossing them.
const roofs: Pattern = (s, speed) => {
  const run = safeRunway(speed) * 0.8;
  const n = 2 + Math.floor(nextRand(s) * 3); // 2-4 rooftops
  const x0 = s.cursor;

  let bx = x0 + run;
  for (let i = 0; i < n; i++) {
    const w = range(s, 170, 320);
    const h = range(s, 12, 18);
    const low = nextRand(s) < 0.4;
    // Both bands float above head height — low = easy hop, high = full jump.
    const topY = low ? WORLD.GROUND_Y - range(s, 46, 64) : WORLD.GROUND_Y - range(s, 62, 78);
    const y = topY - h;
    addPlatform(s, bx, y, w, h, "roof");
    coinLine(s, bx + 14, y - 30, Math.max(2, Math.floor(w / 58)), 56);
    if (nextRand(s) < 0.3) addItem(s, bx + w / 2 - ITEM_W / 2, y - ITEM_H - 8, randomItem(s));
    bx += w + range(s, 60, 130);
  }
  const len = bx - x0 + 280;
  addGround(s, x0, len);
  s.cursor += len;
};

const pit: Pattern = (s, speed) => {
  const run = safeRunway(speed);
  const gap = range(s, 110, Math.max(130, maxPitWidth(speed)));
  const x = s.cursor;
  addGround(s, x, run);
  const gx = x + run;
  coinArc(s, gx - 30, gx + gap + 30, WORLD.GROUND_Y - 30, 105);
  s.cursor = gx + gap;
  const after = range(s, 200, 320);
  addGround(s, s.cursor, after);
  s.cursor += after;
};

const lootPlatform: Pattern = (s, speed) => {
  const run = safeRunway(speed) * 0.7;
  const { w: pw, h: ph } = platformShape(s);
  const len = run + pw + 260;
  const x0 = s.cursor;
  addGround(s, x0, len);
  const px = x0 + run;
  const py = WORLD.GROUND_Y - range(s, 46, 78); // lower, reachable loot rooftop
  const hasAlly = s.cursor / WORLD.PX_PER_METER > 120 && nextRand(s) < 0.58;
  const lootBlock = pickNormalBlock(s);
  const lootSpring = nextRand(s) < 0.2;
  addPlatform(s, px, py, pw, ph, lootBlock, lootSpring, lootSpring ? pickTn(s) : "tn");
  if (hasAlly) addAlly(s, px + pw / 2 - ALLY_W / 2, py - ALLY_H - 2, randomAlly(s));
  else addItem(s, px + pw / 2 - ITEM_W / 2, py - ITEM_H - 6, randomItem(s));
  coinLine(s, px + 12, py - 30, Math.floor(pw / 48), 48);
  s.cursor += len;
};

export function generateAhead(s: GameState) {
  const target = s.camX + WORLD.GEN_AHEAD;
  while (s.cursor < target) {
    const speed = Math.min(LEVEL.maxSpeed, s.speed * 1.12 + 20);
    const meters = s.cursor / WORLD.PX_PER_METER;
    // first 25m are gentle
    if (meters < 25) {
      flat(s, speed);
      continue;
    }
    // Difficulty ramps with distance: obstacle density climbs from ~75% of
    // base toward full as meters pile up.
    const hazardChance = Math.min(0.9, LEVEL.density * (0.75 + meters / 2600));
    const r = nextRand(s);
    if (r > hazardChance) {
      if (nextRand(s) < 0.45 * LEVEL.lootMul) lootPlatform(s, speed);
      else flat(s, speed);
      continue;
    }
    const roll = nextRand(s);
    if (roll < 0.36) blocks(s, speed);
    else if (roll < 0.55) pit(s, speed);
    else if (roll < 0.72) lootPlatform(s, speed);
    else if (roll < 0.86) roofs(s, speed);
    else if (roll < 0.94 && meters > 120) stairs(s, speed);
    else blocks(s, speed);
  }
}

/** Coin wave for the jetpack: sine trail starting ahead of the player. */
export function spawnJetTrail(s: GameState, fromX: number, length: number) {
  const step = 38;
  const n = Math.floor(length / step);
  const mid = WORLD.GROUND_Y - 120;
  for (let i = 0; i < n; i++) {
    const y = mid + Math.sin(i * 0.35) * 80;
    addCoin(s, fromX + i * step, y);
  }
}

export function cleanup(s: GameState) {
  const minX = s.camX - WORLD.CLEAN_BEHIND;
  const compact = <T extends { x: number; w: number }>(a: T[], keepExtra: (v: T) => boolean = () => true) => {
    let write = 0;
    for (const value of a) {
      if (value.x + value.w > minX && keepExtra(value)) a[write++] = value;
    }
    a.length = write;
  };
  compact(s.ground);
  compact(s.platforms, (p) => p.y < WORLD.H + 120);
  compact(s.pickups, (p) => !p.taken);
}
