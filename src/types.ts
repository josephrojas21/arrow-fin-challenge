
export type Side = "bid" | "ask";

export type OrderSide = "BUY" | "SELL";

/** Direction the size moved on the latest update. Drives the flash. */
export type Delta = "up" | "down";

export type PriceKey = string;

export interface PriceLevel {
  readonly priceKey: PriceKey;
  readonly price: number;
  readonly bid: number;
  readonly ask: number;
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
