import React from "react";
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { levelFromXp } from "../game/engine";
import { HEROES, HERO_ORDER } from "../game/heroes";
import type { HeroId } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, BODY_FONT, COLORS, DISPLAY_FONT } from "../ui/theme";
import { Avatar, Card, SectionHeader, Tag, SURFACE_ALT } from "../ui/components";

export function RunnerGrid({ save, onSelect }: { save: SaveData; onSelect: (id: HeroId) => void }) {
  const { width } = useWindowDimensions();
  const lvl = levelFromXp(save.xp).level;
  const columns = width >= 900 ? 4 : width >= 620 ? 3 : 2;
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      <SectionHeader
        title="CHOOSE YOUR RUNNER"
        sub={save.unlockedHeroes.length > 1 ? "tap a card to equip" : "unlock more heroes in the SHOP"}
        accent={COLORS.accent}
      />
      <View style={styles.grid}>
        {HERO_ORDER.map((id) => (
          <View key={id} style={[styles.cell, { width: `${100 / columns}%` }]}>
            <RunnerCard id={id} lvl={lvl} save={save} onSelect={onSelect} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function RunnerCard({ id, lvl, save, onSelect }: { id: HeroId; lvl: number; save: SaveData; onSelect: (id: HeroId) => void }) {
  const h = HEROES[id];
  const unlocked = save.unlockedHeroes.includes(id);
  const active = save.activeHero === id;
  const lvlOk = lvl >= h.cost.lvl;
  const status = active ? "ACTIVE" : unlocked ? "OWNED" : lvlOk ? "LOCKED" : "NEEDS LVL";
  const statusColor = active ? h.color : unlocked ? COLORS.success : COLORS.textMuted;
  const lockText = !unlocked ? (lvlOk ? `NEED ${h.cost.coins}¢` : `NEEDS LVL ${h.cost.lvl}`) : null;
  return (
    <Card
      style={styles.card}
      accent={active ? h.color : undefined}
      onPress={unlocked ? () => onSelect(id) : undefined}
    >
      <View style={styles.cardTop}>
        <Tag label={status} color={statusColor} />
      </View>
      <Avatar img={h.img} color={h.color} size={72} dim={!unlocked} />
      <Text style={styles.name} numberOfLines={1}>{h.label}</Text>
      <Text style={[styles.title, { color: h.color }]} numberOfLines={1}>{h.title}</Text>
      <Text style={styles.perk} numberOfLines={3}>{h.perk}</Text>
      {unlocked ? (
        <Text style={[styles.action, { color: active ? h.color : COLORS.accent }]}>{active ? "RUNNING" : "TAP TO EQUIP"}</Text>
      ) : (
        <Text style={styles.lockText}>{lockText}</Text>
      )}
    </Card>
  );
}

export function HeroesScreen({ save, onSelect }: { save: SaveData; onSelect: (id: HeroId) => void; onBack: () => void }) {
  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <SectionHeader title="HERO ROSTER" sub="EQUIP A RUNNER" accent={COLORS.accent} />
      </View>
      <RunnerGrid save={save} onSelect={onSelect} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0F24", paddingTop: 10, paddingHorizontal: 14, paddingBottom: 10 },
  headerWrap: { marginBottom: 8 },
  scroll: { paddingBottom: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -6 },
  cell: { padding: 6 },
  card: { minHeight: 216, padding: 12, alignItems: "center", backgroundColor: SURFACE_ALT },
  cardTop: { alignSelf: "flex-start" },
  name: { color: "#fff", fontFamily: DISPLAY_FONT, fontSize: 18, letterSpacing: 0.8, marginTop: 8 },
  title: { fontFamily: BOLD_FONT, fontSize: 9, letterSpacing: 1, marginTop: 1 },
  perk: { color: COLORS.textSoft, fontFamily: BODY_FONT, fontSize: 10, lineHeight: 13, textAlign: "center", marginTop: 4, minHeight: 40 },
  action: { fontSize: 10, fontFamily: BOLD_FONT, letterSpacing: 0.8, marginTop: 8 },
  lockText: { color: COLORS.accent, fontSize: 10, fontFamily: BOLD_FONT, letterSpacing: 0.6, marginTop: 8, textAlign: "center" },
});
