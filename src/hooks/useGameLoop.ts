import { useEffect, useRef } from "react";

/** Fixed-step RAF loop to avoid large collision jumps and frame-rate stalls. */
export function useGameLoop(callback: (dt: number) => void, active: boolean) {
  const cb = useRef(callback);

  useEffect(() => {
    cb.current = callback;
  });

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = 0;
    let accumulator = 0;
    const FIXED_DT = 1 / 60;
    const frame = (t: number) => {
      if (last) {
        // A suspended/backgrounded tab must not create a catch-up spiral.
        const elapsed = Math.min((t - last) / 1000, 0.1);
        accumulator += elapsed;
        let steps = 0;
        while (accumulator >= FIXED_DT && steps < 6) {
          cb.current(FIXED_DT);
          accumulator -= FIXED_DT;
          steps++;
        }
      }
      last = t;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [active]);
}
