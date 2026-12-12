// Tiny seedable RNG (mulberry32) so runs can be replayed / daily-seeded.
export function nextRand(state: { rng: number }): number {
  state.rng = (state.rng + 0x6d2b79f5) | 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function range(s: { rng: number }, a: number, b: number) {
  return a + nextRand(s) * (b - a);
}

export function pickWeighted<T extends { weight: number }>(s: { rng: number }, items: T[]): T {
  const total = items.reduce((n, i) => n + i.weight, 0);
  let r = nextRand(s) * total;
  for (const it of items) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
