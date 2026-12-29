import React from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SPRITES } from "../assets/sprites";
import type { SaveData } from "../services/storage";
import { BOLD_FONT, BODY_FONT, DISPLAY_FONT } from "../ui/theme";

interface Props {
  save: SaveData;
  onPlay: () => void;
  onGuide: () => void;
  onShop: () => void;
  onChars: () => void;
  onSettings: () => void;
}

const DUST = [
  { left: "8%", top: "21%", size: 2, opacity: 0.32 },
  { left: "19%", top: "69%", size: 3, opacity: 0.28 },
  { left: "28%", top: "35%", size: 2, opacity: 0.22 },
  { left: "39%", top: "82%", size: 2, opacity: 0.28 },
  { left: "51%", top: "16%", size: 3, opacity: 0.2 },
  { left: "62%", top: "74%", size: 2, opacity: 0.3 },
  { left: "72%", top: "30%", size: 2, opacity: 0.26 },
  { left: "84%", top: "59%", size: 3, opacity: 0.23 },
  { left: "94%", top: "18%", size: 2, opacity: 0.3 },
];

const MENU_ITEMS = [
  { label: "START", note: "RUN THE STREETS", action: "start" },
  { label: "SHOP", note: "UPGRADE YOUR CREW", action: "shop" },
  { label: "HEROES", note: "CHOOSE YOUR RUNNER", action: "heroes" },
  { label: "GUIDE", note: "FIELD NOTES & CHARACTERS", action: "guide" },
  { label: "SETTINGS", note: "TUNE THE RUN", action: "settings" },
] as const;

