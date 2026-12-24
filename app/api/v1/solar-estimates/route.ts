import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { solarSchema } from '@/lib/server/schemas'
import { buildSolarInput } from '@/lib/server/solar-service'
import { calculateSolar } from '@/lib/calc/solar'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const { data, error } = await supabase
    .from('solar_estimates')
    .select('*')
    .eq('household_id', householdId)
    .order('created_at', { ascending: false })
    .limit(20)
  if (error) throw mapDatabaseError(error)
  return data
})

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, solarSchema)
  const input = buildSolarInput(body)
  const result = calculateSolar(input)
  if (!result.valid) {
    throw new ApiError(422, result.errors[0] ?? 'This solar estimate could not be calculated.')
  }

  const { data, error } = await supabase
    .from('solar_estimates')
    .insert({
      household_id: householdId,
      monthly_units: body.monthly_units,
      monthly_bill: body.monthly_bill,
      system_kw: body.system_kw,
      installation_cost: body.installation_cost,
      generation_per_kw: result.assumptions.generationPerKw,
      self_consumption_pct: result.assumptions.selfConsumptionPct,
      monthly_generation: result.monthlyGeneration,
      monthly_savings: result.monthlySavings,
      annual_savings: result.annualSavings,
      payback_years: result.paybackYears,
      lifetime_net_savings: result.lifetimeNetSavings,
      assumptions: {
        monthly_units: body.monthly_units,
        monthly_bill: body.monthly_bill,
        self_consumed_units: result.selfConsumedUnits,
        unused_units: result.unusedUnits,
        lifetime_gross_savings: result.lifetimeGrossSavings,
        effective_bill_rate: result.effectiveBillRate,
        ...result.assumptions,
      },
      created_by: user.id,
    })
    .select('*')
    .single()
  if (error) throw mapDatabaseError(error)
  return { estimate: data, result }
})
