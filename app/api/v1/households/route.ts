import { route, readJson } from '@/lib/server/http'
import { householdCreateSchema } from '@/lib/server/schemas'
import { mapDatabaseError } from '@/lib/server/errors'

export const POST = route(async ({ supabase, request }) => {
  const body = await readJson(request, householdCreateSchema)
  const { data, error } = await supabase.rpc('create_household', {
    p_name: body.name,
    p_city: body.city,
    p_household_size: body.household_size,
  })
  if (error) throw mapDatabaseError(error)
  return data
})
