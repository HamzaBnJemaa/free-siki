import React, { useEffect, useState } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SPRITES } from "../assets/sprites";

const PROGRESS_W = 220;
const PROGRESS_H = 20;

function LoadingBar() {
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
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-22, 330] });

  return (
    <View style={styles.progress}>
      <Animated.View style={[styles.inner, { transform: [{ translateX }, { scaleX }] }]}>
        <LinearGradient
          colors={["#00cdac", "#00c2c9", "#00b4e3", "#00a2f1", "#008cef", "#0088eb", "#0085e6", "#0081e2", "#0090de", "#009bd2", "#00a3c1", "#02aab0"]}
          start={{ x: 1, y: 0.5 }}
          end={{ x: 0, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

export function SplashScreen({ onDone }: { onDone: () => void }) {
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
        <Text style={styles.studioText}>PARCELUP</Text>
      </View>
    );
  }

  const cover = SPRITES.cover2 ?? SPRITES.cover;
  const logo = SPRITES.gameLogo;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: coverOpacity }]}>
      {cover ? <Image source={cover} style={styles.cover} resizeMode="cover" /> : <View style={styles.coverFallback} />}
      <View style={styles.coverContent}>
        {logo ? (
          <Image source={logo} style={styles.logo} resizeMode="contain" />
        ) : (
          <Text style={styles.freesiki}>FREESIKI</Text>
        )}
        <View style={{ height: 26 }} />
        <LoadingBar />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  studio: { flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center" },
  studioText: { color: "#fff", fontSize: 40, fontFamily: "Montserrat_800ExtraBold", letterSpacing: 10 },
  cover: { width: "100%", height: "100%" },
  coverFallback: { flex: 1, backgroundColor: "#0b0d12" },
  coverContent: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  logo: { width: 300, height: 200 },
  freesiki: { color: "#fff", fontSize: 48, fontFamily: "Montserrat_800ExtraBold", letterSpacing: 8 },
  progress: {
    width: PROGRESS_W,
    height: PROGRESS_H,
    borderRadius: 100,
    overflow: "hidden",
    backgroundColor: "#ffffff",
  },
  inner: {
    width: PROGRESS_W,
    height: PROGRESS_H,
    transformOrigin: "left",
    borderRadius: 100,
    overflow: "hidden",
  },
});
