import Decimal from 'decimal.js'
import { formatDate } from '@/lib/dates'
import { D, roundNumber } from './decimal'

export interface VersionPeriod {
  label: string
  effective_from: string
  effective_to: string | null
}

/** Returns a human-readable reason when the billing period falls outside the tariff's validity. */
export function validateVersionPeriod(
  version: VersionPeriod,
  start: string,
  end: string,
): string | null {
  const startsBefore = start < version.effective_from
  const endsAfter = version.effective_to !== null && end > version.effective_to
  if (!startsBefore && !endsAfter) return null
  const validRange = version.effective_to
    ? `${formatDate(version.effective_from)} to ${formatDate(version.effective_to)}`
    : `from ${formatDate(version.effective_from)} onwards`
  return `"${version.label}" is only valid ${validRange}. Pick a version that covers your billing period or add a new version.`
}

export interface BillSlabInput {
  fromUnit: number
  toUnit: number | null
  rate: number
}

export interface BillComponentInput {
  name: string
  kind: 'fixed' | 'per_unit' | 'percent'
  amount: number
}

export interface BillLine {
  label: string
  kind: 'slab' | 'fixed' | 'per_unit' | 'percent'
  quantity: number
  rate: number
  amount: number
}

export interface BillResult {
  valid: boolean
  errors: string[]
  units: number
  lines: BillLine[]
  energyCharges: number
  fixedCharges: number
  perUnitCharges: number
  percentCharges: number
  totalAmount: number
  averageRate: number
}

const MAX_UNITS = 1_000_000

function emptyResult(units: number, errors: string[]): BillResult {
  return {
    valid: false,
    errors,
    units: Number.isFinite(units) ? units : 0,
    lines: [],
    energyCharges: 0,
    fixedCharges: 0,
    perUnitCharges: 0,
    percentCharges: 0,
    totalAmount: 0,
    averageRate: 0,
  }
}

function slabLabel(from: number, to: number | null): string {
  return to === null
    ? `Above ${from} units`
    : `${from} – ${to} units`
}

/**
 * Progressive slab tariff:
 * - slabs must start at 0 and cover every unit consumed, otherwise the result
 *   is flagged invalid instead of guessing the missing rate.
 * - each slab line is rounded to 2 decimals, then summed.
 * - percent components are charged on the energy (slab) charges only.
 */
export function calculateBill(
  unitsInput: number,
  slabs: BillSlabInput[],
  components: BillComponentInput[] = [],
): BillResult {
  const errors: string[] = []

  if (!Number.isFinite(unitsInput)) {
    return emptyResult(0, ['Enter the units consumed as a number.'])
  }
  if (unitsInput < 0) {
    return emptyResult(0, ['Units consumed cannot be negative.'])
  }
  if (unitsInput > MAX_UNITS) {
    return emptyResult(unitsInput, ['Units consumed look unrealistically high. Check the value.'])
  }

  const units = D(unitsInput)

  if (!Array.isArray(slabs) || slabs.length === 0) {
    return emptyResult(unitsInput, ['This tariff version has no rate slabs yet.'])
  }

  const sorted = [...slabs].sort((a, b) => D(a.fromUnit).comparedTo(D(b.fromUnit)))

  for (const slab of sorted) {
    const from = D(slab.fromUnit)
    const rate = D(slab.rate)
    if (from.lt(0)) errors.push('Slab start units cannot be negative.')
    if (rate.lt(0)) errors.push('Slab rates cannot be negative.')
    if (slab.toUnit !== null) {
      const to = D(slab.toUnit)
      if (to.lte(from)) errors.push('Each slab must end above where it starts.')
    }
  }
  if (errors.length > 0) return emptyResult(unitsInput, errors)

  const lines: BillLine[] = []
  let cursor = D(0)
  let coveredToInfinity = false
  let energyCharges = D(0)

  for (const slab of sorted) {
    const from = D(slab.fromUnit)
    const upper = slab.toUnit === null ? null : D(slab.toUnit)

    if (from.gt(cursor)) {
      errors.push(
        `Rate slabs leave a gap between ${cursor.toString()} and ${from.toString()} units.`,
      )
      break
    }
    if (from.lt(cursor)) {
      errors.push('Rate slabs overlap. Each slab must start where the previous one ends.')
      break
    }
    if (upper !== null && upper.lte(from)) {
      errors.push('Each slab must end above where it starts.')
      break
    }

    const upperValue = upper ?? Decimal.max(units, from)
    const slabUnits = Decimal.min(units, upperValue).minus(from)
    if (slabUnits.gt(0)) {
      const amount = slabUnits.times(D(slab.rate)).toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      lines.push({
        label: slabLabel(from.toNumber(), upper === null ? null : upper.toNumber()),
        kind: 'slab',
        quantity: roundNumber(slabUnits, 2),
        rate: roundNumber(D(slab.rate), 4),
        amount: amount.toNumber(),
      })
      energyCharges = energyCharges.plus(amount)
    }

    if (upper === null) {
      coveredToInfinity = true
      cursor = Decimal.max(units, from)
      break
    }
    cursor = upper
  }

  if (errors.length > 0) return emptyResult(unitsInput, errors)

  if (!coveredToInfinity && units.gt(cursor)) {
    return emptyResult(unitsInput, [
      `Your slabs cover up to ${cursor.toString()} units, but ${units.toString()} units were entered. Add a higher slab (leave "To" blank for no upper limit).`,
    ])
  }

  let fixedCharges = D(0)
  let perUnitCharges = D(0)
  let percentCharges = D(0)

  for (const component of components ?? []) {
    const amount = D(component.amount)
    if (amount.lt(0)) {
      errors.push('Charge amounts cannot be negative.')
      continue
    }
    const name = component.name?.trim() || 'Charge'
    if (component.kind === 'fixed') {
      const value = amount.toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      lines.push({ label: name, kind: 'fixed', quantity: 1, rate: value.toNumber(), amount: value.toNumber() })
      fixedCharges = fixedCharges.plus(value)
    } else if (component.kind === 'per_unit') {
      const value = units.times(amount).toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      lines.push({ label: name, kind: 'per_unit', quantity: roundNumber(units, 2), rate: amount.toNumber(), amount: value.toNumber() })
      perUnitCharges = perUnitCharges.plus(value)
    } else if (component.kind === 'percent') {
      const value = energyCharges.times(amount).div(100).toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      lines.push({ label: `${name} (${amount.toString()}%)`, kind: 'percent', quantity: amount.toNumber(), rate: roundNumber(energyCharges, 2), amount: value.toNumber() })
      percentCharges = percentCharges.plus(value)
    } else {
      errors.push(`Unknown charge type for "${name}".`)
    }
  }

  if (errors.length > 0) return emptyResult(unitsInput, errors)

  const total = energyCharges.plus(fixedCharges).plus(perUnitCharges).plus(percentCharges)
  const averageRate = units.gt(0)
    ? roundNumber(total.div(units), 2)
    : 0

  return {
    valid: true,
    errors: [],
    units: roundNumber(units, 2),
    lines,
    energyCharges: roundNumber(energyCharges, 2),
    fixedCharges: roundNumber(fixedCharges, 2),
    perUnitCharges: roundNumber(perUnitCharges, 2),
    percentCharges: roundNumber(percentCharges, 2),
    totalAmount: roundNumber(total, 2),
    averageRate,
  }
}
