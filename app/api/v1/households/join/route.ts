import { route, readJson } from '@/lib/server/http'
import { joinHouseholdSchema } from '@/lib/server/schemas'
import { mapDatabaseError } from '@/lib/server/errors'

export const POST = route(async ({ supabase, request }) => {
  const body = await readJson(request, joinHouseholdSchema)
  const { data, error } = await supabase.rpc('join_household', {
    p_code: body.code,
  })
  if (error) throw mapDatabaseError(error)
  return data
})
