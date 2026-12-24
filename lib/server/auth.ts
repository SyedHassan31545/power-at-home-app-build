import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import type { HouseholdRole } from '@/lib/types'
import { ApiError, mapDatabaseError } from './errors'

export type SupabaseServer = Awaited<ReturnType<typeof createClient>>

export interface HouseholdAccess {
  householdId: string
  role: HouseholdRole
}

export async function getActiveHousehold(
  supabase: SupabaseServer,
  userId: string,
): Promise<HouseholdAccess | null> {
  const { data, error } = await supabase
    .from('household_memberships')
    .select('household_id, role')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('joined_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw mapDatabaseError(error)
  if (!data) return null
  return {
    householdId: data.household_id as string,
    role: (data.role as HouseholdRole) ?? 'member',
  }
}

export function requireUser(user: User | null | undefined): User {
  if (!user) throw new ApiError(401, 'Please sign in to continue.')
  return user
}

export async function requireHousehold(
  supabase: SupabaseServer,
  userId: string,
): Promise<HouseholdAccess> {
  const access = await getActiveHousehold(supabase, userId)
  if (!access) {
    throw new ApiError(409, 'Create or join a household before using this feature.')
  }
  return access
}
