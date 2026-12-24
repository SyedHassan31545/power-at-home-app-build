'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { authCallbackUrl } from '@/lib/auth-redirect'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    const cleanEmail = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: authCallbackUrl('/auth/reset-password'),
      })
      if (resetError) {
        const { code, status } = resetError as { code?: string; status?: number }
        if (code === 'over_email_send_rate_limit' || status === 429) {
          setError('Too many requests. Please wait a few minutes and try again.')
          setLoading(false)
          return
        }
      }
      // Always show the same confirmation so the form cannot be used to probe accounts.
      setSent(true)
    } catch (caught) {
      console.error('[v0] Password reset request failed:', caught)
      setError('Something went wrong. Please try again.')
    } finally {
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
            <p className="font-display font-semibold text-forest">Check your inbox</p>
            <p className="mt-1 text-sm leading-relaxed text-subtle">
              If an account exists for {email.trim()}, a password reset link is on its way.
            </p>
          </div>
        </div>
        <Link
          href="/auth/login"
          className="text-center text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    )
  }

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
      <Button type="submit" size="lg" className="h-11 w-full text-sm" disabled={loading}>
        {loading ? 'Sending link…' : 'Send reset link'}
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
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('The two passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        const { code, status } = updateError as { code?: string; status?: number }
        if (code === 'weak_password' || code === 'weak_password_too_short') {
          setError('Choose a stronger password — at least 8 characters with a mix of letters and numbers.')
        } else if (status === 429) {
          setError('Too many attempts. Please wait a moment and try again.')
        } else {
          setError('Your reset link may have expired. Request a new one from the sign-in page.')
        }
        setLoading(false)
        return
      }
      toast.success('Password updated')
      router.push('/app')
      router.refresh()
    } catch (caught) {
      console.error('[v0] Password update failed:', caught)
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <FormField label="New password" htmlFor="reset-password" hint="At least 8 characters.">
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>
      <FormField label="Confirm new password" htmlFor="reset-confirm">
        <Input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>
      <FormError message={error} />
      <Button type="submit" size="lg" className="h-11 w-full text-sm" disabled={loading}>
        {loading ? 'Updating password…' : 'Update password'}
      </Button>
    </form>
  )
}
