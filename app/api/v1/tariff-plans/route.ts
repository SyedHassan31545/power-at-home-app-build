import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { tariffCreateSchema } from '@/lib/server/schemas'
import { normalizePlans } from '@/lib/server/normalize'
import { mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const { data, error } = await supabase
    .from('tariff_plans')
    .select('*, versions:tariff_versions(*, slabs:tariff_slabs(*), components:tariff_components(*))')
    .eq('household_id', householdId)
    .order('created_at', { ascending: false })
  if (error) throw mapDatabaseError(error)
  return normalizePlans((data ?? []) as never)
})

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, tariffCreateSchema)
  const { version } = body

  const { data, error } = await supabase.rpc('create_tariff_plan', {
    p_household_id: householdId,
    p_name: body.name,
    p_utility_name: body.utility_name,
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
