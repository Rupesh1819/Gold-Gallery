import type { PriceCalculation } from "./types";

const PURITY: Record<number, number> = { 24: 1, 22: 0.9167, 20: 0.8333, 18: 0.75 };
const ESTIMATE_ADJUSTMENT = 0.05;

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatRupees = (amount: number) => rupees.format(amount);

export function estimateOrnamentPrice(
  rate22k: number,
  rate24k: number,
  carats: number,
  weightGrams: number,
  makingChargePercent: number
): PriceCalculation | null {
  const purity = PURITY[carats];
  if (!purity || !Number.isFinite(weightGrams) || weightGrams <= 0 ||
    !Number.isFinite(makingChargePercent) || makingChargePercent < 0) {
    return null;
  }

  const valid22k = Number.isFinite(rate22k) && rate22k > 0;
  const valid24k = Number.isFinite(rate24k) && rate24k > 0;
  if (!valid22k && !valid24k) return null;

  const effectiveRate = carats === 22 && valid22k
    ? rate22k
    : (valid24k ? rate24k : rate22k / (22 / 24)) * purity;
  const goldValue = effectiveRate * weightGrams;
  const makingCharge = goldValue * (makingChargePercent / 100);
  const subtotal = goldValue + makingCharge;
  const adjustment = subtotal * ESTIMATE_ADJUSTMENT;
  const estimatedPrice = Math.round(subtotal * (1 + ESTIMATE_ADJUSTMENT));

  if (!Number.isFinite(estimatedPrice) || estimatedPrice <= 0) return null;

  return { effectiveRate, goldValue, makingCharge, adjustment, estimatedPrice };
}
