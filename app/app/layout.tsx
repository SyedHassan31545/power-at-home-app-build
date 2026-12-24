import { AppShell } from '@/components/app-shell'
import { getAppContext } from '@/lib/server/data'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const context = await getAppContext()
  const displayName =
    context.profile?.full_name?.trim() ||
    context.user.email?.split('@')[0] ||
    'Member'

  return (
    <AppShell
      householdName={context.household.name}
      userName={displayName}
      email={context.user.email ?? ''}
      role={context.role}
    >
      {children}
    </AppShell>
  )
}
