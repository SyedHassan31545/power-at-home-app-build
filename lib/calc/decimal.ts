import Decimal from 'decimal.js'

export type Numeric = Decimal.Value | null | undefined

export function D(value: Numeric): Decimal {
  if (value === null || value === undefined || value === '') return new Decimal(0)
  try {
    const d = new Decimal(value)
    return d.isFinite() ? d : new Decimal(0)
  } catch {
    return new Decimal(0)
  }
}

export function roundTo(value: Decimal, dp: number): Decimal {
  return value.toDecimalPlaces(dp, Decimal.ROUND_HALF_UP)
}

export function roundNumber(value: Decimal, dp: number): number {
  return roundTo(value, dp).toNumber()
}
