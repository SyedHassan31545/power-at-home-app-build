import 'server-only'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { getActiveHousehold, type SupabaseServer } from './auth'
import { normalizePlans, toFinite } from './normalize'
import { computeBillForVersion } from './bill-service'
import { buildRecommendations, type Recommendation } from '@/lib/calc/recommendations'
import { sharePercent, totalMonthlyKwh, usageEntryKwh } from '@/lib/calc/energy'
import { suggestSystemKw } from '@/lib/calc/solar'
import { addDays, formatDate, monthBounds, previousMonthBounds, todayInKarachi } from '@/lib/dates'
import type {
  BillEstimateWithLines,
  BillLineKind,
  Household,
  HouseholdMember,
  HouseholdRole,
  LoadSheddingSchedule,
  Profile,
  SolarEstimate,
  TariffPlan,
  UnitPreference,
} from '@/lib/types'

type Row = Record<string, unknown>

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback
const strOrNull = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null
const numOf = (value: unknown, fallback = 0): number =>
  toFinite(value as number | string | null | undefined, fallback)

export interface PageContext {
  supabase: SupabaseServer
  user: User
  profile: Profile | null
  household: Household | null
  role: HouseholdRole | null
  members: HouseholdMember[]
}

export interface AppContext extends PageContext {
  household: Household
  role: HouseholdRole
}

function normalizeMembers(raw: unknown): HouseholdMember[] {
  if (!Array.isArray(raw)) return []
  return (raw as Row[]).map((row) => ({
    user_id: str(row.user_id),
    full_name: strOrNull(row.full_name),
    role: row.role === 'owner' ? 'owner' : 'member',
    status: row.status === 'left' ? 'left' : 'active',
    joined_at: str(row.joined_at ?? row.created_at),
  }))
}

export async function getPageContext(): Promise<PageContext | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profileRow } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  let access = null
  try {
    access = await getActiveHousehold(supabase, user.id)
  } catch {
    access = null
  }

  const profile = (profileRow as Profile | null) ?? null
  if (!access) {
    return { supabase, user, profile, household: null, role: null, members: [] }
  }

  const { data: householdRow } = await supabase
    .from('households')
    .select('*')
    .eq('id', access.householdId)
    .maybeSingle()

  if (!householdRow) {
    return { supabase, user, profile, household: null, role: null, members: [] }
  }

  const { data: membersRaw } = await supabase.rpc('list_household_members', {
    p_household_id: access.householdId,
  })

  return {
    supabase,
    user,
    profile,
    household: householdRow as Household,
    role: access.role,
    members: normalizeMembers(membersRaw),
  }
}

export async function getAppContext(): Promise<AppContext> {
  const context = await getPageContext()
  if (!context) redirect('/auth/login')
  if (!context.household) redirect('/onboarding')
  return { ...context, household: context.household, role: context.role ?? 'member' }
}

interface RateInfo {
  rate: number | null
  projectedTotal: number | null
  hasBill: boolean
  hasTariff: boolean
}

export async function resolveRateInfo(
  supabase: SupabaseServer,
  householdId: string,
  monthlyUnits: number,
  latestBill?: { units: unknown; total_amount: unknown } | null,
): Promise<RateInfo> {
  let bill = latestBill
  if (bill === undefined) {
    const { data } = await supabase
      .from('bill_estimates')
      .select('units, total_amount')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    bill = data as { units: unknown; total_amount: unknown } | null
  }

  const { data: planRows } = await supabase
    .from('tariff_plans')
    .select('*, versions:tariff_versions(*, slabs:tariff_slabs(*), components:tariff_components(*))')
    .eq('household_id', householdId)
  const plans = normalizePlans((planRows ?? []) as never)
  const hasTariff = plans.length > 0

  if (bill && numOf(bill.units) > 0) {
    const rawRate = numOf(bill.total_amount) / numOf(bill.units)
    return {
      rate: Math.round(rawRate * 100) / 100,
      projectedTotal: monthlyUnits > 0 ? Math.round(monthlyUnits * rawRate) : null,
      hasBill: true,
      hasTariff,
    }
  }

  if (hasTariff && monthlyUnits > 0) {
    const latestVersion = plans
      .flatMap((plan) => plan.versions)
      .sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0]
    if (latestVersion) {
      const result = computeBillForVersion(latestVersion, monthlyUnits)
      if (result.valid && result.units > 0) {
        return {
          rate: result.averageRate,
          projectedTotal: result.totalAmount,
          hasBill: false,
          hasTariff,
        }
      }
    }
  }

  return { rate: null, projectedTotal: null, hasBill: Boolean(bill), hasTariff }
}

