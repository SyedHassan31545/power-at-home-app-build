import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { safeNextPath } from '@/lib/auth-redirect'

export const metadata = { title: 'Sign in' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const params = await searchParams
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see where your units went, what your bill should be, and what you could save."
    >
      <LoginForm nextPath={safeNextPath(params.next)} />
    </AuthShell>
  )
}
