import React from "react";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View, StyleProp, ViewStyle } from "react-native";
import { SPRITES } from "../assets/sprites";
import { BODY_FONT, BOLD_FONT, COLORS, DISPLAY_FONT } from "./theme";

// Flat UI kit — solid surfaces, hairline borders, circular avatars.
// No gradients: the whole app shell shares this quiet dark language.

export const SURFACE = "#131A38";
export const SURFACE_ALT = "#1A2347";
export const HAIRLINE = "rgba(255,255,255,0.09)";

export function Avatar({ img, color = COLORS.accent, size = 56, dim = false }: { img: string; color?: string; size?: number; dim?: boolean }) {
  const src = SPRITES[img];
  const inner = size * 0.72;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: dim ? "rgba(255,255,255,0.18)" : color, backgroundColor: SURFACE_ALT, alignItems: "center", justifyContent: "center", overflow: "hidden", opacity: dim ? 0.55 : 1 }}>
      {src ? <Image source={src} style={{ width: inner, height: inner }} contentFit="contain" /> : null}
    </View>
  );
}

export function Tag({ label, color = COLORS.accent, style }: { label: string; color?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.tag, { borderColor: `${color}55`, backgroundColor: `${color}14` }, style]}>
      <Text style={[styles.tagText, { color }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

export function Card({ style, children, onPress, accent }: { style?: StyleProp<ViewStyle>; children: React.ReactNode; onPress?: () => void; accent?: string }) {
  const card = (
    <View style={[styles.card, accent ? { borderColor: `${accent}66` } : null, style]}>
      {children}
    </View>
  );
  if (!onPress) return card;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] }]}>
      {card}
    </Pressable>
  );
}

export function ScreenHeader({ title, sub, right, onBack, backLabel = "‹" }: { title: string; sub?: string; right?: React.ReactNode; onBack?: () => void; backLabel?: string }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.8 }]}>
          <Text style={styles.headerBtnText}>{backLabel}</Text>
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.headerTitle}>{title}</Text>
        {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function SectionHeader({ title, sub, accent = COLORS.accent }: { title: string; sub?: string; accent?: string }) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={[styles.sectionTitle, { color: accent }]}>{title}</Text>
      {sub ? <Text style={styles.sectionSub}>{sub}</Text> : null}
    </View>
  );
}

export function Stat({ value, label, color = COLORS.gold }: { value: string; label: string; color?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statVal, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function Toggle({ on, onPress }: { on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.toggle, on && styles.toggleOn, pressed && { opacity: 0.85 }]}>
      <View style={[styles.knob, on && styles.knobOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tag: { alignSelf: "flex-start", borderRadius: 999, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 0.8 },
  card: { backgroundColor: SURFACE, borderRadius: 16, borderWidth: 1, borderColor: HAIRLINE },
  header: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52 },
  headerBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: SURFACE, borderWidth: 1, borderColor: HAIRLINE, alignItems: "center", justifyContent: "center" },
  headerBtnText: { color: "#fff", fontSize: 22, fontFamily: BOLD_FONT, marginTop: -2 },
  headerTitle: { color: "#fff", fontSize: 22, fontFamily: DISPLAY_FONT, letterSpacing: 1 },
  headerSub: { color: COLORS.textMuted, fontSize: 9, fontFamily: BOLD_FONT, letterSpacing: 1.6, marginTop: 1 },
  sectionTitle: { fontSize: 12, fontFamily: BOLD_FONT, letterSpacing: 1.6 },
  sectionSub: { color: COLORS.textMuted, fontSize: 10, fontFamily: BODY_FONT, marginTop: 2 },
  stat: { alignItems: "center" },
  statVal: { fontFamily: DISPLAY_FONT, fontSize: 20 },
  statLabel: { fontSize: 9, fontFamily: BOLD_FONT, color: COLORS.textMuted, letterSpacing: 0.8, marginTop: 2, textAlign: "center" },
  toggle: { width: 50, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.14)", justifyContent: "center", paddingHorizontal: 3 },
  toggleOn: { backgroundColor: COLORS.accent },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#fff" },
  knobOn: { alignSelf: "flex-end" },
});
