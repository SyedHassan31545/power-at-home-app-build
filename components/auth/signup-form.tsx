'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { Eye, EyeOff, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { authCallbackUrl } from '@/lib/auth-redirect'
import { cooldownSecondsFor, isRateLimit, signupErrorMessage } from '@/lib/auth-errors'
import { formatCooldown, useCooldown } from '@/lib/use-cooldown'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'

export function SignupForm() {
  const router = useRouter()
  const submittingRef = useRef(false)
  const cooldown = useCooldown()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [maybeExisting, setMaybeExisting] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submittingRef.current || cooldown.active) return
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

    submittingRef.current = true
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

      // Email confirmation is on: Supabase returns a user with no session.
      // An existing account comes back with an empty identities list.
      setMaybeExisting(Boolean(data.user && data.user.identities?.length === 0))
      setSentTo(cleanEmail)
      // One confirmation email per minute is plenty — stop accidental resends.
      cooldown.start(60)
    } catch (caught) {
      console.error('[v0] Sign-up failed:', caught)
      setError(signupErrorMessage(caught))
      if (isRateLimit(caught)) cooldown.start(cooldownSecondsFor(caught))
    } finally {
      submittingRef.current = false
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
            <p className="font-display font-semibold text-foreground">
              {maybeExisting ? 'Check your inbox or sign in' : 'Check your inbox'}
            </p>
            {maybeExisting ? (
              <p className="mt-1 text-sm leading-relaxed text-subtle">
                We didn&apos;t create a new account for{' '}
                <span className="font-medium text-foreground">{sentTo}</span> because one already
                exists. <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">Sign in</Link>{' '}
                or <Link href="/auth/forgot-password" className="font-medium text-primary underline-offset-4 hover:underline">reset your password</Link>{' '}
                instead. If your account was never confirmed, check your inbox for the link.
              </p>
            ) : (
              <p className="mt-1 text-sm leading-relaxed text-subtle">
                We sent a confirmation link to{' '}
                <span className="font-medium text-foreground">{sentTo}</span>. Open it to
                activate your account, then sign in. It can take a minute to arrive — check spam
                or promotions if you don&apos;t see it.
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 text-center text-sm">
          <button
            type="button"
            onClick={() => {
              setSentTo(null)
              setMaybeExisting(false)
            }}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Use a different email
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
    ? 'Creating your account…'
    : cooldown.active
      ? `Try again in ${formatCooldown(cooldown.remaining)}`
      : 'Create account'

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

      <FormField label="Password" htmlFor="signup-password" hint="At least 8 characters.">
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
