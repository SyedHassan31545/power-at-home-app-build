/**
 * Builds the callback URL Supabase should send users back to.
 * In v0 previews the env var routes through the v0 redirect proxy, which
 * forwards to the app's /auth/callback route; in production we use the
 * deployed origin directly.
 */
export function authCallbackUrl(nextPath?: string): string {
  const base =
    process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
    `${window.location.origin}/auth/callback`

  if (!nextPath) return base

  try {
    const url = new URL(base)
    url.searchParams.set('next', nextPath)
    return url.toString()
  } catch {
    return base
  }
}

export function safeNextPath(value: string | null | undefined, fallback = '/app'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback
  if (value.startsWith('/auth')) return fallback
  return value
}
