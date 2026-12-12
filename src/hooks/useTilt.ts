import { useCallback, useEffect, useRef } from "react";
import { Accelerometer } from "expo-sensors";

// Flip if tilting the wrong way on your device.
const INVERT_TILT = false;
const INVERT_STRAFE = false;
const RANGE = 0.35; // radians (~20 deg) for full deflection
const RANGE_STRAFE = 0.55; // roll has a wider natural swing
const DEADZONE = 0.08;

/**
 * Landscape tilt, two axes:
 *  - tiltY: rotating the phone about its long edge (top toward / away) —
 *    pitch = atan2(z, |x|). +1 = up.
 *  - tiltX: rolling the phone left / right — roll = atan2(y, z). +1 = right.
 *
 * Both are calibrated to neutral when the run starts, so whatever angle the
 * player holds the phone at becomes "0". Flip INVERT_* if a direction feels
 * backwards on your device.
 */
export function useTilt(enabled: boolean) {
  const tiltY = useRef(0);
  const tiltX = useRef(0);
  const pitch = useRef(0);
  const roll = useRef(0);
  const basePitch = useRef(0);
  const baseRoll = useRef(0);
  const smoothY = useRef(0);
  const smoothX = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    Accelerometer.setUpdateInterval(16);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      pitch.current = Math.atan2(z, Math.abs(x));
      roll.current = Math.atan2(y, z);
      let vy = (pitch.current - basePitch.current) / RANGE;
      let vx = (roll.current - baseRoll.current) / RANGE_STRAFE;
      if (INVERT_TILT) vy = -vy;
      if (INVERT_STRAFE) vx = -vx;
      vy = Math.max(-1, Math.min(1, vy));
      vx = Math.max(-1, Math.min(1, vx));
      if (Math.abs(vy) < DEADZONE) vy = 0;
      if (Math.abs(vx) < DEADZONE) vx = 0;
      smoothY.current += (vy - smoothY.current) * 0.35;
      smoothX.current += (vx - smoothX.current) * 0.35;
      tiltY.current = smoothY.current;
      tiltX.current = smoothX.current;
    });
    return () => sub.remove();
  }, [enabled]);

  const calibrate = useCallback(() => {
    basePitch.current = pitch.current;
    baseRoll.current = roll.current;
    smoothY.current = 0;
    smoothX.current = 0;
    tiltY.current = 0;
    tiltX.current = 0;
  }, []);

  return { tiltY, tiltX, calibrate };
}
