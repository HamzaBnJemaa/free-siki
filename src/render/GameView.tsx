import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { COLORS, SPRITES } from "../assets/sprites";
import { COP, STATIONS, WORLD } from "../game/config";
import type { AllyId, ItemKind } from "../game/config";
import type { GameState } from "../game/types";
import { HEROES } from "../game/heroes";
import { Sprite } from "./Sprite";

interface Props {
  state: GameState;
  width: number;
  height: number;
}

const ALLY_SPRITES: Record<AllyId, keyof typeof SPRITES> = {
  boz: "allyBoz",
  bozza: "allyBozza",
  susie: "allySusie",
  sandy: "allySandy",
  khazzar: "allyKhazzar",
  damz: "allyDamz",
  azpi: "allyAzpi",
  krid: "krid",
  rettila: "rettila",
  tamsouh: "tamsouh",
  namoussa: "namoussa",
  oldman: "oldman",
  bedis: "bedis",
  "5anfous": "ally5anfous",
};

const ITEM_SPRITES: Record<ItemKind, keyof typeof SPRITES> = {
  celtia: "celtia", gzez: "gzez", joujou: "joujou", felsa: "felsa",
  express: "express", chafra: "chafra",
  lyrica: "lyrica", sousou: "sousou", lsd: "lsd", shrooms: "shrooms",
  cocaine: "cocaine", exta: "exta", skate: "skate", fourza: "fourza",
};
// width/height of each pickup source image so loot keeps its own aspect at one height.
const PICKUP_ASPECT: Record<string, number> = {
  coin: 3,
  loot: 384 / 256,
  celtia: 256 / 384, gzez: 192 / 384, joujou: 216 / 384, felsa: 384 / 256,
  express: 214 / 384, chafra: 346 / 384,
  lyrica: 560 / 280, sousou: 384 / 256, lsd: 351 / 384, shrooms: 520 / 346,
  cocaine: 520 / 346, exta: 512 / 341, skate: 400 / 420, fourza: 400 / 420,
  allyBoz: 280 / 420, allyBozza: 280 / 420, allySusie: 280 / 420, allySandy: 408 / 428,
  allyKhazzar: 280 / 420, allyDamz: 1024 / 1536, allyAzpi: 280 / 420, krid: 1024 / 1536,
  rettila: 276 / 420, tamsouh: 280 / 420, namoussa: 280 / 420, oldman: 280 / 420,
  bedis: 1024 / 1536, ally5anfous: 1024 / 1536,
};
const LOOT_H = 46; // world units tall for every non-coin pickup

const STREET_SPRITES = ["street1"] as const;
const STREET_ART = [{ surface: 324, bottom: 528 }] as const;
const STREET_BELOW = WORLD.H - WORLD.GROUND_Y + 15;

