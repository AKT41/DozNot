import assert from "node:assert/strict";
import { getReferencePrices } from "../src/lib/prices";
import { calculateGlp1Metrics, FOUNDER_ANNUAL_PLAN_TRY } from "../src/lib/calculator";

const prices = getReferencePrices();

assert.equal(prices.items.length, 8, "Expected 8 complete Turkish reference drug presets");
assert.equal(prices.sgkCoverageDefaultTry, 0, "Expected SGK default coverage to be 0 TL");

const expectedTotals: Record<string, number> = {
  "ozempic-pen": 10643.48,
  "wegovy-low": 10643.48,
  "wegovy-1-7": 14950.0,
  "wegovy-2-4": 15990.0,
  "mounjaro-2-5": 12294.55,
  "mounjaro-5": 16031.91,
  "mounjaro-7-5-10": 21637.94,
  "mounjaro-12-5-15": 27244.0,
};

for (const item of prices.items) {
  assert.equal(
    item.priceTry,
    expectedTotals[item.id],
    `Unexpected reference price for ${item.id}`
  );
  assert.equal(item.sgkCoverageTry, 0, `Expected SGK = 0 for ${item.id}`);

  const result = calculateGlp1Metrics({
    boxPriceTry: item.priceTry,
    dosesPerBox: item.dosesPerBox,
    startWeightKg: 100,
    monthlyLossKg: 5,
    annualPlanTry: FOUNDER_ANNUAL_PLAN_TRY,
  });

  assert.equal(result.isValid, true);
  assert.ok(Math.abs(result.costPerDoseTry - item.priceTry / 4) < 0.001);
  assert.ok(Math.abs(result.costPerKgTry - item.priceTry / 5) < 0.001);
  assert.ok(Math.abs(result.monthlyLossPercent - 5) < 0.001);
  assert.ok(Math.abs(result.costPerOnePercentWeightTry - item.priceTry / 5) < 0.001);
  assert.ok(
    Math.abs(result.appAnnualToMonthlyDrugPercent - (1499 / item.priceTry) * 100) <
      0.001
  );
  assert.ok(
    Math.abs(
      result.appMonthlyToMonthlyDrugPercent - (1499 / 12 / item.priceTry) * 100
    ) < 0.001
  );
}

// Guard check for invalid/zero monthly loss
const zeroLoss = calculateGlp1Metrics({
  boxPriceTry: 16031.91,
  dosesPerBox: 4,
  startWeightKg: 95,
  monthlyLossKg: 0,
});
assert.equal(zeroLoss.isValid, false);
assert.equal(zeroLoss.costPerKgTry, 0);
assert.equal(zeroLoss.costPerOnePercentWeightTry, 0);
assert.ok(Math.abs(zeroLoss.costPerDoseTry - 16031.91 / 4) < 0.001);

console.log("DozNot calculator verification passed (8 complete presets + edge cases).");
