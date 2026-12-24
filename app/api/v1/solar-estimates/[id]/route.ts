import { route } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { assertHouseholdRow } from '@/lib/server/guards'
import { mapDatabaseError } from '@/lib/server/errors'

export const DELETE = route(async ({ supabase, user, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(supabase, 'solar_estimates', params.id, householdId)

  const { error } = await supabase
    .from('solar_estimates')
    .delete()
    .eq('id', row.id)
    .eq('household_id', householdId)
  if (error) throw mapDatabaseError(error)
  return { deleted: true }
})
