import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { ResetPasswordForm } from '@/components/auth/password-forms'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'Choose a new password' }

export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Opened without a recovery session: the link expired, was already used, or
  // was opened in a different browser than the one that requested it.
  if (!user) redirect('/auth/error?reason=reset')

  return (
    <AuthShell
      title="Choose a new password"
      subtitle={`You're resetting the password for ${user.email ?? 'your account'}.`}
    >
      <ResetPasswordForm />
    </AuthShell>
  )
}
