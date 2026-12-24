import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { billEstimateSchema } from '@/lib/server/schemas'
import { computeBillForVersion, loadVersionForBill } from '@/lib/server/bill-service'

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, billEstimateSchema)

  const { version, planName } = await loadVersionForBill(
    supabase,
    body.tariff_version_id,
    householdId,
  )

  const result = computeBillForVersion(version, body.units, {
    start: body.billing_period_start,
    end: body.billing_period_end,
  })

  return {
    result,
    planName,
    version: {
      id: version.id,
      label: version.label,
      effective_from: version.effective_from,
      effective_to: version.effective_to,
    },
  }
})
