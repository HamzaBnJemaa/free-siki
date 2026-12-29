import React, { useEffect, useReducer, useRef, useState } from "react";
import { GestureResponderEvent, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import * as NavigationBar from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import { COLORS } from "../assets/sprites";
import { EFFECTS, EFFECT_KINDS, LEVEL, WORLD } from "../game/config";
import {
  comboMultiplier, createGame, drainEvents, pauseGame, resumeGame, startGame, step,
} from "../game/engine";
import type { RunStats } from "../game/types";
import { useGameLoop } from "../hooks/useGameLoop";
import { useTilt } from "../hooks/useTilt";
import { GameView } from "../render/GameView";
import { GuideBrowser } from "./GuideScreen";
import { handleEvents } from "../services/feedback";
import type { SaveData } from "../services/storage";

interface Props {
  save: SaveData;
  onExit: (stats: RunStats | null) => void;
}

export function GameScreen({ save, onExit }: Props) {
  const { width, height } = useWindowDimensions();
  const sheetWidth = Math.min(width * 0.6, 960);
  const [s] = useState(() => createGame({ bestMeters: save.bestMeters ?? 0, hero: save.activeHero }));
  const jumpPressed = useRef(false);
  const jumpHeld = useRef(false);
  const strafeLeft = useRef(false);
  const strafeRight = useRef(false);
  const [, force] = useReducer((n: number) => n + 1, 0);
  const [countdown, setCountdown] = useState(3);
  const [showGuide, setShowGuide] = useState(false);
  const exited = useRef(false);
  const { tiltY, tiltX, calibrate } = useTilt(true);

  useEffect(() => {
    NavigationBar.setVisibilityAsync("hidden").catch(() => {});
    return () => {
      NavigationBar.setVisibilityAsync("visible").catch(() => {});
    };
  }, []);

  // 3-2-1 then go
  useEffect(() => {
    if (countdown <= 0) {
      calibrate();
      startGame(s);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(t);
  }, [countdown, calibrate, s]);

  useGameLoop((dt) => {
    // ◀ ▶ buttons are authoritative while held — a drifting tilt can never
    // cancel or override a deliberate press. With no button down, tilt
    // steers only when enabled in Settings.
    const strafe =
      strafeLeft.current !== strafeRight.current
        ? (strafeRight.current ? 1 : -1)
        : strafeLeft.current && strafeRight.current
          ? 0
          : save.tiltControls
            ? (Math.abs(tiltX.current) > 0.22 ? Math.max(-1, Math.min(1, tiltX.current)) : 0)
            : 0;
    // ↑ is a pure jump button now — flight/climb is tilt-only.
    const thrust = Math.max(-1, Math.min(1, tiltY.current));
    step(s, dt, { jumpPressed: jumpPressed.current, jumpHeld: jumpHeld.current, tiltY: thrust, tiltX: strafe, viewW: width / (height / WORLD.H) });
    jumpPressed.current = false;
    handleEvents(drainEvents(s), save.hapticsOn);
    if (s.status === "over" && !exited.current) {
      exited.current = true;
      // small delay so the player sees the catch
      setTimeout(() => onExit(s.stats), 900);
    }
    force();
  }, s.status !== "over");

  // ---- multi-touch controls: one full-screen layer tracks every finger by
  // zone, so ◀ ▶ and ↑ genuinely work at the same time (Pressables drop the
  // second touch on some devices).
  type Zone = "left" | "right" | "up";
  const touches = useRef(new Map<number, Zone>());
  const zoneAt = (x: number, y: number): Zone | null => {
    const fromBottom = height - y;
    if (fromBottom < 14 || fromBottom > 106) return null;
    if (x >= 20 && x <= 112) return "left";
    if (x >= 112 && x <= 204) return "right";
    if (x >= width - 112 && x <= width - 20) return "up";
    return null;
  };
  const syncControls = () => {
    let l = false, r = false, u = false;
    touches.current.forEach((z) => {
      if (z === "left") l = true; else if (z === "right") r = true; else u = true;
    });
    const wasUp = jumpHeld.current;
    strafeLeft.current = l;
    strafeRight.current = r;
    jumpHeld.current = u;
    if (u && !wasUp) jumpPressed.current = true; // edge → jump/flap
  };
  const onCtlStart = (e: GestureResponderEvent) => {
    if (countdown > 0 || s.status !== "running") return;
    for (const t of e.nativeEvent.changedTouches) {
      const z = zoneAt(t.pageX, t.pageY);
      if (z) touches.current.set(t.identifier, z);
    }
    syncControls();
  };
  const onCtlMove = onCtlStart;
  const onCtlEnd = (e: GestureResponderEvent) => {
    for (const t of e.nativeEvent.changedTouches) touches.current.delete(t.identifier);
    syncControls();
  };

  const copLabel = s.cop.kind === "lo9lo9" ? "LO9LO9" : s.cop.kind === "faj3a" ? "FAJ3A" : "SARI3A";

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <GameView state={s} width={width} height={height} />

      {/* HUD */}
      <View style={styles.hudLeft} pointerEvents="none">
        <View style={styles.barLabelRow}>
          <Text style={styles.barLabel}>BLOOD</Text>
          <View style={styles.bloodBar}>
            <View style={[styles.bloodFill, { width: `${(s.hp / s.maxHp) * 100}%` }]} />
          </View>
        </View>
        <View style={styles.barLabelRow}>
          <Text style={styles.barLabel}>ENERGY</Text>
          <View style={styles.energyBar}>
            <View style={[styles.energyFill, { width: `${(s.energy / 100) * 100}%` }]} />
          </View>
        </View>
        {s.exhausted && <Text style={styles.exhausted}>EXHAUSTED!</Text>}
        <Text style={styles.hudText}>● {s.score.coins}   {Math.floor(s.score.points)} pts</Text>
        {s.score.combo >= 3 && (
          <Text style={styles.combo}>COMBO x{s.score.combo}  ({comboMultiplier(s)}x)</Text>
        )}
      </View>

      <View style={styles.hudCenter} pointerEvents="none">
        <Text style={styles.meters}>{s.stats.meters} m</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {EFFECT_KINDS.filter((k) => s.effects[k] > 0).map((k) => (
            <View key={k} style={styles.chip}>
              <Text style={styles.chipText}>{EFFECTS[k].label} {s.effects[k].toFixed(0)}s</Text>
            </View>
          ))}
          {s.cop.stun > 0 && (
            <View style={styles.chip}><Text style={styles.chipText}>{copLabel} PINNED {s.cop.stun.toFixed(0)}s</Text></View>
          )}
          {s.cop.distract > 0 && (
            <View style={styles.chip}><Text style={styles.chipText}>SUSIE DISTRACTS {s.cop.distract.toFixed(0)}s</Text></View>
          )}
        </View>
      </View>

      {/* Cop hunt warnings: alarm before he enters, then proximity alert */}
      {s.status === "running" && s.cop.mode === "incoming" && (
        <View style={styles.warning} pointerEvents="none"><Text style={styles.warningText}>{copLabel} INCOMING!</Text></View>
      )}
      {s.status === "running" && s.cop.mode === "chase" && s.cop.gap < 160 && (
        <View style={[styles.warning, s.cop.gap < 80 && { backgroundColor: "#8f1414cc" }]} pointerEvents="none">
          <Text style={styles.warningText}>
            {s.cop.gap < 60
              ? `${copLabel} IS ON YOU!!`
              : s.cop.alert ? `JAYYEK! ${copLabel} IS RIGHT BEHIND YOU!` : `${copLabel} IS RIGHT BEHIND YOU!`}
          </Text>
        </View>
      )}

      {/* Full-screen touch layer — tracks every finger independently so
          strafe + up work simultaneously. Visual buttons are pointerEvents=none. */}
      <View
        style={StyleSheet.absoluteFill}
        onTouchStart={onCtlStart}
        onTouchMove={onCtlMove}
        onTouchEnd={onCtlEnd}
        onTouchCancel={onCtlEnd}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={s.status === "paused" ? "Resume run" : "Pause run"}
        disabled={countdown > 0 || s.status === "over"}
        style={styles.pause}
        onPress={() => (s.status === "paused" ? resumeGame(s) : pauseGame(s))}
      >
        <Text style={styles.pauseText}>{s.status === "paused" ? "▶" : "II"}</Text>
      </Pressable>

      {/* Controls visuals: ◀ ▶ left side, ↑ right side */}
      <View style={[styles.btn, styles.btnLeft]} pointerEvents="none">
        <Text style={styles.btnText}>◀</Text>
      </View>
      <View style={[styles.btn, styles.btnRight]} pointerEvents="none">
        <Text style={styles.btnText}>▶</Text>
      </View>
      <View style={[styles.btn, styles.btnJump]} pointerEvents="none">
        <Text style={styles.btnText}>↑</Text>
      </View>
      <Text style={styles.ctrlHint} pointerEvents="none">hold = fly</Text>

      {countdown > 0 && (
        <View style={styles.overlay} pointerEvents="none">
          <View style={[styles.sheet, styles.countdownSheet, { width: sheetWidth }]}>
            <Text style={styles.sheetKicker}>{LEVEL.label}</Text>
            <View style={styles.countRing}>
              <Text style={styles.countNum}>{countdown}</Text>
            </View>
            <Text style={styles.sheetTitle}>{countdown === 3 ? "READY" : countdown === 2 ? "SET" : "RUN"}</Text>
            <View style={styles.hintRow}>
              <View style={styles.hintChip}><Text style={styles.hintChipText}>◀ ▶   MOVE</Text></View>
              <View style={styles.hintChip}><Text style={styles.hintChipText}>TAP ↑   JUMP</Text></View>
              <View style={styles.hintChip}><Text style={styles.hintChipText}>HOLD ↑   FLY</Text></View>
            </View>
          </View>
        </View>
      )}
      {s.status === "paused" && (
        <View style={styles.overlay}>
          <View style={[styles.sheet, styles.pauseSheet, { width: sheetWidth }]}>
            <Text style={styles.sheetKicker}>RUN HALTED</Text>
            <Text style={styles.sheetTitle}>PAUSED</Text>
            <View style={styles.sheetStats}>
              <View style={styles.sheetStat}>
                <Text style={styles.sheetStatVal}>{s.stats.meters}</Text>
                <Text style={styles.sheetStatLabel}>METERS</Text>
              </View>
              <View style={styles.sheetStat}>
                <Text style={styles.sheetStatVal}>{Math.floor(s.score.points)}</Text>
                <Text style={styles.sheetStatLabel}>POINTS</Text>
              </View>
              <View style={styles.sheetStat}>
                <Text style={styles.sheetStatVal}>{s.score.coins}</Text>
                <Text style={styles.sheetStatLabel}>COINS</Text>
              </View>
            </View>
            <Pressable accessibilityRole="button" style={styles.sheetPrimary} onPress={() => resumeGame(s)}>
              <Text style={styles.sheetPrimaryText}>RESUME</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.sheetGhost} onPress={() => setShowGuide(true)}>
              <Text style={styles.sheetGhostText}>FIELD GUIDE</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.sheetGhost} onPress={() => onExit(null)}>
              <Text style={styles.sheetGhostText}>QUIT TO MENU</Text>
            </Pressable>
          </View>
        </View>
      )}
      {s.status === "over" && (
        <View style={styles.overlay} pointerEvents="none">
          <Text style={styles.bigText}>{s.stats.reason === "busted" ? "BUSTED!" : "BLED OUT"}</Text>
        </View>
      )}

      {/* In-run field guide — opened from the pause sheet */}
      {showGuide && (
        <View style={styles.guideOverlay}>
          <View style={{ flex: 1 }}>
            <GuideBrowser />
          </View>
          <Pressable style={styles.guideClose} onPress={() => setShowGuide(false)}>
            <Text style={styles.guideCloseText}>✕</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  hudLeft: { position: "absolute", top: 12, left: 16 },
  heartRow: { flexDirection: "row" },
  heart: { fontSize: 26, marginRight: 2 },
  bloodBar: { width: 150, height: 8, backgroundColor: "#00000080", borderRadius: 4, overflow: "hidden", marginVertical: 3 },
  bloodFill: { height: "100%", backgroundColor: COLORS.blood },
  barLabelRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  barLabel: { color: "#ffffffb0", fontSize: 9, fontWeight: "900", letterSpacing: 1, width: 38 },
  energyBar: { width: 110, height: 8, backgroundColor: "#00000080", borderRadius: 4, overflow: "hidden" },
  energyFill: { height: "100%", backgroundColor: "#ffd84a" },
  exhausted: { color: "#ff9d4a", fontWeight: "900", fontSize: 13, marginTop: 3, textShadowColor: "#000", textShadowRadius: 3 },
  hudText: { color: "#fff", fontWeight: "800", fontSize: 18, textShadowColor: "#000", textShadowRadius: 3 },
  combo: { color: "#ffd84a", fontWeight: "900", fontSize: 15, textShadowColor: "#000", textShadowRadius: 3 },
  hudCenter: { position: "absolute", top: 10, left: 0, right: 0, alignItems: "center" },
  meters: { color: "#fff", fontSize: 24, fontWeight: "900", textShadowColor: "#000", textShadowRadius: 4 },
  chip: { backgroundColor: "#000000a0", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginTop: 4 },
  chipText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  warning: { position: "absolute", top: 64, alignSelf: "center", backgroundColor: "#d12a2acc", paddingHorizontal: 14, paddingVertical: 4, borderRadius: 8 },
  warningText: { color: "#fff", fontWeight: "900", letterSpacing: 1 },
  pause: { position: "absolute", top: 12, right: 16, width: 44, height: 44, borderRadius: 14, backgroundColor: "#000000b0", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.85)", zIndex: 5 },
  pauseText: { color: "#fff", fontSize: 16, fontWeight: "900" },
  btn: { position: "absolute", bottom: 16, width: 84, height: 84, borderRadius: 42, backgroundColor: "#00000070", borderWidth: 3, borderColor: "#ffffffcc", alignItems: "center", justifyContent: "center" },
  btnLeft: { left: 24 },
  btnRight: { left: 116 },
  btnJump: { right: 24, bottom: 16 },
  ctrlHint: { position: "absolute", right: 30, bottom: 104, color: "#ffffff80", fontSize: 11, fontWeight: "700" },
  btnText: { color: "#fff", fontSize: 26, fontWeight: "900" },
  btnSub: { color: "#fff", fontSize: 12 },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(7,11,30,0.72)", alignItems: "center", justifyContent: "center", zIndex: 6 },
  bigText: { color: "#fff", fontSize: 36, fontFamily: "Anton_400Regular", letterSpacing: 2 },
  sheet: { maxWidth: "90%", backgroundColor: "rgba(16,24,58,0.97)", borderRadius: 24, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.2)", paddingHorizontal: 24, paddingVertical: 18, alignItems: "center", gap: 8 },
  countdownSheet: { paddingVertical: 22 },
  pauseSheet: { paddingVertical: 18 },
  sheetKicker: { color: "#F09D38", fontSize: 12, fontFamily: "Montserrat_800ExtraBold", letterSpacing: 2.2 },
  sheetTitle: { color: "#FFD9A0", fontSize: 36, fontFamily: "Anton_400Regular", letterSpacing: 2 },
  countRing: { width: 88, height: 88, borderRadius: 44, borderWidth: 3, borderColor: "#F59E0B", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(245,158,11,0.12)" },
  countNum: { color: "#fff", fontSize: 44, fontFamily: "Anton_400Regular" },
  hintRow: { flexDirection: "row", gap: 8, marginTop: 4, alignSelf: "stretch" },
  hintChip: { flex: 1, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.14)", paddingVertical: 8, alignItems: "center" },
  hintChipText: { color: "#E8ECF8", fontSize: 10, fontFamily: "Montserrat_800ExtraBold", letterSpacing: 0.4 },
  sheetStats: { flexDirection: "row", gap: 8, alignSelf: "stretch", marginVertical: 4 },
  sheetStat: { flex: 1, backgroundColor: "rgba(255,255,255,0.075)", borderRadius: 15, paddingVertical: 10, alignItems: "center" },
  sheetStatVal: { color: "#fff", fontSize: 20, fontFamily: "Anton_400Regular" },
  sheetStatLabel: { color: "rgba(255,255,255,0.56)", fontSize: 10, fontFamily: "Montserrat_800ExtraBold", letterSpacing: 0.9 },
  sheetPrimary: { alignSelf: "stretch", backgroundColor: "#F59E0B", borderRadius: 16, paddingVertical: 14, alignItems: "center" },
  sheetPrimaryText: { color: "#1F1305", fontFamily: "Montserrat_800ExtraBold", fontSize: 15, letterSpacing: 1.4 },
  sheetGhost: { alignSelf: "stretch", borderRadius: 15, paddingVertical: 12, alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.28)" },
  sheetGhostText: { color: "#fff", fontFamily: "Montserrat_800ExtraBold", fontSize: 13, letterSpacing: 1 },
  // Dynamic touch zones
  ctlLeft: { position: "absolute", left: 0, top: 0, bottom: 0, width: "50%" },
  ctlRight: { position: "absolute", right: 0, top: 0, bottom: 0, width: "50%" },
  ctlJump: { position: "absolute", right: 0, bottom: 0, width: "100%", height: "50%" },
  ctlZone: { position: "absolute", borderWidth: 2, borderColor: "#fff", opacity: 0.2 },
  ctlPressed: { opacity: 1 },
  ctlActive: { borderColor: "#ffd84a", opacity: 1 },
  jumpActive: { opacity: 1 },
  // Active states for held controls
  ctlHold: { opacity: 0.7 },
  ctlJumpHold: { opacity: 0.7 },
  guideOverlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#0A0F24", zIndex: 8, paddingTop: 56, paddingHorizontal: 14, paddingBottom: 12 },
  guideClose: { position: "absolute", top: 10, right: 14, width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.12)", borderWidth: 1, borderColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center", zIndex: 9 },
  guideCloseText: { color: "#fff", fontSize: 16, fontFamily: "Montserrat_800ExtraBold" },
});
