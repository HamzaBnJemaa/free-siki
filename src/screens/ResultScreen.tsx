import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Challenge } from "../game/challenges";
import type { RunStats } from "../game/types";

interface Props {
  stats: RunStats;
  newBest: boolean;
  completed: Challenge[];
  onRetry: () => void;
  onMenu: () => void;
}

export function ResultScreen({ stats, newBest, completed, onRetry, onMenu }: Props) {
  const copName = stats.cop === "lo9lo9" ? "LO9LO9" : stats.cop === "faj3a" ? "FAJ3A" : "SARI3A";

  return (
    <View style={styles.root}>
      <Text style={styles.title}>{stats.reason === "busted" ? `BUSTED BY ${copName}` : "BLED OUT"}</Text>
      {newBest && <Text style={styles.best}>NEW BEST!</Text>}
      <View style={styles.grid}>
        <Stat label="Distance" value={`${stats.meters} m`} />
        <Stat label="Points" value={`${stats.points}`} />
        <Stat label="Coins" value={`${stats.coins}`} />
        <Stat label="Best combo" value={`x${stats.maxCombo}`} />
        <Stat label="XP" value={`+${stats.xp}`} />
      </View>
      {completed.map((c) => (
        <Text key={c.id} style={styles.done}>✔ {c.label}  +{c.rewardXp} XP</Text>
      ))}
      <View style={{ flexDirection: "row", gap: 14, marginTop: 18 }}>
        <Pressable style={[styles.btn, { backgroundColor: "#F59E0B" }]} onPress={onRetry}><Text style={[styles.btnText, { color: "#111" }]}>RUN AGAIN</Text></Pressable>
        <Pressable style={styles.btn} onPress={onMenu}><Text style={styles.btnText}>MENU</Text></Pressable>
      </View>
    </View>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.stat}>
    <Text style={styles.statVal}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#10213A", alignItems: "center", justifyContent: "center", padding: 20 },
  title: { color: "#fff", fontSize: 30, fontFamily: "PressStart2P_400Regular", letterSpacing: 2 },
  best: { color: "#F59E0B", fontFamily: "Montserrat_800ExtraBold", fontSize: 18, marginTop: 4 },
  grid: { flexDirection: "row", gap: 22, marginTop: 16 },
  stat: { alignItems: "center" },
  statVal: { color: "#fff", fontSize: 24, fontFamily: "Montserrat_800ExtraBold" },
  statLabel: { color: "#ffffff90", fontSize: 12, fontFamily: "Montserrat_600SemiBold" },
  done: { color: "#7dff9a", fontWeight: "800", marginTop: 6 },
  btn: { paddingHorizontal: 22, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: "#ffffff50" },
  btnText: { color: "#fff", fontFamily: "Montserrat_800ExtraBold", letterSpacing: 1 },
});
