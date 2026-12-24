import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { billEstimateSchema } from '@/lib/server/schemas'
import { computeBillForVersion, loadVersionForBill } from '@/lib/server/bill-service'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const { data, error } = await supabase
    .from('bill_estimates')
    .select('*, lines:bill_estimate_lines(*)')
    .eq('household_id', householdId)
    .order('created_at', { ascending: false })
    .limit(24)
  if (error) throw mapDatabaseError(error)
  return data
})

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, billEstimateSchema)

  const { version } = await loadVersionForBill(
    supabase,
    body.tariff_version_id,
    householdId,
  )

  const result = computeBillForVersion(version, body.units, {
    start: body.billing_period_start,
    end: body.billing_period_end,
  })
  if (!result.valid) {
    throw new ApiError(422, result.errors[0] ?? 'This bill could not be calculated.')
  }

  const { data, error } = await supabase.rpc('save_bill_estimate', {
    p_household_id: householdId,
    p_tariff_version_id: version.id,
    p_billing_period_start: body.billing_period_start,
    p_billing_period_end: body.billing_period_end,
    p_units: result.units,
    p_energy_charges: result.energyCharges,
    p_fixed_charges: result.fixedCharges,
    p_per_unit_charges: result.perUnitCharges,
    p_percent_charges: result.percentCharges,
    p_total_amount: result.totalAmount,
    p_notes: body.notes,
    p_lines: result.lines.map((line, index) => ({
      label: line.label,
      kind: line.kind,
      quantity: line.quantity,
      rate: line.rate,
      amount: line.amount,
      position: index + 1,
    })),
  })
  if (error) throw mapDatabaseError(error)
  return data
})
