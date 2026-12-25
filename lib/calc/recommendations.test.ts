import { describe, expect, it } from 'vitest'
import { buildRecommendations } from './recommendations'

const appliance = {
  id: 'ac',
  name: 'Split AC',
  category_id: 'cooling',
  watts: 1500,
  quantity: 1,
  daily_hours: 8,
}

describe('buildRecommendations', () => {
  it('asks for appliances first when the inventory is empty', () => {
    const tips = buildRecommendations({
      appliances: [],
      effectiveRate: null,
      hasTariffPlan: false,
      hasBillEstimate: false,
      hasUsageLogs: false,
      hasLoadShedding: false,
    })
    expect(tips.map((tip) => tip.id)).toContain('add-appliances')
    expect(tips[0].monthlyKwhSavings).toBe(0)
  })

  it('prices a one-hour reduction from the appliance wattage', () => {
    const tips = buildRecommendations({
      appliances: [appliance],
      effectiveRate: 30,
      hasTariffPlan: true,
      hasBillEstimate: true,
      hasUsageLogs: true,
      hasLoadShedding: false,
    })
    const trim = tips.find((tip) => tip.id === 'cooling-ac')
    expect(trim).toBeDefined()
    // 1,500 W x 1 unit x 30 days / 1,000 = 45 kWh less per month, at Rs 30/unit
    expect(trim?.monthlyKwhSavings).toBe(45)
    expect(trim?.monthlyPkrSavings).toBe(1350)
    expect(trim?.priority).toBe('high')
  })

  it('does not invent rupee savings when no tariff exists yet', () => {
    const tips = buildRecommendations({
      appliances: [appliance],
      effectiveRate: null,
      hasTariffPlan: false,
      hasBillEstimate: false,
      hasUsageLogs: false,
      hasLoadShedding: false,
    })
    const trim = tips.find((tip) => tip.id === 'cooling-ac')
    expect(trim?.monthlyKwhSavings).toBe(45)
    expect(trim?.monthlyPkrSavings).toBeNull()
    expect(tips.map((tip) => tip.id)).toContain('add-tariff')
  })

  it('sorts tips with the biggest kWh savings first', () => {
    const tips = buildRecommendations({
      appliances: [
        appliance,
        {
          id: 'bulbs',
          name: 'Incandescent bulbs',
          category_id: 'lighting',
          watts: 60,
          quantity: 6,
          daily_hours: 6,
        },
      ],
      effectiveRate: 30,
      hasTariffPlan: true,
      hasBillEstimate: true,
      hasUsageLogs: true,
      hasLoadShedding: true,
    })
    const savings = tips.map((tip) => tip.monthlyKwhSavings)
    expect(savings).toEqual([...savings].sort((a, b) => b - a))
  })
})
