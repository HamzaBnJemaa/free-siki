import { hashString, nextRand } from "./rng";
import type { RunStats } from "./types";

export interface Challenge {
  id: string;
  label: string;
  stat: keyof Pick<RunStats, "meters" | "coins" | "maxCombo" | "powerups" | "points">;
  target: number;
  rewardXp: number;
}

const TEMPLATES: Omit<Challenge, "id">[] = [
  { label: "Run 500 m in one go", stat: "meters", target: 500, rewardXp: 60 },
  { label: "Run 1000 m in one go", stat: "meters", target: 1000, rewardXp: 140 },
  { label: "Collect 60 coins in a run", stat: "coins", target: 60, rewardXp: 50 },
  { label: "Collect 120 coins in a run", stat: "coins", target: 120, rewardXp: 120 },
  { label: "Reach a x20 combo", stat: "maxCombo", target: 20, rewardXp: 70 },
  { label: "Grab 3 loot bottles in a run", stat: "powerups", target: 3, rewardXp: 60 },
  { label: "Score 5000 points", stat: "points", target: 5000, rewardXp: 90 },
];

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Same 3 challenges for everyone on a given day. */
export function dailyChallenges(dateKey = todayKey()): Challenge[] {
  const seed = { rng: hashString(dateKey) | 0 };
  const pool = [...TEMPLATES];
  const out: Challenge[] = [];
  while (out.length < 3 && pool.length) {
    const i = Math.floor(nextRand(seed) * pool.length);
    const [t] = pool.splice(i, 1);
    out.push({ ...t, id: `${dateKey}:${t.stat}:${t.target}` });
  }
  return out;
}

export function completedBy(stats: RunStats, list: Challenge[], alreadyDone: string[]) {
  return list.filter((c) => !alreadyDone.includes(c.id) && stats[c.stat] >= c.target);
}
