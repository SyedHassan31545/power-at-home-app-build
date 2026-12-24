import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { householdUpdateSchema } from '@/lib/server/schemas'
import { assertUuid } from '@/lib/server/guards'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

async function requireOwner(supabase: Parameters<typeof requireHousehold>[0], userId: string, householdId: string) {
  const access = await requireHousehold(supabase, userId)
  if (access.householdId !== householdId) {
    throw new ApiError(404, 'That household was not found.')
  }
  if (access.role !== 'owner') {
    throw new ApiError(403, 'Only the household owner can change these settings.')
  }
  return access
}

export const PATCH = route(async ({ supabase, user, request, params }) => {
  const id = assertUuid(params.id)
  await requireOwner(supabase, user.id, id)
  const body = await readJson(request, householdUpdateSchema)

  const { data, error } = await supabase
    .from('households')
    .update({
      name: body.name,
      city: body.city,
      household_size: body.household_size,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})

export const DELETE = route(async ({ supabase, user, params }) => {
  const id = assertUuid(params.id)
  await requireOwner(supabase, user.id, id)
  const { error } = await supabase.rpc('delete_household', { p_household_id: id })
  if (error) throw mapDatabaseError(error)
  return { deleted: true }
})
