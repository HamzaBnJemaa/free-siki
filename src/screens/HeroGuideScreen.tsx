import React from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { SPRITES } from "../assets/sprites";
import type { HeroId } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, COLORS, DISPLAY_FONT } from "../ui/theme";
import { Tag } from "../ui/components";
import { RunnerGrid } from "./HeroesScreen";
import { GUIDE_TOTAL, GuideBrowser } from "./GuideScreen";

export type HeroGuideTab = "runners" | "guide";

interface Props {
  save: SaveData;
  tab: HeroGuideTab;
  onTabChange: (tab: HeroGuideTab) => void;
  onSelectHero: (id: HeroId) => void;
  onBack: () => void;
}

export function HeroGuideScreen({ save, tab, onTabChange, onSelectHero, onBack }: Props) {
  const { width, height } = useWindowDimensions();
  const compact = width < 400 || height < 720;
  const menuBg = SPRITES.menuBg;
  return (
    <View style={[styles.root, { paddingHorizontal: compact ? 16 : 24, paddingTop: compact ? 12 : 18, paddingBottom: compact ? 10 : 14 }]}>
      {menuBg ? (
        <Image
          source={menuBg}
          style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.12 }] }]}
          contentFit="cover"
          contentPosition="top"
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "#0A0F24" }]} />
      )}
      {/* Same scrim language as the menu — text stays readable over the art. */}
      <View pointerEvents="none" style={styles.scrim} />

      {/* Header — text-only chrome, same voice as the menu buttons. */}
      <View style={styles.header}>
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel="Back to menu">
          <Text style={styles.backChevron}>‹</Text>
          <Text style={styles.backLabel}>MENU</Text>
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, compact && { fontSize: 24 }]}>HERO GUIDE</Text>
          <Text style={styles.sub}>{tab === "runners" ? "EQUIP A RUNNER" : "FIELD NOTES & CHARACTERS"}</Text>
        </View>
        <Tag
          label={tab === "runners" ? `${save.unlockedHeroes.length} OWNED` : `${GUIDE_TOTAL} CARDS`}
          color={tab === "runners" ? COLORS.accent : "#38BDF8"}
        />
      </View>

      <View style={styles.tabs}>
        <TabButton label="RUNNERS" active={tab === "runners"} onPress={() => onTabChange("runners")} />
        <TabButton label="FIELD GUIDE" active={tab === "guide"} onPress={() => onTabChange("guide")} />
      </View>

      <View style={styles.content}>
        {tab === "runners" ? <RunnerGrid save={save} onSelect={onSelectHero} /> : <GuideBrowser />}
      </View>
    </View>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.tab, active && styles.tabActive, pressed && { opacity: 0.8 }]}
    >
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,6,20,0.55)" },
  header: { zIndex: 1, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 2, paddingVertical: 6, paddingRight: 10 },
  backChevron: { color: "rgba(255,255,255,0.85)", fontSize: 30, fontFamily: BOLD_FONT, lineHeight: 30 },
  backLabel: { color: "rgba(255,255,255,0.6)", fontSize: 10, fontFamily: BOLD_FONT, letterSpacing: 1.6 },
  headerText: { flex: 1 },
  title: { color: "#FFFFFF", fontFamily: DISPLAY_FONT, fontSize: 30, letterSpacing: 1.5 },
  sub: { color: "rgba(255,255,255,0.55)", fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 2, marginTop: 2 },
  tabs: {
    zIndex: 1,
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
    padding: 4,
    borderRadius: 14,
    backgroundColor: "rgba(8,6,20,0.55)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  tab: { flex: 1, minHeight: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  tabActive: { backgroundColor: "rgba(255,255,255,0.14)" },
  tabText: { color: "rgba(255,255,255,0.48)", fontSize: 13, fontFamily: BOLD_FONT, letterSpacing: 1.4 },
  tabTextActive: { color: "#FFFFFF" },
  content: { zIndex: 1, flex: 1 },
});
