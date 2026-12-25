import Link from 'next/link'
import { BrandMark } from '@/components/shared/ui-bits'

const SECTION_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#assumptions', label: 'Assumptions' },
  { href: '#solar', label: 'Solar payback' },
]

export function LandingFooter() {
  return (
    <footer className="relative overflow-hidden bg-forest text-ivory">
      <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Link
              href="/"
              className="flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-lime/50 focus-visible:outline-none"
            >
              <BrandMark />
              <span className="font-display text-base font-semibold">Power at Home</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ivory/60">
              Estimates are for planning and are only as accurate as the values you enter.
              Always compare with your utility bill.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-ivory/[0.06] px-3 py-1.5 text-xs text-ivory/65 ring-1 ring-ivory/10">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
              Household energy planning for Pakistan
            </p>
          </div>

          <nav aria-label="Explore">
            <h2 className="text-[11px] font-semibold tracking-[0.18em] text-ivory/40 uppercase">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-medium text-ivory/70">
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-lime">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account">
            <h2 className="text-[11px] font-semibold tracking-[0.18em] text-ivory/40 uppercase">
              Account
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm font-medium text-ivory/70">
              <li>
                <Link href="/auth/login" className="transition-colors hover:text-lime">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/auth/signup" className="transition-colors hover:text-lime">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/auth/forgot-password" className="transition-colors hover:text-lime">
                  Reset password
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-ivory/10 py-6 text-xs text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>Power at Home · Estimates you can check by hand.</p>
          <p>Not affiliated with any utility. Rates come from your own bills.</p>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[1.5vw] w-full text-center font-display text-[12.4vw] leading-[0.85] font-semibold tracking-[-0.05em] whitespace-nowrap text-ivory/[0.045] select-none"
      >
        POWER AT HOME
      </p>
    </footer>
  )
}
