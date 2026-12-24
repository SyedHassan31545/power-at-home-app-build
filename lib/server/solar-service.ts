import { SOLAR_DEFAULTS, type SolarInput } from '@/lib/calc/solar'

export interface SolarPayload {
  monthly_units: number
  monthly_bill: number
  system_kw: number
  installation_cost: number
  generation_per_kw?: number
  self_consumption_pct?: number
  lifetime_years?: number
  degradation_pct?: number
  tariff_inflation_pct?: number
}

export function buildSolarInput(body: SolarPayload): SolarInput {
  return {
    monthlyUnits: body.monthly_units,
    monthlyBill: body.monthly_bill,
    systemKw: body.system_kw,
    installationCost: body.installation_cost,
    generationPerKw: body.generation_per_kw ?? SOLAR_DEFAULTS.generationPerKw,
    selfConsumptionPct: body.self_consumption_pct ?? SOLAR_DEFAULTS.selfConsumptionPct,
    lifetimeYears: body.lifetime_years ?? SOLAR_DEFAULTS.lifetimeYears,
    degradationPct: body.degradation_pct ?? SOLAR_DEFAULTS.degradationPct,
    tariffInflationPct: body.tariff_inflation_pct ?? SOLAR_DEFAULTS.tariffInflationPct,
  }
}
