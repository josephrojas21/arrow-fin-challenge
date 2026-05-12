import { memo, useEffect, useMemo, useRef } from "react";
import { selectLevel, useLadderStore } from "../store/ladderStore";
import type { PriceKey } from "../types";

const FLASH_MS = 250;
const FLASH_UP = "bg-flash-up";
const FLASH_DOWN = "bg-flash-down";

export interface LadderRowProps {
  priceKey: PriceKey;
  onBidClick: (priceKey: PriceKey, size: number) => void;
  onAskClick: (priceKey: PriceKey, size: number) => void;
}

export const LadderRow = memo(function LadderRow({
  priceKey,
  onBidClick,
  onAskClick,
}: LadderRowProps) {
  const sel = useMemo(() => selectLevel(priceKey), [priceKey]);
  const level = useLadderStore(sel);

  const bidRef = useRef<HTMLTableCellElement | null>(null);
  const askRef = useRef<HTMLTableCellElement | null>(null);

  // Flash via classList — no extra render to add / remove the highlight.
  useEffect(() => {
    if (!level || !level.lastSide || !level.lastDelta) return;
    const cell = level.lastSide === "bid" ? bidRef.current : askRef.current;
    if (!cell) return;
    const cls = level.lastDelta === "up" ? FLASH_UP : FLASH_DOWN;
    cell.classList.remove(FLASH_UP, FLASH_DOWN);
    cell.classList.add(cls);
    const id = window.setTimeout(() => {
      cell.classList.remove(FLASH_UP, FLASH_DOWN);
    }, FLASH_MS);
    return () => clearTimeout(id);
  }, [level?.version]);

  if (!level) return null;

  return (
    <tr className="border-t border-term-border">
      <td
        ref={bidRef}
        onClick={() => onBidClick(priceKey, level.bid)}
        className="cursor-pointer px-3 py-1 text-right text-bid transition-colors duration-150 hover:bg-term-row"
      >
        {level.bid > 0 ? level.bid : ""}
      </td>
      <td className="px-3 py-1 text-right text-term-strong">{priceKey}</td>
      <td
        ref={askRef}
        onClick={() => onAskClick(priceKey, level.ask)}
        className="cursor-pointer px-3 py-1 text-right text-ask transition-colors duration-150 hover:bg-term-row"
      >
        {level.ask > 0 ? level.ask : ""}
      </td>
    </tr>
  );
});
