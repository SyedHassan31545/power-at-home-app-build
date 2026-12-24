import { D, roundNumber } from './decimal'
import { DAYS_PER_MONTH, sharePercent } from './energy'

export interface RecommendationAppliance {
  id: string
  name: string
  category_id: string
  watts: number
  quantity: number
  daily_hours: number
}

export interface RecommendationInput {
  appliances: RecommendationAppliance[]
  effectiveRate: number | null
  hasTariffPlan: boolean
  hasBillEstimate: boolean
  hasUsageLogs: boolean
  hasLoadShedding: boolean
}

export interface Recommendation {
  id: string
  title: string
  description: string
  action: string
  monthlyKwhSavings: number
  monthlyPkrSavings: number | null
  priority: 'high' | 'medium' | 'low'
  category: 'usage' | 'tariff' | 'solar' | 'data'
}

function monthlyKwhOf(appliance: RecommendationAppliance): number {
  return roundNumber(
    D(appliance.watts).times(D(appliance.daily_hours)).times(D(appliance.quantity)).times(DAYS_PER_MONTH).div(1000),
    1,
  )
}

function oneHourLessKwh(appliance: RecommendationAppliance): number {
  if (appliance.daily_hours <= 1) return 0
  return roundNumber(D(appliance.watts).times(D(appliance.quantity)).times(DAYS_PER_MONTH).div(1000), 1)
}

/**
 * Transparent rule-based energy advisor. Every saving shown is derived from
 * the appliance's own wattage and an explicitly stated behaviour change.
 */
