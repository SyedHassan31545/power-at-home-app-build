'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { authCallbackUrl } from '@/lib/auth-redirect'
import { cooldownSecondsFor, isRateLimit, resetRequestErrorMessage } from '@/lib/auth-errors'
import { formatCooldown, useCooldown } from '@/lib/use-cooldown'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'

export function ForgotPasswordForm() {
  const submittingRef = useRef(false)
  const cooldown = useCooldown()

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submittingRef.current || cooldown.active) return
    setError(null)
    const cleanEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
    submittingRef.current = true
    setLoading(true)
    try {
      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: authCallbackUrl('/auth/reset-password'),
      })
      if (resetError) {
        // Supabase answers 200 for unknown addresses (no account enumeration),
        // but a real failure such as a rate limit or an undeliverable address
        // must not be shown as "check your inbox".
        console.error('[v0] Password reset request failed:', resetError)
        setError(resetRequestErrorMessage(resetError))
        cooldown.start(
          isRateLimit(resetError) ? cooldownSecondsFor(resetError) : 30,
        )
        return
      }
      setSent(true)
      cooldown.start(60)
    } catch (caught) {
      console.error('[v0] Password reset request failed:', caught)
      setError("We couldn't reach the email service. Check your connection and try again.")
    } finally {
      submittingRef.current = false
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-2xl bg-mint p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary">
            <MailCheck className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display font-semibold text-foreground">Check your inbox</p>
            <p className="mt-1 text-sm leading-relaxed text-subtle">
              If an account exists for {email.trim()}, a password reset link is on its way. It
              can take a minute to arrive — check spam too.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 text-center text-sm">
          <button
            type="button"
            onClick={() => setSent(false)}
            disabled={cooldown.active}
            className="font-medium text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60"
          >
            {cooldown.active
              ? `Send again in ${formatCooldown(cooldown.remaining)}`
              : 'Use a different email'}
          </button>
          <Link
            href="/auth/login"
            className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  const buttonLabel = loading
    ? 'Sending link…'
    : cooldown.active
      ? `Try again in ${formatCooldown(cooldown.remaining)}`
      : 'Send reset link'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormField label="Email" htmlFor="forgot-email">
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>
      <FormError message={error} />
      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-sm"
        disabled={loading || cooldown.active}
        aria-busy={loading}
      >
        {buttonLabel}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link
          href="/auth/login"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}

export function ResetPasswordForm() {
  const router = useRouter()
  const submittingRef = useRef(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submittingRef.current) return
    setError(null)
    if (password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('The two passwords do not match.')
      return
    }
    submittingRef.current = true
    setLoading(true)
    try {
      const supabase = createClient()
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        const { code, status } = updateError as { code?: string; status?: number }
        if (code === 'weak_password' || code === 'weak_password_too_short') {
          setError(
            'Choose a stronger password — at least 8 characters with a mix of letters and numbers.',
          )
        } else if (code === 'same_password') {
          setError('That is already your current password. Choose a new one.')
        } else if (status === 429) {
          setError('Too many attempts. Please wait a moment and try again.')
        } else {
          setError(
            'Your reset link may have expired. Request a new one from the forgotten password page.',
          )
        }
        return
      }
      toast.success('Password updated')
      router.push('/app')
      router.refresh()
    } catch (caught) {
      console.error('[v0] Password update failed:', caught)
      setError('Something went wrong. Please try again.')
    } finally {
      submittingRef.current = false
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormField label="New password" htmlFor="reset-password" hint="At least 8 characters.">
        <div className="relative">
          <Input
            id="reset-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={`${inputBaseClass} pr-10`}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </FormField>
      <FormField label="Confirm new password" htmlFor="reset-confirm">
        <Input
          id="reset-confirm"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>
      <FormError message={error} />
      <Button
        type="submit"
        size="lg"
        className="h-11 w-full text-sm"
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? 'Updating password…' : 'Update password'}
      </Button>
    </form>
  )
}
