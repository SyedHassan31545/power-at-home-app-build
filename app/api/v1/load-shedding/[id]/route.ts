import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { loadSheddingUpdateSchema } from '@/lib/server/schemas'
import { assertHouseholdRow } from '@/lib/server/guards'
import { ApiError, mapDatabaseError } from '@/lib/server/errors'

function toIso(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(422, 'Enter a valid date and time.')
  }
  return parsed.toISOString()
}

export const PATCH = route(async ({ supabase, user, request, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(
    supabase,
    'load_shedding_schedules',
    params.id,
    householdId,
  )
  const body = await readJson(request, loadSheddingUpdateSchema)

  const startsAt = toIso(body.starts_at)
  const endsAt = toIso(body.ends_at)
  if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) {
    throw new ApiError(422, 'The end time must be after the start time.')
  }
  if (startsAt && !endsAt) {
    const { data: existing } = await supabase
      .from('load_shedding_schedules')
      .select('ends_at')
      .eq('id', row.id)
      .single()
    if (existing && Date.parse(startsAt) >= Date.parse(existing.ends_at)) {
      throw new ApiError(422, 'The end time must be after the start time.')
    }
  }
  if (endsAt && !startsAt) {
    const { data: existing } = await supabase
      .from('load_shedding_schedules')
      .select('starts_at')
      .eq('id', row.id)
      .single()
    if (existing && Date.parse(endsAt) <= Date.parse(existing.starts_at)) {
      throw new ApiError(422, 'The end time must be after the start time.')
    }
  }

  const { data, error } = await supabase
    .from('load_shedding_schedules')
    .update({
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.area_note !== undefined ? { area_note: body.area_note } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
      ...(startsAt ? { starts_at: startsAt } : {}),
      ...(endsAt ? { ends_at: endsAt } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('id', row.id)
    .eq('household_id', householdId)
    .select('*')
    .single()
  if (error) throw mapDatabaseError(error)
  return data
})

export const DELETE = route(async ({ supabase, user, params }) => {
  const { householdId } = await requireHousehold(supabase, user.id)
  const row = await assertHouseholdRow(
    supabase,
    'load_shedding_schedules',
    params.id,
    householdId,
  )

  const { error } = await supabase
    .from('load_shedding_schedules')
    .delete()
    .eq('id', row.id)
    .eq('household_id', householdId)
  if (error) throw mapDatabaseError(error)
  return { deleted: true }
})
