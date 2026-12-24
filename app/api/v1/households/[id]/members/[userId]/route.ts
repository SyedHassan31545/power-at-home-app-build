import { route } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { assertUuid } from '@/lib/server/guards'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

export const DELETE = route(async ({ supabase, user, params }) => {
  const householdId = assertUuid(params.id)
  const memberId = assertUuid(params.userId)

  const access = await requireHousehold(supabase, user.id)
  if (access.householdId !== householdId) {
    throw new ApiError(404, 'That household was not found.')
  }
  if (access.role !== 'owner') {
    throw new ApiError(403, 'Only the household owner can remove members.')
  }
  if (memberId === user.id) {
    throw new ApiError(400, 'Use "Leave household" to remove yourself.')
  }

  const { error } = await supabase.rpc('remove_household_member', {
    p_household_id: householdId,
    p_user_id: memberId,
  })
  if (error) throw mapDatabaseError(error)
  return { removed: true }
})
