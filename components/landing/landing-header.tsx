'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandMark } from '@/components/shared/ui-bits'
import { buttonVariants } from '@/components/ui/button'

const SECTION_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#assumptions', label: 'Assumptions' },
  { href: '#solar', label: 'Solar' },
]

export function LandingHeader({
  signedIn,
  primaryHref,
}: {
  signedIn: boolean
  primaryHref: string
}) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <BrandMark />
          <span className="font-display text-base font-semibold text-forest">
            Power at Home
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-7 text-sm font-medium text-subtle md:flex"
        >
          {SECTION_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-forest">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          {signedIn ? null : (
            <Link
              href="/auth/login"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-forest transition-colors hover:bg-mint sm:inline-flex"
            >
              Sign in
            </Link>
          )}
          <Link
            href={primaryHref}
            className={buttonVariants({
              size: 'lg',
              className: 'h-9 rounded-lg px-4 font-semibold',
            })}
          >
            {signedIn ? 'Dashboard' : 'Get started'}
          </Link>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="landing-mobile-nav"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-9 items-center justify-center rounded-lg text-forest transition-colors hover:bg-mint focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none md:hidden"
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="landing-mobile-nav"
          aria-label="Sections"
          className="border-t border-border/70 bg-card md:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col px-5 py-3 sm:px-8">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-sm font-medium text-forest transition-colors hover:bg-mint"
              >
                {link.label}
              </a>
            ))}
            {signedIn ? null : (
              <Link
                href="/auth/login"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-sm font-medium text-forest transition-colors hover:bg-mint sm:hidden"
              >
                Sign in
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  )
}
