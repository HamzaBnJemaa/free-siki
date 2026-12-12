import type { HeroId } from "../game/heroes";

export const DISPLAY_FONT = "Anton_400Regular";
export const BODY_FONT = "Montserrat_600SemiBold";
export const MEDIUM_FONT = "Montserrat_700Bold";
export const BOLD_FONT = "Montserrat_800ExtraBold";

export const COLORS = {
  bgTop: "#070B1E",
  bgMid: "#10213A",
  bgBottom: "#1B2A5E",
  accent: "#F59E0B",
  accentSoft: "#F09D38",
  gold: "#FFD9A0",
  text: "#FFFFFF",
  textSoft: "rgba(232,236,248,0.78)",
  textMuted: "rgba(255,255,255,0.55)",
  card: "rgba(255,255,255,0.07)",
  cardBorder: "rgba(255,255,255,0.14)",
  danger: "#E0263C",
  success: "#22C55E",
} as const;

export interface Palette {
  grad: [string, string, ...string[]];
  locations?: [number, number, ...number[]];
  accent: string;
  topText: string;
  topSub: string;
  bottomText: string;
}

export const PALETTES: Record<"siki" | "threat" | "allies" | "loot" | "tn" | "blocks" | "menu" | "settings" | "shop", Palette> = {
  siki: { grad: ["#FF6EB4", "#9BC5FF", "#EFF6FF"], locations: [0, 0.52, 1], accent: "#DB2777", topText: "#0D0E14", topSub: "#272C3D", bottomText: "#141824" },
  threat: { grad: ["#DC2626", "#FCA5A5", "#FFF2F2"], locations: [0, 0.5, 1], accent: "#B91C1C", topText: "#FFFFFF", topSub: "rgba(255,255,255,0.9)", bottomText: "#1F1215" },
  allies: { grad: ["#064E3B", "#059669", "#34D399", "#ECFDF5"], locations: [0, 0.36, 0.7, 1], accent: "#047857", topText: "#FFFFFF", topSub: "#A7F3D0", bottomText: "#0B1F17" },
  loot: { grad: ["#EA8C15", "#FCD34D", "#FFFBEB"], locations: [0, 0.48, 1], accent: "#B45309", topText: "#0D0E14", topSub: "#452A08", bottomText: "#1F1A12" },
  tn: { grad: ["#1D4ED8", "#22D3EE", "#ECFEFF"], locations: [0, 0.48, 1], accent: "#1D4ED8", topText: "#FFFFFF", topSub: "#CFFAFE", bottomText: "#0F1E2E" },
  blocks: { grad: ["#6D4EC2", "#C4B5FD", "#F7F4FF"], locations: [0, 0.48, 1], accent: "#6D28D9", topText: "#FFFFFF", topSub: "#EDE9FE", bottomText: "#1E1B2E" },
  menu: { grad: ["#0B1226", "#10213A", "#1B2A5E"], locations: [0, 0.4, 1], accent: "#F59E0B", topText: "#FFD9A0", topSub: "rgba(255,255,255,0.72)", bottomText: "#FFFFFF" },
  settings: { grad: ["#0F1E2E", "#10213A", "#1B2A5E"], locations: [0, 0.4, 1], accent: "#22D3EE", topText: "#FFFFFF", topSub: "rgba(255,255,255,0.78)", bottomText: "#E8ECF8" },
  shop: { grad: ["#F59E0B", "#FCD34D", "#FFFBEB"], locations: [0, 0.45, 1], accent: "#B45309", topText: "#1F1305", topSub: "#7C4A12", bottomText: "#1F1A12" },
};

export type PaletteKey = keyof typeof PALETTES;

export const HERO_PALETTES: Record<HeroId, Palette> = {
  siki: PALETTES.siki,
  krid: { grad: ["#0EA5E9", "#22D3EE", "#ECFEFF"], locations: [0, 0.5, 1], accent: "#1D4ED8", topText: "#FFFFFF", topSub: "rgba(255,255,255,0.85)", bottomText: "#0F1E2E" },
  damz: { grad: ["#F59E0B", "#FCD34D", "#FFFBEB"], locations: [0, 0.48, 1], accent: "#B45309", topText: "#1F1305", topSub: "#7C4A12", bottomText: "#1F1A12" },
  boz: PALETTES.threat,
  sandy: PALETTES.allies,
  khazzar: { grad: ["#6D28D9", "#A78BFA", "#F7F4FF"], locations: [0, 0.48, 1], accent: "#6D28D9", topText: "#FFFFFF", topSub: "rgba(255,255,255,0.85)", bottomText: "#1E1B2E" },
  susie: { grad: ["#EC4899", "#F9A8D4", "#FDF2F8"], locations: [0, 0.5, 1], accent: "#BE185D", topText: "#FFFFFF", topSub: "rgba(255,255,255,0.9)", bottomText: "#1F1215" },
};

export function heroPalette(id: HeroId): Palette {
  return HERO_PALETTES[id];
}
