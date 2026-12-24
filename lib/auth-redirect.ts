const V0_PREVIEW_SUFFIXES = ['.v0.build', '.v0.dev', '.vusercontent.net']

function isV0PreviewHost(hostname: string): boolean {
  return V0_PREVIEW_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
}

/**
 * Builds the callback URL Supabase should send users back to.
 * Only v0 preview hosts route through the v0 redirect proxy — a deployed
 * site must always use its own origin, because the proxy forwards to the
 * preview VM rather than to production.
 */
export function authCallbackUrl(nextPath?: string): string {
  const proxy = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
  const base =
    proxy && isV0PreviewHost(window.location.hostname)
      ? proxy
      : `${window.location.origin}/auth/callback`

  if (!nextPath) return base

  try {
    const url = new URL(base)
    url.searchParams.set('next', nextPath)
    return url.toString()
  } catch {
    return base
  }
}

const PASSWORD_RECOVERY_PATH = '/auth/reset-password'

export function safeNextPath(value: string | null | undefined, fallback = '/app'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback
  const pathname = value.split('?')[0]
  if (pathname.startsWith('/auth') && pathname !== PASSWORD_RECOVERY_PATH) return fallback
  return value
}
