import { useCallback } from "react";
import { useLadderStore } from "../store/ladderStore";
import type { OrderSide, PriceKey } from "../types";
import { LadderRow } from "./LadderRow";

const QTY = 1;

function logMockOrder(side: OrderSide, priceKey: PriceKey, depthAtPrice: number) {
  const order = {
    side,
    type: "LIMIT" as const,
    priceKey,
    price: parseFloat(priceKey),
    qty: QTY,
    depthAtPrice,
    ts: Date.now(),
  };

  const label = side === "BUY" ? "BUY " : "SELL";
  // puse esto por testeo - i just put this for testing purposes
  console.log(`[ORDER] ${label} LIMIT ${QTY} @ ${priceKey}`, order);
}

export function PriceLadder() {
  const symbol = useLadderStore((s) => s.instrument.symbol);
  const sortedKeys = useLadderStore((s) => s.sortedKeys);

  const handleBidClick = useCallback((pk: PriceKey, depth: number) => {
    logMockOrder("BUY", pk, depth);
  }, []);
  const handleAskClick = useCallback((pk: PriceKey, depth: number) => {
    logMockOrder("SELL", pk, depth);
  }, []);

  return (
    <div className="w-full max-w-sm rounded-sm border border-term-border bg-term-panel shadow-lg">
      <header className="flex items-center justify-between border-b border-term-border px-3 py-2">
        <span className="text-xs uppercase tracking-widest text-term-muted">
          {symbol}
        </span>
        <span className="text-xs text-term-strong">DOM</span>
      </header>

      <table className="w-full table-fixed text-right text-sm">
        <thead className="text-[10px] uppercase tracking-wider text-term-muted">
          <tr>
            <th className="px-3 py-1.5 font-normal">Bid</th>
            <th className="px-3 py-1.5 font-normal text-term-strong">Price</th>
            <th className="px-3 py-1.5 font-normal">Ask</th>
          </tr>
        </thead>
        <tbody>
          {sortedKeys.map((pk) => (
            <LadderRow
              key={pk}
              priceKey={pk}
              onBidClick={handleBidClick}
              onAskClick={handleAskClick}
            />
          ))}
        </tbody>
      </table>

      <footer className="border-t border-term-border px-3 py-1.5 text-[10px] text-term-muted">
        click bid → BUY · click ask → SELL · qty {QTY}
      </footer>
    </div>
  );
}
