import type { UnitPreference } from './types'

const numberFormatter = (dp: number) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: dp,
  })

export function formatNumber(value: number | null | undefined, dp = 0): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—'
  return numberFormatter(dp).format(Number(value))
}

export function formatPkr(value: number | null | undefined, dp = 0): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—'
  const formatted = numberFormatter(dp).format(Math.abs(Number(value)))
  return `${Number(value) < 0 ? '-' : ''}Rs ${formatted}`
}

export function formatKwh(value: number | null | undefined, units: UnitPreference = 'kWh', dp = 1): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—'
  const label = units === 'units' ? 'units' : 'kWh'
  return `${numberFormatter(dp).format(Number(value))} ${label}`
}

export function formatWatts(watts: number): string {
  if (watts >= 1000) return `${formatNumber(watts / 1000, 2)} kW`
  return `${formatNumber(watts, 0)} W`
}

export function formatPercent(value: number | null | undefined, dp = 0): string {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—'
  return `${numberFormatter(dp).format(Number(value))}%`
}

export function formatRate(value: number): string {
  return `Rs ${numberFormatter(2).format(value)}`
}
