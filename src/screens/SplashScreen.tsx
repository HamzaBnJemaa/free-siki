import React, { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SPRITES } from "../assets/sprites";

function LoadingBar({ w, h }: { w: number; h: number }) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    anim.start();
    return () => anim.stop();
  }, [progress]);

  const scaleX = progress.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.8] });
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-w * 0.1, w * 1.5] });

  return (
    <View style={[styles.progress, { width: w, height: h, borderRadius: h / 2 }]}>
      <Animated.View style={[styles.inner, { width: w, height: h, borderRadius: h / 2 }, { transform: [{ translateX }, { scaleX }] }]}>
        <LinearGradient
          colors={["#F59E0B", "#F97316", "#EF4444"]}
          start={{ x: 1, y: 0.5 }}
          end={{ x: 0, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const [phase, setPhase] = useState<"studio" | "cover">("studio");
  const [coverOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const t = setTimeout(() => {
      setPhase("cover");
      Animated.timing(coverOpacity, { toValue: 1, duration: 550, useNativeDriver: true }).start();
    }, 1500);
    return () => clearTimeout(t);
  }, [coverOpacity]);

  useEffect(() => {
    if (phase !== "cover") return;
    const t = setTimeout(() => {
      Animated.timing(coverOpacity, { toValue: 0, duration: 500, useNativeDriver: true })
        .start(({ finished }) => finished && onDone());
    }, 2800);
    return () => clearTimeout(t);
  }, [phase, coverOpacity, onDone]);

  if (phase === "studio") {
    return (
      <View style={styles.studio}>
        <Text style={[styles.studioText, { fontSize: Math.min(40, width * 0.11) }]}>PARCELUP</Text>
      </View>
    );
  }

  const cover = SPRITES.cover11 ?? SPRITES.cover7 ?? SPRITES.cover2 ?? SPRITES.cover;
  const logo = SPRITES.gameLogo;
  // Scale chrome to the screen: logo keeps its 2:1 art, bar stays proportional.
  const logoW = Math.min(width * 0.78, 380, height * 0.9);
  const logoH = logoW / 2;
  const barW = Math.round(Math.min(300, Math.max(190, width * 0.62)));
  const barH = Math.round(Math.min(16, Math.max(10, width * 0.032)));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: coverOpacity }]}>
      {cover ? (
        <Image
          source={cover}
          style={[styles.cover, { transform: [{ scale: 1.12 }] }]}
          contentFit="cover"
          contentPosition="top"
        />
      ) : <View style={styles.coverFallback} />}
      <View style={styles.coverContent}>
        {logo ? (
          <Image source={logo} style={{ width: logoW, height: logoH }} contentFit="contain" />
        ) : (
          <Text style={[styles.freesiki, { fontSize: Math.min(48, width * 0.12) }]}>FREESIKI</Text>
        )}
        <View style={{ height: Math.max(18, height * 0.035) }} />
        <LoadingBar w={barW} h={barH} />
        <Text style={[styles.loadingLabel, { fontSize: Math.max(8, Math.min(11, width * 0.028)) }]}>ENTERING SIKI CITY</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  studio: { flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center" },
  studioText: { color: "#fff", fontFamily: "Montserrat_800ExtraBold", letterSpacing: 10 },
  cover: { width: "100%", height: "100%" },
  coverFallback: { flex: 1, backgroundColor: "#0b0d12" },
  coverContent: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  freesiki: { color: "#fff", fontFamily: "Montserrat_800ExtraBold", letterSpacing: 8 },
  loadingLabel: { color: "rgba(255,255,255,0.75)", fontFamily: "Montserrat_800ExtraBold", letterSpacing: 4, marginTop: 14 },
  progress: {
    borderRadius: 100,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  inner: {
    transformOrigin: "left",
    borderRadius: 100,
    overflow: "hidden",
  },
});
