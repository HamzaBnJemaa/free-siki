import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { SPRITES } from "../assets/sprites";
import { dailyChallenges } from "../game/challenges";
import { levelFromXp } from "../game/engine";
import { HEROES } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, BODY_FONT, COLORS, DISPLAY_FONT } from "../ui/theme";
import { Avatar, Card, Stat, Tag } from "../ui/components";

interface Props {
  save: SaveData;
  onPlay: () => void;
  onGuide: () => void;
  onShop: () => void;
  onChars: () => void;
  onSettings: () => void;
}

const CAST: { img: string; name: string; color: string; role: string }[] = [
  { img: "guideSiki", name: "SIKI", color: "#F97316", role: "RUNNER" },
  { img: "guideSari", name: "SARI3A", color: "#EF4444", role: "COP" },
  { img: "guideCop", name: "LO9LO9", color: "#DC2626", role: "CHASER" },
  { img: "faj3a", name: "FAJ3A", color: "#A78BFA", role: "STEALTH" },
];

const ACTIONS: { key: string; label: string; hint: string; color: string }[] = [
  { key: "shop", label: "SHOP", hint: "heroes", color: "#F59E0B" },
  { key: "heroes", label: "HEROES", hint: "roster", color: "#38BDF8" },
  { key: "guide", label: "GUIDE", hint: "field notes", color: "#34D399" },
  { key: "settings", label: "SETTINGS", hint: "options", color: "#A78BFA" },
];

