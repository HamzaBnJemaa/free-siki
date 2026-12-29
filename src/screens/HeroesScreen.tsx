import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { levelFromXp } from "../game/engine";
import { HEROES, HERO_ORDER } from "../game/heroes";
import type { HeroId } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, BODY_FONT, COLORS, DISPLAY_FONT } from "../ui/theme";
import { Avatar, Tag } from "../ui/components";

export function RunnerGrid({ save, onSelect }: { save: SaveData; onSelect: (id: HeroId) => void }) {
  const { width, height } = useWindowDimensions();
  const compact = height < 420 || width < 760;
  const lvl = levelFromXp(save.xp).level;
  const [picked, setPicked] = useState<HeroId | null>(null);
  const focus = picked ?? save.activeHero;
  const hero = HEROES[focus];
  const unlocked = save.unlockedHeroes.includes(focus);
  const active = save.activeHero === focus;
  const lvlOk = lvl >= hero.cost.lvl;
  const lockText = lvlOk ? `${hero.cost.coins.toLocaleString()} COINS IN THE SHOP` : `REACH LEVEL ${hero.cost.lvl}`;

  return (
    <View style={styles.stage}>
      <View style={[styles.detail, compact && styles.detailCompact]}>
        <View style={[styles.stripe, { backgroundColor: hero.color }]} />
        <Avatar img={hero.img} color={hero.color} size={compact ? 72 : 92} dim={!unlocked} />
        <View style={styles.detailBody}>
          <View style={styles.detailTop}>
            <Tag label={active ? "EQUIPPED" : unlocked ? "OWNED" : "LOCKED"} color={active ? hero.color : unlocked ? COLORS.success : COLORS.textMuted} />
            <Text style={styles.ownedCount}>{save.unlockedHeroes.length}/{HERO_ORDER.length} OWNED</Text>
          </View>
          <Text style={[styles.name, compact && { fontSize: 28 }]} numberOfLines={1}>{hero.label}</Text>
          <Text style={[styles.title, { color: hero.color }]} numberOfLines={1}>{hero.title.trim()}</Text>
          <Text style={styles.perk} numberOfLines={compact ? 2 : 3}>{hero.perk}</Text>
          {unlocked ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={active ? `${hero.label} is equipped` : `Equip ${hero.label}`}
              disabled={active}
              onPress={() => onSelect(focus)}
              style={({ pressed }) => [
                styles.equip,
                { backgroundColor: active ? "rgba(255,255,255,0.08)" : hero.color },
                pressed && !active && styles.pressed,
              ]}
            >
              <Text style={[styles.equipText, active && { color: "rgba(255,255,255,0.7)" }]}>
                {active ? "ON THE STREET" : "EQUIP RUNNER"}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.lockBox}>
              <Text style={styles.lockText}>{lockText}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {HERO_ORDER.map((id) => {
          const item = HEROES[id];
          const owned = save.unlockedHeroes.includes(id);
          const isActive = save.activeHero === id;
          const selected = focus === id;
          const needsLevel = lvl < item.cost.lvl;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${item.label}, ${isActive ? "equipped" : owned ? "owned" : "locked"}`}
              onPress={() => setPicked(id)}
              style={({ pressed }) => [
                styles.row,
                selected && { borderColor: item.color, backgroundColor: "rgba(255,255,255,0.08)" },
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.rowBar, { backgroundColor: owned ? item.color : "rgba(255,255,255,0.2)" }]} />
              <Avatar img={item.img} color={item.color} size={40} dim={!owned} />
              <View style={styles.rowText}>
                <Text style={styles.rowName} numberOfLines={1}>{item.label}</Text>
                <Text style={styles.rowTitle} numberOfLines={1}>{item.title.trim()}</Text>
              </View>
              <Text style={[styles.rowStatus, { color: isActive ? item.color : owned ? COLORS.success : COLORS.textMuted }]}>
                {isActive ? "LIVE" : owned ? "OWNED" : needsLevel ? `LVL ${item.cost.lvl}` : `${item.cost.coins}¢`}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function HeroesScreen({ save, onSelect }: { save: SaveData; onSelect: (id: HeroId) => void; onBack: () => void }) {
  return (
    <View style={styles.root}>
      <RunnerGrid save={save} onSelect={onSelect} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0F24", padding: 14 },
  stage: { flex: 1, flexDirection: "row", gap: 12 },
  detail: {
    flex: 1.15,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "rgba(12,10,28,0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  detailCompact: { padding: 12, gap: 12 },
  stripe: { position: "absolute", left: 0, top: 0, bottom: 0, width: 5 },
  detailBody: { flex: 1, justifyContent: "center" },
  detailTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  ownedCount: { color: "rgba(255,255,255,0.45)", fontFamily: BOLD_FONT, fontSize: 9, letterSpacing: 1 },
  name: { color: "#fff", fontFamily: DISPLAY_FONT, fontSize: 36, letterSpacing: 1, marginTop: 6 },
  title: { fontFamily: BOLD_FONT, fontSize: 11, letterSpacing: 1.4, marginTop: 1 },
  perk: { color: COLORS.textSoft, fontFamily: BODY_FONT, fontSize: 13, lineHeight: 18, marginTop: 8 },
  equip: { alignSelf: "flex-start", marginTop: 12, minHeight: 40, paddingHorizontal: 16, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  equipText: { color: "#14080C", fontFamily: BOLD_FONT, fontSize: 12, letterSpacing: 1.1 },
  lockBox: {
    alignSelf: "flex-start",
    marginTop: 12,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 12,
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  lockText: { color: COLORS.accent, fontFamily: BOLD_FONT, fontSize: 11, letterSpacing: 0.6 },
  list: { flex: 0.9 },
  listContent: { gap: 8, paddingBottom: 4 },
  row: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: "rgba(12,10,28,0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  rowBar: { position: "absolute", left: 0, top: 0, bottom: 0, width: 3 },
  rowText: { flex: 1 },
  rowName: { color: "#fff", fontFamily: BOLD_FONT, fontSize: 14, letterSpacing: 0.6 },
  rowTitle: { color: "rgba(255,255,255,0.5)", fontFamily: BODY_FONT, fontSize: 10, marginTop: 1 },
  rowStatus: { fontFamily: BOLD_FONT, fontSize: 10, letterSpacing: 0.6 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
});
