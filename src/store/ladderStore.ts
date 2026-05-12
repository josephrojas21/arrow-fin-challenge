import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import type {
  Delta,
  Instrument,
  PriceKey,
  PriceLevel,
  Side,
} from "../types";

export interface DeltaTick {
  readonly priceKey: PriceKey;
  readonly price: number;
  readonly side: Side;
  readonly size: number;
}

export const DEFAULT_INSTRUMENT: Instrument = {
  symbol: "ESH6",
  tickSize: 0.25,
  displayDecimals: 2,
};

export function toPriceKey(price: number, inst: Instrument): PriceKey {
  return price.toFixed(inst.displayDecimals);
}

/** Synthetic book centered on `midPrice`. Bids below mid, asks above. */
export function seedLadder(
  inst: Instrument,
  midPrice: number,
  depth: number,
): PriceLevel[] {
  const out: PriceLevel[] = [];
  const half = Math.floor(depth / 2);
  for (let i = -half; i < depth - half; i++) {
    const price = midPrice + i * inst.tickSize;
    const isBid = i < 0;
    const size = Math.floor(Math.random() * 500) + 50;
    out.push({
      priceKey: toPriceKey(price, inst),
      price,
      bid: isBid ? size : 0,
      ask: isBid ? 0 : size,
      version: 0,
      lastSide: null,
      lastDelta: null,
    });
  }
  return out;
}

export interface LadderState {
  readonly instrument: Instrument;
  readonly levels: Record<PriceKey, PriceLevel>;
  readonly sortedKeys: readonly PriceKey[];
  readonly tickSeq: number;
  enqueueDelta: (delta: DeltaTick) => void;
  reset: (instrument: Instrument, levels: PriceLevel[]) => void;
}

const sortDesc = (keys: PriceKey[]) =>
  keys.sort((a, b) => parseFloat(b) - parseFloat(a));

// Batching state lives at module scope: it's scheduling, not state.
// Putting it in the store would invite accidental subscriptions to it.
let pendingQueue: DeltaTick[] = [];
let pendingFrame: number | null = null;

export const useLadderStore = create<LadderState>()(
  subscribeWithSelector((set) => ({
    instrument: DEFAULT_INSTRUMENT,
    levels: {},
    sortedKeys: [],
    tickSeq: 0,

    enqueueDelta: (delta) => {
      pendingQueue.push(delta);
      if (pendingFrame !== null) return;

      pendingFrame = requestAnimationFrame(() => {
        const batch = pendingQueue;
        pendingQueue = [];
        pendingFrame = null;
        if (batch.length === 0) return;

        set((state) => {
          const next = { ...state.levels };
          let needResort = false;
          for (const d of batch) {
            if (!(d.priceKey in next)) needResort = true;
            const prev = next[d.priceKey];
            const prevSize = prev ? prev[d.side] : 0;
            let lastDelta: Delta | null;
            if (prevSize === d.size) lastDelta = null;
            else if (prevSize < d.size) lastDelta = "up";
            else lastDelta = "down";
            next[d.priceKey] = {
              priceKey: d.priceKey,
              price: prev?.price ?? d.price,
              bid: d.side === "bid" ? d.size : (prev?.bid ?? 0),
              ask: d.side === "ask" ? d.size : (prev?.ask ?? 0),
              version: (prev?.version ?? 0) + 1,
              lastSide: d.side,
              lastDelta,
            };
          }
          return {
            levels: next,
            sortedKeys: needResort ? sortDesc(Object.keys(next)) : state.sortedKeys,
            tickSeq: state.tickSeq + 1,
          };
        });
      });
    },

    reset: (instrument, levels) => {
      if (pendingFrame !== null) {
        cancelAnimationFrame(pendingFrame);
        pendingFrame = null;
        pendingQueue = [];
      }
      const map: Record<PriceKey, PriceLevel> = {};
      for (const l of levels) map[l.priceKey] = l;
      set({
        instrument,
        levels: map,
        sortedKeys: sortDesc(Object.keys(map)),
        tickSeq: 0,
      });
    },
  })),
);

/** Stable selector factory. Identity matters for `store.subscribe(...)`
 * calls outside React (the row uses this to flash imperatively). */
export const selectVersion =
  (pk: PriceKey) =>
  (s: LadderState): number =>
    s.levels[pk]?.version ?? 0;

export const selectLevel =
  (pk: PriceKey) =>
  (s: LadderState): PriceLevel | undefined =>
    s.levels[pk];
