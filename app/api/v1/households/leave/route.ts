import { route } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

export const POST = route(async ({ supabase, user }) => {
  const access = await requireHousehold(supabase, user.id)

  if (access.role === 'owner') {
    const { data: members, error: membersError } = await supabase.rpc(
      'list_household_members',
      { p_household_id: access.householdId },
    )
    if (membersError) throw mapDatabaseError(membersError)
    const active = ((members ?? []) as { status?: string; user_id?: string }[]).filter(
      (member) => member.status === 'active' && member.user_id !== user.id,
    )
    if (active.length > 0) {
      throw new ApiError(
        409,
        'You are the owner and other members are still in this household. Remove them first or delete the household.',
      )
    }
  }

  const { data, error } = await supabase.rpc('leave_household', {
    p_household_id: access.householdId,
  })
  if (error) throw mapDatabaseError(error)
  return data
})
