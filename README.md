# FREESIKI

An endless-runner mobile game set in **Siki City** — a Tunisian street-jumping
doodle-runner where you play a wanted runner escaping the cops. Built with
**Expo / React Native** (SDK 58).

> You have hero characters that run from the cops. Each hero has its own
> description, perks and unlock requirements — bought with coins and gated
> behind runner level.

## Screens

- **Menu** — title, wallet/level, equipped-runner card, stats, quick nav.
- **Heroes (RUNNERS tab)** — character select; equip any unlocked runner.
- **Field Guide (FIELD GUIDE tab)** — every character, cop, ally, loot, block
  and train station documented. Also reachable in-game from the pause sheet.
- **Shop** — spend coins to unlock new runners.
- **Settings** — haptics and tilt-steering toggles.

## Heroes

Heroes are unlocked with **coins + runner level** (`src/game/heroes.ts`).
Each has a mechanical perk, not just stats:

| Hero | Unlock | Perk |
| --- | --- | --- |
| **Siki** | starter | Balanced — adapts to loot, allies, rooftops and all cops |
| **Damz** | Lv 2, 200 coins | Starts each run with a FOURZA speed burst |
| **Boz** | Lv 2, 250 coins | +30 max blood — the tank |
| **Krid** | Lv 3, 250 coins | Starts with BALLOON parachute float (own run animation) |
| **Susie** | Lv 3, 350 coins | Starts each run with a SHIELD |
| **Sandy** | Lv 4, 400 coins | +12% speed, drains energy 30% faster |
| **Khazzar** | Lv 5, 500 coins | Starts with MAGNET; rare drops ~40% sooner (pity 8 vs 10) |

## Cops

Cops spawn after a delay, sound a **2-second alarm**, then chase. They jump,
follow rooftops and pressure you when you stop — they don't depend on your
velocity, they pursue smartly. Each hunt rolls one of three:

- **Sari3a** — the fast cop. High sprint pressure, but takes full ally/damage pressure.
- **Lo9lo9** — slower, but shrugs off ~50% of ally pressure and block damage.
- **Faj3a** — the undercover cop. Plain clothes, trails visibly with a "?"
  marker, closes his gap, then reveals when he's on your heels.

## Allies

Allies spawn as pickups on the street and rooftops — rarer than loot. They
grant points plus mechanical help (`src/game/config.ts` → `ALLIES`):

- **Rettila** — shield for a time
- **Tamsouh** — loot magnet
- **Namoussa** — fly/mosquito wave distracts the cop
- **Boz** — pins the cop 8s · **Bozza** — pins 5s (cop recovers a bit)
- **Zangodcha** — serves Sousou (big heal + energy)
- **Khazzar** — serves only the rarest drugs (exta / lsd / shrooms)
- **Susie** — distracts the cop to interact with her instead of chasing
- **Sandy** — Siki's girl, modest help
- **Mahboul Hlif (old man)** — 50/50 gamble: big points/shield/speed or a bad deal
- **Damz** — gives a FOURZA moto · **Krid** — gives a parachute
- **Bedis** — skater boy; grants the SKATE effect
- **5anfous** — energy, coins and a Joujou recovery pickup

## Loot

Drugs and gadgets spawn on the run (`ITEMS` in `config.ts`, rarity weights in
`spawner.ts`). Commons: celtia, gzez, joujou, felsa, express. Medium:
sousou, lyrica. Rares: chafra, lsd, cocaine, exta, skate, fourza.
**Shrooms is the rarest drug.** A pity timer guarantees a non-common drop
after ~10 common streaks (8 for Khazzar).

Effects include: heal/blood, energy restore, shield, magnet, double points,
calm (eases the cop), jetpack LSD trip, ghost shrooms invisibility, exta
chill (breaks the chase), skate/fourza speed + phase.

## Blocks

- 🟥 **Crimson / deadly** (`block5`) — hazard; touching drains blood + energy.
  Stop signs warn before it. Never land.
- 🟧 **Amber / fragile** (`block2`, the *zebla* trash can) — one bounce, then shatters.
- 🟩 **Emerald / roof** — wide safe rooftop to run across.
- 🟦 **Sky / block4**, 🟦 **Teal / block3**, 🟦 **Teal / block** — normal platforms.

**TN sneakers** are spring pads hidden on platforms — `tn`…`tn6`, each with a
stronger bounce plus extras (phase, shield, boost, magnet).

## Stations — Siki City train line

Every distance milestone drops a city sign; reaching it triggers Siki's
arm-of-honor pose (`sikifagoussa`) and a station toast. From Riadh at 600m to
Centre Ville at 13 000m — 18 stations (see `STATIONS` in `config.ts`).

## Tech notes

- Game logic is pure TypeScript and screen-free: `src/game/engine.ts` steps a
  `GameState` with an `Input`; `src/render/GameView.tsx` draws it; screens in
  `src/screens/` wire input, HUD and persistence.
- All tunables live in `src/game/config.ts`.
- Animated GIFs are **baked to PNG frame sequences** (`assets/*_N.png`) and
  cycled by game time — Fresco's animated drawables decoded every frame and
  caused hitches.
- Save data (coins, XP, level, unlocked heroes) persists via AsyncStorage
  (`src/services/storage.ts`).

## Commands

```bash
npx expo start        # dev server
npx tsc --noEmit      # typecheck
npx expo lint         # lint
npx expo-doctor       # diagnose dependency/config issues
```