export function buildRecommendations(input: RecommendationInput): Recommendation[] {
  const rate = input.effectiveRate && input.effectiveRate > 0 ? input.effectiveRate : null
  const withMoney = (kwh: number): number | null =>
    rate === null ? null : roundNumber(D(kwh).times(D(rate)), 0)

  const recommendations: Recommendation[] = []
  const appliances = input.appliances.filter((a) => a.watts > 0 && a.quantity > 0)
  const monthlyTotals = appliances.map((a) => ({ appliance: a, kwh: monthlyKwhOf(a) }))
  const totalKwh = monthlyTotals.reduce((sum, item) => sum.plus(D(item.kwh)), D(0)).toNumber()
  const sorted = [...monthlyTotals].sort((a, b) => b.kwh - a.kwh)

  if (appliances.length === 0) {
    recommendations.push({
      id: 'add-appliances',
      title: 'Add your appliances to unlock insights',
      description:
        'List the appliances in your home with their wattage and typical daily hours. Every estimate on your dashboard is built from this inventory.',
      action: 'Go to Appliances and add your first appliance.',
      monthlyKwhSavings: 0,
      monthlyPkrSavings: null,
      priority: 'high',
      category: 'data',
    })
    return recommendations
  }

  const top = sorted[0]
  if (top && totalKwh > 0) {
    const share = sharePercent(top.kwh, totalKwh)
    if (share >= 25) {
      recommendations.push({
        id: `top-consumer-${top.appliance.id}`,
        title: `${top.appliance.name} is your largest load`,
        description: `It accounts for about ${top.kwh} kWh a month, roughly ${share}% of your estimated household usage.`,
        action: `Consider whether ${top.appliance.name} can run fewer hours or be replaced with a more efficient model.`,
        monthlyKwhSavings: 0,
        monthlyPkrSavings: null,
        priority: 'medium',
        category: 'usage',
      })
    }
  }

  for (const { appliance } of sorted) {
    const baseKwh = monthlyKwhOf(appliance)

    if (appliance.category_id === 'cooling' && appliance.daily_hours >= 8) {
      const kwh = oneHourLessKwh(appliance)
      recommendations.push({
        id: `cooling-${appliance.id}`,
        title: `Trim ${appliance.name} by 1 hour a day`,
        description: `Running ${appliance.daily_hours} hours a day is a big load. One hour less saves about ${kwh} kWh a month (${appliance.watts} W x ${appliance.quantity} unit${appliance.quantity > 1 ? 's' : ''} x 30 days).`,
        action: 'Raise the thermostat by 1-2 C and use fans to keep rooms comfortable.',
        monthlyKwhSavings: kwh,
        monthlyPkrSavings: withMoney(kwh),
        priority: kwh >= 30 ? 'high' : 'medium',
        category: 'usage',
      })
    }

    if (appliance.category_id === 'water-heating' && appliance.daily_hours >= 2) {
      const kwh = oneHourLessKwh(appliance)
      recommendations.push({
        id: `water-heating-${appliance.id}`,
        title: `Put ${appliance.name} on a timer`,
        description: `Switching it on for 1 hour less each day saves about ${kwh} kWh a month.`,
        action: 'Heat water only before the hours you actually need it.',
        monthlyKwhSavings: kwh,
        monthlyPkrSavings: withMoney(kwh),
        priority: kwh >= 60 ? 'high' : 'medium',
        category: 'usage',
      })
    }

    if (appliance.category_id === 'lighting' && appliance.daily_hours >= 5) {
      if (appliance.watts > 12) {
        const ledWatts = D(9)
        const kwh = roundNumber(
          D(appliance.quantity)
            .times(D(appliance.watts).minus(ledWatts))
            .times(D(appliance.daily_hours))
            .times(DAYS_PER_MONTH)
            .div(1000),
          1,
        )
        recommendations.push({
          id: `lighting-led-${appliance.id}`,
          title: `Switch ${appliance.name} to LED`,
          description: `Replacing ${appliance.quantity} x ${appliance.watts} W bulb${appliance.quantity > 1 ? 's' : ''} with 9 W LEDs saves about ${kwh} kWh a month.`,
          action: 'Replace the most-used bulbs first.',
          monthlyKwhSavings: kwh,
          monthlyPkrSavings: withMoney(kwh),
          priority: kwh >= 15 ? 'medium' : 'low',
          category: 'usage',
        })
      }
    }

    if (appliance.category_id === 'refrigeration' && appliance.daily_hours >= 18) {
      const kwh = roundNumber(D(baseKwh).times(0.05), 1)
      recommendations.push({
        id: `refrigeration-${appliance.id}`,
        title: `Service ${appliance.name}`,
        description: `A fridge runs all day, so small inefficiencies add up. Using 5% less energy is worth about ${kwh} kWh a month.`,
        action: 'Clean the condenser coils, check the door seal and keep the fridge away from the stove.',
        monthlyKwhSavings: kwh,
        monthlyPkrSavings: withMoney(kwh),
        priority: 'low',
        category: 'usage',
      })
    }

    if (
      appliance.daily_hours >= 18 &&
      appliance.category_id !== 'refrigeration' &&
      appliance.category_id !== 'cooling'
    ) {
      const kwh = oneHourLessKwh(appliance)
      recommendations.push({
        id: `always-on-${appliance.id}`,
        title: `${appliance.name} runs almost around the clock`,
        description: `At ${appliance.daily_hours} hours a day it uses about ${baseKwh} kWh a month. Running it 1 hour less per day saves ${kwh} kWh.`,
        action: 'Switch it off at the wall when it is not needed.',
        monthlyKwhSavings: kwh,
        monthlyPkrSavings: withMoney(kwh),
        priority: 'medium',
        category: 'usage',
      })
    }
  }

  if (input.hasLoadShedding && appliances.some((a) => a.category_id === 'cooling')) {
    recommendations.push({
      id: 'cooling-load-shedding',
      title: 'Pre-cool before load shedding',
      description:
        'Cooling a room after a power cut makes the AC work harder. Cooling it 15 minutes before an outage keeps the load lower when power returns.',
      action: 'Check the Load shedding planner and cool rooms just before each outage.',
      monthlyKwhSavings: 0,
      monthlyPkrSavings: null,
      priority: 'low',
      category: 'usage',
    })
  }

  if (!input.hasTariffPlan) {
    recommendations.push({
      id: 'add-tariff',
      title: 'Add your tariff to see savings in rupees',
      description:
        'Power at Home does not guess utility rates. Enter the slabs from your bill once and every estimate is priced from your own tariff.',
      action: 'Open the Bill calculator and add a tariff plan.',
      monthlyKwhSavings: 0,
      monthlyPkrSavings: null,
      priority: 'high',
      category: 'tariff',
    })
  } else if (!input.hasBillEstimate) {
    recommendations.push({
      id: 'first-bill',
      title: 'Calculate your first bill estimate',
      description:
        'Use your tariff and last month’s units to see the full breakdown and save it as a baseline.',
      action: 'Open the Bill calculator and estimate this month’s bill.',
      monthlyKwhSavings: 0,
      monthlyPkrSavings: null,
      priority: 'medium',
      category: 'tariff',
    })
  }

  if (totalKwh > 0 && !input.hasUsageLogs) {
    recommendations.push({
      id: 'log-usage',
      title: 'Log real usage to calibrate estimates',
      description:
        'Estimates come from the daily hours you entered. Logging actual hours for a week shows how close they are.',
      action: 'Open Appliances and log hours for your biggest appliances.',
      monthlyKwhSavings: 0,
      monthlyPkrSavings: null,
      priority: 'low',
      category: 'data',
    })
  }

  const priorityRank = { high: 0, medium: 1, low: 2 }
  return recommendations.sort((a, b) => {
    const savingDiff = b.monthlyKwhSavings - a.monthlyKwhSavings
    if (savingDiff !== 0) return savingDiff
    return priorityRank[a.priority] - priorityRank[b.priority]
  })
}
