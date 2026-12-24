import { describe, expect, it } from 'vitest'
import { calculateBill, validateVersionPeriod } from './bill'

const SLABS = [
  { fromUnit: 0, toUnit: 100, rate: 22 },
  { fromUnit: 100, toUnit: 200, rate: 28 },
  { fromUnit: 200, toUnit: 300, rate: 31 },
  { fromUnit: 300, toUnit: null, rate: 42 },
]

describe('calculateBill', () => {
  it('applies progressive slabs to 425 units', () => {
    const result = calculateBill(425, SLABS)
    expect(result.valid).toBe(true)
    expect(result.lines.map((line) => line.amount)).toEqual([2200, 2800, 3100, 5250])
    expect(result.energyCharges).toBe(13350)
    expect(result.totalAmount).toBe(13350)
    expect(result.averageRate).toBe(31.41)
  })

  it('charges only the units inside each slab when usage ends mid-slab', () => {
    const result = calculateBill(150, SLABS)
    expect(result.valid).toBe(true)
    expect(result.lines).toHaveLength(2)
    expect(result.energyCharges).toBe(2200 + 50 * 28)
    expect(result.lines[1]).toMatchObject({ quantity: 50, rate: 28, amount: 1400 })
  })

  it('adds fixed, per-unit and percentage charges, with tax on energy charges only', () => {
    const result = calculateBill(425, SLABS, [
      { name: 'Fixed charge', kind: 'fixed', amount: 200 },
      { name: 'Fuel surcharge', kind: 'per_unit', amount: 1.5 },
      { name: 'GST', kind: 'percent', amount: 10 },
    ])
    expect(result.valid).toBe(true)
    expect(result.energyCharges).toBe(13350)
    expect(result.fixedCharges).toBe(200)
    expect(result.perUnitCharges).toBe(637.5)
    expect(result.percentCharges).toBe(1335)
    expect(result.totalAmount).toBe(15522.5)
  })

  it('bills fixed charges on zero units', () => {
    const result = calculateBill(0, SLABS, [{ name: 'Meter rent', kind: 'fixed', amount: 250 }])
    expect(result.valid).toBe(true)
    expect(result.energyCharges).toBe(0)
    expect(result.totalAmount).toBe(250)
    expect(result.averageRate).toBe(0)
  })

  it('rejects negative, non-numeric and unrealistically large usage', () => {
    expect(calculateBill(-1, SLABS).valid).toBe(false)
    expect(calculateBill(Number.NaN, SLABS).valid).toBe(false)
    expect(calculateBill(2_000_000, SLABS).valid).toBe(false)
  })

  it('refuses to guess when slabs leave a gap', () => {
    const result = calculateBill(250, [
      { fromUnit: 0, toUnit: 100, rate: 22 },
      { fromUnit: 150, toUnit: null, rate: 30 },
    ])
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toContain('gap')
  })

  it('refuses overlapping slabs', () => {
    const result = calculateBill(250, [
      { fromUnit: 0, toUnit: 150, rate: 22 },
      { fromUnit: 100, toUnit: null, rate: 30 },
    ])
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toContain('overlap')
  })

  it('flags usage above the highest bounded slab', () => {
    const result = calculateBill(450, [
      { fromUnit: 0, toUnit: 100, rate: 22 },
      { fromUnit: 100, toUnit: 300, rate: 28 },
    ])
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toContain('450')
  })

  it('rejects empty or malformed slabs and negative charges', () => {
    expect(calculateBill(100, []).valid).toBe(false)
    expect(
      calculateBill(100, [{ fromUnit: 0, toUnit: 100, rate: -5 }]).valid,
    ).toBe(false)
    expect(
      calculateBill(100, SLABS, [{ name: 'Odd', kind: 'fixed', amount: -1 }]).valid,
    ).toBe(false)
  })
})

describe('validateVersionPeriod', () => {
  const version = {
    label: 'FY 2026',
    effective_from: '2026-01-01',
    effective_to: '2026-06-30',
  }

  it('accepts periods inside the version window', () => {
    expect(validateVersionPeriod(version, '2026-02-01', '2026-02-28')).toBeNull()
    expect(validateVersionPeriod(version, '2026-06-01', '2026-06-30')).toBeNull()
  })

  it('explains periods outside the version window', () => {
    expect(validateVersionPeriod(version, '2025-12-01', '2025-12-31')).toContain('FY 2026')
    expect(validateVersionPeriod(version, '2026-07-01', '2026-07-31')).toContain('FY 2026')
  })

  it('treats a null end date as open-ended', () => {
    const open = { label: 'Current', effective_from: '2026-01-01', effective_to: null }
    expect(validateVersionPeriod(open, '2030-01-01', '2030-01-31')).toBeNull()
  })
})
