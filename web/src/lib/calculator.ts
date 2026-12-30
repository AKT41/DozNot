export interface Glp1CalculatorInput {
  boxPriceTry: number;
  dosesPerBox: number;
  startWeightKg: number;
  monthlyLossKg: number;
  annualPlanTry?: number;
}

export interface Glp1CalculatorResult {
  costPerDoseTry: number;
  costPerKgTry: number;
  monthlyLossPercent: number;
  costPerOnePercentWeightTry: number;
  annualDrugCost12MonthsTry: number;
  monthlyAppCostTry: number;
  annualPlanTry: number;
  appAnnualToMonthlyDrugPercent: number;
  appMonthlyToMonthlyDrugPercent: number;
  appAnnualToAnnualDrugPercent: number;
  isValid: boolean;
}

export const FOUNDER_ANNUAL_PLAN_TRY = 1499;
export const MONTHLY_FLEX_PLAN_TRY = 249;

export function calculateGlp1Metrics(
  input: Glp1CalculatorInput
): Glp1CalculatorResult {
  const boxPriceTry = Math.max(0, Number(input.boxPriceTry) || 0);
  const dosesPerBox = Math.max(1, Number(input.dosesPerBox) || 4);
  const startWeightKg = Math.max(1, Number(input.startWeightKg) || 1);
  const monthlyLossKg = Math.max(0, Number(input.monthlyLossKg) || 0);
  const annualPlanTry =
    input.annualPlanTry !== undefined && Number.isFinite(input.annualPlanTry)
      ? Math.max(0, input.annualPlanTry)
      : FOUNDER_ANNUAL_PLAN_TRY;

  const isValid = boxPriceTry > 0 && monthlyLossKg > 0 && startWeightKg >= 20;

  if (!isValid) {
    return {
      costPerDoseTry: boxPriceTry > 0 ? boxPriceTry / dosesPerBox : 0,
      costPerKgTry: 0,
      monthlyLossPercent: 0,
      costPerOnePercentWeightTry: 0,
      annualDrugCost12MonthsTry: boxPriceTry * 12,
      monthlyAppCostTry: annualPlanTry / 12,
      annualPlanTry,
      appAnnualToMonthlyDrugPercent:
        boxPriceTry > 0 ? (annualPlanTry / boxPriceTry) * 100 : 0,
      appMonthlyToMonthlyDrugPercent:
        boxPriceTry > 0 ? (annualPlanTry / 12 / boxPriceTry) * 100 : 0,
      appAnnualToAnnualDrugPercent:
        boxPriceTry > 0 ? (annualPlanTry / (boxPriceTry * 12)) * 100 : 0,
      isValid: false,
    };
  }

  const costPerDoseTry = boxPriceTry / dosesPerBox;
  const costPerKgTry = boxPriceTry / monthlyLossKg;
  const monthlyLossPercent = (monthlyLossKg / startWeightKg) * 100;
  const costPerOnePercentWeightTry = boxPriceTry / monthlyLossPercent;
  const annualDrugCost12MonthsTry = boxPriceTry * 12;
  const monthlyAppCostTry = annualPlanTry / 12;

  return {
    costPerDoseTry,
    costPerKgTry,
    monthlyLossPercent,
    costPerOnePercentWeightTry,
    annualDrugCost12MonthsTry,
    monthlyAppCostTry,
    annualPlanTry,
    appAnnualToMonthlyDrugPercent: (annualPlanTry / boxPriceTry) * 100,
    appMonthlyToMonthlyDrugPercent: (monthlyAppCostTry / boxPriceTry) * 100,
    appAnnualToAnnualDrugPercent:
      (annualPlanTry / annualDrugCost12MonthsTry) * 100,
    isValid: true,
  };
}