export function MenuScreen({ save, onPlay, onShop, onChars, onGuide, onSettings }: Props) {
  const { width, height } = useWindowDimensions();
  const compact = width < 400 || height < 720;
  // Header crowding is a WIDTH problem only — short screens shouldn't
  // shrink the wallet or stretch the menu column.
  const tight = width < 440;
  const logo = SPRITES.gameLogo;
  const menuBg = SPRITES.menuBg;
  // New logo art is 2:1 — size the box off the smaller of height/width
  // so it never crowds the wallet cluster.
  const logoH = Math.round(Math.min(72, Math.max(48, Math.min(height * 0.075, width * 0.19))));
  const logoW = logoH * 2;
  const go = (action: (typeof MENU_ITEMS)[number]["action"]) => {
    if (action === "start") onPlay();
    else if (action === "shop") onShop();
    else if (action === "heroes") onChars();
    else if (action === "guide") onGuide();
    else onSettings();
  };

  return (
    <View style={[styles.root, { paddingHorizontal: compact ? 16 : 28, paddingTop: compact ? 10 : 16, paddingBottom: compact ? 10 : 14 }]}>
      {menuBg ? (
        <Image
          source={menuBg}
          style={[StyleSheet.absoluteFill, { transform: [{ scale: 1.12 }] }]}
          contentFit="cover"
          contentPosition="top"
        />
      ) : (
        <LinearGradient
          colors={["#17152F", "#281632", "#47172F"]}
          locations={[0, 0.54, 1]}
          style={StyleSheet.absoluteFill}
        />
      )}
      {/* Scrim keeps the menu readable over the key art. */}
      <View pointerEvents="none" style={styles.scrim} />
      <View pointerEvents="none" style={[styles.glow, { opacity: compact ? 0.5 : 1 }]} />
      {DUST.map((particle, index) => (
        <View
          key={index}
          pointerEvents="none"
          style={[
            styles.dust,
            {
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
            },
          ]}
        />
      ))}

      <View style={styles.header}>
        <View style={styles.brand}>
          {logo ? <Image source={logo} style={{ width: logoW, height: logoH }} contentFit="contain" /> : <Text style={styles.wordmark}>FREESIKI</Text>}
          <Text style={styles.brandCaption}>MAIN MENU</Text>
        </View>

        <View style={styles.walletGroup}>
          <View style={[styles.coinPill, tight && { minWidth: 88, height: 40, paddingHorizontal: 9, gap: 6 }]}>
            <View style={[styles.coinIcon, tight && { width: 20, height: 20, borderRadius: 10 }]}><Text style={[styles.coinMark, tight && { fontSize: 12 }]}>¢</Text></View>
            <View>
              <Text style={styles.pillCaption}>COINS</Text>
              <Text style={styles.coinAmount}>{save.coins.toLocaleString()}</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open wallet and shop"
            onPress={onShop}
            style={({ pressed }) => [styles.walletButton, tight && { height: 38, paddingHorizontal: 10, gap: 4 }, pressed && styles.pressed]}
          >
            <Text style={styles.walletIcon}>▱</Text>
            {!tight && <Text style={styles.walletText}>WALLET</Text>}
          </Pressable>
        </View>
      </View>

      {/* Left column — text-only menu floating over the cover art. Width is
          a fraction of the screen so the art owns the right side. */}
      <View style={styles.menuArea}>
        <Text style={[styles.eyebrow, { fontSize: compact ? 8 : 9 }]}>SIKI CITY · TUNISIA</Text>
        <Text style={[styles.heading, { fontSize: compact ? 30 : 40 }]}>READY TO RUN?</Text>
        <View style={styles.menuList}>
          {MENU_ITEMS.map((item, index) => (
            <Pressable
              key={item.action}
              accessibilityRole="button"
              onPress={() => go(item.action)}
              style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
            >
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuLabel, index === 0 && styles.primaryLabel]}>{item.label}</Text>
                <Text style={[styles.menuNote, index === 0 && styles.primaryNote]}>{item.note}</Text>
              </View>
              <Text style={[styles.menuArrow, index === 0 && styles.primaryArrow]}>›</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.footnote}>DODGE THE COPS. OWN THE STREETS.</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>FREE SIKI</Text>
        <Text style={styles.version}>v.0101</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden", backgroundColor: "#17152F", paddingHorizontal: 28, paddingTop: 16, paddingBottom: 14 },
  scrim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,6,20,0.5)" },
  glow: { position: "absolute", width: 470, height: 470, borderRadius: 235, backgroundColor: "rgba(255,60,92,0.08)", alignSelf: "center", top: "28%" },
  dust: { position: "absolute", borderRadius: 10, backgroundColor: "#FF8A76" },
  header: { zIndex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 58 },
  brand: { justifyContent: "center", gap: 1 },
  wordmark: { color: "#FF485A", fontFamily: DISPLAY_FONT, fontSize: 36, letterSpacing: 2 },
  brandCaption: { color: "rgba(255,255,255,0.52)", fontFamily: BODY_FONT, fontSize: 8, letterSpacing: 4, marginLeft: 3 },
  walletGroup: { flexDirection: "row", alignItems: "center", gap: 10 },
  coinPill: { minWidth: 105, height: 44, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 11, borderRadius: 22, backgroundColor: "rgba(18,15,37,0.42)", borderWidth: 1, borderColor: "rgba(255,255,255,0.13)" },
  coinIcon: { width: 25, height: 25, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "#FFBD59" },
  coinMark: { color: "#582A36", fontFamily: BOLD_FONT, fontSize: 15 },
  pillCaption: { color: "rgba(255,255,255,0.52)", fontFamily: BOLD_FONT, fontSize: 7, letterSpacing: 1.2 },
  coinAmount: { color: "#FFFFFF", fontFamily: BOLD_FONT, fontSize: 12, marginTop: 1 },
  walletButton: { height: 42, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingHorizontal: 15, borderRadius: 22, borderWidth: 1, borderColor: "rgba(255,255,255,0.22)", backgroundColor: "rgba(255,255,255,0.07)" },
  walletIcon: { color: "#FF6971", fontSize: 22, lineHeight: 24, transform: [{ rotate: "180deg" }] },
  walletText: { color: "#FFFFFF", fontFamily: BOLD_FONT, fontSize: 9, letterSpacing: 1.2 },
  // Always a left column (~62% of screen, capped) — never stretches
  // full-width on short/landscape screens.
  menuArea: { flex: 1, alignItems: "flex-start", justifyContent: "center", width: "62%", maxWidth: 540 },
  eyebrow: { color: "rgba(255,120,125,0.82)", fontFamily: BOLD_FONT, fontSize: 8, letterSpacing: 4, marginBottom: 7 },
  heading: { color: "#FFFFFF", fontFamily: DISPLAY_FONT, fontSize: 27, letterSpacing: 2, marginBottom: 17 },
  menuList: { width: "100%", gap: 4 },
  menuButton: { minHeight: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 4, backgroundColor: "transparent", borderWidth: 0 },
  menuTextCol: { gap: 2 },
  menuLabel: { color: "#FFFFFF", fontFamily: BOLD_FONT, fontSize: 20, letterSpacing: 2.5 },
  primaryLabel: { color: "#FF5360", fontSize: 26 },
  menuNote: { color: "rgba(255,255,255,0.55)", fontFamily: BODY_FONT, fontSize: 8, letterSpacing: 1.4 },
  primaryNote: { color: "rgba(255,255,255,0.85)" },
  menuArrow: { color: "rgba(255,255,255,0.4)", fontSize: 26, fontFamily: BOLD_FONT },
  primaryArrow: { color: "#FF5360" },
  pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  footnote: { color: "rgba(255,255,255,0.42)", fontFamily: BOLD_FONT, fontSize: 7, letterSpacing: 2.4, marginTop: 15 },
  footer: { zIndex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footerText: { color: "rgba(255,255,255,0.32)", fontFamily: BOLD_FONT, fontSize: 8, letterSpacing: 2 },
  version: { color: "rgba(255,255,255,0.3)", fontFamily: BODY_FONT, fontSize: 11 },
});
