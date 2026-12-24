'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { authCallbackUrl } from '@/lib/auth-redirect'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'

function signupErrorMessage(error: unknown): string {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }
  if (code === 'weak_password' || code === 'weak_password_too_short') {
    return 'Choose a stronger password — at least 8 characters with a mix of letters and numbers.'
  }
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || status === 429) {
    return 'Too many attempts. Please wait a few minutes and try again.'
  }
  if (code === 'email_address_not_authorized') {
    return 'We could not send a confirmation link to this address yet. Please try again later or use a different email.'
  }
  if (code === 'email_address_invalid' || code === 'validation_failed') {
    return 'Enter a valid email address.'
  }
  if (code === 'signup_disabled' || code === 'email_provider_disabled') {
    return 'New sign-ups are unavailable right now.'
  }
  return 'Something went wrong while creating your account. Please try again.'
}

export function SignupForm() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)

    const name = fullName.trim()
    const cleanEmail = email.trim()
    if (name.length < 2) {
      setError('Enter your name so your household can recognise you.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter a valid email address.')
      return
    }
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
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: authCallbackUrl(),
          data: { full_name: name },
        },
      })
      if (signUpError) throw signUpError

      if (data.session) {
        router.push('/onboarding')
        router.refresh()
        return
      }

      // With email confirmation on, Supabase returns a user with no session.
      // Existing accounts also land here as a neutral response.
      setSentTo(cleanEmail)
      setLoading(false)
    } catch (caught) {
      console.error('[v0] Sign-up failed:', caught)
      setError(signupErrorMessage(caught))
      setLoading(false)
    }
  }

  if (sentTo) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-2xl bg-mint p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary">
            <MailCheck className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display font-semibold text-forest">Check your inbox</p>
            <p className="mt-1 text-sm leading-relaxed text-subtle">
              We sent a confirmation link to <span className="font-medium text-forest">{sentTo}</span>.
              Open it to activate your account, then sign in.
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
      <FormField label="Your name" htmlFor="signup-name">
        <Input
          id="signup-name"
          autoComplete="name"
          placeholder="Ayesha Khan"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>

      <FormField label="Email" htmlFor="signup-email">
        <Input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="signup-password"
        hint="At least 8 characters."
      >
        <div className="relative">
          <Input
            id="signup-password"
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

      <FormField label="Confirm password" htmlFor="signup-confirm">
        <Input
          id="signup-confirm"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={inputBaseClass}
          required
        />
      </FormField>

      <FormError message={error} />

      <Button type="submit" size="lg" className="h-11 w-full text-sm" disabled={loading}>
        {loading ? 'Creating your account…' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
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