export function GameView({ state: s, width, height }: Props) {
  const scale = height / WORLD.H;
  // Screen shake on hits — world-space offset, HUD stays calm.
  // (Deterministic jitter from s.time — Math.random is banned in render.)
  const shakeX = s.shake > 0 ? (Math.sin(s.time * 91) + Math.sin(s.time * 57)) * 0.5 * s.shake * 14 : 0;
  const cam = s.camX + shakeX;
  const vx = (x: number) => (x - cam) * scale;
  const vy = (y: number) => y * scale;
  const visible = (x: number, w: number) => x + w >= cam - 40 && x <= cam + width / scale + 40;
  const p = s.player;
  const ghost = s.effects.ghost > 0;
  const flicker = p.invuln > 0 && Math.floor(s.time * 20) % 2 === 0;
  // Animated runners use a slightly oversized box, bottom-aligned to the hitbox.
  const sikiSize = p.h * 1.25 * scale;
  const sq = p.squash;
  // GIF frame cycling replaces animated drawables (they decoded every frame).
  const frame = (base: string, n: number, ms: number) =>
    `${base}${Math.floor(s.time / (ms / 1000)) % n}` as keyof typeof SPRITES;
  // Siki and Krid have dedicated run cycles. Other unlockable runners use
  // their own portrait art with the same grounded/airborne body motion.
  const isSiki = s.hero === "siki";
  const isKrid = s.hero === "krid";
  const runBase = isKrid ? "kridRun" : s.effects.skate > 0 ? "sikiSkate" : "sikiRun";
  const runFrames = runBase === "sikiRun" ? 6 : 9;
  // Foot cadence follows actual movement; power-ups and strafing accelerate it.
  const runMs = Math.max(78, 150 - Math.min(72, Math.abs(p.vx) * 0.16) - (s.effects.boost > 0 || s.effects.fourza > 0 ? 14 : 0));
  const runFrame = frame(runBase, runFrames, runMs);
  const isMoving = p.anim === "run" || p.anim === "jump" || p.anim === "fall";
  const sikiName =
    isSiki && s.effects.fourza > 0 ? frame("sikiFourza", 9, 110)
    : isSiki && p.anim === "fly" ? "sikiFly"
    : isSiki && p.anim === "hurt" ? "sikiHurt"
    : isSiki && s.poseT > 0 ? frame("sikiPose", 8, 150)
    : isMoving && s.speed > 30 && (isSiki || isKrid) ? runFrame
    : isKrid ? "krid"
    : isSiki ? p.face < 0 ? "sikiLeft" : "sikiIdle"
    : HEROES[s.hero].img as keyof typeof SPRITES;
  // kridRun/sikiSkate frames are 512x341 (wide, like the cop gifs) — a square
  // box would shrink-wrap them. Widen the box by the frame aspect so the
  // character renders at the same height as Siki's square run frames.
  const wideRun = sikiName.startsWith("sikiFourza") || sikiName.startsWith("kridRun") || sikiName.startsWith("sikiSkate");
  const portraitRunner = !isSiki && !isKrid && !sikiName.startsWith("sikiFourza");
  const flipRun =
    (portraitRunner || sikiName.startsWith("sikiFourza") || sikiName.startsWith("sikiRun") || sikiName.startsWith("sikiSkate") || sikiName.startsWith("kridRun") || (isKrid && sikiName === "krid")) &&
    p.face < 0;
  const strideBob = portraitRunner && p.grounded && p.anim === "run" ? Math.sin(s.time * 17) * 2.4 * scale : 0;
  const bodyLean = portraitRunner
    ? p.anim === "jump" ? -7 : p.anim === "fall" ? 8 : Math.sin(s.time * 13) * 2.5 + p.vx * 0.008
    : p.bank * 10 + p.vx * 0.012 + Math.max(-6, Math.min(6, p.vy * 0.005));
  const sikiW = sikiSize * (1 + (1 - sq) * 0.55) * (wideRun ? 512 / 341 : portraitRunner ? 0.88 : 1);
  const sikiH = sikiSize * sq;
  const sikiX = vx(p.x) + (p.w * scale - sikiW) / 2;
  const sikiY = vy(p.y) + p.h * scale - sikiH + strideBob;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.sky, overflow: "hidden" }]} pointerEvents="none">
      <Sprite name="bgSky" x={0} y={0} w={width} h={height} color={COLORS.sky} radius={0} />

      {/* Original background train — crosses in front of south.png. */}
      {(() => {
        const PERIOD = 20;
        const LEAD = 0.9;
        const RUN = 4.4;
        const t = s.time % PERIOD;
        const dir = Math.floor(s.time / PERIOD) % 2 === 0 ? 1 : -1;
        const bottomPx = WORLD.GROUND_Y * scale;
        const th = 150 * scale;
        const tw = width * 0.9;
        const sx =
          t < LEAD || t > LEAD + RUN
            ? dir === 1 ? -tw - 20 : width + 20
            : dir === 1 ? -tw + ((t - LEAD) / RUN) * (width + tw * 2)
                        : width + tw - ((t - LEAD) / RUN) * (width + tw * 2);
        return <Sprite name="trino" x={sx} y={bottomPx - th} w={tw} h={th} fit="contain" />;
      })()}

      {/* Flashing police lights while Sari3a is coming */}
      {s.cop.mode === "incoming" && (() => {
        const redOn = Math.floor(s.time * 5) % 2 === 0;
        const y = 40;
        const size = 34;
        const cx = width / 2 - size / 2;
        return (
          <>
            <Sprite name="copLightRed" x={cx} y={y} w={size} h={size} opacity={redOn ? 1 : 0} radius={99} />
            <Sprite name="copLightBlue" x={cx} y={y} w={size} h={size} opacity={redOn ? 0 : 1} radius={99} />
          </>
        );
      })()}

      {/* Original continuous street tile — spans every pit gap. */}
      {(() => {
        const name = STREET_SPRITES[0];
        const art = STREET_ART[0];
        const vScale = STREET_BELOW / (art.bottom - art.surface);
        const tileW = 2172 * vScale;
        const imgH = 724 * vScale;
        const clipH = WORLD.H - WORLD.GROUND_Y + 30;
        const x0 = cam - 60;
        const x1 = cam + width / scale + 60;
        const tiles: number[] = [];
        for (let x = Math.floor(x0 / tileW) * tileW; x < x1; x += tileW) tiles.push(x);
        return (
          <View
            style={{
              position: "absolute",
              left: vx(x0),
              top: vy(WORLD.GROUND_Y),
              width: (x1 - x0) * scale,
              height: clipH * scale,
              overflow: "hidden",
              backgroundColor: COLORS.ground,
            }}
          >
            {tiles.map((tx) => (
              <Sprite
                key={tx}
                name={name}
                x={(tx - x0) * scale}
                y={-art.surface * vScale * scale}
                w={tileW * scale + 1}
                h={imgH * scale}
                color={COLORS.ground}
                radius={0}
                fit="stretch"
              />
            ))}
          </View>
        );
      })()}

      {/* Water flood in every pit gap — gelta stretched across the hole from
          street level to below the screen bottom. */}
      {(() => {
        const gs = [...s.ground].sort((a, b) => a.x - b.x);
        const out: React.ReactNode[] = [];
        const pitH = WORLD.H - WORLD.GROUND_Y + 30;
        for (let i = 0; i < gs.length - 1; i++) {
          const gapStart = gs[i].x + gs[i].w;
          const gapW = gs[i + 1].x - gapStart;
          if (gapW > 30 && visible(gapStart - 10, gapW + 20)) {
            // 1.4x oversized, centred on the gap — water spills over the
            // road edges so it doesn't read as a small strip in the hole.
            // Top edge sits ~12u above street level so the surface reads as
            // water sheeting over the road. Two gelta textures, picked per
            // gap (deterministic on gapStart so it doesn't flicker).
            const LIFT = 12;
            const ww = gapW * 1.4;
            const water = Math.floor(gapStart / 37) % 2 === 0 ? "gelta" : "gelta1";
            out.push(
              <Sprite
                key={`water-${gapStart}`}
                name={water as keyof typeof SPRITES}
                x={vx(gapStart - gapW * 0.2)}
                y={vy(WORLD.GROUND_Y - LIFT)}
                w={ww * scale}
                h={(pitH + LIFT) * 1.4 * scale}
                fit="stretch"
              />
            );
          }
        }
        return out;
      })()}

      {s.platforms.filter((o) => visible(o.x, o.w)).map((o) => {
        const brokenAge = o.broken ? s.time - (o.brokenAt || s.time) : 0;
        const opacity = o.broken ? Math.max(0, 1 - brokenAge / 0.8) : 1;
        const fill = o.block === "deadly" ? "#E11D48" : COLORS.platform;
        // TN sneakers always render at one fixed size regardless of block width
        const tnW = 54 * scale;
        const tnH = tnW / 887;
        return (
          <React.Fragment key={o.id}>
            {o.block === "fragile" ? (
              // Zebla trash can — the one-bounce block
              <Sprite
                name="zebla"
                x={vx(o.x) - 3 * scale}
                y={vy(o.y) - 6 * scale}
                w={o.w * scale + 6 * scale}
                h={o.h * scale + 16 * scale}
                fit="contain"
                opacity={opacity}
              />
            ) : o.block === "deadly" ? (
              // Red hazard slab — the only block that actually hurts
              <View
                style={{
                  position: "absolute",
                  left: vx(o.x),
                  top: vy(o.y),
                  width: o.w * scale + 1,
                  height: o.h * scale + 1,
                  backgroundColor: fill,
                  borderRadius: Math.min(6, o.h * scale * 0.4),
                  borderWidth: 2,
                  borderColor: "#881337",
                  opacity,
                }}
              />
            ) : (
              // Floating platform island (block6 art) — hangs in the air above
              // the street; you jump up to mount it and run across the top.
              // The walkable surface is the sprite's red/white checkered band,
              // which sits ~62% down its height (measured from the alpha), so
              // the collision line o.y is anchored there — Siki's feet land
              // exactly level with the red/white stripe.
              // Height is proportional to width but never reaches the street.
              (() => {
                const artH = Math.min(
                  o.w * 0.333,
                  Math.max(o.h + 8, (WORLD.GROUND_Y - 26 - o.y) / 0.88),
                );
                return (
                  <Sprite
                    name="block6"
                    x={vx(o.x) - 4 * scale}
                    y={vy(o.y - artH * 0.62)}
                    w={(o.w + 8) * scale}
                    h={artH * scale}
                    fit="stretch"
                    opacity={opacity}
                  />
                );
              })()
            )}
            {o.spring && !o.broken && (
              <Sprite
                name={o.tn}
                x={vx(o.x) + (o.w * scale - tnW) / 2}
                y={vy(o.y) - tnH - scale}
                w={tnW}
                h={tnH}
                color={COLORS.accent}
                radius={0}
                fit="contain"
              />
            )}
          </React.Fragment>
        );
      })}

      {/* Tunisian rail station signs at each distance milestone */}
      {STATIONS.map((st) => {
        const sx = st.m * WORLD.PX_PER_METER;
        if (!visible(sx - 160, 320)) return null;
        const passed = st.m / WORLD.PX_PER_METER < s.nextStation;
        const hasImg = !!st.img && !!SPRITES[st.img as keyof typeof SPRITES];
        if (hasImg) {
          // station art stands on the track as-is — no frame, no board.
          // Same height as the stop signs (~112 world units).
          const imgH = 112;
          const imgW = imgH * (1024 / 1536);
          return (
            <Sprite
              key={st.m}
              name={st.img as keyof typeof SPRITES}
              x={vx(sx) - (imgW * scale) / 2}
              y={vy(WORLD.GROUND_Y - imgH)}
              w={imgW * scale} h={imgH * scale}
              fit="contain"
              opacity={passed ? 0.55 : 1}
            />
          );
        }
        const signW = Math.max(100, st.name.length * 7.6 + 22);
        const signH = 112; // same height as the stop signs
        const bx = vx(sx) - (signW * scale) / 2;
        const by = vy(WORLD.GROUND_Y - signH);
        return (
          <React.Fragment key={st.m}>
            <View style={{
              position: "absolute",
              left: bx + (signW * scale) / 2 - 2.5 * scale,
              top: by + 24 * scale,
              width: 5 * scale,
              height: (signH - 24) * scale,
              backgroundColor: "#475569",
            }} />
            <View style={{
              position: "absolute",
              left: bx, top: by,
              width: signW * scale, height: 24 * scale,
              backgroundColor: "#0F172A",
              borderRadius: 5 * scale,
              borderWidth: 1.5 * scale,
              borderColor: passed ? "#34D399" : COLORS.accent,
              alignItems: "center", justifyContent: "center",
            }}>
              <Text style={{ color: "#FFF", fontSize: Math.max(8, 10.5 * scale), fontWeight: "900", letterSpacing: 0.5 }} numberOfLines={1}>
                {st.name}
              </Text>
            </View>
          </React.Fragment>
        );
      })}

      {/* Stop signs warn just before pits (falldowns) & deadly blocks */}
      {(() => {
        const out: React.ReactNode[] = [];
        const hgt = 112; // ~1.8x Siki's size — impossible to miss
        const wid = hgt * (1024 / 1536);
        const draw = (key: string | number, wx: number) =>
          out.push(
            <Sprite
              key={key}
              name="stop"
              x={vx(wx) - (wid * scale) / 2}
              y={vy(WORLD.GROUND_Y - hgt)}
              w={wid * scale} h={hgt * scale}
              fit="contain"
            />
          );
        // pits = gaps between consecutive ground segments
        const gs = s.ground;
        for (let i = 0; i < gs.length - 1; i++) {
          const gapStart = gs[i].x + gs[i].w;
          if (gs[i + 1].x - gapStart > 60 && visible(gapStart - 120, 200)) {
            draw(`stop-pit-${gapStart}`, gapStart - 64);
          }
        }
        // deadly blocks = the dangerous obstacles
        for (const o of s.platforms) {
          if (o.block === "deadly" && !o.broken && visible(o.x - 140, o.w + 220)) {
            draw(`stop-d-${o.id}`, o.x - 64);
          }
        }
        return out;
      })()}

      {s.pickups.filter((o) => !o.taken && visible(o.x, o.w)).map((o) => {
        const name = o.kind === "coin" ? "coin" : o.kind === "ally" && o.ally ? ALLY_SPRITES[o.ally] : o.kind === "item" && o.item ? ITEM_SPRITES[o.item] : "loot";
        const aspect = PICKUP_ASPECT[name] ?? 0.7;
        // Allies render at Siki's size (~65 world units); drugs all share one
        // fixed square box so every loot looks the same size.
        const isAlly = o.kind === "ally";
        const dispH = isAlly ? 66 : LOOT_H;
        const dispW = isAlly ? dispH * aspect : dispH;
        const lootW = o.kind === "coin" ? 0 : Math.min(dispH * 1.4, Math.max(24, dispW)) * scale;
        const lootH = o.kind === "coin" ? 0 : dispH * scale;
        const x = lootW ? vx(o.x) + (o.w * scale - lootW) / 2 : vx(o.x);
        const y = lootH ? vy(o.y) + o.h * scale - lootH : vy(o.y);
        return (
          <Sprite
            key={o.id}
            name={name}
            x={x} y={y} w={lootW || o.w * scale} h={lootH || o.h * scale}
            color={o.kind === "coin" ? COLORS.coin : o.kind === "ally" ? COLORS.accent : COLORS.loot}
            radius={o.kind === "coin" ? 99 : o.kind === "ally" ? 8 : 4}
            fit={o.kind === "coin" ? "stretch" : "contain"}
          />
        );
      })}

      {/* Particles (dust/debris/splash) & floating score text */}
      {s.particles.map((pt, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: vx(pt.x),
            top: vy(pt.y),
            width: pt.size * scale,
            height: pt.size * scale,
            borderRadius: 99,
            backgroundColor: pt.color,
            opacity: Math.max(0, 1 - pt.life / pt.maxLife),
          }}
        />
      ))}
      {s.floaters.map((f, i) => (
        <Text
          key={i}
          style={{
            position: "absolute",
            left: vx(f.x) - 70,
            top: vy(f.y),
            width: 140,
            textAlign: "center",
            color: f.color,
            fontSize: 15 * scale,
            fontWeight: "900",
            textShadowColor: "#000",
            textShadowRadius: 3,
            opacity: Math.min(1, f.ttl / 0.4),
          }}
        >
          {f.text}
        </Text>
      ))}

      {/* The pursuer behind Siki — only exists during his hunt cycle */}
      {s.cop.mode !== "away" && (() => {
        // Faj3a is undercover: he IS there the whole hunt, just looking like
        // a random guy in plain clothes — a "?" bubble marks him as suspicious
        // until the gap closes and he shows his badge.
        const undercover = s.cop.kind === "faj3a" && s.cop.gap > COP.FAJ3A_REVEAL;
        const sprinting = s.cop.sprint > 0;
        const urgency = Math.max(sprinting ? 0.75 : 0, Math.max(0, 1 - s.cop.gap / COP.ALERT_GAP));
        const baseFrameMs = s.cop.kind === "sari3a" ? 118 : s.cop.kind === "faj3a" ? 126 : 138;
        const copFrameMs = Math.max(76, baseFrameMs - urgency * 48);
        const strideSeconds = copFrameMs * 9 / 1000;
        const bob = Math.sin(s.time * Math.PI * 2 / strideSeconds) * (1.2 + urgency * 2.4) * scale;
        // Faj3a's run frames pack a slimmer character than the other cops —
        // give him a bigger box so he doesn't look smaller on screen.
        const fajBoost = s.cop.kind === "faj3a" ? 1.18 : 1;
        const copBaseW = s.cop.kind === "sari3a" ? 92 : s.cop.kind === "lo9lo9" ? 82 : 84;
        const copBaseH = s.cop.kind === "sari3a" ? 60 : s.cop.kind === "lo9lo9" ? 56 : 56;
        const w = (copBaseW + (sprinting ? 8 : 0)) * scale * fajBoost;
        const h = (copBaseH + (sprinting ? 6 : 0)) * scale * fajBoost;
        const copName =
          s.cop.kind === "sari3a" ? frame("sari3aRun", 9, copFrameMs)
          : s.cop.kind === "faj3a" ? frame("faj3aRun", 9, copFrameMs)
          : frame("chaser", 9, copFrameMs);
        // He actually faces the direction he's running — flips when Siki
        // retreats left and the cop has to come back after him.
        const copDir = (p.x - s.cop.gap) >= s.cop.x ? 1 : -1;
        const naturalCopX = vx(s.cop.x) - 24 * scale;
        const playerSide = vx(p.x) - w * 0.15;
        const copX = s.cop.mode === "incoming"
          ? naturalCopX
          : Math.max(8 * scale, Math.min(naturalCopX, playerSide));
        const copY = vy(WORLD.GROUND_Y - 56 - s.cop.alt) + bob;
        return (
          <>
            {urgency > 0.3 && [0, 1, 2].map((line) => (
              <View
                key={`cop-trail-${line}`}
                style={{
                  position: "absolute",
                  left: copDir > 0 ? copX - (10 + line * 7) * scale : copX + w + (2 + line * 5) * scale,
                  top: copY + (18 + line * 9) * scale,
                  width: (14 + line * 5) * scale,
                  height: Math.max(1.5, 2.5 * scale),
                  borderRadius: 2 * scale,
                  backgroundColor: "#F43F5E",
                  opacity: urgency * (0.62 - line * 0.12),
                }}
              />
            ))}
            {/* Street shadow — same altitude cue as Siki's. */}
            <View style={{
              position: "absolute",
              left: vx(s.cop.x + 23) - 26 * scale,
              top: vy(WORLD.GROUND_Y) + 3 * scale,
              width: 52 * scale,
              height: Math.max(3, 9 * scale - s.cop.alt * scale * 0.02),
              borderRadius: 99,
              backgroundColor: "#0F172A",
              opacity: Math.max(0.12, 0.5 - s.cop.alt / 520),
            }} />
            <Sprite
              name={copName}
              x={copX}
              y={copY}
              w={w}
              h={h}
              color={COLORS.cop}
              fit="contain"
              flipX={copDir < 0}
              // Faster foot cadence, stronger bob and lean communicate urgency.
              rotate={s.cop.vy * 0.02 + copDir * (2 + urgency * 9)}
            />
            {undercover && (
              <View style={{
                position: "absolute",
                left: copX + w / 2 - 9 * scale,
                top: copY - 20 * scale,
                width: 18 * scale,
                height: 18 * scale,
                borderRadius: 9 * scale,
                backgroundColor: "#0F172AE6",
                borderWidth: 1.5 * scale,
                borderColor: "#F59E0B",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <Text style={{ color: "#F59E0B", fontSize: 12 * scale, fontWeight: "900" }}>?</Text>
              </View>
            )}
          </>
        );
      })()}

      {/* Soft street shadow under Siki — shrinks/fades with height so
          rooftops and jumps read as real altitude. */}
      {(() => {
        const pAir = Math.max(0, WORLD.GROUND_Y - (p.y + p.h));
        const pShadowW = p.w * scale * (1.15 - Math.min(0.4, pAir / 700));
        return (
          <View style={{
            position: "absolute",
            left: vx(p.x) + (p.w * scale - pShadowW) / 2,
            top: vy(WORLD.GROUND_Y) + 3 * scale,
            width: pShadowW,
            height: Math.max(3, 9 * scale - pAir * scale * 0.02),
            borderRadius: 99,
            backgroundColor: "#0F172A",
            opacity: Math.max(0.12, 0.5 - pAir / 520),
          }} />
        );
      })()}

      {/* Siki */}
      {!flicker && (
        <>
          <Sprite
            name={sikiName}
            x={sikiX} y={sikiY} w={sikiW} h={sikiH}
            color={HEROES[s.hero]?.color ?? COLORS.siki} opacity={ghost ? 0.45 : 1} fit="contain"
            flipX={flipRun}
            rotate={Math.max(-16, Math.min(16, bodyLean))}
          />
          {s.effects.shield > 0 && (
            <View style={{
              position: "absolute", left: vx(p.x) - 8 * scale, top: vy(p.y) - 6 * scale,
              width: (p.w + 16) * scale, height: (p.h + 12) * scale, borderRadius: 99,
              borderWidth: 2, borderColor: "#5ad1ff", backgroundColor: "rgba(90,209,255,0.15)",
            }} />
          )}
        </>
      )}

      {/* Third-person front face: normal rooftops occlude Siki's feet while
          he runs or lands on their top surface. */}
      {s.platforms.filter((o) =>
        !o.broken && o.block !== "deadly" && o.block !== "fragile" &&
        p.x + p.w >= o.x - 18 && p.x <= o.x + o.w + 18
      ).map((o) => {
        const faceH = 11 * scale;
        const faceY = vy(o.y);
        return (
          <View
            key={`front-${o.id}`}
            style={{
              position: "absolute",
              left: vx(o.x),
              top: faceY,
              width: o.w * scale,
              height: faceH,
              backgroundColor: "rgba(53,67,91,0.92)",
              borderTopWidth: 3 * scale,
              borderTopColor: "#D7E5F3",
              borderBottomWidth: 2 * scale,
              borderBottomColor: "rgba(18,31,52,0.82)",
              borderRadius: 2 * scale,
            }}
          />
        );
      })}

      {/* Station arrival banner */}
      {s.toast && (
        <View style={{
          position: "absolute", top: height * 0.18, alignSelf: "center",
          backgroundColor: "#0F172AEE", borderRadius: 12, borderWidth: 2,
          borderColor: COLORS.accent, paddingHorizontal: 22, paddingVertical: 10,
          opacity: Math.min(1, s.toast.ttl / 0.4),
        }}>
          <Text style={{ color: COLORS.accent, fontSize: 22, fontWeight: "900", letterSpacing: 2 }}>
            {s.toast.text}
          </Text>
          <Text style={{ color: "#ffffff99", fontSize: 11, fontWeight: "700", textAlign: "center", marginTop: 2 }}>
            STATION
          </Text>
        </View>
      )}
    </View>
  );
}
