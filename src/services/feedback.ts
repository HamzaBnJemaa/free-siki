import * as Haptics from "expo-haptics";
import type { GameEvent } from "../game/types";

// Hook your sound effects here (expo-audio). Keys match GameEvent types.
const SFX: Partial<Record<GameEvent["type"], () => void>> = {
  // jump: () => play(jumpSound),
};

export function handleEvents(events: GameEvent[], hapticsOn: boolean) {
  for (const e of events) {
    SFX[e.type]?.();
    if (!hapticsOn) continue;
    switch (e.type) {
      case "hurt":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        break;
      case "loot":
      case "item":
      case "ally":
      case "tn":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        break;
      case "coin":
        if (e.combo % 5 === 0) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        break;
      case "land":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        break;
      case "style":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        break;
      case "cop_alarm":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        break;
      case "cop_chase":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        break;
      case "cop_alert":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        break;
      case "exhausted":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        break;
      case "station":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        break;
      case "cop_leave":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        break;
    }
  }
}