function monthKeys(today: string, count: number): string[] {
  const [year, month] = today.split('-').map(Number)
  const keys: string[] = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const date = new Date(Date.UTC(year, month - 1 - i, 1))
    keys.push(
      `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
    )
  }
  return keys
}

function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number)
  return new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  )
}

export interface MonthPoint {
  month: string
  label: string
  loggedKwh: number
  estimatedKwh: number
}

export interface DayPoint {
  date: string
  label: string
  loggedKwh: number
}

export interface ApplianceBreakdown {
  id: string
  name: string
  categoryId: string
  categoryName: string
  watts: number
  quantity: number
  dailyHours: number
  dailyKwh: number
  monthlyKwh: number
  share: number
}

export interface CategoryBreakdown {
  id: string
  name: string
  monthlyKwh: number
  share: number
}

interface UsageRowInfo {
  id: string
  entryDate: string
  hours: number
  quantity: number
  kwh: number
  applianceName: string
  watts: number
  createdAt: string
}

interface ApplianceInfo {
  id: string
  name: string
  category_id: string
  watts: number
  quantity: number
  daily_hours: number
}

export interface ActivityItem {
  id: string
  kind: 'usage' | 'bill' | 'solar' | 'schedule'
  title: string
  detail: string
  at: string
}

export interface DashboardData {
  unitPreference: UnitPreference
  totalMonthlyKwh: number
  dailyAverageKwh: number
  applianceCount: number
  todayLoggedKwh: number
  thisMonthLoggedKwh: number
  lastMonthLoggedKwh: number
  monthlyTrend: MonthPoint[]
  topAppliances: ApplianceBreakdown[]
  projectedBill: number | null
  effectiveRate: number | null
  latestEstimate: {
    id: string
    totalAmount: number
    units: number
    periodStart: string
    periodEnd: string
    tariffLabel: string | null
  } | null
  latestSolar: {
    id: string
    systemKw: number
    paybackYears: number | null
    annualSavings: number
  } | null
  nextOutage: {
    id: string
    title: string
    areaNote: string | null
    startsAt: string
    endsAt: string
  } | null
  upcomingOutageCount: number
  recentActivity: ActivityItem[]
  activeMemberCount: number
}

export async function getDashboardData(ctx: AppContext): Promise<DashboardData> {
  const { supabase, household, profile, members } = ctx
  const householdId = household.id
  const today = todayInKarachi()
  const nowIso = new Date().toISOString()
  const months = monthKeys(today, 6)
  const trendStart = `${months[0]}-01`

  const [appliancesRes, usageRes, billsRes, solarRes, upcomingRes, schedulesRecentRes] =
    await Promise.all([
      supabase
        .from('appliances')
        .select('id, name, category_id, watts, quantity, daily_hours')
        .eq('household_id', householdId),
      supabase
        .from('appliance_usage_entries')
        .select(
          'id, entry_date, hours, quantity, created_at, appliance:appliances(name, watts)',
        )
        .eq('household_id', householdId)
        .gte('entry_date', trendStart)
        .order('entry_date', { ascending: false })
        .limit(2000),
      supabase
        .from('bill_estimates')
        .select(
          'id, units, total_amount, tariff_label, billing_period_start, billing_period_end, created_at',
        )
        .eq('household_id', householdId)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('solar_estimates')
        .select('id, system_kw, payback_years, annual_savings, created_at')
        .eq('household_id', householdId)
        .order('created_at', { ascending: false })
        .limit(2),
      supabase
        .from('load_shedding_schedules')
        .select('id, title, area_note, starts_at, ends_at, created_at')
        .eq('household_id', householdId)
        .gte('ends_at', nowIso)
        .order('starts_at', { ascending: true })
        .limit(10),
      supabase
        .from('load_shedding_schedules')
        .select('id, title, starts_at, created_at')
        .eq('household_id', householdId)
        .order('created_at', { ascending: false })
        .limit(3),
    ])

  const appliances: ApplianceInfo[] = ((appliancesRes.data ?? []) as Row[]).map((row) => ({
    id: str(row.id),
    name: str(row.name),
    category_id: str(row.category_id),
    watts: numOf(row.watts),
    quantity: numOf(row.quantity),
    daily_hours: numOf(row.daily_hours),
  }))

  const monthly = totalMonthlyKwh(appliances)
  const dailyAverage = Math.round((monthly / 30) * 100) / 100

  const usage: UsageRowInfo[] = ((usageRes.data ?? []) as Row[]).map((row) => {
    const appliance = (row.appliance ?? {}) as Row
    const watts = numOf(appliance.watts)
    const hours = numOf(row.hours)
    const quantity = numOf(row.quantity)
    return {
      id: str(row.id),
      entryDate: str(row.entry_date),
      hours,
      quantity,
      kwh: usageEntryKwh(watts, hours, quantity),
      applianceName: str(appliance.name, 'Appliance'),
      watts,
      createdAt: str(row.created_at),
    }
  })

  const currentMonth = monthBounds(today)
  const lastMonth = previousMonthBounds(today)

  const todayLoggedKwh = usage
    .filter((entry) => entry.entryDate === today)
    .reduce((sum, entry) => sum + entry.kwh, 0)
  const thisMonthLoggedKwh = usage
    .filter((entry) => entry.entryDate >= currentMonth.start && entry.entryDate <= currentMonth.end)
    .reduce((sum, entry) => sum + entry.kwh, 0)
  const lastMonthLoggedKwh = usage
    .filter((entry) => entry.entryDate >= lastMonth.start && entry.entryDate <= lastMonth.end)
    .reduce((sum, entry) => sum + entry.kwh, 0)

  const monthlyTrend: MonthPoint[] = months.map((key) => {
    const logged = usage
      .filter((entry) => entry.entryDate.startsWith(key))
      .reduce((sum, entry) => sum + entry.kwh, 0)
    return {
      month: key,
      label: monthLabel(key),
      loggedKwh: Math.round(logged * 100) / 100,
      estimatedKwh: monthly,
    }
  })

  const topAppliances: ApplianceBreakdown[] = appliances
    .map((appliance) => {
      const kwh = Math.round(appliance.watts * appliance.daily_hours * appliance.quantity * 30) / 1000
      return {
        id: appliance.id,
        name: appliance.name,
        categoryId: appliance.category_id,
        categoryName: '',
        watts: appliance.watts,
        quantity: appliance.quantity,
        dailyHours: appliance.daily_hours,
        dailyKwh: Math.round(kwh / 30 * 100) / 100,
        monthlyKwh: Math.round(kwh * 100) / 100,
        share: sharePercent(kwh, monthly),
      }
    })
    .sort((a, b) => b.monthlyKwh - a.monthlyKwh)
    .slice(0, 4)

  const bills = (billsRes.data ?? []) as Row[]
  const solarRows = (solarRes.data ?? []) as Row[]
  const upcoming = (upcomingRes.data ?? []) as Row[]
  const schedulesRecent = (schedulesRecentRes.data ?? []) as Row[]

  const latestBillRow = bills[0] ?? null
  const rateInfo = await resolveRateInfo(
    supabase,
    householdId,
    monthly,
    latestBillRow
      ? { units: latestBillRow.units, total_amount: latestBillRow.total_amount }
      : null,
  )

  const latestEstimate = latestBillRow
    ? {
        id: str(latestBillRow.id),
        totalAmount: numOf(latestBillRow.total_amount),
        units: numOf(latestBillRow.units),
        periodStart: str(latestBillRow.billing_period_start),
        periodEnd: str(latestBillRow.billing_period_end),
        tariffLabel: strOrNull(latestBillRow.tariff_label),
      }
    : null

  const latestSolarRow = solarRows[0] ?? null
  const latestSolar = latestSolarRow
    ? {
        id: str(latestSolarRow.id),
        systemKw: numOf(latestSolarRow.system_kw),
        paybackYears:
          latestSolarRow.payback_years === null || latestSolarRow.payback_years === undefined
            ? null
            : numOf(latestSolarRow.payback_years),
        annualSavings: numOf(latestSolarRow.annual_savings),
      }
    : null

  const nextOutageRow = upcoming[0] ?? null
  const nextOutage = nextOutageRow
    ? {
        id: str(nextOutageRow.id),
        title: str(nextOutageRow.title),
        areaNote: strOrNull(nextOutageRow.area_note),
        startsAt: str(nextOutageRow.starts_at),
        endsAt: str(nextOutageRow.ends_at),
      }
    : null

  const activity: ActivityItem[] = [
    ...usage.slice(0, 5).map((entry) => ({
      id: `usage-${entry.id}`,
      kind: 'usage' as const,
      title: `Logged ${entry.applianceName}`,
      detail: `${entry.hours} h logged for ${formatDate(entry.entryDate)}`,
      at: entry.createdAt || `${entry.entryDate}T00:00:00Z`,
    })),
    ...bills.map((bill) => ({
      id: `bill-${str(bill.id)}`,
      kind: 'bill' as const,
      title: 'Saved a bill estimate',
      detail: `Rs ${numOf(bill.total_amount).toLocaleString('en-US')} for ${numOf(bill.units)} units`,
      at: str(bill.created_at),
    })),
    ...solarRows.map((estimate) => ({
      id: `solar-${str(estimate.id)}`,
      kind: 'solar' as const,
      title: 'Saved a solar estimate',
      detail: `${numOf(estimate.system_kw)} kW system`,
      at: str(estimate.created_at),
    })),
    ...schedulesRecent.map((slot) => ({
      id: `schedule-${str(slot.id)}`,
      kind: 'schedule' as const,
      title: 'Scheduled load shedding',
      detail: str(slot.title),
      at: str(slot.created_at),
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6)

  return {
    unitPreference: (profile?.preferred_units ?? 'kWh') as UnitPreference,
    totalMonthlyKwh: monthly,
    dailyAverageKwh: dailyAverage,
    applianceCount: appliances.length,
    todayLoggedKwh: Math.round(todayLoggedKwh * 100) / 100,
    thisMonthLoggedKwh: Math.round(thisMonthLoggedKwh * 100) / 100,
    lastMonthLoggedKwh: Math.round(lastMonthLoggedKwh * 100) / 100,
    monthlyTrend,
    topAppliances,
    projectedBill: rateInfo.projectedTotal,
    effectiveRate: rateInfo.rate,
    latestEstimate,
    latestSolar,
    nextOutage,
    upcomingOutageCount: upcoming.length,
    recentActivity: activity,
    activeMemberCount: members.filter((member) => member.status === 'active').length,
  }
}

export interface AnalyticsData {
  unitPreference: UnitPreference
  totalMonthlyKwh: number
  effectiveRate: number | null
  projectedMonthlyBill: number | null
  breakdown: ApplianceBreakdown[]
  categories: CategoryBreakdown[]
  dailyTrend: DayPoint[]
  monthlyHistory: MonthPoint[]
  estimatedDailyKwh: number
  loggedDaysLast30: number
  recommendations: Recommendation[]
  applianceCount: number
}

export async function getAnalyticsData(ctx: AppContext): Promise<AnalyticsData> {
  const { supabase, household, profile } = ctx
  const householdId = household.id
  const today = todayInKarachi()
  const months = monthKeys(today, 6)
  const trendStart = `${months[0]}-01`
  const thirtyDaysAgo = addDays(today, -29)

  const [appliancesRes, categoriesRes, usageRes, billsRes, schedulesRes] = await Promise.all([
    supabase
      .from('appliances')
      .select('id, name, category_id, watts, quantity, daily_hours')
      .eq('household_id', householdId)
      .order('created_at', { ascending: true }),
    supabase.from('appliance_categories').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('appliance_usage_entries')
      .select('id, entry_date, hours, quantity, created_at, appliance:appliances(name, watts)')
      .eq('household_id', householdId)
      .gte('entry_date', trendStart)
      .order('entry_date', { ascending: false })
      .limit(2000),
    supabase
      .from('bill_estimates')
      .select('id, units, total_amount')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })
      .limit(1),
    supabase
      .from('load_shedding_schedules')
      .select('id', { count: 'exact', head: true })
      .eq('household_id', householdId),
  ])

  const appliances: ApplianceInfo[] = ((appliancesRes.data ?? []) as Row[]).map((row) => ({
    id: str(row.id),
    name: str(row.name),
    category_id: str(row.category_id),
    watts: numOf(row.watts),
    quantity: numOf(row.quantity),
    daily_hours: numOf(row.daily_hours),
  }))
  const categoryNames = new Map<string, string>(
    ((categoriesRes.data ?? []) as Row[]).map((row) => [str(row.id), str(row.name)]),
  )

  const monthly = totalMonthlyKwh(appliances)
  const rateInfo = await resolveRateInfo(
    supabase,
    householdId,
    monthly,
    (billsRes.data?.[0] as { units: unknown; total_amount: unknown } | undefined) ?? null,
  )

  const breakdown: ApplianceBreakdown[] = appliances
    .map((appliance) => {
      const daily = (appliance.watts * appliance.daily_hours * appliance.quantity) / 1000
      const month = Math.round(daily * 30 * 100) / 100
      return {
        id: appliance.id,
        name: appliance.name,
        categoryId: appliance.category_id,
        categoryName: categoryNames.get(appliance.category_id) ?? 'Other',
        watts: appliance.watts,
        quantity: appliance.quantity,
        dailyHours: appliance.daily_hours,
        dailyKwh: Math.round(daily * 100) / 100,
        monthlyKwh: month,
        share: sharePercent(month, monthly),
      }
    })
    .sort((a, b) => b.monthlyKwh - a.monthlyKwh)

  const categoryTotals = new Map<string, number>()
  for (const item of breakdown) {
    categoryTotals.set(item.categoryId, (categoryTotals.get(item.categoryId) ?? 0) + item.monthlyKwh)
  }
  const categories: CategoryBreakdown[] = Array.from(categoryTotals.entries())
    .map(([id, kwh]) => ({
      id,
      name: categoryNames.get(id) ?? 'Other',
      monthlyKwh: Math.round(kwh * 100) / 100,
      share: sharePercent(kwh, monthly),
    }))
    .sort((a, b) => b.monthlyKwh - a.monthlyKwh)

  const usage: UsageRowInfo[] = ((usageRes.data ?? []) as Row[]).map((row) => {
    const appliance = (row.appliance ?? {}) as Row
    const watts = numOf(appliance.watts)
    const hours = numOf(row.hours)
    const quantity = numOf(row.quantity)
    return {
      id: str(row.id),
      entryDate: str(row.entry_date),
      hours,
      quantity,
      kwh: usageEntryKwh(watts, hours, quantity),
      applianceName: str(appliance.name, 'Appliance'),
      watts,
      createdAt: str(row.created_at),
    }
  })

  const dayEntries = usage.filter((entry) => entry.entryDate >= thirtyDaysAgo)
  const dailyTrend: DayPoint[] = Array.from({ length: 30 }, (_, index) => {
    const date = addDays(thirtyDaysAgo, index)
    const kwh = dayEntries
      .filter((entry) => entry.entryDate === date)
      .reduce((sum, entry) => sum + entry.kwh, 0)
    return {
      date,
      label: new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      }).format(new Date(`${date}T00:00:00Z`)),
      loggedKwh: Math.round(kwh * 100) / 100,
    }
  })

  const monthlyHistory: MonthPoint[] = months.map((key) => {
    const logged = usage
      .filter((entry) => entry.entryDate.startsWith(key))
      .reduce((sum, entry) => sum + entry.kwh, 0)
    return {
      month: key,
      label: monthLabel(key),
      loggedKwh: Math.round(logged * 100) / 100,
      estimatedKwh: monthly,
    }
  })

  const recommendations = buildRecommendations({
    appliances: appliances.map((appliance) => ({
      id: appliance.id,
      name: appliance.name,
      category_id: appliance.category_id,
      watts: appliance.watts,
      quantity: appliance.quantity,
      daily_hours: appliance.daily_hours,
    })),
    effectiveRate: rateInfo.rate,
    hasTariffPlan: rateInfo.hasTariff,
    hasBillEstimate: rateInfo.hasBill,
    hasUsageLogs: usage.length > 0,
    hasLoadShedding: (schedulesRes.count ?? 0) > 0,
  })

  return {
    unitPreference: (profile?.preferred_units ?? 'kWh') as UnitPreference,
    totalMonthlyKwh: monthly,
    effectiveRate: rateInfo.rate,
    projectedMonthlyBill: rateInfo.projectedTotal,
    breakdown,
    categories,
    dailyTrend,
    monthlyHistory,
    estimatedDailyKwh: Math.round((monthly / 30) * 100) / 100,
    loggedDaysLast30: new Set(dayEntries.map((entry) => entry.entryDate)).size,
    recommendations,
    applianceCount: appliances.length,
  }
}

export interface AppliancesPageData {
  unitPreference: UnitPreference
  categories: { id: string; name: string; icon: string; default_watts: number }[]
  appliances: {
    id: string
    name: string
    categoryId: string
    categoryName: string
    categoryIcon: string
    watts: number
    quantity: number
    dailyHours: number
    dailyKwh: number
    monthlyKwh: number
  }[]
  usageEntries: {
    id: string
    applianceId: string
    applianceName: string
    entryDate: string
    hours: number
    quantity: number
    kwh: number
  }[]
  today: string
}

export async function getAppliancesPageData(ctx: AppContext): Promise<AppliancesPageData> {
  const { supabase, household, profile } = ctx
  const householdId = household.id

  const [appliancesRes, categoriesRes, usageRes] = await Promise.all([
    supabase
      .from('appliances')
      .select('*, category:appliance_categories(*)')
      .eq('household_id', householdId)
      .order('created_at', { ascending: true }),
    supabase.from('appliance_categories').select('*').order('sort_order', { ascending: true }),
    supabase
      .from('appliance_usage_entries')
      .select('id, appliance_id, entry_date, hours, quantity, appliance:appliances(name, watts)')
      .eq('household_id', householdId)
      .order('entry_date', { ascending: false })
      .limit(60),
  ])

  const appliances = ((appliancesRes.data ?? []) as Row[]).map((row) => {
    const category = (row.category ?? {}) as Row
    const watts = numOf(row.watts)
    const quantity = numOf(row.quantity)
    const dailyHours = numOf(row.daily_hours)
    return {
      id: str(row.id),
      name: str(row.name),
      categoryId: str(row.category_id),
      categoryName: str(category.name, 'Other'),
      categoryIcon: str(category.icon, 'plug'),
      watts,
      quantity,
      dailyHours,
      dailyKwh: Math.round(((watts * dailyHours * quantity) / 1000) * 100) / 100,
      monthlyKwh: Math.round((watts * dailyHours * quantity * 30) / 1000 * 100) / 100,
    }
  })

  const usageEntries = ((usageRes.data ?? []) as Row[]).map((row) => {
    const appliance = (row.appliance ?? {}) as Row
    const watts = numOf(appliance.watts)
    const hours = numOf(row.hours)
    const quantity = numOf(row.quantity)
    return {
      id: str(row.id),
      applianceId: str(row.appliance_id),
      applianceName: str(appliance.name, 'Appliance'),
      entryDate: str(row.entry_date),
      hours,
      quantity,
      kwh: usageEntryKwh(watts, hours, quantity),
    }
  })

  return {
    unitPreference: (profile?.preferred_units ?? 'kWh') as UnitPreference,
    categories: ((categoriesRes.data ?? []) as Row[]).map((row) => ({
      id: str(row.id),
      name: str(row.name),
      icon: str(row.icon, 'plug'),
      default_watts: numOf(row.default_watts),
    })),
    appliances,
    usageEntries,
    today: todayInKarachi(),
  }
}

function normalizeEstimate(row: Row): BillEstimateWithLines {
  const lines = Array.isArray(row.lines) ? (row.lines as Row[]) : []
  return {
    id: str(row.id),
    household_id: str(row.household_id),
    tariff_version_id: strOrNull(row.tariff_version_id),
    tariff_label: strOrNull(row.tariff_label),
    tariff_effective_from: strOrNull(row.tariff_effective_from),
    tariff_effective_to: strOrNull(row.tariff_effective_to),
    billing_period_start: str(row.billing_period_start),
    billing_period_end: str(row.billing_period_end),
    units: numOf(row.units),
    energy_charges: numOf(row.energy_charges),
    fixed_charges: numOf(row.fixed_charges),
    per_unit_charges: numOf(row.per_unit_charges),
    percent_charges: numOf(row.percent_charges),
    total_amount: numOf(row.total_amount),
    currency: str(row.currency, 'PKR'),
    notes: strOrNull(row.notes),
    created_by: str(row.created_by),
    created_at: str(row.created_at),
    lines: lines
      .map((line) => ({
        id: str(line.id),
        estimate_id: str(line.estimate_id),
        label: str(line.label),
        kind: (str(line.kind, 'slab') as BillLineKind),
        quantity: numOf(line.quantity),
        rate: numOf(line.rate),
        amount: numOf(line.amount),
        position: numOf(line.position),
      }))
      .sort((a, b) => a.position - b.position),
  }
}

export interface BillPageData {
  unitPreference: UnitPreference
  plans: TariffPlan[]
  estimates: BillEstimateWithLines[]
  suggestedUnits: number[]
  defaultPeriod: { start: string; end: string }
  today: string
  applianceMonthlyKwh: number
}

export async function getBillPageData(ctx: AppContext): Promise<BillPageData> {
  const { supabase, household, profile } = ctx
  const householdId = household.id
  const today = todayInKarachi()

  const [plansRes, estimatesRes, appliancesRes] = await Promise.all([
    supabase
      .from('tariff_plans')
      .select('*, versions:tariff_versions(*, slabs:tariff_slabs(*), components:tariff_components(*))')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false }),
    supabase
      .from('bill_estimates')
      .select('*, lines:bill_estimate_lines(*)')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })
      .limit(24),
    supabase
      .from('appliances')
      .select('watts, quantity, daily_hours')
      .eq('household_id', householdId),
  ])

  const applianceMonthlyKwh = totalMonthlyKwh(
    ((appliancesRes.data ?? []) as Row[]).map((row) => ({
      watts: numOf(row.watts),
      quantity: numOf(row.quantity),
      daily_hours: numOf(row.daily_hours),
    })),
  )

  const estimates = ((estimatesRes.data ?? []) as Row[]).map(normalizeEstimate)
  const suggestedUnits = Array.from(
    new Set(
      [
        ...estimates.slice(0, 3).map((estimate) => Math.round(estimate.units)),
        applianceMonthlyKwh > 0 ? Math.round(applianceMonthlyKwh) : 0,
      ].filter((value) => value > 0),
    ),
  )

  return {
    unitPreference: (profile?.preferred_units ?? 'kWh') as UnitPreference,
    plans: normalizePlans((plansRes.data ?? []) as never),
    estimates,
    suggestedUnits,
    defaultPeriod: previousMonthBounds(today),
    today,
    applianceMonthlyKwh,
  }
}

export interface SolarPageData {
  unitPreference: UnitPreference
  estimates: SolarEstimate[]
  defaults: {
    monthlyUnits: number
    monthlyBill: number
    systemKw: number
    hasBillEstimate: boolean
    hasAppliances: boolean
  }
  suggestedKw: number
}

export async function getSolarPageData(ctx: AppContext): Promise<SolarPageData> {
  const { supabase, household, profile } = ctx
  const householdId = household.id

  const [billRes, appliancesRes, solarRes] = await Promise.all([
    supabase
      .from('bill_estimates')
      .select('id, units, total_amount')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('appliances')
      .select('watts, quantity, daily_hours')
      .eq('household_id', householdId),
    supabase
      .from('solar_estimates')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })
      .limit(12),
  ])

  const applianceMonthlyKwh = totalMonthlyKwh(
    ((appliancesRes.data ?? []) as Row[]).map((row) => ({
      watts: numOf(row.watts),
      quantity: numOf(row.quantity),
      daily_hours: numOf(row.daily_hours),
    })),
  )
  const latestBill = billRes.data as Row | null
  const monthlyUnits = latestBill ? numOf(latestBill.units) : applianceMonthlyKwh
  const monthlyBill = latestBill ? numOf(latestBill.total_amount) : 0

  return {
    unitPreference: (profile?.preferred_units ?? 'kWh') as UnitPreference,
    estimates: ((solarRes.data ?? []) as Row[]).map((row) => ({
      id: str(row.id),
      household_id: str(row.household_id),
      monthly_units: numOf(row.monthly_units),
      monthly_bill: numOf(row.monthly_bill),
      system_kw: numOf(row.system_kw),
      installation_cost: numOf(row.installation_cost),
      generation_per_kw: numOf(row.generation_per_kw),
      self_consumption_pct: numOf(row.self_consumption_pct),
      monthly_generation: numOf(row.monthly_generation),
      monthly_savings: numOf(row.monthly_savings),
      annual_savings: numOf(row.annual_savings),
      payback_years:
        row.payback_years === null || row.payback_years === undefined
          ? null
          : numOf(row.payback_years),
      lifetime_net_savings: numOf(row.lifetime_net_savings),
      assumptions: (row.assumptions as Record<string, number | string>) ?? {},
      created_by: str(row.created_by),
      created_at: str(row.created_at),
    })),
    defaults: {
      monthlyUnits: Math.round(monthlyUnits * 100) / 100,
      monthlyBill: Math.round(monthlyBill * 100) / 100,
      systemKw: suggestSystemKw(monthlyUnits) || 3,
      hasBillEstimate: Boolean(latestBill),
      hasAppliances: applianceMonthlyKwh > 0,
    },
    suggestedKw: suggestSystemKw(monthlyUnits),
  }
}

export interface LoadSheddingPageData {
  schedules: LoadSheddingSchedule[]
  nowIso: string
  coolingMonthlyKwh: number
}

export async function getLoadSheddingPageData(
  ctx: AppContext,
): Promise<LoadSheddingPageData> {
  const { supabase, household } = ctx
  const householdId = household.id

  const [schedulesRes, coolingRes] = await Promise.all([
    supabase
      .from('load_shedding_schedules')
      .select('*')
      .eq('household_id', householdId)
      .order('starts_at', { ascending: true })
      .limit(100),
    supabase
      .from('appliances')
      .select('watts, quantity, daily_hours')
      .eq('household_id', householdId)
      .eq('category_id', 'cooling'),
  ])

  return {
    schedules: ((schedulesRes.data ?? []) as Row[]).map((row) => ({
      id: str(row.id),
      household_id: str(row.household_id),
      title: str(row.title),
      area_note: strOrNull(row.area_note),
      starts_at: str(row.starts_at),
      ends_at: str(row.ends_at),
      notes: strOrNull(row.notes),
      source: str(row.source, 'user_entered'),
      created_by: str(row.created_by),
      created_at: str(row.created_at),
      updated_at: str(row.updated_at),
    })),
    nowIso: new Date().toISOString(),
    coolingMonthlyKwh: totalMonthlyKwh(
      ((coolingRes.data ?? []) as Row[]).map((row) => ({
        watts: numOf(row.watts),
        quantity: numOf(row.quantity),
        daily_hours: numOf(row.daily_hours),
      })),
    ),
  }
}

export interface HouseholdPageData {
  household: Household
  members: HouseholdMember[]
  role: HouseholdRole
  userId: string
  counts: { appliances: number; bills: number; solar: number; schedules: number }
}

export async function getHouseholdPageData(ctx: AppContext): Promise<HouseholdPageData> {
  const { supabase, household, members, role, user } = ctx
  const householdId = household.id

  const [appliances, bills, solar, schedules] = await Promise.all([
    supabase.from('appliances').select('id', { count: 'exact', head: true }).eq('household_id', householdId),
    supabase.from('bill_estimates').select('id', { count: 'exact', head: true }).eq('household_id', householdId),
    supabase.from('solar_estimates').select('id', { count: 'exact', head: true }).eq('household_id', householdId),
    supabase.from('load_shedding_schedules').select('id', { count: 'exact', head: true }).eq('household_id', householdId),
  ])

  return {
    household,
    members,
    role,
    userId: user.id,
    counts: {
      appliances: appliances.count ?? 0,
      bills: bills.count ?? 0,
      solar: solar.count ?? 0,
      schedules: schedules.count ?? 0,
    },
  }
}

export interface SettingsPageData {
  profile: Profile | null
  email: string
}

export async function getSettingsPageData(): Promise<SettingsPageData> {
  const context = await getPageContext()
  if (!context) redirect('/auth/login')
  return { profile: context.profile, email: context.user.email ?? '' }
}
