import Decimal from 'decimal.js'
import { D, roundNumber } from './decimal'

export const SOLAR_DEFAULTS = {
  generationPerKw: 120,
  selfConsumptionPct: 70,
  lifetimeYears: 25,
  degradationPct: 0.5,
  tariffInflationPct: 5,
}

export interface SolarInput {
  monthlyUnits: number
  monthlyBill: number
  systemKw: number
  installationCost: number
  generationPerKw?: number
  selfConsumptionPct?: number
  lifetimeYears?: number
  degradationPct?: number
  tariffInflationPct?: number
}

export interface SolarResult {
  valid: boolean
  errors: string[]
  monthlyGeneration: number
  selfConsumedUnits: number
  unusedUnits: number
  effectiveBillRate: number
  monthlySavings: number
  annualSavings: number
  paybackYears: number | null
  lifetimeGrossSavings: number
  lifetimeNetSavings: number
  assumptions: {
    generationPerKw: number
    selfConsumptionPct: number
    lifetimeYears: number
    degradationPct: number
    tariffInflationPct: number
    systemKw: number
    installationCost: number
  }
}

function blankAssumptions(input: SolarInput) {
  return {
    generationPerKw: input.generationPerKw ?? SOLAR_DEFAULTS.generationPerKw,
    selfConsumptionPct: input.selfConsumptionPct ?? SOLAR_DEFAULTS.selfConsumptionPct,
    lifetimeYears: input.lifetimeYears ?? SOLAR_DEFAULTS.lifetimeYears,
    degradationPct: input.degradationPct ?? SOLAR_DEFAULTS.degradationPct,
    tariffInflationPct: input.tariffInflationPct ?? SOLAR_DEFAULTS.tariffInflationPct,
    systemKw: input.systemKw,
    installationCost: input.installationCost,
  }
}

function invalid(input: SolarInput, errors: string[]): SolarResult {
  return {
    valid: false,
    errors,
    monthlyGeneration: 0,
    selfConsumedUnits: 0,
    unusedUnits: 0,
    effectiveBillRate: 0,
    monthlySavings: 0,
    annualSavings: 0,
    paybackYears: null,
    lifetimeGrossSavings: 0,
    lifetimeNetSavings: 0,
    assumptions: blankAssumptions(input),
  }
}

/**
 * Conservative rooftop solar estimate:
 * - generation = system kW x monthly generation per kW
 * - only self-consumed units offset the bill; exported units earn nothing
 *   (no net metering assumed)
 * - bill offsets are valued at the household's average bill rate
 * - lifetime savings apply annual panel degradation and tariff inflation
 */
export function calculateSolar(input: SolarInput): SolarResult {
  const assumptions = blankAssumptions(input)
  const errors: string[] = []

  const monthlyUnits = D(input.monthlyUnits)
  const monthlyBill = D(input.monthlyBill)
  const systemKw = D(input.systemKw)
  const installationCost = D(input.installationCost)
  const generationPerKw = D(assumptions.generationPerKw)
  const selfPct = D(assumptions.selfConsumptionPct)
  const lifetimeYears = Math.min(Math.max(Math.round(assumptions.lifetimeYears), 1), 40)
  const degradation = D(assumptions.degradationPct).div(100)
  const inflation = D(assumptions.tariffInflationPct).div(100)

  if (systemKw.lte(0)) errors.push('System size must be greater than 0 kW.')
  if (systemKw.gt(500)) errors.push('System size looks unrealistically large.')
  if (monthlyBill.lt(0) || monthlyUnits.lt(0)) errors.push('Bill and units cannot be negative.')
  if (monthlyUnits.lte(0)) errors.push('Enter your monthly units — the estimate needs them to price savings.')
  if (generationPerKw.lte(0)) errors.push('Generation per kW must be greater than 0.')
  if (selfPct.lte(0) || selfPct.gt(100)) errors.push('Self-consumption must be above 0% and at most 100%.')
  if (installationCost.lt(0)) errors.push('Installation cost cannot be negative.')
  if (degradation.lt(0) || degradation.gt(0.05)) errors.push('Degradation must be between 0 and 5% per year.')
  if (inflation.lt(0) || inflation.gt(0.25)) errors.push('Tariff inflation must be between 0 and 25% per year.')

  if (errors.length > 0) return invalid(input, errors)

  const monthlyGeneration = systemKw.times(generationPerKw)
  const selfConsumedRaw = monthlyGeneration.times(selfPct).div(100)
  const selfConsumed = monthlyUnits.gt(0)
    ? Decimal.min(selfConsumedRaw, monthlyUnits)
    : selfConsumedRaw
  const unused = Decimal.max(monthlyGeneration.minus(selfConsumed), 0)
  const effectiveBillRate = monthlyUnits.gt(0) ? monthlyBill.div(monthlyUnits) : D(0)
  const monthlySavings = selfConsumed.times(effectiveBillRate)
  const annualSavings = monthlySavings.times(12)
  const paybackYears = annualSavings.gt(0) ? installationCost.div(annualSavings) : null

  let lifetimeGross = D(0)
  const generationFactor = D(1).minus(degradation)
  const tariffFactor = D(1).plus(inflation)
  for (let year = 0; year < lifetimeYears; year += 1) {
    lifetimeGross = lifetimeGross.plus(
      annualSavings
        .times(generationFactor.pow(year))
        .times(tariffFactor.pow(year)),
    )
  }
  const lifetimeNet = lifetimeGross.minus(installationCost)

  return {
    valid: true,
    errors: [],
    monthlyGeneration: roundNumber(monthlyGeneration, 1),
    selfConsumedUnits: roundNumber(selfConsumed, 1),
    unusedUnits: roundNumber(unused, 1),
    effectiveBillRate: roundNumber(effectiveBillRate, 2),
    monthlySavings: roundNumber(monthlySavings, 0),
    annualSavings: roundNumber(annualSavings, 0),
    paybackYears: paybackYears ? roundNumber(paybackYears, 1) : null,
    lifetimeGrossSavings: roundNumber(lifetimeGross, 0),
    lifetimeNetSavings: roundNumber(lifetimeNet, 0),
    assumptions: { ...assumptions, lifetimeYears },
  }
}

export function suggestSystemKw(monthlyUnits: number, generationPerKw = SOLAR_DEFAULTS.generationPerKw): number {
  const units = D(monthlyUnits)
  if (units.lte(0) || generationPerKw <= 0) return 0
  return roundNumber(units.div(D(generationPerKw)), 1)
}
