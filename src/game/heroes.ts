import type { EffectKind } from "./config";

// The hero roster. Siki is the starter; the rest are bought with coins and
// gated behind runner level. Stats are multiplicative bonuses applied in
// engine.step — perks are mechanical, not just text.
export type HeroId = "siki" | "krid" | "damz" | "boz" | "sandy" | "khazzar" | "susie";

export interface HeroDef {
  id: HeroId;
  label: string;
  title: string;
  desc: string;
  perk: string; // one-line mechanical summary for cards
  img: string; // sprite key
  color: string; // sprite tint in-game
  cost: { lvl: number; coins: number }; // lvl 1 + 0 coins = starter
  hpBonus?: number;
  speedMul?: number; // multiplies PHYS.RUN_SPEED
  jumpMul?: number; // multiplies PHYS.JUMP_V
  energyMul?: number; // >1 drains stamina faster
  startEffect?: { kind: EffectKind; time: number }; // free boost at run start
  pity?: number; // overrides the loot pity threshold (Khazzar)
}

export const HEROES: Record<HeroId, HeroDef> = {
  siki: {
    id: "siki", label: "SIKI", title: "THE RUNNER", img: "guideSiki", color: "#F97316",
    desc: "The original. Siki adapts to everything Siki City throws — loot, allies, rooftops and all three cops. No bonuses, no weaknesses: pure balance.",
    perk: "Balanced — no bonuses, no weaknesses",
    cost: { lvl: 1, coins: 0 },
  },
  krid: {
    id: "krid", label: "KRID", title: "PARACHUTE KID", img: "krid", color: "#0EA5E9",
    desc: "Krid never runs a route without his parachute. Every run starts with a few seconds of float — drift over the first obstacles and land wherever you want.",
    perk: "Starts every run with BALLOON (parachute float)",
    cost: { lvl: 3, coins: 250 },
    startEffect: { kind: "balloon", time: 6 },
  },
  damz: {
    id: "damz", label: "DAMZ", title: "MOTO FIRST", img: "allyDamz", color: "#F59E0B",
    desc: "Damz warmups the engine before the flag drops. Every run launches with a burst of fourza speed — clear the dangerous opening stretch while the cops are still waking up.",
    perk: "Starts every run with FOURZA speed burst",
    cost: { lvl: 2, coins: 200 },
    startEffect: { kind: "fourza", time: 5 },
  },
  boz: {
    id: "boz", label: "BOZ", title: "THE WALL", img: "allyBoz", color: "#DC2626",
    desc: "Boz doesn't dodge hits — he absorbs them. +30 max blood makes him the tank pick for players who'd rather trade damage than thread every gap.",
    perk: "+30 max blood — the tank",
    cost: { lvl: 2, coins: 250 },
    hpBonus: 30,
  },
  sandy: {
    id: "sandy", label: "SANDY", title: " STREET SPRINTER", img: "allySandy", color: "#22C55E",
    desc: "Sandy is pure acceleration — noticeably faster on the ground, but his lungs can't keep up and stamina drains faster. For players who live on the edge.",
    perk: "+12% run speed, drains energy 30% faster",
    cost: { lvl: 4, coins: 400 },
    speedMul: 1.12,
    energyMul: 1.3,
  },
  khazzar: {
    id: "khazzar", label: "KHAZZAR", title: "THE DEALER", img: "allyKhazzar", color: "#A855F7",
    desc: "Khazzar opens every run with a magnet and — more importantly — his connections mean rare drops come around much faster. The pity timer hits at 8 pickups instead of 12.",
    perk: "Starts with MAGNET + rare drops ~40% sooner",
    cost: { lvl: 5, coins: 500 },
    startEffect: { kind: "magnet", time: 6 },
    pity: 8,
  },
  susie: {
    id: "susie", label: "SUSIE", title: "THE FIXER", img: "allySusie", color: "#EC4899",
    desc: "Susie doesn't run alone — she packs a shield in her bag. Every run starts protected, absorbing the first hit that would have cost blood.",
    perk: "Starts every run with a SHIELD",
    cost: { lvl: 3, coins: 350 },
    startEffect: { kind: "shield", time: 8 },
  },
};

export const HERO_ORDER: HeroId[] = ["siki", "krid", "damz", "boz", "sandy", "khazzar", "susie"];

export function heroUnlocked(save: { unlockedHeroes: HeroId[] }, id: HeroId) {
  return save.unlockedHeroes.includes(id);
}

export function heroAffordable(save: { coins: number }, id: HeroId, lvl: number) {
  const c = HEROES[id].cost;
  return lvl >= c.lvl && save.coins >= c.coins;
}
