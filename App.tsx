import React, { useCallback, useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import {
  Montserrat_400Regular,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
} from "@expo-google-fonts/montserrat";
import { PressStart2P_400Regular } from "@expo-google-fonts/press-start-2p";
import { Anton_400Regular } from "@expo-google-fonts/anton";
import * as ScreenOrientation from "expo-screen-orientation";
import * as NavigationBar from "expo-navigation-bar";
import { completedBy, dailyChallenges } from "./src/game/challenges";
import { HEROES } from "./src/game/heroes";
import type { RunStats } from "./src/game/types";
import { DEFAULT_SAVE, loadSave, SaveData, writeSave } from "./src/services/storage";
import { GameScreen } from "./src/screens/GameScreen";
import { HeroGuideScreen } from "./src/screens/HeroGuideScreen";
import type { HeroGuideTab } from "./src/screens/HeroGuideScreen";
import { MenuScreen } from "./src/screens/MenuScreen";
import { ResultScreen } from "./src/screens/ResultScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { ShopScreen } from "./src/screens/ShopScreen";
import { SplashScreen } from "./src/screens/SplashScreen";
import type { Challenge } from "./src/game/challenges";

type Screen = "splash" | "menu" | "heroes" | "game" | "result" | "shop" | "settings";

export default function App() {
  useFonts({
    Montserrat_400Regular,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
    PressStart2P_400Regular,
    Anton_400Regular,
  });
  const [screen, setScreen] = useState<Screen>("splash");
  const [save, setSave] = useState<SaveData>(DEFAULT_SAVE);
  const [loaded, setLoaded] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const [result, setResult] = useState<{ stats: RunStats; newBest: boolean; completed: Challenge[] } | null>(null);
  const [heroTab, setHeroTab] = useState<HeroGuideTab>("runners");

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
    NavigationBar.setVisibilityAsync("hidden").catch(() => {});
    loadSave().then((s) => { setSave(s); setLoaded(true); });
  }, []);

  const patchSave = useCallback((patch: Partial<SaveData>) => {
    setSave((prev) => {
      const next = { ...prev, ...patch };
      writeSave(next);
      return next;
    });
  }, []);

  const onRunEnd = useCallback((stats: RunStats | null) => {
    if (!stats) { setScreen("menu"); return; }
    const done = completedBy(stats, dailyChallenges(), save.challengesDone);
    const bonus = done.reduce((n, c) => n + c.rewardXp, 0);
    const newBest = stats.meters > save.bestMeters;
    patchSave({
      xp: save.xp + stats.xp + bonus,
      totalCoins: save.totalCoins + stats.coins,
      coins: save.coins + stats.coins, // run coins feed the hero shop wallet
      bestPoints: Math.max(save.bestPoints, stats.points),
      bestMeters: Math.max(save.bestMeters, stats.meters),
      challengesDone: [...save.challengesDone, ...done.map((c) => c.id)],
    });
    setResult({ stats, newBest, completed: done });
    setScreen("result");
  }, [save, patchSave]);

  const startRun = () => { setGameKey((k) => k + 1); setScreen("game"); };

  return (
    <>
      <StatusBar hidden />
      {screen === "splash" && <SplashScreen onDone={() => setScreen("menu")} />}
      {screen === "menu" && loaded && (
        <MenuScreen
          save={save}
          onPlay={startRun}
          onGuide={() => { setHeroTab("guide"); setScreen("heroes"); }}
          onShop={() => setScreen("shop")}
          onChars={() => { setHeroTab("runners"); setScreen("heroes"); }}
          onSettings={() => setScreen("settings")}
        />
      )}
      {screen === "settings" && (
        <SettingsScreen
          save={save}
          onToggleHaptics={() => patchSave({ hapticsOn: !save.hapticsOn })}
          onToggleTilt={() => patchSave({ tiltControls: !save.tiltControls })}
          onBack={() => setScreen("menu")}
        />
      )}
      {screen === "heroes" && (
        <HeroGuideScreen
          save={save}
          tab={heroTab}
          onTabChange={setHeroTab}
          onSelectHero={(id) => patchSave({ activeHero: id })}
          onBack={() => setScreen("menu")}
        />
      )}
      {screen === "shop" && (
        <ShopScreen save={save} onBuy={(id) => {
          const def = HEROES[id];
          patchSave({
            coins: save.coins - def.cost.coins,
            unlockedHeroes: [...save.unlockedHeroes, id],
            activeHero: id, // buying a hero auto-equips it
          });
        }} onBack={() => setScreen("menu")} />
      )}
      {screen === "game" && <GameScreen key={gameKey} save={save} onExit={onRunEnd} />}
      {screen === "result" && result && (
        <ResultScreen {...result} onRetry={startRun} onMenu={() => setScreen("menu")} />
      )}
    </>
  );
}
