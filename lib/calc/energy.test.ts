import { describe, expect, it } from 'vitest'
import {
  dailyKwh,
  estimatedCost,
  monthlyKwh,
  sharePercent,
  totalMonthlyKwh,
  usageEntryKwh,
} from './energy'

describe('appliance energy calculations', () => {
  it('converts watts, hours and quantity into daily kWh', () => {
    expect(dailyKwh({ watts: 1500, daily_hours: 6, quantity: 1 })).toBe(9)
    expect(dailyKwh({ watts: 100, daily_hours: 5, quantity: 2 })).toBe(1)
    expect(dailyKwh({ watts: 750, daily_hours: 0.5, quantity: 1 })).toBe(0.375)
  })

  it('multiplies daily kWh by the 30-day month', () => {
    expect(monthlyKwh({ watts: 1500, daily_hours: 6, quantity: 1 })).toBe(270)
    expect(totalMonthlyKwh([
      { watts: 1500, daily_hours: 6, quantity: 1 },
      { watts: 150, daily_hours: 24, quantity: 1 },
    ])).toBe(270 + 108)
  })

  it('treats zero or missing inputs as zero usage', () => {
    expect(dailyKwh({ watts: 0, daily_hours: 6, quantity: 1 })).toBe(0)
    expect(dailyKwh({ watts: 100, daily_hours: 0, quantity: 1 })).toBe(0)
    expect(usageEntryKwh(0, 5, 1)).toBe(0)
    expect(usageEntryKwh(1000, -2, 1)).toBe(0)
  })

  it('prices usage entries and shares', () => {
    expect(usageEntryKwh(1500, 3, 2)).toBe(9)
    expect(estimatedCost(9, 32.94)).toBe(296.46)
    expect(sharePercent(270, 425)).toBe(63.5)
    expect(sharePercent(10, 0)).toBe(0)
  })
})
