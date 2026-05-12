import { useEffect, useRef } from "react";
import { useLadderStore } from "../store/ladderStore";
import type { Side } from "../types";

export interface MockFeedOptions {
  minDelayMs?: number;
  maxDelayMs?: number;
  autoStart?: boolean;
}

export interface MockFeedHandle {
  start: () => void;
  stop: () => void;
}

export function useMockFeed(opts: MockFeedOptions = {}): MockFeedHandle {
  const { minDelayMs = 100, maxDelayMs = 250, autoStart = true } = opts;

  // Latest options visible to the tick closure via ref.
  const delayRef = useRef({ minDelayMs, maxDelayMs });
  delayRef.current = { minDelayMs, maxDelayMs };

  const timerRef = useRef<number | null>(null);
  const runningRef = useRef(false);

  const ctrlRef = useRef<MockFeedHandle | null>(null);
  if (ctrlRef.current === null) {
    const tick = () => {
      if (!runningRef.current) return;

      const { sortedKeys, levels, enqueueDelta } = useLadderStore.getState();
      if (sortedKeys.length > 0) {
        const pk = sortedKeys[(Math.random() * sortedKeys.length) | 0];
        const level = levels[pk];
        if (level) {
          let side: Side;
          if (level.bid > 0 && level.ask === 0) side = "bid";
          else if (level.ask > 0 && level.bid === 0) side = "ask";  
          else side = Math.random() < 0.5 ? "bid" : "ask";

          const current = level[side];
          let newSize: number;
          if (Math.random() < 0.8 && current > 0) {
            const drift = current * (Math.random() * 0.6 - 0.3);
            newSize = Math.max(1, Math.floor(current + drift));
          } else {
            newSize = Math.floor(Math.random() * 1000) + 50;
          }

          enqueueDelta({ priceKey: pk, price: level.price, side, size: newSize });
        }
      }

      const { minDelayMs: lo, maxDelayMs: hi } = delayRef.current;
      const delay = lo + Math.random() * (hi - lo);
      timerRef.current = window.setTimeout(tick, delay);
    };

    ctrlRef.current = {
      start: () => {
        if (runningRef.current) return;
        runningRef.current = true;
        tick();
      },
      stop: () => {
        runningRef.current = false;
        if (timerRef.current !== null) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
      },
    };
  }

  useEffect(() => {
    const ctrl = ctrlRef.current!;
    if (autoStart) ctrl.start();
    return () => ctrl.stop();
  }, [autoStart]);

  return ctrlRef.current;
}
