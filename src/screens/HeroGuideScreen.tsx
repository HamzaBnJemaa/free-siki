import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { HeroId } from "../game/heroes";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, COLORS } from "../ui/theme";
import { ScreenHeader, Tag, HAIRLINE, SURFACE_ALT } from "../ui/components";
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
  return (
    <View style={styles.root}>
      <View style={styles.headerWrap}>
        <ScreenHeader
          title="HERO GUIDE"
          sub={tab === "runners" ? "EQUIP A RUNNER" : "FIELD NOTES & CHARACTERS"}
          onBack={onBack}
          right={
            <Tag
              label={tab === "runners" ? `${save.unlockedHeroes.length} OWNED` : `${GUIDE_TOTAL} CARDS`}
              color={tab === "runners" ? COLORS.accent : "#38BDF8"}
            />
          }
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
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tab, active && styles.tabActive, pressed && { opacity: 0.85 }]}>
      <Text style={[styles.tabText, active && { color: "#fff" }]}>{label}</Text>
      {active && <View style={styles.tabBar} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A0F24", paddingTop: 10, paddingHorizontal: 16, paddingBottom: 12 },
  headerWrap: { marginBottom: 10 },
  tabs: { flexDirection: "row", gap: 8, marginBottom: 10 },
  tab: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: HAIRLINE, backgroundColor: SURFACE_ALT, overflow: "hidden" },
  tabActive: { backgroundColor: "#1E2A55", borderColor: "rgba(245,158,11,0.5)" },
  tabText: { color: COLORS.textMuted, fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 1.2 },
  tabBar: { position: "absolute", bottom: 0, width: "62%", height: 3, borderRadius: 2, backgroundColor: COLORS.accent },
  content: { flex: 1 },
});
