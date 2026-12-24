import { NextResponse, type NextRequest } from 'next/server'
import { ZodError, type ZodType } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { requireUser, type SupabaseServer } from './auth'
import { ApiError, mapDatabaseError } from './errors'

export interface RouteContext {
  request: NextRequest
  supabase: SupabaseServer
  user: import('@supabase/supabase-js').User
  params: Record<string, string>
}

type NextRouteArgs = { params?: Promise<unknown> }

/**
 * Wraps a REST handler with CSRF origin checks, Supabase session
 * verification and consistent JSON envelopes: { data } or { error }.
 */
export function route(
  handler: (ctx: RouteContext) => Promise<unknown>,
  options: { public?: boolean } = {},
) {
  return async (request: NextRequest, args?: NextRouteArgs) => {
    try {
      if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
        assertSameOrigin(request)
      }

      const supabase = await createClient()
      let user = null as Awaited<ReturnType<typeof supabase.auth.getUser>>['data']['user'] | null

      if (!options.public) {
        const {
          data: { user: verified },
          error,
        } = await supabase.auth.getUser()
        if (error && error.status !== 400) {
          throw new ApiError(401, 'Your session could not be verified. Please sign in again.')
        }
        user = requireUser(verified)
      }

      const params = ((args?.params ? await args.params : {}) ?? {}) as Record<string, string>
      const data = await handler({
        request,
        supabase,
        user: user as RouteContext['user'],
        params,
      })

      return NextResponse.json({ data: data ?? null })
    } catch (error) {
      return errorResponse(error)
    }
  }
}

export async function readJson<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    throw new ApiError(400, 'Send a valid JSON request body.')
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) {
    throw new ApiError(422, firstIssue(parsed.error))
  }
  return parsed.data
}

function firstIssue(error: ZodError): string {
  const issue = error.issues[0]
  if (!issue) return 'Some of the values provided are not valid.'
  return issue.message
}

function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (!origin) return
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  let originHost = ''
  try {
    originHost = new URL(origin).host
  } catch {
    throw new ApiError(403, 'Request origin is not allowed.')
  }
  if (!host || originHost !== host) {
    throw new ApiError(403, 'Cross-site requests are not allowed.')
  }
}

function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: firstIssue(error) }, { status: 422 })
  }
  if (error && typeof error === 'object' && ('code' in error || 'message' in error)) {
    const mapped = mapDatabaseError(error as { code?: string; message?: string })
    if (mapped.status < 500) {
      return NextResponse.json({ error: mapped.message }, { status: mapped.status })
    }
  }
  console.error('[v0] Unhandled API error:', error)
  return NextResponse.json(
    { error: 'Something went wrong on our side. Please try again.' },
    { status: 500 },
  )
}
