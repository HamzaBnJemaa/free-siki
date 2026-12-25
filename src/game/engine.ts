import {
  STATIONS, STATION_POSE_TIME, STATION_TOAST_TIME,
  ALLIES, COMBO, COP, DAMAGE, EFFECTS, EFFECT_KINDS, ENERGY, EffectKind, HEAL_AMOUNT,
  ITEMS, LEVEL, LOOT_TABLE, MAGNET_RADIUS, PHYS, PLAYER, WORLD,
} from "./config";
import type { AllyId, ItemKind } from "./config";
import { nextRand, pickWeighted } from "./rng";
import { cleanup, generateAhead, spawnJetTrail } from "./spawner";
import type { GameEvent, GameState, Input, Platform, Rect } from "./types";
import { HEROES } from "./heroes";
import type { HeroId } from "./heroes";

const overlap = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function createInput(): Input {
  return { jumpPressed: false, jumpHeld: false, tiltY: 0, tiltX: 0 };
}

export function createGame(opts: {
  seed?: number;
  bestMeters?: number;
  hero?: HeroId;
}): GameState {
  const hero = HEROES[opts.hero ?? "siki"];
  const effects = Object.fromEntries(EFFECT_KINDS.map((k) => [k, 0])) as Record<EffectKind, number>;
  // Hero perks that are pure "start-of-run" effects (Krid's chute, Damz's
  // burnout, Khazzar's magnet, Susie's shield).
  if (hero.startEffect) effects[hero.startEffect.kind] = hero.startEffect.time;
  const s: GameState = {
    status: "ready",
    hero: hero.id,
    time: 0,
    speed: LEVEL.baseSpeed,
    hp: PLAYER.MAX_HP + (hero.hpBonus ?? 0),
    maxHp: PLAYER.MAX_HP + (hero.hpBonus ?? 0),
    energy: ENERGY.MAX,
    exhausted: false,
    player: {
      x: 0, y: WORLD.GROUND_Y - PLAYER.H, w: PLAYER.W, h: PLAYER.H,
      vx: 0, vy: 0, grounded: true, coyote: PHYS.COYOTE, jumpBuffer: 0,
      invuln: 0, slow: 0, airJump: 0, bank: 0, thrust: 0, anim: "run", face: 1,
      squash: 1, stepT: 0,
    },
    cop: { kind: "sari3a", mode: "away", timer: COP.FIRST_DELAY, alert: false, sprint: 0, surge: COP.SURGE_EVERY, gap: COP.AWAY_GAP, stun: 0, distract: 0, x: -COP.AWAY_GAP, alt: 0, vy: 0, hopCd: 0, dustT: 0 },
    camX: -WORLD.PLAYER_SCREEN_X,
    camAnchor: WORLD.PLAYER_SCREEN_X,
    viewW: 860,
    playerFwd: 0,
    prevX: 0,
    ground: [], platforms: [], pickups: [],
    effects,
    score: { points: 0, coins: 0, combo: 0, comboTimer: 0, maxCombo: 0, hits: 0, powerups: 0, allies: 0 },
    cursor: -400,
    nextId: 1,
    rng: (opts.seed ?? Date.now()) | 0,
    bestMeters: opts.bestMeters ?? 0,
    announcedBest: false,
    nextStation: 0,
    poseT: 0,
    toast: null,
    airRisk: null,
    particles: [],
    floaters: [],
    shake: 0,
    itemStreak: 0,
    events: [],
    stats: { meters: 0, coins: 0, maxCombo: 0, hits: 0, powerups: 0, allies: 0, seconds: 0, points: 0, xp: 0, reason: null, cop: null },
  };
  // Start apron: flat runway behind the spawn point (first chunk picks up at
  // x=-400) so holding ◀ early never slams into an invisible wall.
  s.ground.push({ id: s.nextId++, x: -1300, y: WORLD.GROUND_Y, w: 900, h: 80 });
  generateAhead(s);
  return s;
}

export function startGame(s: GameState) { if (s.status === "ready") s.status = "running"; }
export function pauseGame(s: GameState) { if (s.status === "running") s.status = "paused"; }
export function resumeGame(s: GameState) { if (s.status === "paused") s.status = "running"; }

export const meters = (s: GameState) => Math.max(0, Math.floor(s.player.x / WORLD.PX_PER_METER));
export const comboMultiplier = (s: GameState) =>
  Math.min(COMBO.MAX_MULT, 1 + Math.floor(s.score.combo / COMBO.STEP) * 0.5);

function emit(s: GameState, e: GameEvent) { s.events.push(e); }

// Starts a new hunt: picks the cop, then either the classic alarm → chase
// cycle, or faj3a's undercover entry — no alarm, already inside your gap.
// He is visible the whole hunt as a plain-clothes stranger; only his "?"
// marker and the close-range reveal give him away.
function startHunt(s: GameState) {
  const cop = s.cop;
  const r = nextRand(s);
  cop.kind = r < 0.3 ? "sari3a" : r < 0.7 ? "lo9lo9" : "faj3a";
  cop.alert = false;
  if (cop.kind === "faj3a") {
    cop.mode = "chase";
    cop.timer = COP.CHASE_TIME;
    cop.gap = COP.FAJ3A_GAP;
    cop.sprint = 0;
    cop.surge = COP.SURGE_EVERY * 0.55;
    emit(s, { type: "cop_chase" });
  } else {
    cop.mode = "incoming";
    cop.timer = COP.WARN_TIME;
    emit(s, { type: "cop_alarm" });
  }
}

