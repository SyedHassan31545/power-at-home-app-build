import { route, readJson } from '@/lib/server/http'
import { requireHousehold } from '@/lib/server/auth'
import { solarSchema } from '@/lib/server/schemas'
import { buildSolarInput } from '@/lib/server/solar-service'
import { calculateSolar } from '@/lib/calc/solar'

export const POST = route(async ({ supabase, user, request }) => {
  await requireHousehold(supabase, user.id)
  const body = await readJson(request, solarSchema)
  const result = calculateSolar(buildSolarInput(body))
  return { result }
})
