import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { loadSheddingSchema } from '@/lib/server/schemas'
import { mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const { data, error } = await supabase
    .from('load_shedding_schedules')
    .select('*')
    .eq('household_id', householdId)
    .order('starts_at', { ascending: true })
    .limit(100)
  if (error) throw mapDatabaseError(error)
  return data
})

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, loadSheddingSchema)

  const { data, error } = await supabase
    .from('load_shedding_schedules')
    .insert({
      household_id: householdId,
      title: body.title,
      area_note: body.area_note,
      starts_at: new Date(body.starts_at).toISOString(),
      ends_at: new Date(body.ends_at).toISOString(),
      notes: body.notes,
      source: 'user_entered',
      created_by: user.id,
    })
    .select('*')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})
