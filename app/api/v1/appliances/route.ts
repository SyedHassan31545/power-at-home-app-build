import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { applianceSchema } from '@/lib/server/schemas'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const { data, error } = await supabase
    .from('appliances')
    .select('*, category:appliance_categories(*)')
    .eq('household_id', householdId)
    .order('created_at', { ascending: true })
  if (error) throw mapDatabaseError(error)
  return data
})

export const POST = route(async ({ supabase, user, request }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const body = await readJson(request, applianceSchema)

  const { data: category, error: categoryError } = await supabase
    .from('appliance_categories')
    .select('id')
    .eq('id', body.category_id)
    .maybeSingle()
  if (categoryError) throw mapDatabaseError(categoryError)
  if (!category) throw new ApiError(422, 'Choose a valid appliance category.')

  const { data, error } = await supabase
    .from('appliances')
    .insert({
      household_id: householdId,
      category_id: body.category_id,
      name: body.name,
      watts: body.watts,
      quantity: body.quantity,
      daily_hours: body.daily_hours,
      created_by: user.id,
    })
    .select('*, category:appliance_categories(*)')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})
