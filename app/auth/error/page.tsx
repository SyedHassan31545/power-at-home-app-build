import Link from 'next/link'
import { CircleAlert } from 'lucide-react'
import { AuthShell } from '@/components/auth/auth-shell'
import { buttonVariants } from '@/components/ui/button'

export const metadata = { title: 'Link problem' }

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>
}) {
  const { reason } = await searchParams
  const isReset = reason === 'reset'

  return (
    <AuthShell
      title="That link didn't work"
      subtitle={
        isReset
          ? 'Your password reset link is no longer valid, so we could not open the password form.'
          : 'The sign-in or reset link may have expired, or it was already used.'
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {isReset
              ? 'Reset links are single-use and short-lived, and must be opened in the same browser that requested them. Request a new link and try again.'
              : 'Request a fresh link and try again — they are short-lived for your security.'}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/auth/login"
            className={buttonVariants({ size: 'lg', className: 'h-11 flex-1 justify-center' })}
          >
            Back to sign in
          </Link>
          <Link
            href="/auth/forgot-password"
            className={buttonVariants({
              variant: 'outline',
              size: 'lg',
              className: 'h-11 flex-1 justify-center',
            })}
          >
            Request a new link
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}
