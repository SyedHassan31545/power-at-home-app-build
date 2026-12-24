import type { SupabaseServer } from './auth'
import { ApiError, mapDatabaseError } from './errors'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function assertUuid(value: string | undefined): string {
  if (!value || !UUID_RE.test(value)) {
    throw new ApiError(404, 'That record was not found.')
  }
  return value
}

/**
 * Defense-in-depth check on top of RLS: the row must exist and belong to the
 * caller's active household before any mutation runs.
 */
export async function assertHouseholdRow(
  supabase: SupabaseServer,
  table: string,
  id: string | undefined,
  householdId: string,
): Promise<{ id: string; household_id: string }> {
  const safeId = assertUuid(id)
  const { data, error } = await supabase
    .from(table)
    .select('id, household_id')
    .eq('id', safeId)
    .maybeSingle()
  if (error) throw mapDatabaseError(error)
  const row = data as { id: string; household_id: string } | null
  if (!row || row.household_id !== householdId) {
    throw new ApiError(404, 'That record was not found in your household.')
  }
  return row
}
