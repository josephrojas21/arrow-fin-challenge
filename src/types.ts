export type Side = "bid" | "ask";

// Click semantics in this app: Bid cell = BUY, Ask cell = SELL.
// (X_TRADER convention — clicking the column you want to be on.)
export type OrderSide = "BUY" | "SELL";

export type Delta = "up" | "down";

// Price levels are indexed by a formatted string ("4123.25") because
// floats are unstable as map keys.
export type PriceKey = string;

export interface PriceLevel {
  readonly priceKey: PriceKey;
  readonly price: number;
  readonly bid: number;
  readonly ask: number;
  // Bumped on every mutation. Rows watch this instead of diffing
  // bid/ask values, so the flash logic doesn't need to remember the
  // previous size.
  readonly version: number;
  readonly lastSide: Side | null;
  readonly lastDelta: Delta | null;
}

export interface Instrument {
  readonly symbol: string;
  readonly tickSize: number;
  readonly displayDecimals: number;
}

export interface MockOrder {
  readonly id: string;
  readonly symbol: string;
  readonly side: OrderSide;
  readonly type: "LIMIT";
  readonly price: number;
  readonly qty: number;
  readonly createdAt: number;
}
