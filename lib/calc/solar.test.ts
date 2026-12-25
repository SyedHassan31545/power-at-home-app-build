import { describe, expect, it } from 'vitest'
import { calculateSolar, suggestSystemKw } from './solar'

const BASE = {
  monthlyUnits: 425,
  monthlyBill: 14000,
  systemKw: 3.6,
  installationCost: 600000,
}

describe('calculateSolar', () => {
  it('estimates generation, self-consumption and payback from the defaults', () => {
    const result = calculateSolar(BASE)
    expect(result.valid).toBe(true)
    expect(result.monthlyGeneration).toBe(432)
    expect(result.selfConsumedUnits).toBe(302.4)
    expect(result.unusedUnits).toBe(129.6)
    expect(result.effectiveBillRate).toBe(32.94)
    expect(result.monthlySavings).toBe(9961)
    expect(result.annualSavings).toBe(119537)
    expect(result.paybackYears).toBe(5)
    expect(result.lifetimeNetSavings).toBeGreaterThan(0)
  })

  it('caps self-consumed units at the household’s actual usage', () => {
    const result = calculateSolar({
      ...BASE,
      monthlyUnits: 200,
      monthlyBill: 10000,
      systemKw: 4,
    })
    expect(result.valid).toBe(true)
    expect(result.monthlyGeneration).toBe(480)
    expect(result.selfConsumedUnits).toBe(200)
    expect(result.unusedUnits).toBe(280)
    expect(result.monthlySavings).toBe(10000)
  })

  it('treats exported units as earning nothing (no net metering)', () => {
    const result = calculateSolar({ ...BASE, selfConsumptionPct: 50 })
    expect(result.valid).toBe(true)
    expect(result.selfConsumedUnits).toBe(216)
    expect(result.unusedUnits).toBe(216)
  })

  it('validates inputs and explains what is wrong', () => {
    expect(calculateSolar({ ...BASE, systemKw: 0 }).valid).toBe(false)
    expect(calculateSolar({ ...BASE, monthlyUnits: 0 }).valid).toBe(false)
    expect(calculateSolar({ ...BASE, selfConsumptionPct: 120 }).valid).toBe(false)
    expect(calculateSolar({ ...BASE, installationCost: -1 }).valid).toBe(false)
    expect(calculateSolar({ ...BASE, degradationPct: 9 }).valid).toBe(false)
  })

  it('returns no payback when nothing is saved and zero payback with no cost', () => {
    expect(calculateSolar({ ...BASE, installationCost: 0 }).paybackYears).toBe(0)
    expect(
      calculateSolar({ ...BASE, monthlyBill: 0, installationCost: 500000 }).paybackYears,
    ).toBeNull()
  })

  it('suggests a system size from monthly units', () => {
    expect(suggestSystemKw(425)).toBe(3.5)
    expect(suggestSystemKw(0)).toBe(0)
  })
})
