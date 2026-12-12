import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { levelFromXp } from "../game/engine";
import { HEROES } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, BODY_FONT, DISPLAY_FONT } from "../ui/theme";
import { Avatar, Card, ScreenHeader, Stat, Tag, Toggle } from "../ui/components";

interface Props {
  save: SaveData;
  onToggleHaptics: () => void;
  onToggleTilt: () => void;
  onBack: () => void;
}

export function SettingsScreen({ save, onToggleHaptics, onToggleTilt, onBack }: Props) {
  const lvl = levelFromXp(save.xp);
  const hero = HEROES[save.activeHero];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["rgba(7,16,38,0.98)", "rgba(12,35,68,0.96)", "rgba(8,19,42,1)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.headerWrap}>
        <ScreenHeader title="SETTINGS" sub="PREFERENCES · RUNNER · STATS" onBack={onBack} />
      </View>

      <View style={styles.stage}>
        <Card style={styles.prefs}>
          <Text style={styles.prefsTitle}>PREFERENCES</Text>
          <SettingRow
            label="HAPTICS"
            desc={save.hapticsOn ? "Vibration on pickups, hits, and sirens" : "Silent — no vibration during a run"}
            on={save.hapticsOn}
            onPress={onToggleHaptics}
          />
          <SettingRow
            label="TILT STEERING"
            desc={save.tiltControls ? "Tilt the phone to run left / right" : "Buttons only — tilt won't move Siki sideways"}
            on={save.tiltControls}
            onPress={onToggleTilt}
          />
        </Card>

        <View style={styles.main}>
          <Card style={styles.runnerCard} accent={hero.color}>
            <Avatar img={hero.img} color={hero.color} size={72} />
            <View style={{ flex: 1 }}>
              <Tag label="RUNNER" color={hero.color} />
              <Text style={styles.runnerName} numberOfLines={1}>{hero.label}</Text>
              <Text style={[styles.runnerTitle, { color: hero.color }]} numberOfLines={1}>{hero.title}</Text>
              <Text style={styles.runnerPerk} numberOfLines={2}>{hero.perk}</Text>
            </View>
          </Card>

          <Text style={styles.statsTitle}>STATS</Text>
          <View style={styles.statRow}>
            <Card style={styles.statTile}><Stat value={String(lvl.level)} label="LEVEL" /></Card>
            <Card style={styles.statTile}><Stat value={`${save.bestMeters}m`} label="BEST RUN" /></Card>
            <Card style={styles.statTile}><Stat value={String(save.coins)} label="WALLET" /></Card>
            <Card style={styles.statTile}><Stat value={String(save.unlockedHeroes.length)} label="HEROES" /></Card>
          </View>
        </View>
      </View>
    </View>
  );
}

function SettingRow({ label, desc, on, onPress }: { label: string; desc: string; on: boolean; onPress: () => void }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowSub}>{desc}</Text>
      </View>
      <Toggle on={on} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#071020", paddingTop: 10, paddingHorizontal: 16, paddingBottom: 14 },
  headerWrap: { zIndex: 2, marginBottom: 12 },
  stage: { zIndex: 2, flex: 1, flexDirection: "row", gap: 14 },
  prefs: { width: 340, padding: 18, backgroundColor: "rgba(12,28,61,0.92)", borderRadius: 10, borderColor: "rgba(116,191,255,0.24)", borderWidth: 1 },
  prefsTitle: { color: "#78CFFF", fontSize: 11, fontFamily: BOLD_FONT, letterSpacing: 1.8, marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, borderTopWidth: 1, borderTopColor: "rgba(142,198,255,0.13)" },
  rowLabel: { color: "#fff", fontSize: 14, fontFamily: BOLD_FONT, letterSpacing: 1.2 },
  rowSub: { color: "rgba(230,238,255,0.68)", fontSize: 11, fontFamily: BODY_FONT, marginTop: 4, lineHeight: 15 },
  main: { flex: 1, justifyContent: "center", gap: 12 },
  runnerCard: { flexDirection: "row", alignItems: "center", padding: 16, gap: 16, minHeight: 104, backgroundColor: "rgba(9,24,54,0.92)", borderRadius: 10, borderColor: "rgba(155,205,255,0.22)", borderWidth: 1 },
  runnerName: { color: "#fff", fontFamily: DISPLAY_FONT, fontSize: 26, letterSpacing: 1, marginTop: 5 },
  runnerTitle: { fontFamily: BOLD_FONT, fontSize: 10, letterSpacing: 1.2, marginTop: 1 },
  runnerPerk: { color: "rgba(230,238,255,0.72)", fontFamily: BODY_FONT, fontSize: 11, lineHeight: 15, marginTop: 4 },
  statsTitle: { color: "rgba(220,235,255,0.58)", fontSize: 10, fontFamily: BOLD_FONT, letterSpacing: 1.6 },
  statRow: { flexDirection: "row", gap: 10 },
  statTile: { flex: 1, paddingVertical: 16, alignItems: "center", backgroundColor: "rgba(12,31,67,0.9)", borderRadius: 8, borderColor: "rgba(142,198,255,0.18)", borderWidth: 1 },
});
