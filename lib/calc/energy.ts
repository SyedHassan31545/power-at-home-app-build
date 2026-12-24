import { D, roundNumber } from './decimal'

export const DAYS_PER_MONTH = 30

export interface ApplianceEnergyInput {
  watts: number
  daily_hours: number
  quantity: number
}

export function dailyKwh(input: ApplianceEnergyInput): number {
  const watts = D(input.watts)
  const hours = D(input.daily_hours)
  const quantity = D(input.quantity)
  if (watts.lte(0) || hours.lte(0) || quantity.lte(0)) return 0
  return roundNumber(watts.times(hours).times(quantity).div(1000), 3)
}

export function monthlyKwh(
  input: ApplianceEnergyInput,
  days: number = DAYS_PER_MONTH,
): number {
  return roundNumber(D(dailyKwh(input)).times(D(days)), 2)
}

export function totalMonthlyKwh(
  appliances: ApplianceEnergyInput[],
  days: number = DAYS_PER_MONTH,
): number {
  return roundNumber(
    appliances.reduce((sum, a) => sum.plus(D(monthlyKwh(a, days))), D(0)),
    2,
  )
}

export function usageEntryKwh(watts: number, hours: number, quantity: number): number {
  const w = D(watts)
  const h = D(hours)
  const q = D(quantity)
  if (w.lte(0) || h.lte(0) || q.lte(0)) return 0
  return roundNumber(w.times(h).times(q).div(1000), 3)
}

export function estimatedCost(kwh: number, ratePerUnit: number): number {
  return roundNumber(D(kwh).times(D(ratePerUnit)), 2)
}

export function sharePercent(part: number, total: number): number {
  if (total <= 0) return 0
  return roundNumber(D(part).div(D(total)).times(100), 1)
}
