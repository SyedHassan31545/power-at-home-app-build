import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { tariffVersionSchema } from '@/lib/server/schemas'
import { assertHouseholdRow } from '@/lib/server/guards'
import { mapDatabaseError } from '@/lib/server/errors'

export const POST = route(async ({ supabase, user, request, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const plan = await assertHouseholdRow(supabase, 'tariff_plans', params.id, householdId)
  const version = await readJson(request, tariffVersionSchema)

  const { data, error } = await supabase.rpc('add_tariff_version', {
    p_plan_id: plan.id,
    p_version: {
      label: version.label,
      effective_from: version.effective_from,
      effective_to: version.effective_to,
      source_note: version.source_note,
      slabs: version.slabs.map((slab, index) => ({
        from_unit: slab.from_unit,
        to_unit: slab.to_unit,
        rate: slab.rate,
        position: index + 1,
      })),
      components: version.components.map((component, index) => ({
        name: component.name,
        kind: component.kind,
        amount: component.amount,
        position: index + 1,
      })),
    },
  })
  if (error) throw mapDatabaseError(error)
  return data
})
