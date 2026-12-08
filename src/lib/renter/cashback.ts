export type CashbackCalculation = {
  rawCashback: number;
  effectiveCashback: number;
  effectivePurchasePrice: number;
};

export function calculatePurchaseCashback(params: {
  rentalPrice: number;
  cashbackPercentage: number;
  maxCashbackAmount?: number | null;
  salePrice: number;
}): CashbackCalculation {
  const percentage = Number.isFinite(params.cashbackPercentage)
    ? Math.max(0, params.cashbackPercentage)
    : 50;
  const rentalPrice = Math.max(0, params.rentalPrice);
  const rawCashback = rentalPrice * (percentage / 100);
  const effectiveCashback =
    params.maxCashbackAmount != null && Number.isFinite(params.maxCashbackAmount)
      ? Math.min(rawCashback, Math.max(0, params.maxCashbackAmount))
      : rawCashback;

  return {
    rawCashback,
    effectiveCashback,
    effectivePurchasePrice: Math.max(0, params.salePrice - effectiveCashback),
  };
}

export const CASHBACK_SLIDER_MIN = 300;
export const CASHBACK_SLIDER_MAX = 4000;
export const CASHBACK_SLIDER_STEP = 50;
export const CASHBACK_SLIDER_DEFAULT = 1200;

export function clampCashbackRentalPrice(value: number): number {
  const stepped =
    Math.round(value / CASHBACK_SLIDER_STEP) * CASHBACK_SLIDER_STEP;
  return Math.min(
    CASHBACK_SLIDER_MAX,
    Math.max(CASHBACK_SLIDER_MIN, stepped),
  );
}
