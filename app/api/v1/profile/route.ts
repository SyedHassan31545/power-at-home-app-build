import { route, readJson } from '@/lib/server/http'
import { profileUpdateSchema } from '@/lib/server/schemas'
import { mapDatabaseError } from '@/lib/server/errors'

export const GET = route(async ({ supabase, user }) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw mapDatabaseError(error)
  return data
})

export const PATCH = route(async ({ supabase, user, request }) => {
  const body = await readJson(request, profileUpdateSchema)
  const payload = { ...body, updated_at: new Date().toISOString() }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', user.id)
    .select('*')
    .maybeSingle()
  if (error) throw mapDatabaseError(error)

  if (data) return data

  // The signup trigger normally creates the profile row; create it on demand
  // if a user predates that trigger.
  const { data: inserted, error: insertError } = await supabase
    .from('profiles')
    .insert({ id: user.id, ...payload })
    .select('*')
    .single()
  if (insertError) throw mapDatabaseError(insertError)
  return inserted
})
