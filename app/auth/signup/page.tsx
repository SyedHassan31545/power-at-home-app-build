import { AuthShell } from '@/components/auth/auth-shell'
import { SignupForm } from '@/components/auth/signup-form'

export const metadata = { title: 'Create account' }

export default function SignupPage() {
  return (
    <AuthShell
      title="Start your household ledger"
      subtitle="Create an account, add the appliances in your home, and turn your bill into something you can plan around."
    >
      <SignupForm />
    </AuthShell>
  )
}
