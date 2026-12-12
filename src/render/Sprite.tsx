import React from "react";
import { Image } from "expo-image";
import { ImageStyle, View } from "react-native";
import { COLORS, SPRITES } from "../assets/sprites";

interface Props {
  name: keyof typeof SPRITES;
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  opacity?: number;
  flipX?: boolean;
  radius?: number;
  fit?: "stretch" | "contain";
  rotate?: number; // degrees
}

/** Image if provided in sprites.ts, otherwise a coloured placeholder box. */
export const Sprite = React.memo(function Sprite({ name, x, y, w, h, color, opacity = 1, flipX, radius = 3, fit = "stretch", rotate = 0 }: Props) {
  const src = SPRITES[name];
  const style: ImageStyle = {
    position: "absolute",
    left: x,
    top: y,
    width: w,
    height: h,
    opacity,
    transform: [
      ...(flipX ? [{ scaleX: -1 } as const] : []),
      ...(rotate ? [{ rotate: `${rotate}deg` } as const] : []),
    ],
  };
  if (src) return <Image source={src} style={style} contentFit={fit === "contain" ? "contain" : "fill"} />;
  return <View style={[style, { backgroundColor: color ?? COLORS.hud, borderRadius: radius }]} />;
});