// ---- juice: particles, floaters, screen shake ----
function burst(s: GameState, x: number, y: number, color: string, n = 8, speed = 140, size = 5) {
  if (s.particles.length > 140) return;
  for (let i = 0; i < n; i++) {
    const a = nextRand(s) * Math.PI * 2;
    const v = speed * (0.4 + nextRand(s) * 0.8);
    s.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - speed * 0.35,
      life: 0, maxLife: 0.45 + nextRand(s) * 0.4,
      size: size * (0.6 + nextRand(s) * 0.8),
      color,
    });
  }
}
function floater(s: GameState, x: number, y: number, text: string, color = "#FFD84A") {
  if (s.floaters.length > 10) s.floaters.shift();
  s.floaters.push({ x, y, text, ttl: 1.1, color });
}

function addPoints(s: GameState, base: number) {
  const mul = (s.effects.double > 0 ? 2 : 1) * comboMultiplier(s);
  s.score.points += base * mul;
}

function damage(s: GameState, amount: number, source: "block" | "deadly" | "pit", closeBy: number) {
  const p = s.player;
  if (p.invuln > 0) return false;
  if (s.effects.shield > 0) {
    s.effects.shield = 0;
    p.invuln = 0.8;
    emit(s, { type: "shield_break" });
    return false;
  }
  const dealt = amount * LEVEL.damageMul;
  s.hp = Math.max(0, s.hp - dealt);
  const eLoss = source === "deadly" ? ENERGY.DEADLY : source === "pit" ? ENERGY.PIT : ENERGY.HIT;
  s.energy = Math.max(0, s.energy - eLoss);
  if (s.energy <= 0 && !s.exhausted) {
    s.exhausted = true;
    emit(s, { type: "exhausted" });
  }
  p.invuln = DAMAGE.INVULN;
  p.slow = DAMAGE.HIT_SLOW_TIME;
  s.score.hits++;
  s.score.combo = 0; // getting hurt breaks the combo
  s.cop.gap -= closeBy / LEVEL.copPatience;
  s.shake = Math.min(0.6, s.shake + 0.35);
  burst(s, p.x + p.w / 2, p.y + p.h / 2, "#E11D48", 10, 180, 6);
  emit(s, { type: "hurt", source, amount: dealt });
  return true;
}

function applyLoot(s: GameState, what: EffectKind | "heal") {
  s.score.powerups++;
  emit(s, { type: "loot", what });
  if (what === "heal") {
    s.hp = Math.min(s.maxHp, s.hp + HEAL_AMOUNT);
    return;
  }
  s.effects[what] = EFFECTS[what].duration;
  if (what === "jetpack") {
    const p = s.player;
    p.grounded = false;
    p.vy = -200;
    spawnJetTrail(s, p.x + 420, EFFECTS.jetpack.duration * s.speed * 1.2 - 420);
  } else if (what === "balloon") {
    const p = s.player;
    p.grounded = false;
    p.vy = -140;
  }
}

function bounceOnSpring(s: GameState, platform: Platform) {
  const p = s.player;
  const tn = platform.tn;
  const bounceMul = tn === "tn2" ? 1.95 : tn === "tn3" ? 1.85 : 1.75;
  p.vy = -PHYS.JUMP_V * bounceMul * (s.exhausted ? ENERGY.EXHAUSTED_JUMP : 1);
  p.grounded = false;
  p.coyote = 0;
  p.airJump = 0;
  addPoints(s, tn === "tn2" ? 20 : 5);
  s.score.powerups++;
  emit(s, { type: "tn", tn });
  if (tn === "tn2") {
    s.score.combo++;
    s.score.comboTimer = COMBO.WINDOW;
    s.score.maxCombo = Math.max(s.score.maxCombo, s.score.combo);
  } else if (tn === "tn3") {
    s.effects.phase = Math.max(s.effects.phase, EFFECTS.phase.duration);
  } else if (tn === "tn4") {
    s.effects.shield = Math.max(s.effects.shield, EFFECTS.shield.duration);
  } else if (tn === "tn5") {
    s.effects.boost = Math.max(s.effects.boost, EFFECTS.boost.duration);
  } else if (tn === "tn6") {
    // Rarest sneaker: loot magnet — pulls every pickup to Siki.
    s.effects.magnet = Math.max(s.effects.magnet, EFFECTS.magnet.duration);
  }
}

function applyAlly(s: GameState, id: AllyId) {
  const a = ALLIES[id];
  s.score.powerups++;
  s.score.allies++;
  addPoints(s, a.points);
  emit(s, { type: "ally", id });

  // Lo9Lo9 shrugs off half of ally pressure; Sari3a feels all of it.
  const resist = s.cop.kind === "lo9lo9" ? 0.5 : 1;
  if (a.gap) s.cop.gap = Math.min(COP.MAX_GAP + COP.BOOST_CAP, s.cop.gap + a.gap * resist);
  if (a.stun) s.cop.stun = Math.max(s.cop.stun, a.stun * resist);
  if (a.distract) s.cop.distract = Math.max(s.cop.distract, a.distract * resist);
  if (a.heal) s.hp = Math.min(s.maxHp, s.hp + a.heal);
  if (a.energy) s.energy = Math.min(ENERGY.MAX, s.energy + a.energy);
  if (a.coins) s.score.coins += a.coins;
  if (a.joujou) {
    s.hp = Math.min(s.maxHp, s.hp + (ITEMS.joujou.heal ?? 15));
    s.energy = Math.min(ENERGY.MAX, s.energy + (ITEMS.joujou.energy ?? 20));
  }
  if (a.speedBoost) s.effects.boost = Math.max(s.effects.boost, a.speedBoost);
}

function applyItem(s: GameState, id: ItemKind) {
  const def = ITEMS[id];
  s.score.powerups++;
  addPoints(s, def.points);
  if (def.energy) s.energy = Math.min(ENERGY.MAX, s.energy + def.energy);
  emit(s, { type: "item", id });
  if (def.effect === "heal") {
    s.hp = Math.min(s.maxHp, s.hp + (def.heal ?? HEAL_AMOUNT));
  } else if (def.effect) {
    applyLoot(s, def.effect);
  }
  // Exta: the cop literally chills out and stops the chase.
  if (def.copChill && s.cop.mode === "chase") {
    s.cop.mode = "break";
    s.cop.timer = COP.BREAK_MIN;
    s.cop.alert = false;
    emit(s, { type: "cop_leave" });
  }
}

