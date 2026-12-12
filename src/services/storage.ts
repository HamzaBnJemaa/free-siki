import AsyncStorage from "@react-native-async-storage/async-storage";
import type { HeroId } from "../game/heroes";

export interface SaveData {
  bestMeters: number;
  bestPoints: number;
  xp: number;
  totalCoins: number;
  coins: number; // spendable wallet for the hero shop
  unlockedHeroes: HeroId[];
  activeHero: HeroId;
  challengesDone: string[];
  hapticsOn: boolean;
  tiltControls: boolean; // device tilt steers left/right; off = buttons only
}

const KEY = "freesiki:save:v1";

export const DEFAULT_SAVE: SaveData = {
  bestMeters: 0,
  bestPoints: 0,
  xp: 0,
  totalCoins: 0,
  coins: 0,
  unlockedHeroes: ["siki"],
  activeHero: "siki",
  challengesDone: [],
  hapticsOn: true,
  tiltControls: false, // Changed to false to make button movement the default
};

export async function loadSave(): Promise<SaveData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<SaveData> & { best?: Record<string, number> };
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      bestMeters: parsed.bestMeters ?? Math.max(0, ...Object.values(parsed.best ?? {})),
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export async function writeSave(data: SaveData) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}
