import { route } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { normalizePlans } from '@/lib/server/normalize'
import { computeBillForVersion } from '@/lib/server/bill-service'
import { buildRecommendations } from '@/lib/calc/recommendations'
import { totalMonthlyKwh } from '@/lib/calc/energy'
import { mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { householdId } = await requireHousehold(supabase, user.id)

  const [appliancesRes, plansRes, billsRes, usageRes, schedulesRes] = await Promise.all([
    supabase
      .from('appliances')
      .select('id, name, category_id, watts, quantity, daily_hours')
      .eq('household_id', householdId),
    supabase
      .from('tariff_plans')
      .select('*, versions:tariff_versions(*, slabs:tariff_slabs(*), components:tariff_components(*))')
      .eq('household_id', householdId),
    supabase
      .from('bill_estimates')
      .select('id, units, total_amount')
      .eq('household_id', householdId)
      .order('created_at', { ascending: false })
      .limit(1),
    supabase
      .from('appliance_usage_entries')
      .select('id', { count: 'exact', head: true })
      .eq('household_id', householdId),
    supabase
      .from('load_shedding_schedules')
      .select('id', { count: 'exact', head: true })
      .eq('household_id', householdId),
  ])

  for (const res of [appliancesRes, plansRes, billsRes, usageRes, schedulesRes]) {
    if (res.error) throw mapDatabaseError(res.error)
  }

  const appliances = (appliancesRes.data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    category_id: row.category_id as string,
    watts: Number(row.watts),
    quantity: Number(row.quantity),
    daily_hours: Number(row.daily_hours),
  }))
  const monthlyKwhTotal = totalMonthlyKwh(appliances)

  const plans = normalizePlans((plansRes.data ?? []) as never)
  const latestBill = billsRes.data?.[0]
  let effectiveRate: number | null = null

  if (latestBill && Number(latestBill.units) > 0) {
    effectiveRate = Math.round((Number(latestBill.total_amount) / Number(latestBill.units)) * 100) / 100
  } else if (plans.length > 0 && monthlyKwhTotal > 0) {
    const latestVersion = plans
      .flatMap((plan) => plan.versions)
      .sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0]
    if (latestVersion) {
      const bill = computeBillForVersion(latestVersion, monthlyKwhTotal)
      if (bill.valid && bill.units > 0) effectiveRate = bill.averageRate
    }
  }

  const recommendations = buildRecommendations({
    appliances,
    effectiveRate,
    hasTariffPlan: plans.length > 0,
    hasBillEstimate: Boolean(latestBill),
    hasUsageLogs: (usageRes.count ?? 0) > 0,
    hasLoadShedding: (schedulesRes.count ?? 0) > 0,
  })

  return { recommendations, effectiveRate, totalMonthlyKwh: monthlyKwhTotal }
})
