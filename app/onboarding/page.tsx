import Link from 'next/link'
import { redirect } from 'next/navigation'
import { OnboardingFlow } from '@/components/onboarding/onboarding-flow'
import { BrandMark } from '@/components/shared/ui-bits'
import { getPageContext } from '@/lib/server/data'
import { SignOutButton } from '@/components/shared/sign-out-button'
import { ThemeToggle } from '@/components/theme/theme-toggle'

export const metadata = { title: 'Set up your household' }

export default async function OnboardingPage() {
  const context = await getPageContext()
  if (!context) redirect('/auth/login')
  if (context.household) redirect('/app')

  return (
    <main className="flex min-h-svh flex-col bg-background">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-display text-base font-semibold text-foreground">Power at Home</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-10 px-5 pt-6 pb-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:pt-14">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Getting started
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-balance text-foreground sm:text-4xl">
            Set up your household
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-subtle">
            Your household is the shared ledger for your home: appliances, tariff slabs,
            bill estimates, solar and load shedding all live inside it.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-subtle">
            <li className="flex gap-3">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Create a household if you&apos;re the first one here.
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Join with an invite code if a family member already set it up.
            </li>
          </ul>
        </div>

        <div className="rounded-3xl bg-card p-5 ring-1 ring-foreground/10 sm:p-7">
          <OnboardingFlow
            defaultName={context.profile?.full_name ?? ''}
            defaultCity={context.profile?.city ?? ''}
            email={context.user.email ?? ''}
          />
        </div>
      </div>
    </main>
  )
}