function respawnAfterPit(s: GameState) {
  const p = s.player;
  const next = s.ground.find((g) => g.x > p.x + 20) ?? s.ground[s.ground.length - 1];
  p.x = next.x + 12;
  p.y = next.y - p.h - 2;
  p.vy = 0;
  p.grounded = true;
  p.invuln = DAMAGE.RESPAWN_INVULN;
}

function breakPlatform(s: GameState, platform: Platform) {
  platform.broken = true;
  platform.brokenAt = s.time;
  platform.fallDir = nextRand(s) < 0.5 ? -1 : 1;
  burst(s, platform.x + platform.w / 2, platform.y + platform.h / 2,
    platform.block === "fragile" ? "#F59E0B" : platform.block === "deadly" ? "#E11D48" : "#14B8A6",
    10, 160, 5);
  emit(s, { type: "block_break", x: platform.x, y: platform.y });
}

export function step(s: GameState, dtRaw: number, input: Input) {
  if (s.status !== "running") {
    input.jumpPressed = false;
    return;
  }
  const dt = Math.min(dtRaw, 1 / 30);
  const p = s.player;
  if (input.viewW) s.viewW = input.viewW;
  s.time += dt;

  // ---- juice timers: shake decay, particles, floaters
  s.shake = Math.max(0, s.shake - dt * 2.4);
  for (let i = s.particles.length - 1; i >= 0; i--) {
    const pt = s.particles[i];
    pt.life += dt;
    if (pt.life >= pt.maxLife) { s.particles.splice(i, 1); continue; }
    pt.vy += 620 * dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
  }
  for (let i = s.floaters.length - 1; i >= 0; i--) {
    const f = s.floaters[i];
    f.ttl -= dt;
    f.y -= 34 * dt;
    if (f.ttl <= 0) s.floaters.splice(i, 1);
  }

  // ---- timers
  for (const k of EFFECT_KINDS) {
    if (s.effects[k] > 0) {
      s.effects[k] = Math.max(0, s.effects[k] - dt);
      if (s.effects[k] === 0) emit(s, { type: "effect_end", kind: k });
    }
  }
  p.invuln = Math.max(0, p.invuln - dt);
  p.slow = Math.max(0, p.slow - dt);
  p.squash += (1 - p.squash) * Math.min(1, 9 * dt); // ease squash/stretch back to neutral

  // ---- energy: drains with real effort — running fast or climbing burns
  // it, standing still barely sips. At 0 Siki is exhausted until it
  // recovers past ENERGY.RECOVER_AT.
  // LSD good trip: no blood/energy drain and no obstacle damage while flying.
  if (!s.exhausted && s.effects.jetpack <= 0) {
    const runEffort = Math.min(1, Math.abs(p.vx) / (PHYS.RUN_SPEED * (HEROES[s.hero].speedMul ?? 1)));
    const airEffort = p.grounded ? 0 : Math.min(1, Math.abs(p.thrust) + Math.abs(p.vy) / PHYS.MAX_FALL);
    const effort = Math.max(runEffort, airEffort);
    const drain = (ENERGY.DRAIN_BASE * (0.25 + 0.75 * effort) +
      ENERGY.DRAIN_SPEED * effort * (s.speed / LEVEL.maxSpeed)) *
      (HEROES[s.hero].energyMul ?? 1) * dt;
    s.energy = Math.max(0, s.energy - drain);
    if (s.energy <= 0) {
      s.exhausted = true;
      emit(s, { type: "exhausted" });
    }
  } else {
    s.energy = Math.min(ENERGY.RECOVER_AT, s.energy + ENERGY.REGEN * dt);
    if (s.energy >= ENERGY.RECOVER_AT) s.exhausted = false;
  }
  s.cop.stun = Math.max(0, s.cop.stun - dt);
  s.cop.distract = Math.max(0, s.cop.distract - dt);
  if (s.score.comboTimer > 0) {
    s.score.comboTimer -= dt;
    if (s.score.comboTimer <= 0) s.score.combo = 0;
  }
  for (const platform of s.platforms) {
    if (platform.broken) {
      // Zebla cans break in place — they don't tumble away like blocks do.
      if (platform.block === "fragile") continue;
      platform.y += 170 * dt;
      platform.x += platform.fallDir * 24 * dt;
    }
  }

  // ---- speed
  s.speed = Math.min(LEVEL.maxSpeed, LEVEL.baseSpeed + LEVEL.accel * s.time);
  const jet = s.effects.jetpack > 0;
  const ghost = s.effects.ghost > 0;
  const balloon = s.effects.balloon > 0;
  // ---- horizontal: Siki is player-driven — tiltX/buttons move him
  // left/right with smoothed acceleration (no instant 0↔full-speed flips).
  // Boost/skate/fourza items genuinely make HIM faster now.
  const speedMul =
    (s.effects.boost > 0 ? 1.22 : 1) *
    (s.effects.skate > 0 ? 1.35 : 1) *
    (s.effects.fourza > 0 ? 1.55 : 1) *
    (p.slow > 0 ? DAMAGE.HIT_SLOW_FACTOR : 1);
  // Backpedal is a little slower than the forward run.
  const dirMul = input.tiltX < 0 ? PHYS.RUN_BACK : 1;
  const heroDef = HEROES[s.hero];
  const targetVx = input.tiltX * PHYS.RUN_SPEED * (heroDef.speedMul ?? 1) * dirMul * speedMul * (s.exhausted ? ENERGY.EXHAUSTED_SPEED : 1);
  // Air control is deliberately softer than ground control — jumps feel
  // floaty and committed instead of twitchy.
  const ctrlRate = p.grounded || jet || balloon ? 14 : 8;
  p.vx += (targetVx - p.vx) * (1 - Math.exp(-ctrlRate * dt));
  if (Math.abs(input.tiltX) < 0.01 && Math.abs(p.vx) < 18) p.vx = 0;
  p.x += p.vx * dt;
  // Stopping: releasing the stick at speed scrubs lateral velocity harder
  // and kicks up skid dust — direction changes feel planted, not floaty.
  const skidding = p.grounded && Math.abs(input.tiltX) < 0.01 && Math.abs(p.vx) > 140;
  if (skidding) p.vx *= Math.exp(-1.5 * dt);
  // Footfall dust: kicks up while he really opens up — lateral speed OR
  // plain forward run speed both count (the world scrolls even at vx=0).
  if (p.grounded && !s.effects.ghost && (Math.abs(p.vx) > 150 || s.speed > 240 || skidding)) {
    p.stepT -= dt;
    if (p.stepT <= 0) {
      p.stepT = skidding ? 0.09 : 0.085;
      burst(s, p.x + p.w / 2 - p.face * 9, p.y + p.h - 2,
        skidding ? "#CBD5E1" : "#A8B4C4", 1, skidding ? 70 : 40, skidding ? 3.2 : 2.4);
    }
  } else {
    p.stepT = 0;
  }
  p.bank += (input.tiltX - p.bank) * (1 - Math.exp(-10 * dt));
  // Facing follows the last real direction input — drives the left-facing sprites.
  const prevFace = p.face;
  if (input.tiltX < -0.1) p.face = -1;
  else if (input.tiltX > 0.1) p.face = 1;
  // Skid: slamming the opposite direction at speed kicks up dust and
  // scrubs a little speed — makes direction changes feel weighty.
  if (p.face !== prevFace && p.grounded && Math.abs(p.vx) > 160) {
    burst(s, p.x + p.w / 2, p.y + p.h, "#CBD5E1", 6, 90, 3);
    p.vx *= 0.88;
  }
  if (p.x < -1200) { p.x = -1200; if (p.vx < 0) p.vx = 0; } // stay on the start apron

  // smoothed vertical thrust input (buttons are digital, tilt is analog)
  p.thrust += (input.tiltY - p.thrust) * (1 - Math.exp(-8 * dt));

  // ---- vertical
  const prevBottom = p.y + p.h;
  if (jet) {
    const target = -input.tiltY * PHYS.JET_VMAX;
    p.vy += (target - p.vy) * Math.min(1, 8 * dt);
    p.y += p.vy * dt;
    p.y = Math.max(PHYS.JET_TOP, p.y);
    p.anim = "fly";
    p.grounded = false;
    p.coyote = 0;
    input.jumpPressed = false;
  } else if (balloon) {
    // Krid's balloon: gentle hover that carries Siki right over the street.
    p.vy += (-46 - p.vy) * Math.min(1, 5 * dt);
    p.y += p.vy * dt;
    p.y = Math.max(PHYS.JET_TOP, Math.min(p.y, WORLD.GROUND_Y - p.h - 6));
    p.anim = "fly";
    p.grounded = false;
    p.coyote = 0;
    p.airJump = 0;
    input.jumpPressed = false;
  } else {
    if (input.jumpPressed) p.jumpBuffer = PHYS.JUMP_BUFFER;
    input.jumpPressed = false;
    p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    const jumpV = PHYS.JUMP_V * (heroDef.jumpMul ?? 1) * (s.exhausted ? ENERGY.EXHAUSTED_JUMP : 1) * (s.effects.skate > 0 ? PHYS.SKATE_JUMP_MUL : 1);
    if (p.jumpBuffer > 0 && p.coyote > 0) {
      p.vy = -jumpV;
      p.squash = 1.22; // stretch on take-off
      p.grounded = false;
      p.coyote = 0;
      p.jumpBuffer = 0;
      burst(s, p.x + p.w / 2, p.y + p.h, "#B9C4D0", 4, 90, 3); // take-off kick
      emit(s, { type: "jump" });
    } else if (p.jumpBuffer > 0 && !p.grounded && p.airJump > 0) {
      p.vy = -jumpV * 0.85;
      p.airJump--;
      p.squash = 1.18;
      p.jumpBuffer = 0;
      burst(s, p.x + p.w / 2, p.y + p.h, "#B9C4D0", 4, 90, 3);
      emit(s, { type: "jump" });
    }
    if (p.vy < -jumpV * PHYS.JUMP_CUT && !input.jumpHeld) p.vy = -jumpV * PHYS.JUMP_CUT;
    // Vector-style flight: smoothed tilt/button thrust on top of jump
    // physics — climb, hover & dive while running any direction.
    // NOTE: -vy is UP, so thrust subtracts.
    p.vy -= p.thrust * PHYS.THRUST * dt;
    p.vy = Math.min(PHYS.MAX_FALL, Math.max(-PHYS.JET_VMAX * 1.2, p.vy + PHYS.GRAVITY * dt));
    p.y += p.vy * dt;
    if (p.y < 24) { p.y = 24; if (p.vy < 0) p.vy = 0; }
  }

  // ---- landing on ground / jumpable blocks
  const bottom = p.y + p.h;
  const l = p.x + PLAYER.HITBOX_INSET;
  const r = p.x + p.w - PLAYER.HITBOX_INSET;
  let surface: number | null = null;
  const landedRef: { platform: Platform | null } = { platform: null };
  // Tolerance covers this frame's fall distance so fast falls can't tunnel
  // through thin platforms (12-18px roofs) between physics steps.
  const landSlack = 6 + Math.max(0, p.vy) * dt;
  const consider = (f: Rect, platform: Platform | null = null) => {
    if (r > f.x && l < f.x + f.w && prevBottom <= f.y + landSlack && bottom >= f.y && (surface === null || f.y < surface)) {
      surface = f.y;
      landedRef.platform = platform;
    }
  };
  if (!jet && !balloon) {
    s.ground.forEach((g) => consider(g));
    s.platforms.forEach((o) => {
      if (o.x + o.w >= l - 12 && o.x <= r + 12 && !o.broken && o.block !== "deadly") consider(o, o);
    });
  }
  const wasGrounded = p.grounded;
  if (surface !== null && p.vy >= 0) {
    p.y = (surface as number) - p.h;
    p.vy = 0;
    p.grounded = true;
    p.coyote = PHYS.COYOTE;
    const landed = landedRef.platform;
    if (landed?.spring) {
      bounceOnSpring(s, landed);
    } else if (landed?.block === "fragile") {
      p.airJump = 0;
      breakPlatform(s, landed);
      p.vy = -PHYS.JUMP_V * 0.85 * (s.exhausted ? ENERGY.EXHAUSTED_JUMP : 1);
      p.grounded = false;
      p.coyote = 0;
    } else {
      // Rooftops are launch pads: touching down on a normal platform keeps
      // one air jump charged, so chains of rooftops become flow sections.
      // Street landings reset it like before.
      p.airJump = landed?.block === "block" || landed?.block === "block3" || landed?.block === "block4" || landed?.block === "roof" ? 1 : 0;
      if (!wasGrounded && !jet) {
        p.squash = 0.72; // squash on touchdown
        emit(s, { type: "land" });
        burst(s, p.x + p.w / 2, p.y + p.h, "#B9C4D0", 6, 100, 4); // landing dust
      }
    }
  } else {
    p.grounded = false;
    p.coyote = Math.max(0, p.coyote - dt);
  }
  if (!jet && !balloon) p.anim = p.invuln > DAMAGE.INVULN - 0.25 ? "hurt" : p.grounded ? "run" : p.vy < 0 ? "jump" : "fall";

  // ---- style: airborne over a pit gap or a deadly block. Landing cleanly
  // rewards a combo bump + bonus points; falling in never reaches the award.
  if (!p.grounded && !jet && !balloon) {
    const cx = p.x + p.w / 2;
    const bottom = p.y + p.h;
    const overPit = !s.ground.some((g) => cx > g.x && cx < g.x + g.w);
    const overDeadly = s.platforms.some((o) =>
      o.x + o.w >= cx - 8 && o.x <= cx + 8 &&
      o.block === "deadly" && !o.broken &&
      cx > o.x - 8 && cx < o.x + o.w + 8 && bottom < o.y + 60);
    s.airRisk = overDeadly ? "deadly" : overPit ? "pit" : s.airRisk;
  }
  // Landing cleanly after airborne-over-hazard = style bonus.
  if (p.grounded && !wasGrounded && s.airRisk) {
    const what = s.airRisk;
    addPoints(s, 40);
    s.score.combo++;
    s.score.comboTimer = COMBO.WINDOW;
    s.score.maxCombo = Math.max(s.score.maxCombo, s.score.combo);
    floater(s, p.x + p.w / 2, p.y - 8, what === "deadly" ? "CLOSE! +40" : "STYLE +40");
    emit(s, { type: "style", what });
  }
  if (p.grounded || jet || balloon) s.airRisk = null;

  // ---- block hazards (skipped while flying, ghosting or phasing)
  const phased = ghost || s.effects.phase > 0 || s.effects.skate > 0 || s.effects.fourza > 0;
  if (!jet && !balloon && !phased) {
    const hit: Rect = {
      x: p.x + PLAYER.HITBOX_INSET, y: p.y + 4, w: p.w - PLAYER.HITBOX_INSET * 2, h: p.h - 4,
    };
    for (const o of s.platforms) {
      // Near-miss: cleared a deadly block closely — small bonus, once each.
      if (o.block === "deadly" && !o.broken && !o.nearMiss && !overlap(hit, o)) {
        const beside = p.x + p.w > o.x - 4 && p.x < o.x + o.w + 4;
        const above = p.y + p.h < o.y + 24;
        if (beside && above) {
          o.nearMiss = true;
          addPoints(s, 15);
          s.score.combo++;
          s.score.comboTimer = COMBO.WINDOW;
          s.score.maxCombo = Math.max(s.score.maxCombo, s.score.combo);
          floater(s, p.x + p.w / 2, p.y - 8, "CLOSE! +15", "#7DD3FC");
          emit(s, { type: "style", what: "deadly" });
        }
      }
      if (o.broken || o.x + o.w < hit.x - 16 || o.x > hit.x + hit.w + 16) continue;
      if (!overlap(hit, o)) continue;
      // Only the red hazard hurts — normal/fragile/roof blocks are pure
      // platforms. Zebla cans are different: touching one ANYWHERE (not just
      // the top) bounces Siki up and breaks it — that's the one-bounce trash.
      if (o.block === "fragile") {
        breakPlatform(s, o);
        p.vy = Math.min(p.vy, -PHYS.JUMP_V * 0.8 * (s.exhausted ? ENERGY.EXHAUSTED_JUMP : 1));
        p.grounded = false;
        p.coyote = 0;
      } else if (o.block === "deadly") {
        damage(s, DAMAGE.DEADLY, "deadly", COP.HIT_CLOSE * 0.6);
      }
    }
  }

  // ---- fell into a pit
  if (p.y > WORLD.H + 40) {
    const dealt = DAMAGE.PIT * LEVEL.damageMul;
    s.hp = Math.max(0, s.hp - dealt);
    s.energy = Math.max(0, s.energy - ENERGY.PIT);
    if (s.energy <= 0 && !s.exhausted) {
      s.exhausted = true;
      emit(s, { type: "exhausted" });
    }
    s.score.hits++;
    s.score.combo = 0;
    s.cop.gap -= COP.PIT_CLOSE / LEVEL.copPatience;
    s.shake = Math.min(0.7, s.shake + 0.45);
    burst(s, p.x + p.w / 2, WORLD.GROUND_Y, "#38BDF8", 16, 220, 6); // splash
    emit(s, { type: "hurt", source: "pit", amount: dealt });
    if (s.hp > 0) respawnAfterPit(s);
  }

  // ---- pickups
  const body: Rect = { x: p.x, y: p.y, w: p.w, h: p.h };
  for (const k of s.pickups) {
    if (k.taken) continue;
    if (k.x + k.w < body.x - MAGNET_RADIUS - 40 || k.x > body.x + body.w + MAGNET_RADIUS + 40) continue;
    if (s.effects.magnet > 0) {
      const dx = body.x + body.w / 2 - (k.x + k.w / 2);
      const dy = body.y + body.h / 2 - (k.y + k.h / 2);
      const d = Math.hypot(dx, dy);
      if (d < MAGNET_RADIUS && d > 1) {
        const pull = (1 - d / MAGNET_RADIUS) * 900 + 300;
        k.x += (dx / d) * pull * dt;
        k.y += (dy / d) * pull * dt;
      }
    }
    if (overlap(body, k)) {
      k.taken = true;
      if (k.kind === "coin") {
        s.score.coins++;
        s.score.combo++;
        s.score.comboTimer = COMBO.WINDOW;
        s.score.maxCombo = Math.max(s.score.maxCombo, s.score.combo);
        addPoints(s, COMBO.COIN_POINTS);
        s.energy = Math.min(ENERGY.MAX, s.energy + ENERGY.COIN);
        emit(s, { type: "coin", combo: s.score.combo });
      } else if (k.kind === "ally" && k.ally) {
        applyAlly(s, k.ally);
      } else if (k.kind === "item" && k.item) {
        applyItem(s, k.item);
      } else {
        applyLoot(s, pickWeighted(s, LOOT_TABLE).kind);
        addPoints(s, 50);
      }
    }
  }

  // ---- cop state machine (arcade rhythm: grace -> alarm -> hunt -> cooldown)
  const cop = s.cop;
  const distM = Math.max(0, Math.floor(p.x / WORLD.PX_PER_METER));
  if (cop.mode === "away") {
    if (distM >= COP.START_METERS) {
      cop.timer -= dt;
      cop.gap = COP.AWAY_GAP;
      if (cop.timer <= 0) startHunt(s);
    } else {
      cop.timer = COP.FIRST_DELAY;
      cop.gap = COP.AWAY_GAP;
    }
  } else {
    cop.timer -= dt;
    if (cop.mode === "incoming") {
      // During the alarm he runs in from off-screen to the left edge.
      const t = Math.max(0, cop.timer / COP.WARN_TIME);
      cop.gap = COP.ENTER_GAP + (COP.AWAY_GAP - COP.ENTER_GAP) * t;
      if (cop.timer <= 0) {
        cop.mode = "chase";
        cop.timer = COP.CHASE_TIME;
        cop.gap = COP.ENTER_GAP;
        cop.alert = false;
        cop.sprint = 0;
        cop.surge = COP.SURGE_EVERY * 0.55;
        emit(s, { type: "cop_chase" });
      }
    } else if (cop.mode === "chase") {
      if (cop.timer <= 0) {
        cop.mode = "break";
        cop.timer = COP.BREAK_MIN + nextRand(s) * (COP.BREAK_MAX - COP.BREAK_MIN);
        cop.alert = false;
        emit(s, { type: "cop_leave" });
      }
    } else if (cop.mode === "break" && cop.timer <= 0) {
      startHunt(s);
    }
  }

  if (cop.mode === "chase") {
    const heat = Math.min(1, distM / 800);
    const frozen = cop.distract > 0 || cop.stun > 0;
    cop.sprint = Math.max(0, cop.sprint - dt);
    cop.surge = Math.max(0, cop.surge - dt);
    if (!frozen && cop.surge <= 0 && cop.sprint <= 0) {
      cop.surge = COP.SURGE_EVERY + nextRand(s) * 0.7;
      cop.sprint = COP.SURGE_TIME;
    }
    // Clean running: he holds Siki's pace and slowly loses ground. He only
    // gets faster during short siren bursts or while Siki is hurt/stumbled.
    const pace = cop.kind === "sari3a" ? 1.28 : cop.kind === "faj3a" ? 1.06 : 0.84;
    let growth = cop.kind === "faj3a" ? -12 : COP.CLEAN_RECOVER;
    if (p.slow > 0 && !frozen) growth = -COP.SLOW_CLOSE * pace / LEVEL.copPatience;
    else if (cop.sprint > 0 && !frozen) {
      const sprintMultiplier = cop.kind === "sari3a" ? 1.38 : cop.kind === "faj3a" ? 1.08 : 0.92;
      growth = -COP.PRESSURE * (1 + heat * 0.5) * pace * sprintMultiplier / LEVEL.copPatience;
    }
    if (ghost) growth = COP.GHOST_RECOVER;
    if (jet) growth = COP.JET_RECOVER;
    if (balloon) growth = Math.max(growth, COP.JET_RECOVER * 0.75);
    if (s.effects.fourza > 0) growth = Math.max(growth, COP.JET_RECOVER * 0.8);
    if (s.effects.skate > 0) growth = Math.max(growth, COP.JET_RECOVER * 0.5);
    if (s.effects.calm > 0 && growth < 0) growth *= 0.35;
    if (cop.distract > 0) growth = Math.max(growth, COP.DISTRACT_RECOVER);
    if (cop.stun > 0) growth = Math.max(growth, COP.STUN_RECOVER);
    // Standing still is dangerous: the cop runs him down — and he does NOT
    // stop until the bust. He stays in full sprint the whole way.
    if (s.playerFwd < LEVEL.baseSpeed * 0.4 && s.playerFwd > -LEVEL.baseSpeed * 0.2) {
      growth = Math.min(growth, -COP.PRESSURE * 1.1 * pace / LEVEL.copPatience);
      if (!frozen) cop.sprint = Math.max(cop.sprint, 0.5);
    }
    // Desperation: once he's inside ~110px he stops pacing and flat-out
    // sprints — the end of a hunt should feel like he's diving for you.
    if (cop.gap < 110 && !frozen) {
      growth = Math.min(growth, -COP.PRESSURE * 1.5 * pace / LEVEL.copPatience);
      cop.sprint = Math.max(cop.sprint, 0.6);
    }
    // Backing away is NOT a free escape anymore: he still gains ground,
    // just slower than a clean forward run. Only real escapes (ghost, jet,
    // fourza — growth above clean pace) still shake him off.
    if (s.playerFwd < -LEVEL.baseSpeed * 0.35 && growth < COP.CLEAN_RECOVER) {
      growth = Math.max(growth, -COP.PRESSURE * 0.45 * pace / LEVEL.copPatience);
    }
    cop.gap = Math.min(COP.MAX_GAP + COP.BOOST_CAP, cop.gap + growth * dt);
    if (!cop.alert && cop.gap < COP.ALERT_GAP) {
      cop.alert = true;
      emit(s, { type: "cop_alert" });
    }
  } else if (cop.mode !== "incoming") {
    cop.gap = Math.min(COP.AWAY_GAP, cop.gap + COP.BREAK_RECOVER * dt);
  }
  cop.gap = Math.max(0, cop.gap);
  // The cop has his own legs: during a hunt he only runs FORWARD toward his
  // mark — he never moonwalks backward when Siki retreats (he just holds his
  // ground and the gap logic decides if he still catches you). On cooldown he
  // is allowed to drift back off-screen to the left.
  const targetX = p.x - cop.gap;
  const chaseLegMultiplier = cop.kind === "sari3a" ? 1.32 : cop.kind === "faj3a" ? 1.04 : 0.86;
  const maxStep = s.speed * chaseLegMultiplier * dt; // fast enough that a bust is always visible
  const chaseDir = targetX >= cop.x ? 1 : -1;
  const frozen = cop.stun > 0 || cop.distract > 0; // ally fight: pinned down
  if (frozen) {
    // holds his ground — no pursuit movement at all
  } else if (cop.mode === "break" || cop.mode === "away") {
    cop.x += Math.max(-maxStep * 0.4, Math.min(maxStep * 0.4, targetX - cop.x));
  } else {
    // Chase & incoming: pursue in BOTH directions — he falls back and runs
    // the other way when Siki retreats left, a bit slower than his sprint
    // so backpedaling buys a little time but never shakes him off.
    cop.x += Math.max(-maxStep * 0.45, Math.min(maxStep, targetX - cop.x));
  }

  // ---- the cop runs the same route as Siki: he stands on rooftops, walks
  // off ledges, smashes zeblas, and only jumps when a pit, an obstacle or
  // Siki's own platform actually requires it — never randomly.
  cop.hopCd = Math.max(0, cop.hopCd - dt);
  const copCX = cop.x + 23; // centre of his ~46u hitbox

  // Standable surfaces under his centre, as "alt" (height above the street).
  // Deadly blocks and zebla cans are not standable — he smashes those below.
  const surfAlts: number[] = [];
  for (const g of s.ground) {
    if (copCX > g.x && copCX < g.x + g.w) surfAlts.push(0);
  }
  for (const o of s.platforms) {
    if (o.broken || o.block === "deadly" || o.block === "fragile") continue;
    if (copCX > o.x && copCX < o.x + o.w) surfAlts.push(WORLD.GROUND_Y - o.y);
  }
  // Highest surface at or below his feet — what he is currently standing on.
  let supAlt = -1;
  for (const a of surfAlts) if (a <= cop.alt + 6 && a > supAlt) supAlt = a;
  const grounded = cop.vy === 0 && supAlt >= 0 && Math.abs(cop.alt - supAlt) < 1;

  if (!grounded) {
    const prevAlt = cop.alt;
    cop.vy += PHYS.GRAVITY * 0.9 * dt;
    cop.alt -= cop.vy * dt; // vy < 0 rises
    if (cop.vy > 0) {
      // Landing: highest surface top his feet crossed while falling.
      let landAlt = -1;
      for (const a of surfAlts) {
        if (prevAlt >= a - 2 && cop.alt <= a && a > landAlt) landAlt = a;
      }
      if (landAlt >= 0) {
        cop.alt = landAlt;
        cop.vy = 0;
        cop.hopCd = 0.3;
        burst(s, copCX, WORLD.GROUND_Y - landAlt, "#94A3B8", 4, 70, 3); // landing dust
      }
    }
    if (cop.alt < -50) { cop.alt = 0; cop.vy = 0; } // fell in a pit — reset to street level
  } else {
    cop.vy = 0;
    cop.alt = supAlt;
    // Footstep dust while he's in a sprint burst — sells the pursuit speed.
    cop.dustT -= dt;
    if (cop.mode !== "away" && cop.sprint > 0 && cop.dustT <= 0) {
      cop.dustT = 0.07;
      burst(s, copCX - chaseDir * 14, WORLD.GROUND_Y - cop.alt - 2, "#94A3B8", 1, 60, 2.6);
    }
  }

  // ---- deliberate hops (grounded only, never during "away")
  if (cop.hopCd <= 0 && cop.mode !== "away" && grounded) {
    const copSpeed = s.speed * 3 * (chaseDir < 0 ? 0.55 : 1);
    const look = copSpeed * 0.42 + 30; // ~distance to reach apex
    const front = chaseDir > 0 ? cop.x + 46 : cop.x - 4;
    const feetY = WORLD.GROUND_Y - cop.alt;
    let jump = false;

    // 1) Pit ahead — only matters while he's on street level.
    if (supAlt < 8) {
      const seg = s.ground.find((g) => front > g.x - 10 && front < g.x + g.w + 10);
      if (!seg || seg.x + seg.w < front + look * 0.6) jump = true;
    }

    // 2) A block dead ahead that his body would run into.
    if (!jump) {
      for (const o of s.platforms) {
        if (o.broken || o.block === "fragile") continue;
        const inPath = chaseDir > 0
          ? o.x > front - 8 && o.x < front + look
          : o.x + o.w < front + 8 && o.x + o.w > front - look;
        if (inPath && o.y + o.h > feetY - 56 && o.y < feetY - 8) { jump = true; break; }
      }
    }

    // 3) Mount the platform Siki is standing on — he follows him up.
    if (!jump) {
      const pCX = p.x + p.w / 2;
      const pFeet = p.y + p.h;
      for (const o of s.platforms) {
        if (o.broken || o.block === "deadly" || o.block === "fragile") continue;
        if (!(pCX > o.x && pCX < o.x + o.w) || Math.abs(o.y - pFeet) > 8) continue;
        if (feetY - o.y > 115 || feetY - o.y < 4) continue; // unreachable or same level
        const needAlt = WORLD.GROUND_Y - o.y;
        if (Math.abs(needAlt - cop.alt) < 4) continue; // already up there
        const dEdge = chaseDir > 0 ? o.x - copCX : copCX - (o.x + o.w);
        if (dEdge < -10) {
          if (copCX > o.x - 6 && copCX < o.x + o.w + 6) jump = true; // underneath — hop onto it
        } else if (dEdge <= look * 0.8) {
          jump = true;
        }
        break;
      }
    }

    if (jump) cop.vy = -COP.JUMP_V;
  }

  // Zebla cans don't stop the cop — he smashes straight through them.
  if (cop.mode !== "away") {
    const feetY = WORLD.GROUND_Y - cop.alt;
    for (const o of s.platforms) {
      if (o.block !== "fragile" || o.broken) continue;
      if (copCX > o.x - 4 && copCX < o.x + o.w + 4 && feetY > o.y && feetY - 56 < o.y + o.h) {
        breakPlatform(s, o);
        if (cop.vy >= 0) cop.vy = -380; // little hop over the wreck
        break;
      }
    }
  }

  // ---- distance score
  const m = meters(s);
  if (m > s.stats.meters) {
    addPoints(s, (m - s.stats.meters) * 1);
    s.stats.meters = m;
  }
  // ---- stations: reaching a city milestone triggers the arm-of-honor pose
  while (s.nextStation < STATIONS.length && m >= STATIONS[s.nextStation].m) {
    const st = STATIONS[s.nextStation++];
    s.poseT = STATION_POSE_TIME;
    s.toast = { text: st.name, ttl: STATION_TOAST_TIME };
    emit(s, { type: "station", name: st.name });
  }
  if (s.poseT > 0) s.poseT = Math.max(0, s.poseT - dt);
  if (s.toast) {
    s.toast.ttl -= dt;
    if (s.toast.ttl <= 0) s.toast = null;
  }
  if (!s.announcedBest && s.bestMeters > 0 && m > s.bestMeters) {
    s.announcedBest = true;
    emit(s, { type: "new_best_distance" });
  }

  // ---- camera & world: camera follows Siki with a little lag so quick
  // strafes show him off-centre; when he stops, the world stops too.
  // When Siki runs left he "turns around" — the anchor eases toward screen
  // centre so the pose glides instead of the camera lurching on every flip.
  const anchorTarget = p.vx < -20 ? s.viewW * 0.5 : WORLD.PLAYER_SCREEN_X;
  s.camAnchor += (anchorTarget - s.camAnchor) * (1 - Math.exp(-6 * dt));
  const camTarget = p.x - s.camAnchor;
  // Catch up much faster when Siki runs LEFT so he stays near centre-screen
  // instead of drifting toward the left edge.
  const camRate = camTarget < s.camX ? 16 : 8;
  s.camX += (camTarget - s.camX) * (1 - Math.exp(-camRate * dt));

  // ---- smoothed forward speed (cop pressures a stopped player)
  const instFwd = dt > 0 ? (p.x - s.prevX) / dt : 0;
  s.playerFwd += (instFwd - s.playerFwd) * Math.min(1, 6 * dt);
  s.prevX = p.x;
  generateAhead(s);
  cleanup(s);

  // ---- end conditions
  if (s.hp <= 0) endRun(s, "bled_out");
  else if (s.cop.mode === "chase" && s.cop.gap <= COP.CATCH_GAP) endRun(s, "busted");
}

