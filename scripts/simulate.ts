// Headless bot run: npx tsx scripts/simulate.ts
import { createGame, createInput, startGame, step, drainEvents, meters } from "../src/game/engine";
import { WORLD } from "../src/game/config";

function bot(s: ReturnType<typeof createGame>, input: ReturnType<typeof createInput>) {
  const p = s.player;
  const look = 120 + s.speed * 0.28; // px ahead to react
  input.jumpHeld = false;
  input.tiltX = 1; // hold right — Siki only moves when driven
  if (s.effects.jetpack > 0) {
    const targetY = WORLD.GROUND_Y - 110;
    input.tiltY = p.y > targetY ? 1 : -1;
    return;
  }
  const ahead = (x: number, w: number) => x < p.x + p.w + look && x + w > p.x + p.w;
  let danger = false;
  for (const o of s.platforms) {
    if (o.broken) continue;
    if (ahead(o.x, o.w) && o.y + o.h > p.y + 8) danger = true;
  }
  // pit: current ground ends soon and the next one is a real gap
  const cur = s.ground.find((g) => g.x <= p.x + p.w / 2 && g.x + g.w > p.x + p.w / 2);
  if (cur && cur.x + cur.w - (p.x + p.w) < look * 0.55) {
    const nxt = s.ground.find((g) => g.x > cur.x + cur.w - 1 && g.x - (cur.x + cur.w) > 5);
    if (nxt) danger = true;
  }
  if (danger && p.grounded) { input.jumpPressed = true; input.jumpHeld = true; }
  if (!p.grounded && p.vy < 0) input.jumpHeld = true;
}

let failures = 0;
const results: number[] = [];
const reasons: Record<string, number> = {};
for (let seed = 1; seed <= 30; seed++) {
  const s = createGame({ seed });
  const input = createInput();
  startGame(s);
  let frames = 0;
  while (s.status === "running" && frames < 60 * 600) {
    bot(s, input);
    step(s, 1 / 60, input);
    drainEvents(s);
    frames++;
    if (!Number.isFinite(s.player.x) || !Number.isFinite(s.hp)) { console.log("NaN!"); failures++; break; }
  }
  results.push(meters(s));
  const r = s.stats.reason ?? "timeout";
  reasons[r] = (reasons[r] ?? 0) + 1;
}
const avg = Math.round(results.reduce((a, b) => a + b, 0) / results.length);
console.log(`avg ${avg}m  min ${Math.min(...results)}m  max ${Math.max(...results)}m  ends:`, reasons);
process.exit(failures ? 1 : 0);
