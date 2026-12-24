import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { usageUpdateSchema } from '@/lib/server/schemas'
import { assertHouseholdRow } from '@/lib/server/guards'
import { mapDatabaseError } from '@/lib/server/errors'

export const PATCH = route(async ({ supabase, user, request, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(
    supabase,
    'appliance_usage_entries',
    params.id,
    householdId,
  )
  const body = await readJson(request, usageUpdateSchema)

  const { data, error } = await supabase
    .from('appliance_usage_entries')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', row.id)
    .eq('household_id', householdId)
    .select('*, appliance:appliances(id, name, category_id)')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})

export const DELETE = route(async ({ supabase, user, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(
    supabase,
    'appliance_usage_entries',
    params.id,
    householdId,
  )

  const { error } = await supabase
    .from('appliance_usage_entries')
    .delete()
    .eq('id', row.id)
    .eq('household_id', householdId)
  if (error) throw mapDatabaseError(error)
  return { deleted: true }
})
