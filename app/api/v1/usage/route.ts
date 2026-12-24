import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { usageSchema } from '@/lib/server/schemas'
import { assertHouseholdRow } from '@/lib/server/guards'
import { mapDatabaseError } from '@/lib/server/errors'
import { todayInKarachi, isValidDateString } from '@/lib/dates'

export const GET = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const { searchParams } = new URL(request.url)
  const applianceId = searchParams.get('appliance_id')
  const from = searchParams.get('from')

  let query = supabase
    .from('appliance_usage_entries')
    .select('*, appliance:appliances(id, name, category_id)')
    .eq('household_id', householdId)
    .order('entry_date', { ascending: false })
    .limit(120)

  if (applianceId) query = query.eq('appliance_id', applianceId)
  if (from && isValidDateString(from)) query = query.gte('entry_date', from)

  const { data, error } = await query
  if (error) throw mapDatabaseError(error)
  return data
})

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, usageSchema)

  if (body.entry_date > todayInKarachi()) {
    throw mapDatabaseError({ code: 'P0001', message: 'Usage can only be logged for today or earlier.' })
  }

  await assertHouseholdRow(supabase, 'appliances', body.appliance_id, householdId)

  const { data, error } = await supabase
    .from('appliance_usage_entries')
    .upsert(
      {
        household_id: householdId,
        appliance_id: body.appliance_id,
        entry_date: body.entry_date,
        hours: body.hours,
        quantity: body.quantity,
        created_by: user.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'appliance_id,entry_date' },
    )
    .select('*, appliance:appliances(id, name, category_id)')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})