export function xpForRun(s: GameState) {
  const raw = s.stats.meters / 10 + s.score.coins * 0.5 + s.score.maxCombo + s.score.powerups * 2;
  return Math.floor(raw * LEVEL.xpMul);
}

function endRun(s: GameState, reason: "busted" | "bled_out") {
  s.status = "over";
  s.stats = {
    meters: s.stats.meters,
    coins: s.score.coins,
    maxCombo: s.score.maxCombo,
    hits: s.score.hits,
    powerups: s.score.powerups,
    allies: s.score.allies,
    seconds: Math.round(s.time),
    points: Math.floor(s.score.points),
    xp: xpForRun(s),
    reason,
    cop: s.cop.kind,
  };
  emit(s, { type: "game_over", reason });
}

/** Call once per frame after reading events. */
export function drainEvents(s: GameState): GameEvent[] {
  if (s.events.length === 0) return s.events;
  const out = s.events;
  s.events = [];
  return out;
}

export function levelFromXp(xp: number) {
  // level n needs 100 * n^1.5 cumulative xp
  let lvl = 1;
  while (xp >= Math.floor(100 * Math.pow(lvl, 1.5))) lvl++;
  return { level: lvl, next: Math.floor(100 * Math.pow(lvl, 1.5)), prev: lvl === 1 ? 0 : Math.floor(100 * Math.pow(lvl - 1, 1.5)) };
}
