import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { applianceUpdateSchema } from '@/lib/server/schemas'
import { assertHouseholdRow } from '@/lib/server/guards'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

export const PATCH = route(async ({ supabase, user, request, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(supabase, 'appliances', params.id, householdId)
  const body = await readJson(request, applianceUpdateSchema)

  if (body.category_id !== undefined) {
    const { data: category, error: categoryError } = await supabase
      .from('appliance_categories')
      .select('id')
      .eq('id', body.category_id)
      .maybeSingle()
    if (categoryError) throw mapDatabaseError(categoryError)
    if (!category) throw new ApiError(422, 'Choose a valid appliance category.')
  }

  const { data, error } = await supabase
    .from('appliances')
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq('id', row.id)
    .eq('household_id', householdId)
    .select('*, category:appliance_categories(*)')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})

export const DELETE = route(async ({ supabase, user, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(supabase, 'appliances', params.id, householdId)

  const { error } = await supabase
    .from('appliances')
    .delete()
    .eq('id', row.id)
    .eq('household_id', householdId)
  if (error) throw mapDatabaseError(error)
  return { deleted: true }
})