export function MenuScreen({ save, onPlay, onGuide, onShop, onChars, onSettings }: Props) {
  const lvl = levelFromXp(save.xp);
  const challenges = dailyChallenges();
  const logo = SPRITES.gameLogo;
  const xpProgress = lvl.next > lvl.prev ? Math.min(1, (save.xp - lvl.prev) / (lvl.next - lvl.prev)) : 1;
  const go = (key: string) => {
    if (key === "shop") onShop();
    else if (key === "heroes") onChars();
    else if (key === "guide") onGuide();
    else onSettings();
  };
  const hero = HEROES[save.activeHero];

  return (
    <View style={styles.root}>
      {SPRITES.cover2 ? (
        <Image source={SPRITES.cover2} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : null}
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          {logo ? <Image source={logo} style={styles.logo} contentFit="contain" /> : <Text style={styles.wordmark}>FREESIKI</Text>}
        </View>
        <View style={styles.topChips}>
          <Tag label={`LVL ${lvl.level}`} color={COLORS.accent} />
          <Tag label={`${save.coins}¢ WALLET`} color={COLORS.gold} />
        </View>
      </View>

      <View style={styles.stage}>
        {/* Left rail: cast + play + nav */}
        <View style={styles.rail}>
          <View style={styles.castRow}>
            {CAST.map((c) => (
              <View key={c.name} style={styles.castItem}>
                <Avatar img={c.img} color={c.color} size={52} />
                <Text style={styles.castName}>{c.name}</Text>
                <Text style={[styles.castRole, { color: c.color }]}>{c.role}</Text>
              </View>
            ))}
          </View>

          <Pressable onPress={onPlay} style={({ pressed }) => [styles.play, pressed && { transform: [{ scale: 0.98 }] }]}>
            <Text style={styles.playKicker}>SIKI CITY</Text>
            <Text style={styles.playText}>START RUN</Text>
          </Pressable>

          <View style={styles.navGrid}>
            {ACTIONS.map((a) => (
              <Pressable key={a.key} onPress={() => go(a.key)} style={({ pressed }) => [styles.navTile, pressed && { opacity: 0.85 }]}>
                <View style={[styles.navBar, { backgroundColor: a.color }]} />
                <Text style={styles.navLabel}>{a.label}</Text>
                <Text style={styles.navHint}>{a.key === "shop" ? `${save.coins}¢` : a.key === "heroes" ? `${save.unlockedHeroes.length} owned` : a.hint}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Right board */}
        <View style={styles.board}>
          <Card style={styles.runnerCard} accent={hero.color}>
            <Avatar img={hero.img} color={hero.color} size={64} />
            <View style={{ flex: 1 }}>
              <Tag label="EQUIPPED RUNNER" color={hero.color} />
              <Text style={styles.runnerName} numberOfLines={1}>{hero.label}</Text>
              <Text style={[styles.runnerTitle, { color: hero.color }]} numberOfLines={1}>{hero.title}</Text>
              <Text style={styles.runnerPerk} numberOfLines={2}>{hero.perk}</Text>
            </View>
            <Text style={styles.runnerCount}>{save.unlockedHeroes.length} HEROES</Text>
          </Card>

          <View style={styles.statStrip}>
            <Card style={[styles.statCard, { flex: 1.4 }]}>
              <View style={styles.statHead}>
                <Text style={styles.statLabel}>LEVEL {lvl.level}</Text>
                <Text style={styles.statHint}>{Math.round(xpProgress * 100)}%</Text>
              </View>
              <View style={styles.xpBar}><View style={[styles.xpFill, { width: `${xpProgress * 100}%` }]} /></View>
            </Card>
            <Card style={styles.statCard}><Stat value={String(save.bestMeters)} label="BEST M" /></Card>
            <Card style={styles.statCard}><Stat value={String(save.bestPoints)} label="BEST PTS" /></Card>
            <Card style={styles.statCard}><Stat value={String(save.totalCoins)} label="COINS" /></Card>
          </View>

          <View style={styles.panels}>
            <Card style={styles.panel}>
              <Text style={styles.panelTitle}>HOW TO RUN</Text>
              <Tip n="01" text="Tap ↑ to jump blocks, pits, and deadly red blocks." />
              <Tip n="02" text="Fragile zebla cans break the moment you land." />
              <Tip n="03" text="Allies stun, distract, or pull you ahead of the cops." />
              <Tip n="04" text="Sari3a is fast, Lo9lo9 is tough, Faj3a is undercover." />
            </Card>
            <Card style={styles.panel}>
              <Text style={styles.panelTitle}>DAILY CHALLENGES</Text>
              {challenges.map((c, i) => {
                const done = save.challengesDone.includes(c.id);
                return (
                  <View key={c.id} style={styles.tip}>
                    <Text style={[styles.tipN, done && { color: COLORS.success }]}>{done ? "OK" : `0${i + 1}`}</Text>
                    <Text style={[styles.tipText, done && styles.tipDone]}>{c.label}</Text>
                    <Text style={styles.tipXp}>+{c.rewardXp}</Text>
                  </View>
                );
              })}
            </Card>
          </View>
        </View>
      </View>
    </View>
  );
}

function Tip({ n, text }: { n: string; text: string }) {
  return (
    <View style={styles.tip}>
      <Text style={styles.tipN}>{n}</Text>
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#071020", paddingTop: 10, paddingHorizontal: 16, paddingBottom: 12 },
  topBar: { zIndex: 2, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10, paddingHorizontal: 2 },
  brand: { height: 54, justifyContent: "center" },
  logo: { width: 230, height: 54 },
  wordmark: { color: COLORS.accent, fontSize: 26, fontFamily: "PressStart2P_400Regular" },
  topChips: { flexDirection: "row", gap: 8 },
  stage: { zIndex: 2, flex: 1, flexDirection: "row", gap: 12 },
  rail: { width: 300, gap: 9 },
  castRow: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "rgba(8,20,48,0.82)", borderRadius: 10, borderWidth: 1, borderColor: "rgba(141,197,255,0.28)", paddingVertical: 9, paddingHorizontal: 5 },
  castItem: { alignItems: "center", width: 66, gap: 3 },
  castName: { color: "#fff", fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 0.4 },
  castRole: { fontSize: 8, fontFamily: BOLD_FONT, letterSpacing: 0.8 },
  play: { backgroundColor: "rgba(245,158,11,0.96)", borderRadius: 8, borderWidth: 2, borderColor: "#FFE5A3", paddingVertical: 12, alignItems: "center", shadowColor: "#F59E0B", shadowOpacity: 0.32, shadowRadius: 12 },
  playKicker: { color: "#6F420B", fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 2 },
  playText: { color: "#16120A", fontFamily: DISPLAY_FONT, fontSize: 22, letterSpacing: 1.5 },
  navGrid: { flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  navTile: { width: "48.5%", backgroundColor: "rgba(11,27,60,0.88)", borderRadius: 8, borderWidth: 1, borderColor: "rgba(150,198,255,0.22)", padding: 12, gap: 4, justifyContent: "center" },
  navBar: { width: 28, height: 3, borderRadius: 2, marginBottom: 5 },
  navLabel: { color: "#fff", fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 1.2 },
  navHint: { color: "rgba(225,238,255,0.62)", fontSize: 9, fontFamily: BODY_FONT },
  board: { flex: 1, gap: 9, alignItems: "flex-end" },
  runnerCard: { width: "70%", flexDirection: "row", alignItems: "center", padding: 12, gap: 12, minHeight: 92, backgroundColor: "rgba(7,18,43,0.88)", borderRadius: 8, borderColor: "rgba(170,211,255,0.24)", borderWidth: 1 },
  runnerName: { color: "#fff", fontFamily: DISPLAY_FONT, fontSize: 22, letterSpacing: 0.8, marginTop: 4 },
  runnerTitle: { fontFamily: BOLD_FONT, fontSize: 10, letterSpacing: 1.2, marginTop: 1 },
  runnerPerk: { color: COLORS.textSoft, fontFamily: BODY_FONT, fontSize: 11, lineHeight: 15, marginTop: 3 },
  runnerCount: { color: COLORS.textMuted, fontSize: 10, fontFamily: BOLD_FONT, letterSpacing: 0.8 },
  statStrip: { flexDirection: "row", gap: 8 },
  statCard: { flex: 1, paddingVertical: 10, alignItems: "center" },
  statHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%", paddingHorizontal: 4 },
  statLabel: { color: COLORS.textMuted, fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 0.8 },
  statHint: { color: COLORS.accent, fontSize: 10, fontFamily: BOLD_FONT },
  xpBar: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden", marginTop: 8, width: "86%" },
  xpFill: { height: "100%", backgroundColor: COLORS.accent },
  panels: { flex: 1, flexDirection: "row", gap: 10 },
  panel: { flex: 1, padding: 14, gap: 8 },
  panelTitle: { color: COLORS.accent, fontSize: 11, fontFamily: BOLD_FONT, letterSpacing: 1.4, marginBottom: 2 },
  tip: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  tipN: { width: 22, color: COLORS.accent, fontSize: 11, fontFamily: BOLD_FONT },
  tipText: { flex: 1, color: COLORS.textSoft, fontSize: 12, lineHeight: 16, fontFamily: BODY_FONT },
  tipDone: { color: "rgba(232,236,248,0.4)", textDecorationLine: "line-through" },
  tipXp: { color: COLORS.accent, fontSize: 11, fontFamily: BOLD_FONT },
});
