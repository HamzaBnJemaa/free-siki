import type { AllyId, BlockKind, EffectKind, ItemKind, TnKind } from "./config";
import type { HeroId } from "./heroes";

export interface Rect { x: number; y: number; w: number; h: number }

export interface Ground extends Rect { id: number }
export interface Platform extends Rect {
  id: number;
  block: BlockKind;
  broken: boolean;
  brokenAt: number;
  fallDir: number;
  spring: boolean;
  tn: TnKind;
  nearMiss?: boolean; // deadly cleared closely — bonus already paid
}

export interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
}
export interface Floater {
  x: number; y: number; text: string; ttl: number; color: string;
}

export type PickupKind = "coin" | "item" | "ally";
export interface Pickup extends Rect {
  id: number;
  kind: PickupKind;
  ally?: AllyId;
  item?: ItemKind;
  taken: boolean;
}

export interface Player extends Rect {
  vx: number;
  vy: number;
  grounded: boolean;
  coyote: number;
  jumpBuffer: number;
  invuln: number;
  slow: number;
  airJump: number; // TN3 grants one mid-air jump
  bank: number; // -1..+1 lateral tilt for sprite lean
  face: 1 | -1; // last horizontal direction — picks run/idle sprite
  thrust: number; // smoothed vertical thrust input (-1..+1)
  anim: "run" | "jump" | "fall" | "fly" | "hurt";
  squash: number; // landing squash (<1) / jump stretch (>1), eases to 1
  stepT: number; // footstep-dust timer
}

export interface Cop {
  kind: "sari3a" | "lo9lo9" | "faj3a"; // sari3a is faster, lo9lo9 is tougher, faj3a is undercover
  mode: "away" | "incoming" | "chase" | "break";
  timer: number; // seconds left in the current cop phase
  alert: boolean; // already shouted the proximity warning this hunt
  sprint: number; // seconds left in the current siren burst
  surge: number; // seconds until the next burst
  gap: number; // distance behind the player in world px
  stun: number; // ally fight: pinned down
  distract: number; // Susie keeps his attention away
  x: number; // derived: player.x - gap
  alt: number; // height of his feet above the street — >0 when standing on rooftops too
  vy: number; // hop velocity — negative rises, same convention as the player
  hopCd: number; // seconds before he can hop again
  dustT: number; // footstep-dust timer while sprinting
}

export type GameEvent =
  | { type: "jump" }
  | { type: "land" }
  | { type: "coin"; combo: number }
  | { type: "loot"; what: EffectKind | "heal" }
  | { type: "item"; id: ItemKind }
  | { type: "tn"; tn: TnKind }
  | { type: "ally"; id: AllyId }
  | { type: "cop_alarm" }
  | { type: "cop_chase" }
  | { type: "cop_alert" }
  | { type: "cop_leave" }
  | { type: "hurt"; source: "block" | "deadly" | "pit"; amount: number }
  | { type: "shield_break" }
  | { type: "block_break"; x: number; y: number }
  | { type: "effect_end"; kind: EffectKind }
  | { type: "new_best_distance" }
  | { type: "exhausted" }
  | { type: "station"; name: string }
  | { type: "style"; what: "pit" | "deadly" }
  | { type: "game_over"; reason: "busted" | "bled_out" };

export interface RunStats {
  meters: number;
  coins: number;
  maxCombo: number;
  hits: number;
  powerups: number;
  allies: number;
  seconds: number;
  points: number;
  xp: number;
  reason: "busted" | "bled_out" | null;
  cop: "sari3a" | "lo9lo9" | "faj3a" | null;
}

export interface Input {
  jumpPressed: boolean; // edge – engine clears it (flap / jump)
  jumpHeld: boolean;
  tiltY: number; // -1 (down) .. +1 (up) – vertical thrust
  tiltX: number; // -1 (left) .. +1 (right) – lateral strafe
  viewW?: number; // visible world width, supplied by the renderer each frame
}

export type Status = "ready" | "running" | "paused" | "over";

export interface GameState {
  status: Status;
  time: number;
  hero: HeroId; // the runner — stats/perks live in heroes.ts
  speed: number;
  hp: number; // blood, 0..maxHp
  maxHp: number;
  energy: number; // stamina %, 0..ENERGY.MAX
  exhausted: boolean; // energy hit 0 — weakened until it recovers
  player: Player;
  cop: Cop;
  camX: number;
  camAnchor: number; // smoothed screen anchor — eases between centre & left-run pose
  viewW: number; // visible world width (set by the screen each frame)
  playerFwd: number; // smoothed forward speed px/s (for cop pressure)
  prevX: number;

  ground: Ground[];
  platforms: Platform[];
  pickups: Pickup[];

  effects: Record<EffectKind, number>;

  score: {
    points: number;
    coins: number;
    combo: number;
    comboTimer: number;
    maxCombo: number;
    hits: number;
    powerups: number;
    allies: number;
  };

  // generation bookkeeping
  cursor: number; // x where generated terrain ends
  nextId: number;
  rng: number; // mulberry32 state
  bestMeters: number;
  announcedBest: boolean;
  nextStation: number; // index into STATIONS
  poseT: number; // arm-of-honor pose timer after reaching a station
  toast: { text: string; ttl: number } | null; // station name banner
  airRisk: "pit" | "deadly" | null; // airborne over a hazard — landing cleanly = style points
  particles: Particle[]; // dust / debris / splash bursts
  floaters: Floater[]; // rising "+pts" world-space texts
  shake: number; // screen-shake energy, decays to 0
  itemStreak: number; // items since last non-common drop — drives the pity timer

  events: GameEvent[];
  stats: RunStats;
}
